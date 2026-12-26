#!/bin/bash
# 启动 h3 中文皮肤代理（不修改原 h3）。上游 h3 serve 默认在 8188。
set -euo pipefail
# 解析符号链接：允许从 ~/.local/bin/h3-zh-skin 启动，同时仍找到项目内皮肤文件。
SOURCE="${BASH_SOURCE[0]}"
while [ -L "$SOURCE" ]; do
  DIR="$(cd -P "$(dirname "$SOURCE")" && pwd)"
  SOURCE="$(readlink "$SOURCE")"
  [[ "$SOURCE" != /* ]] && SOURCE="$DIR/$SOURCE"
done
ROOT="$(cd -P "$(dirname "$SOURCE")" && pwd)"
export PATH="$HOME/.local/bin:$PATH"
UPSTREAM="${H3_SKIN_UPSTREAM_PORT:-8188}"
if ! curl -fsS --noproxy '*' --max-time 2 "http://127.0.0.1:${UPSTREAM}/v1/info" >/dev/null 2>&1; then
  echo "未检测到 h3 上游（127.0.0.1:${UPSTREAM}）。请先启动：" >&2
  echo "  h3 serve --model h3 --lora flashgen-4step --addr 127.0.0.1:${UPSTREAM}" >&2
  exit 1
fi
exec python3 -u "$ROOT/proxy.py" --listen-port "${H3_SKIN_PORT:-8189}" --upstream-port "$UPSTREAM" "$@"
