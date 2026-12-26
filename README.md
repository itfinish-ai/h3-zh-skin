# h3 中文皮肤 · 青瓷版

面向 [`samaboon/h3-rs-mlx`](https://github.com/samaboon/h3-rs-mlx) v0.6.2 Web Studio 的非侵入式中文化皮肤。原程序、二进制、模型和生成结果都不修改；皮肤由本地反向代理在浏览器层注入。本项目是非官方社区皮肤，与 h3-rs-mlx / MiniMax 无隶属关系。

![青瓷汉化皮肤预览](preview.png)

## 立即使用

**原生地址（未翻译）：** http://127.0.0.1:8188/
**中文皮肤地址：** http://127.0.0.1:8189/

当前两个服务都已启动。以后需要重启时：

```bash
# 终端 1：原程序（如果尚未运行）
h3 serve --model h3 --lora flashgen-4step --addr 127.0.0.1:8188

# 终端 2：中文皮肤网关
~/.local/bin/h3-zh-skin
```

也可以克隆/下载本项目后直接运行脚本：

```bash
bash ./start.sh

# 可选：安装 `h3-zh-skin` 启动命令
mkdir -p ~/.local/bin
ln -sf "$PWD/start.sh" ~/.local/bin/h3-zh-skin
```

代理默认监听 `127.0.0.1:8189`，上游默认 `127.0.0.1:8188`。可用环境变量 `H3_SKIN_PORT` / `H3_SKIN_UPSTREAM_PORT` 或 `proxy.py --listen-port/--upstream-port` 改动。端口与皮肤文件自检：

```bash
python3 proxy.py --check
```

## 这套皮肤做了什么

- **完整中文界面**：顶栏状态、创作台、参数面板、提示气泡、画稿比例、速度预设、高级采样参数、生成进度、取消/下载按钮、错误与删除确认等。
- **四种工作模式均汉化**：文本、帧图（首帧/尾帧/关键帧）、参考素材（图片/视频/音频）、局部编辑（源视频/蒙版/声音处理/Fun ControlNet/锚点）。
- **示例提示词也变为中文**：点击「雪狐 / 雨夜小提琴 / 暮色海浪 / 咖啡馆」不仅显示中文提示，插入输入框的也是中文提示词。
- **青瓷主题**：墨玉青蓝底色、青瓷绿主色、珊瑚强调色、中文字体栈（PingFang SC / 苹方优先）、更紧凑的步数/标签间距、渐变顶栏、徽标「青瓷汉化」、细滚动条和聚焦光晕。
- **保留技术术语**：`LoRA`、`MLX`、`VAE`、`SVDQuant`、`TeaCache`、`FlashGen`、`INT4`、`FP16`、`Fun ControlNet`、采样器名、模型文件名和数值参数保持原样，避免误译或破坏识别。
- **动态翻译**：MutationObserver 监听 SolidJS 的文本/属性/节点更新，状态机（引擎就绪/渲染中/服务离线）、进度标题、排队长度的数字文案、按钮提示都能实时翻译。
- **非侵入式**：不改 h3 二进制和嵌入资源，不改模型，不拦截生成内容；只转发 HTTP 并在入口 HTML 的 `</head>` 前注入两个本地资源标签。

## 文件

| 文件 | 作用 |
|---|---|
| [`proxy.py`](proxy.py) | Python 标准库反向代理；转发所有 API、上传、下载、文档和产物，仅对入口 HTML 注入皮肤 |
| [`skin.js`](skin.js) | 209 条中文词条、动态文案规则、DOM 翻译观察器、示例提示词点击本地化、原生 confirm 翻译 |
| [`theme.css`](theme.css) | 青瓷主题变量和样式、中文排版、徽标 |
| [`start.sh`](start.sh) | 启动脚本，自动检查 8188 上游是否在线 |
| [`preview.png`](preview.png) | 真实 WebKit 渲染截图（1440×1000 视口，2× Retina） |
| [`README.md`](README.md) | 本说明 |

## 验证记录

通过真实 WebKit（WKWebView）加载皮肤地址验证，而非只做静态字符串替换：

- 入口注入生效：`__h3skin/theme.css`、`__h3skin/skin.js` 均 HTTP 200；原 JS/CSS 正常转发。
- `/v1/info`、上传与生成 API 转发到原 h3；上游仍监听 `127.0.0.1:8188`。
- `document.title = "h3 · 青瓷汉化"`、`html lang="zh-CN"`、`accent = #5fe3cf`、徽标可见（opacity 1）。
- 首页可见文本已全部中文化，仅保留技术名词 `Fun ControlNet`、`API`、`MLX`、`VAE`、`LoRA` 等。
- 依次点击「帧图」「参考素材」「局部编辑」「高级参数」后，四个模式和高级面板均渲染出中文标签与中文提示。
- 真实截图见 `preview.png`。

## 设计说明

- 原版 h3 `h3.ui.v1` 的 localStorage 状态键、接口路径、DOM 结构与事件处理全部保留；只改显示文本/样式与提示词示例点击后的文本。
- 皮肤地址与原生地址并存：喜欢原版或皮肤代理未启动时，仍可直接使用 `http://127.0.0.1:8188/`。
- 若原程序升级后 DOM 标签或文案改变，只需更新 `skin.js` 的 `TXT` 字典；未知新文案会原样显示，不影响功能。
- 该皮肤只做界面中文化与主题定制，不修改模型权重，也不提供任何绕过授权的功能。

## License

本项目代码采用 [MIT License](LICENSE)。h3-rs-mlx、MiniMax H3 及其模型权重遵循各自原有许可证；本仓库不包含原程序二进制或任何模型权重。
