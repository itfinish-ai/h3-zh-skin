/* 青瓷 HUD v1.1 — Tela-style host telemetry + ModelScope model download dock.
 * Mounted by proxy.py alongside skin.js. All data is local (127.0.0.1).
 */
(() => {
  "use strict";
  if (window.__H3_QINGCI_HUD__) return;
  window.__H3_QINGCI_HUD__ = "1.1";

  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, Number(v) || 0));
  const gib = (v) => v == null ? "—" : Number(v).toFixed(2);
  const fmtBytes = (n) => {
    n = Number(n) || 0;
    if (n >= 1e9) return (n / 1e9).toFixed(2) + " GB";
    if (n >= 1e6) return (n / 1e6).toFixed(1) + " MB";
    return Math.round(n / 1e3) + " KB";
  };
  const bar = (pct, n = 16, cls = "cpu") => {
    const k = Math.round(clamp(pct) / 100 * n);
    return `<span class="h3-hud-meter ${cls}">${"▰".repeat(k)}<span class="dim">${"▱".repeat(n - k)}</span></span>`;
  };
  const SPARK = "▁▂▃▄▅▆▇█";
  const spark = (arr, min, max) => {
    if (!arr || arr.length < 2) return "·".repeat(40);
    const lo = min == null ? Math.min(...arr) : min;
    const hi = max == null ? Math.max(...arr) : max;
    const line = arr.map((v) => SPARK[Math.round(clamp((v - lo) / Math.max(hi - lo, 0.001)) * (SPARK.length - 1))]).join("");
    return "·".repeat(Math.max(0, 44 - line.length)) + line;
  };

  let currentPanel = null;
  let hostData = null;
  let infoData = null;
  let hostHist = [];
  let memHist = [];
  let modelData = null;
  let modelsBusy = false;
  let hostBusy = false;
  let installed = false;
  let modelsTimer = null;
  const selectedModels = new Set();

  async function getJSON(url) {
    const r = await fetch(url, { cache: "no-store" });
    if (!r.ok) throw new Error("HTTP " + r.status);
    return r.json();
  }

  function installDom() {
    if (installed || !document.body) return;
    installed = true;

    // ---- header launchers -------------------------------------------------
    const header = $("header");
    if (header) {
      let box = $("#h3-hud-launchers");
      if (!box) {
        box = document.createElement("div");
        box.id = "h3-hud-launchers";
        box.className = "h3-hud-launchers";
        box.innerHTML =
          '<button type="button" class="h3-hud-launch" data-h3hud-open="monitor" title="打开 Tela 风格 CPU / 内存监视 HUD"><span class="h3-hud-launch-glyph">▦</span><span class="h3-hud-live-mini">HUD</span></button>' +
          '<button type="button" class="h3-hud-launch" data-h3hud-open="models" title="打开模型下载与选择窗口"><span class="h3-hud-launch-glyph">◇</span><span>模型</span></button>';
        const anchor = $("#h3-zh-skin-badge") || header.querySelector('a[href="/docs"]');
        if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(box, anchor);
        else header.appendChild(box);
      }
    }

    // ---- Tela monitor -----------------------------------------------------
    const mon = document.createElement("aside");
    mon.id = "h3-hud-monitor";
    mon.className = "h3-tela-window";
    mon.setAttribute("role", "dialog");
    mon.setAttribute("aria-label", "CPU 与内存占用监视 HUD");
    mon.setAttribute("aria-hidden", "true");
    mon.innerHTML = [
      '<div class="h3-tela-bar">',
      '  <div class="h3-tela-dots"><button type="button" class="h3-tela-dot" data-h3hud-close="monitor" title="关闭监视窗口" aria-label="关闭监视窗口"></button><span class="h3-tela-dot"></span><span class="h3-tela-dot"></span></div>',
      '  <div class="h3-tela-title">h3 · monitor — 青瓷 HUD</div><div class="h3-tela-bar-spacer"></div>',
      "</div>",
      '<div class="h3-tela-body">',
      '  <div class="h3-tela-hero"><div class="h3-tela-glyph">H</div><div><div class="h3-tela-hero-title"><b>qingci · h3 hud</b> <span id="h3-hud-online">在线</span></div><div class="h3-tela-hero-sub">TELA-STYLE TELEMETRY · 本机直读</div></div></div>',
      '  <div class="h3-tela-kv" id="h3-hud-kv"><div class="h3-tela-key">host</div><div class="h3-tela-val">正在采样…</div></div>',
      '  <div class="h3-tela-traces"><span class="h3-tela-key">cpu trace</span><span class="h3-tela-trace cpu" id="h3-hud-cpu-trace"></span><span class="h3-tela-key">mem trace</span><span class="h3-tela-trace mem" id="h3-hud-mem-trace"></span></div>',
      '  <div class="h3-tela-foot"><span><i class="h3-tela-led" id="h3-hud-led"></i><span id="h3-hud-stamp">采样中…</span></span><span>1 s poll · loopback</span></div>',
      "</div>"
    ].join("");
    document.body.appendChild(mon);

    // ---- model download / selection dock ---------------------------------
    const dock = document.createElement("section");
    dock.id = "h3-hud-models";
    dock.className = "h3-tela-window";
    dock.setAttribute("role", "dialog");
    dock.setAttribute("aria-label", "模型下载与选择窗口");
    dock.setAttribute("aria-hidden", "true");
    dock.innerHTML = [
      '<div class="h3-tela-bar">',
      '  <div class="h3-tela-dots"><button type="button" class="h3-tela-dot" data-h3hud-close="models" title="关闭模型窗口" aria-label="关闭模型窗口"></button><span class="h3-tela-dot"></span><span class="h3-tela-dot"></span></div>',
      '  <div class="h3-tela-title">models · 模型仓库 — 青瓷 HUD</div><div class="h3-tela-bar-spacer"></div>',
      "</div>",
      '<div class="h3-tela-body" style="min-height:0">',
      '  <div class="h3-models-topline"><div class="h3-models-heading">◇ model dock <span id="h3-models-version"></span></div><div class="h3-models-cache" id="h3-models-cache">读取缓存目录…</div></div>',
      '  <div class="h3-models-section-title">运行模型 / MINIMAX H3 FAMILY</div>',
      '  <div class="h3-model-list" id="h3-models-list"><div class="h3-model-row"><span class="h3-model-mark">…</span><div class="h3-model-name">正在读取 h3 models…</div></div></div>',
      '  <div class="h3-models-section-title">附加组件 / OPTIONAL PACKS</div>',
      '  <div class="h3-model-list" id="h3-models-extras"></div>',
      "</div>",
      '<div class="h3-models-footer" style="padding:10px 17px 14px">',
      '  <div class="h3-models-jobline"><span id="h3-models-jobtext">未选择时不会下载 · 直连 ModelScope CDN</span><span id="h3-models-jobpct"></span></div>',
      '  <div class="h3-models-progress"><i id="h3-models-bar"></i></div>',
      '  <div class="h3-models-buttons"><button type="button" class="h3-hud-btn" id="h3-models-refresh" title="重新扫描模型目录">↻ 刷新</button><button type="button" class="h3-hud-btn primary" id="h3-models-download" disabled>⇩ 下载所选 (0)</button></div>',
      '  <div class="h3-models-toast" id="h3-models-toast"></div>',
      "</div>"
    ].join("");
    document.body.appendChild(dock);

    // ---- events -----------------------------------------------------------
    document.addEventListener("click", (event) => {
      const el = event.target instanceof Element ? event.target : null;
      if (!el) return;
      const opener = el.closest("[data-h3hud-open]");
      if (opener) { togglePanel(opener.dataset.h3hudOpen); return; }
      const closer = el.closest("[data-h3hud-close]");
      if (closer) { togglePanel(null); return; }
      const cmd = el.closest("button[data-h3-copy-cmd]");
      if (cmd) { copyCommand(cmd.dataset.h3CopyCmd); return; }
      if (el.closest("#h3-models-refresh")) { refreshModels(true); return; }
      if (el.closest("#h3-models-download")) { startDownload(); return; }
    });
    document.addEventListener("change", (event) => {
      const t = event.target;
      if (t && t.matches && t.matches('input[data-h3-model-pick]')) {
        const id = t.dataset.h3ModelPick;
        if (t.checked) selectedModels.add(id); else selectedModels.delete(id);
        updateDownloadButton();
      }
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && currentPanel) togglePanel(null);
    });
  }

  function getSelected() {
    return new Set(selectedModels);
  }

  function updateDownloadButton() {
    const btn = $("#h3-models-download");
    if (!btn) return;
    const n = getSelected().size;
    const running = modelData && modelData.job && modelData.job.state === "running";
    btn.disabled = n === 0 || !!running;
    btn.textContent = running ? "⇩ 下载中…" : `⇩ 下载所选 (${n})`;
  }

  function togglePanel(which) {
    installDom();
    currentPanel = currentPanel === which ? null : which;
    for (const name of ["monitor", "models"]) {
      const win = $("#h3-hud-" + name);
      if (win) {
        const on = currentPanel === name;
        win.classList.toggle("h3-open", on);
        win.setAttribute("aria-hidden", on ? "false" : "true");
      }
      const btn = $(`[data-h3hud-open="${name}"]`);
      if (btn) btn.classList.toggle("h3-active", currentPanel === name);
    }
    if (currentPanel === "monitor") refreshHost();
    if (currentPanel === "models") refreshModels(true);
    clearInterval(modelsTimer);
    modelsTimer = null;
    if (currentPanel === "models") {
      modelsTimer = setInterval(() => { if (currentPanel === "models") refreshModels(false); }, 1500);
    }
  }

  function renderMonitor() {
    const win = $("#h3-hud-monitor");
    if (!win) return;
    const h = hostData || {};
    const i = infoData || {};
    const kv = $("#h3-hud-kv");
    const online = h.ok === true && !h.error && i.model;
    const onlineEl = $("#h3-hud-online");
    const led = $("#h3-hud-led");
    if (onlineEl) {
      onlineEl.textContent = online ? "在线" : "离线";
      onlineEl.style.color = online ? "var(--hud-green)" : "var(--hud-pink)";
    }
    if (led) led.classList.toggle("offline", !online);
    if (onlineEl) {
      // A small green state dot in the hero heading.
      onlineEl.style.fontSize = "10px";
      onlineEl.style.fontWeight = "600";
    }
    if (h.error) {
      kv.innerHTML = '<div class="h3-tela-key">host</div><div class="h3-tela-val">采样失败：' + esc(h.error) + "</div>";
      return;
    }

    const cpu = clamp(h.cpu_pct);
    const memPct = clamp(h.memory_pct);
    const mlxActive = i.mlx_active_gb;
    const mlxLimit = i.mlx_limit_gb || 27;
    const mlxPct = mlxActive == null ? 0 : clamp(mlxActive / mlxLimit * 100);
    const rows = [];
    rows.push(`<div class="h3-tela-key">host</div><div class="h3-tela-val">${esc(h.chip || "Mac")} · ${esc(h.cores || "?")} 核 · load ${h.load1 == null ? "—" : Number(h.load1).toFixed(2)}</div>`);
    rows.push(`<div class="h3-tela-key">cpu</div><div class="h3-tela-val">${bar(cpu, 16, "cpu")} <b class="h3-hud-accent">${cpu.toFixed(1)}%</b> <span class="h3-hud-soft">user ${h.cpu_user_pct == null ? "—" : Number(h.cpu_user_pct).toFixed(1)} · sys ${h.cpu_sys_pct == null ? "—" : Number(h.cpu_sys_pct).toFixed(1)}</span></div>`);
    rows.push(`<div class="h3-tela-key">memory</div><div class="h3-tela-val">${bar(memPct, 16, "mem")} <b class="h3-hud-warm">${memPct.toFixed(1)}%</b> <span class="h3-hud-soft">${h.memory_used_gb == null ? "—" : Number(h.memory_used_gb).toFixed(1)} / ${h.memory_total_gb == null ? "—" : Number(h.memory_total_gb).toFixed(1)} GiB</span></div>`);
    rows.push(`<div class="h3-tela-key">mlx</div><div class="h3-tela-val">${bar(mlxPct, 16, "mlx")} <b class="h3-hud-accent">${gib(mlxActive)} / ${gib(mlxLimit)} GiB</b> <span class="h3-hud-soft">峰值 ${gib(i.mlx_peak_gb)} GiB</span></div>`);
    rows.push(`<div class="h3-tela-key">disk</div><div class="h3-tela-val"><span class="h3-hud-soft">模型缓存可用</span> <b class="h3-hud-accent">${h.disk_free_gb == null ? "—" : Number(h.disk_free_gb).toFixed(1)} GiB</b> <span class="h3-hud-soft">· 模型 ${esc(i.model || "—")}</span></div>`);
    rows.push(`<div class="h3-tela-key">swap</div><div class="h3-tela-val"><span class="h3-hud-soft">已用</span> ${h.swap_used_gb == null ? "—" : Number(h.swap_used_gb).toFixed(2)} GiB</div>`);
    if (h.h3_pid) rows.push(`<div class="h3-tela-key">h3 proc</div><div class="h3-tela-val"><span class="h3-hud-soft">pid</span> ${h.h3_pid} · <span class="h3-hud-soft">RSS</span> ${gib(h.h3_rss_gb)} GiB · <span class="h3-hud-soft">CPU</span> ${Number(h.h3_cpu_pct || 0).toFixed(1)}%</div>`);
    kv.innerHTML = rows.join("");
    const cTrace = $("#h3-hud-cpu-trace");
    const mTrace = $("#h3-hud-mem-trace");
    if (cTrace) cTrace.textContent = spark(hostHist.slice(-44), 0, 100);
    if (mTrace) mTrace.textContent = spark(memHist.slice(-44), 0, 100);
    const stamp = $("#h3-hud-stamp");
    if (stamp) stamp.textContent = "采样于 " + new Date((h.ts || Date.now() / 1000) * 1000).toLocaleTimeString("zh-CN", { hour12: false });
    const mini = $('[data-h3hud-open="monitor"] .h3-hud-live-mini');
    if (mini) mini.textContent = `${Math.round(cpu)}% · ${Math.round(memPct)}%`;
  }

  async function refreshHost() {
    if (hostBusy) return;
    hostBusy = true;
    try {
      const [h, i] = await Promise.all([
        getJSON("/__h3skin/api/host"),
        getJSON("/v1/info").catch(() => null)
      ]);
      hostData = h;
      if (i) infoData = i;
      if (h.ok && h.cpu_pct != null) {
        hostHist.push(clamp(h.cpu_pct));
        memHist.push(clamp(h.memory_pct));
        if (hostHist.length > 64) hostHist.shift();
        if (memHist.length > 64) memHist.shift();
      }
    } catch (err) {
      hostData = { ok: false, error: String(err.message || err) };
    } finally {
      hostBusy = false;
    }
    if (currentPanel === "monitor") renderMonitor();
    else {
      // Keep the launcher mini readout live even while the window is closed.
      const h = hostData || {};
      const mini = $('[data-h3hud-open="monitor"] .h3-hud-live-mini');
      const btn = $('[data-h3hud-open="monitor"]');
      if (mini && h.ok && h.cpu_pct != null) mini.textContent = `${Math.round(h.cpu_pct)}% · ${Math.round(h.memory_pct)}%`;
      if (btn) btn.title = h.ok ? `CPU ${Number(h.cpu_pct).toFixed(1)}% · 内存 ${Number(h.memory_pct).toFixed(1)}% — 点击打开 Tela 风格监视 HUD` : "打开 Tela 风格 CPU / 内存监视 HUD";
    }
  }

  function modelRow(item, extra = false) {
    const active = !extra && infoData && infoData.model === item.id;
    const supported = item.download_supported;
    const missing = item.state === "missing";
    let mark;
    if (active) mark = '<span class="h3-model-mark" title="当前运行">●</span>';
    else if (item.state === "ready") mark = '<span class="h3-model-mark" style="color:var(--hud-green)">◆</span>';
    else if (missing && supported) mark = `<input type="checkbox" data-h3-model-pick="${esc(item.id)}" title="选择下载 ${esc(item.id)}">`;
    else mark = '<span class="h3-model-mark">·</span>';

    let badge;
    if (active) badge = '<span class="h3-model-badge active">当前运行</span>';
    else if (item.state === "ready") badge = '<span class="h3-model-badge ready">已就绪</span>';
    else if (item.state === "local") badge = '<span class="h3-model-badge local">本地量化</span>';
    else if (!supported) badge = '<span class="h3-model-badge nodl">无直连镜像</span>';
    else badge = '<span class="h3-model-badge missing">可下载</span>';

    let note = "";
    if (item.state === "local") note = '<span class="h3-model-note">需本地执行 h3 quantize</span>';
    else if (missing && !supported) note = '<span class="h3-model-note">请在终端执行 h3 download ' + esc(item.id) + "</span>";
    else if (item.optional) note = '<span class="h3-model-note">参考素材模式按需加载</span>';

    let cmd = "";
    if (item.command) {
      cmd = `<button type="button" class="h3-model-cmd" data-h3-copy-cmd="${esc(item.command)}" title="复制此命令">复制命令</button>`;
    }
    return [
      `<div class="h3-model-row${active ? " h3-model-active" : ""}${missing ? " h3-model-missing" : ""}">`,
      mark,
      '<div class="h3-model-info">',
      `  <div class="h3-model-name"><span>${esc(item.id)}</span>${badge}</div>`,
      `  <div class="h3-model-title">${esc(item.title)}</div>`,
      `  <div class="h3-model-meta"><span class="h3-model-size">${Number(item.size_gb).toFixed(1)} GB</span>${note}${cmd}</div>`,
      "</div>",
      '<div class="h3-model-mark" style="padding-top:5px;color:var(--hud-dim)">›</div>',
      "</div>"
    ].join("");
  }

  function renderModels() {
    if (!modelData) return;
    const list = $("#h3-models-list");
    const extras = $("#h3-models-extras");
    if (list) list.innerHTML = modelData.models.map((m) => modelRow(m)).join("");
    if (extras) extras.innerHTML = modelData.extras.map((m) => modelRow(m, true)).join("");
    const ver = $("#h3-models-version");
    if (ver) ver.textContent = `· h3-rs-mlx ${infoData && infoData.version ? "v" + infoData.version : ""}`;
    const cache = $("#h3-models-cache");
    if (cache) cache.textContent = modelData.models_dir + " · 直连下载";
    // Keep checkbox selection in sync after re-render; only missing supported rows exist.
    const valid = new Set([...modelData.models, ...modelData.extras].filter((m) => m.state === "missing" && m.download_supported).map((m) => m.id));
    for (const id of [...selectedModels]) if (!valid.has(id)) selectedModels.delete(id);
    document.querySelectorAll('input[data-h3-model-pick]').forEach((cb) => {
      cb.checked = selectedModels.has(cb.dataset.h3ModelPick);
    });
    const job = modelData.job || {};
    const text = $("#h3-models-jobtext");
    const pct = $("#h3-models-jobpct");
    const prog = $("#h3-models-bar");
    if (text) text.textContent = job.message || "未选择时不会下载 · 直连 ModelScope CDN";
    if (job.state === "running") {
      const p = Number(job.percent || 0);
      if (pct) pct.textContent = `${p.toFixed(1)}% · ${fmtBytes(job.bytes_done)} / ${fmtBytes(job.bytes_total)}`;
      if (prog) { prog.style.width = p + "%"; prog.style.background = "linear-gradient(90deg, var(--hud-cyan), var(--hud-amber))"; }
    } else if (job.state === "done") {
      if (pct) pct.textContent = "✓ 完成";
      if (prog) { prog.style.width = "100%"; prog.style.background = "var(--hud-green)"; }
    } else if (job.state === "failed") {
      if (pct) pct.textContent = "× 失败";
      if (prog) { prog.style.width = "100%"; prog.style.background = "var(--hud-pink)"; }
    } else {
      if (pct) pct.textContent = "";
      if (prog) prog.style.width = "0%";
    }
    updateDownloadButton();
  }

  async function refreshModels(showToastOnError) {
    if (modelsBusy) return;
    modelsBusy = true;
    try {
      if (!infoData) infoData = await getJSON("/v1/info").catch(() => null);
      modelData = await getJSON("/__h3skin/api/models");
      if (currentPanel === "models") renderModels();
      if (!infoData) refreshHost();
    } catch (err) {
      if (showToastOnError) toast("读取模型列表失败：" + String(err.message || err));
    } finally {
      modelsBusy = false;
    }
  }

  let toastTimer = null;
  function toast(msg) {
    const el = $("#h3-models-toast");
    if (!el) return;
    el.textContent = msg;
    el.style.color = msg.includes("失败") ? "var(--hud-pink)" : "var(--hud-cyan)";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.textContent = ""; }, 5200);
  }

  async function copyCommand(cmd) {
    try {
      await navigator.clipboard.writeText(cmd);
      toast("已复制：" + cmd);
    } catch (_) {
      try {
        const ta = document.createElement("textarea");
        ta.value = cmd;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
        toast("已复制：" + cmd);
      } catch (e) {
        toast("命令：" + cmd);
      }
    }
  }

  async function startDownload() {
    const selected = [...getSelected()];
    if (!selected.length) return;
    const names = selected.join("、");
    if (!window.confirm(`从 ModelScope 直连下载所选模型？\n${names}\n\n下载完成后会直接写入 h3 缓存；不会自动重启当前 h3 服务。`)) return;
    try {
      const r = await fetch("/__h3skin/api/models/download", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ items: selected })
      });
      const j = await r.json();
      if (!r.ok || !j.ok) throw new Error(j.error || ("HTTP " + r.status));
      toast("已开始下载：" + names);
      refreshModels(false);
    } catch (err) {
      toast("下载启动失败：" + String(err.message || err));
    }
  }

  async function boot() {
    installDom();
    // First telemetry sample also fills the header mini readout.
    refreshHost();
    refreshModels(false);
    // Lightweight background heartbeat for the header mini only.
    setInterval(refreshHost, 2000);
    // If the SolidJS header is rebuilt, mount launchers again.
    const mo = new MutationObserver(() => {
      if (document.querySelector("header") && !$("#h3-hud-launchers")) { installed = false; installDom(); }
    });
    mo.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();
})();
