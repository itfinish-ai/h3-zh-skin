#!/usr/bin/env python3
"""h3-zh-skin: non-invasive localization/theme proxy for h3-rs-mlx Web Studio.

Open http://127.0.0.1:8189/ instead of :8188. All API calls, uploads, generated
media and docs are forwarded byte-for-byte to the original h3 server. Only the
HTML entry page receives two extra tags (theme.css + skin.js).
"""
from __future__ import annotations

import argparse
import http.client
import json
import os
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))
import hud
HOP_BY_HOP = {
    "connection", "keep-alive", "proxy-authenticate", "proxy-authorization",
    "te", "trailers", "transfer-encoding", "upgrade", "content-length",
}
INJECT = (
    b'    <link rel="stylesheet" href="/__h3skin/theme.css" />\n'
    b'    <script src="/__h3skin/skin.js"></script>\n'
    b'    <script src="/__h3skin/hud.js"></script>\n'
)


class SkinHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.0"
    server_version = "h3-zh-skin/1.0"
    upstream_host = "127.0.0.1"
    upstream_port = 8188

    def log_message(self, fmt, *args):
        # Keep the proxied API quiet; log only local skin requests and errors.
        if self.path.startswith("/__h3skin/"):
            sys.stderr.write("[h3-zh-skin] %s %s\n" % (self.command, self.path))

    def do_GET(self):
        if self._serve_skin():
            return
        self._proxy()

    def do_HEAD(self):
        if self._serve_skin(head=True):
            return
        self._proxy()

    def do_POST(self):
        if urlsplit(self.path).path.startswith("/__h3skin/api/"):
            self._skin_post()
            return
        self._proxy()

    def do_PUT(self):
        self._proxy()

    def do_PATCH(self):
        self._proxy()

    def do_DELETE(self):
        self._proxy()

    def do_OPTIONS(self):
        self._proxy()

    def _serve_skin(self, head=False):
        path = urlsplit(self.path).path
        if path == "/__h3skin/api/host":
            self._send_json(200, hud.host_snapshot(), head=head)
            return True
        if path == "/__h3skin/api/models":
            self._send_json(200, hud.models_payload(), head=head)
            return True
        files = {
            "/__h3skin/skin.js": ("skin.js", "text/javascript; charset=utf-8"),
            "/__h3skin/hud.js": ("hud.js", "text/javascript; charset=utf-8"),
            "/__h3skin/theme.css": ("theme.css", "text/css; charset=utf-8"),
            "/__h3skin/health": (None, "application/json; charset=utf-8"),
        }
        if path not in files:
            return False
        name, ctype = files[path]
        if name is None:
            data = b'{"ok":true,"skin":"qingci-v1"}\n'
        else:
            try:
                data = (ROOT / name).read_bytes()
            except OSError as exc:
                self.send_error(500, f"skin file missing: {exc}")
                return True
        self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("Connection", "close")
        self.end_headers()
        if not head:
            self.wfile.write(data)
        self.close_connection = True
        return True

    def _send_json(self, status, obj, head=False):
        data = (json.dumps(obj, ensure_ascii=False) + "\n").encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("Connection", "close")
        self.end_headers()
        if not head:
            self.wfile.write(data)
        self.close_connection = True

    def _skin_post(self):
        path = urlsplit(self.path).path
        try:
            length = int(self.headers.get("Content-Length") or 0)
            body = json.loads(self.rfile.read(length).decode("utf-8") or "{}")
        except Exception as exc:
            self._send_json(400, {"ok": False, "error": f"无效 JSON：{exc}"})
            return
        if path == "/__h3skin/api/models/download":
            status, obj = hud.start_download(body.get("items"))
            self._send_json(status, obj)
            return
        self._send_json(404, {"ok": False, "error": "unknown skin API"})

    def _proxy(self):
        path = self.path
        url_path = urlsplit(path).path
        length = self.headers.get("Content-Length")
        body = self.rfile.read(int(length)) if length else None
        if self.headers.get("Transfer-Encoding", "").lower() == "chunked":
            # h3 UI uses fetch() with Content-Length, but support chunked uploads too.
            chunks = []
            while True:
                line = self.rfile.readline().strip()
                size = int(line.split(b";", 1)[0], 16)
                if size == 0:
                    self.rfile.readline()
                    break
                chunks.append(self.rfile.read(size))
                self.rfile.read(2)
                body = b"".join(chunks)
        headers = {}
        for key, value in self.headers.items():
            if key.lower() in HOP_BY_HOP or key.lower() in {"host", "accept-encoding", "origin", "referer"}:
                continue
            headers[key] = value
        headers["Host"] = f"{self.upstream_host}:{self.upstream_port}"
        headers["Accept-Encoding"] = "identity"
        headers["Connection"] = "close"
        try:
            conn = http.client.HTTPConnection(self.upstream_host, self.upstream_port, timeout=120)
            conn.request(self.command, path, body=body, headers=headers)
            resp = conn.getresponse()
            ctype = (resp.getheader("Content-Type") or "").lower()
            is_entry = (
                self.command == "GET" and resp.status == 200 and
                url_path in ("/", "/index.html") and "text/html" in ctype
            )
            if is_entry:
                raw = resp.read()
                marker = b"</head>"
                if marker in raw:
                    raw = raw.replace(marker, INJECT + marker, 1)
                self.send_response(resp.status, resp.reason)
                for key, value in resp.getheaders():
                    if key.lower() in HOP_BY_HOP or key.lower() == "content-encoding":
                        continue
                    self.send_header(key, value)
                self.send_header("Content-Length", str(len(raw)))
                self.send_header("Connection", "close")
                self.end_headers()
                self.wfile.write(raw)
            else:
                self.send_response(resp.status, resp.reason)
                for key, value in resp.getheaders():
                    if key.lower() in HOP_BY_HOP:
                        continue
                    self.send_header(key, value)
                self.send_header("Connection", "close")
                self.end_headers()
                if self.command != "HEAD" and resp.status not in (204, 304):
                    while True:
                        chunk = resp.read(64 * 1024)
                        if not chunk:
                            break
                        self.wfile.write(chunk)
            conn.close()
        except (BrokenPipeError, ConnectionResetError):
            pass
        except Exception as exc:  # upstream offline or malformed client request
            try:
                msg = f"h3 Web Studio 上游未运行或请求失败：{exc}\n先启动 h3 serve --addr 127.0.0.1:{self.upstream_port}".encode("utf-8")
                self.send_response(502)
                self.send_header("Content-Type", "text/plain; charset=utf-8")
                self.send_header("Content-Length", str(len(msg)))
                self.end_headers()
                self.wfile.write(msg)
            except Exception:
                pass
        finally:
            self.close_connection = True


def main():
    ap = argparse.ArgumentParser(description="h3 中文皮肤 · 青瓷版代理（不修改原始 h3）")
    ap.add_argument("--listen-host", default="127.0.0.1")
    ap.add_argument("--listen-port", type=int, default=8189)
    ap.add_argument("--upstream-host", default="127.0.0.1")
    ap.add_argument("--upstream-port", type=int, default=8188)
    ap.add_argument("--check", action="store_true", help="只检查皮肤文件与代理配置，不启动")
    args = ap.parse_args()
    for name in ("skin.js", "hud.js", "theme.css", "proxy.py", "hud.py"):
        if not (ROOT / name).is_file():
            raise SystemExit(f"缺少皮肤文件：{ROOT / name}")
    if args.check:
        print(f"OK: skin files in {ROOT}; proxy {args.listen_host}:{args.listen_port} → h3 {args.upstream_host}:{args.upstream_port}")
        return
    SkinHandler.upstream_host = args.upstream_host
    SkinHandler.upstream_port = args.upstream_port
    server = ThreadingHTTPServer((args.listen_host, args.listen_port), SkinHandler)
    server.daemon_threads = True
    print(f"h3 中文皮肤 · 青瓷版已启动：http://{args.listen_host}:{args.listen_port}/", flush=True)
    print(f"原始 h3：http://{args.upstream_host}:{args.upstream_port}/（不修改）", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\\n皮肤代理已停止", flush=True)
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
