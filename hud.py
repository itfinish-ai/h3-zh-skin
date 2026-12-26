#!/usr/bin/env python3
"""Host telemetry + optional model downloads for the 青瓷 HUD windows.

No third-party Python packages: macOS top/ps/sysctl/h3 CLI + ModelScope CDN.
This module is imported by proxy.py; it never changes the inference server.
"""
from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import threading
import time
from pathlib import Path
from urllib.parse import quote

HOME = Path.home()
H3_BIN = shutil.which("h3") or str(HOME / ".local/bin/h3")
MODELS_DIR = Path(os.environ.get("H3_MODELS_DIR", HOME / ".cache/h3-rs/models"))

_LOCK = threading.Lock()
_HOST = {"ok": False}
_STARTED = False

# id -> exact file on the public ModelScope CDN. Sizes are verified against the
# ModelScope repository listing before the file is moved into h3's cache.
DOWNLOADS = {
    "fasth3": {
        "repo": "FastVideo/FastH3-Omni-Comfy",
        "remote": "diffusion_models/fasth3_omniref_8step_pruned_int8_convrot.safetensors",
        "dest": "diffusion_models/fasth3/fasth3_omniref_8step_pruned_int8_convrot.safetensors",
        "size": 22213723064,
    },
    "h3-ref2va": {
        "repo": "Comfy-Org/MiniMax-H3",
        "remote": "diffusion_models/minimax_h3_ref2va_pruned_int8_convrot.safetensors",
        "dest": "diffusion_models/h3/minimax_h3_ref2va_pruned_int8_convrot.safetensors",
        "size": 20970379616,
    },
    "--turbo": {
        "repo": "Kijai/MiniMax-H3-experimental",
        "remote": "loras/minimax_h3_taomate_fl2va_3step_avg_rank_19_bf16.safetensors",
        "dest": "loras/minimax_h3_taomate_fl2va_3step_avg_rank_19_bf16.safetensors",
        "size": 176723664,
    },
}

_JOB_LOCK = threading.Lock()
_JOB = {
    "state": "idle", "items": [], "current": None, "done": 0, "total": 0,
    "error": None, "message": "等待下载任务", "started": None,
}


def _run(cmd, timeout=10, env=None):
    return subprocess.run(cmd, capture_output=True, text=True, timeout=timeout, env=env)


def _sample_host():
    global _HOST
    data = {"ok": False, "ts": time.time()}
    try:
        cores = int(_run(["sysctl", "-n", "hw.ncpu"], timeout=2).stdout.strip() or 1)
        total_bytes = int(_run(["sysctl", "-n", "hw.memsize"], timeout=2).stdout.strip())
        brand = _run(["sysctl", "-n", "machdep.cpu.brand_string"], timeout=2).stdout.strip()
        data.update({"cores": cores, "memory_total_gb": total_bytes / 2**30, "chip": brand})
        try:
            data["load1"], data["load5"], data["load15"] = os.getloadavg()
        except OSError:
            pass
        # top's second sample gives the instantaneous whole-machine CPU buckets.
        out = _run(["top", "-l", "2", "-n", "0", "-s", "1", "-stats", "pid,command"], timeout=5).stdout
        cpu_matches = re.findall(r"CPU usage:\s*([\d.]+)% user,\s*([\d.]+)% sys,\s*([\d.]+)% idle", out)
        if cpu_matches:
            user, sys_, idle = map(float, cpu_matches[-1])
            data.update({"cpu_user_pct": user, "cpu_sys_pct": sys_, "cpu_idle_pct": idle, "cpu_pct": round(user + sys_, 1)})
        mem = re.findall(r"PhysMem:\s*([\d.]+)([MG]) used.*?,\s*([\d.]+)([MG]) unused", out)
        if mem:
            used_v, used_u, unused_v, unused_u = mem[-1]
            unused_gb = float(unused_v) / (1024 if unused_u == "M" else 1)
            used_gb = data["memory_total_gb"] - unused_gb
            data.update({"memory_used_gb": round(used_gb, 2), "memory_free_gb": round(unused_gb, 2),
                         "memory_pct": round(used_gb / data["memory_total_gb"] * 100, 1)})
        try:
            sw = _run(["sysctl", "-n", "vm.swapusage"], timeout=2).stdout
            m = re.search(r"used\s*=\s*([\d.]+)([MG])", sw)
            if m:
                data["swap_used_gb"] = round(float(m.group(1)) / (1024 if m.group(2) == "M" else 1), 2)
        except Exception:
            pass
        try:
            st = os.statvfs(str(MODELS_DIR if MODELS_DIR.exists() else HOME))
            data["disk_free_gb"] = round(st.f_bavail * st.f_frsize / 1e9, 1)
        except OSError:
            pass
        # The h3 serve process itself: RSS is a Linux-style KB value on macOS ps.
        try:
            psout = _run(["ps", "-axo", "pid=,%cpu=,rss=,command="], timeout=3).stdout
            for line in psout.splitlines():
                parts = line.strip().split(None, 3)
                if len(parts) == 4 and parts[3].startswith("h3 serve"):
                    data["h3_pid"] = int(parts[0])
                    data["h3_cpu_pct"] = float(parts[1])
                    data["h3_rss_gb"] = round(float(parts[2]) / 1048576, 2)
                    break
        except Exception:
            pass
        data["ok"] = "cpu_pct" in data
    except Exception as exc:
        data["error"] = str(exc)
    with _LOCK:
        _HOST = data


def _sampler():
    while True:
        t0 = time.time()
        try:
            _sample_host()
        except Exception:
            pass
        time.sleep(max(0.1, 1.1 - (time.time() - t0)))


def start_sampler():
    global _STARTED
    if _STARTED:
        return
    _STARTED = True
    threading.Thread(target=_sampler, name="h3-host-sampler", daemon=True).start()


def host_snapshot():
    start_sampler()
    # First call: wait for the initial top sample (top itself takes about 1 s).
    for _ in range(30):
        with _LOCK:
            snap = dict(_HOST)
        if snap.get("ok") or snap.get("error"):
            return snap
        time.sleep(0.1)
    return snap


def _catalog():
    env = os.environ.copy()
    env["PATH"] = str(HOME / ".local/bin") + ":" + env.get("PATH", "")
    for key in list(env):
        if key.lower() in ("http_proxy", "https_proxy", "all_proxy"):
            env.pop(key, None)
    out = _run([H3_BIN, "models"], timeout=15, env=env).stdout
    models = []
    pat = re.compile(r"^\s{2}(\S+)\s{2,}(.+?)\s{2,}([\d.]+) GB\s+(.+?)\s*$")
    for line in out.splitlines():
        m = pat.match(line)
        if not m:
            continue
        mid, title, size_gb, status = m.groups()
        if status == "downloaded":
            state = "ready"
        elif status.startswith("not downloaded"):
            state = "missing"
        elif "quantize" in status:
            state = "local"
        else:
            state = status
        if state == "local":
            command = f"h3 quantize --model {'h3' if mid == 'h3-int4' else 'fasth3'}"
        elif state == "missing" and mid not in DOWNLOADS:
            command = f"h3 download {mid}"
        elif mid == "h3":
            command = "h3 serve --model h3 --lora flashgen-4step --addr 127.0.0.1:8188"
        else:
            command = f"h3 serve --model {mid} --addr 127.0.0.1:8188"
        models.append({
            "id": mid, "title": title, "size_gb": float(size_gb), "state": state,
            "active": mid == "h3",
            "can_download": mid in DOWNLOADS or state == "ready",
            "download_supported": mid in DOWNLOADS,
            "command": command,
        })
    # The reference DiT is an optional runtime sibling of the base h3 model.
    ref = DOWNLOADS["h3-ref2va"]
    ref_ok = (MODELS_DIR / ref["dest"]).is_file()
    models.append({
        "id": "h3-ref2va", "title": "Ref2VA 参考图 / 参考视频主模型（可选）",
        "size_gb": round(ref["size"] / 1e9, 1), "state": "ready" if ref_ok else "missing",
        "active": False, "can_download": True, "download_supported": True, "optional": True,
        "command": None,
    })
    extras = []
    turbo = DOWNLOADS["--turbo"]
    turbo_ok = (MODELS_DIR / turbo["dest"]).is_file()
    extras.append({
        "id": "--turbo", "title": "Turbo 3 步附加包（Taomate-3step LoRA）",
        "size_gb": round(turbo["size"] / 1e9, 2), "state": "ready" if turbo_ok else "missing",
        "can_download": True, "download_supported": True, "command": "h3 generate --turbo --model h3",
    })
    return {"models": models, "extras": extras}


def models_payload():
    cat = _catalog()
    return {"ok": True, "ts": time.time(), "models_dir": str(MODELS_DIR), **cat, "job": _job_snapshot()}


def _job_snapshot():
    with _JOB_LOCK:
        snap = dict(_JOB)
        cur = snap.get("current")
        if snap.get("state") == "running" and cur in DOWNLOADS:
            cfg = DOWNLOADS[cur]
            part = MODELS_DIR / (cfg["dest"] + ".part")
            try:
                snap["bytes_done"] = part.stat().st_size
                snap["bytes_total"] = cfg["size"]
                snap["percent"] = min(100, round(snap["bytes_done"] / cfg["size"] * 100, 2))
            except OSError:
                snap["bytes_done"] = 0
                snap["bytes_total"] = cfg["size"]
                snap["percent"] = 0.0
        return snap


def _set_job(**kw):
    with _JOB_LOCK:
        _JOB.update(kw)


def _download_one(item):
    cfg = DOWNLOADS[item]
    dest = MODELS_DIR / cfg["dest"]
    part = Path(str(dest) + ".part")
    if dest.is_file() and dest.stat().st_size == cfg["size"]:
        return True, "已存在完整文件"
    dest.parent.mkdir(parents=True, exist_ok=True)
    url = "https://modelscope.cn/api/v1/models/{}/repo?Revision=master&FilePath={}".format(
        quote(cfg["repo"], safe="/"), quote(cfg["remote"], safe=""))
    env = os.environ.copy()
    for key in list(env):
        if key.lower() in ("http_proxy", "https_proxy", "all_proxy"):
            env.pop(key, None)
    # curl resumes an existing .part from the direct ModelScope CDN.
    cmd = ["curl", "-fL", "-sS", "-C", "-", "--connect-timeout", "15", "--speed-time", "90",
           "--speed-limit", "10000", "--max-time", "7200", "-A", "Mozilla/5.0", "-o", str(part), url]
    r = _run(cmd, timeout=7300, env=env)
    if r.returncode != 0:
        return False, (r.stderr or "curl failed").strip()[-300:]
    size = part.stat().st_size if part.exists() else -1
    if size != cfg["size"]:
        return False, f"文件大小不符：{size}，应为 {cfg['size']}"
    os.replace(part, dest)
    return True, "下载完成"


def _run_job(items):
    errors = []
    try:
        for idx, item in enumerate(items):
            _set_job(current=item, message=(
                "正在从 ModelScope 直连下载 " + (DOWNLOADS[item]["dest"].split("/")[-1])
            ))
            ok, msg = _download_one(item)
            if not ok:
                errors.append({"item": item, "error": msg})
            _set_job(done=idx + 1)
        if errors:
            _set_job(state="failed", error=errors[0]["error"], message="部分下载失败：" + errors[0]["error"])
        else:
            _set_job(state="done", message="所选模型已下载完成；重启 h3 并指定模型即可切换")
    except Exception as exc:
        _set_job(state="failed", error=str(exc), message="下载异常：" + str(exc))


def start_download(items):
    if not isinstance(items, list) or not items:
        return 400, {"ok": False, "error": "没有选择要下载的模型"}
    unknown = [x for x in items if x not in DOWNLOADS]
    if unknown:
        return 400, {"ok": False, "error": "这些项目没有可用的直连镜像：" + ", ".join(unknown)}
    items = list(dict.fromkeys(items))
    with _JOB_LOCK:
        if _JOB["state"] == "running":
            return 409, {"ok": False, "error": "已有下载任务在运行", "job": dict(_JOB)}
        _JOB.update({"state": "running", "items": items, "current": items[0], "done": 0,
                     "total": len(items), "error": None, "message": "准备下载", "started": time.time()})
    threading.Thread(target=_run_job, args=(items,), name="h3-model-download", daemon=True).start()
    return 202, {"ok": True, "job": _job_snapshot()}
