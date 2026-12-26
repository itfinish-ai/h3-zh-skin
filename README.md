# h3 中文皮肤 · 青瓷版（含 Tela 风格 HUD）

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
- **非侵入式**：不改 h3 二进制和嵌入资源，不改模型，不拦截生成内容；只转发 HTTP 并在入口 HTML 的 `</head>` 前注入本地 CSS / JS 标签。

## Tela 风格的 HUD 窗口

参考 [sfumato-ai/tela](https://github.com/sfumato-ai/tela) 的终端 HUD 视觉：近黑终端卡片、等宽字体、小写标签列、点阵/方块仪表与 braille 趋势线，叠加在青瓷 Web Studio 上。

### 1. CPU / 内存占用观察窗口

顶栏新增 **`▦ CPU% · 内存%`** 按钮，实时数字即使窗口关闭也会更新；点击打开监视 HUD，`Esc` 或左上角圆点关闭。

![Tela 风格 CPU 与内存监视 HUD](preview-hud-monitor.png)

窗口内容全部来自真实本机采样，不是演示数据：

- **host**：芯片、CPU 核心数、1/5/15 分钟 load average
- **cpu**：整机利用率、user / sys 分项、多核汇总
- **memory**：已用 / 总统一内存、占用率
- **mlx**：h3 当前 MLX active、配额、历史峰值
- **disk**：模型缓存所在磁盘可用空间
- **swap**：macOS 已用交换空间
- **h3 proc**：`h3 serve` 的 PID、真实 RSS、进程 CPU
- **cpu trace / mem trace**：最近采样历史，初始用 `·` 补齐基线，随时间推进显示方块趋势
- 每约 1 秒采样一次；后端通过 macOS `top` / `ps` / `sysctl` 读取，不依赖 Python 第三方库。

### 2. 模型下载 / 选择窗口

顶栏新增 **`◇ 模型`** 按钮，打开 Tela 风格「模型仓库 / model dock」。

![Tela 风格模型下载选择窗口](preview-model-dock.png)

- 实时读取 `h3 models`：`h3`、`h3-int4`、`h3-image`、`fasth3`、`fasth3-int4`、`singularity`
- 标出 **当前运行 / 已就绪 / 可下载 / 需本地量化 / 无直连镜像**
- **可选下载勾选框**：`fasth3`、`Ref2VA 参考主模型（可选）`、`Turbo 3 步附加包` 可直接走 ModelScope 国内 CDN，不占用代理
- 点击 **⇩ 下载所选** 后后台执行，每 1.5 秒刷新进度条、已下载 GB / 总 GB、成功或失败状态；`.part` 支持断点续传，完成后校验精确字节数再原子改名
- **复制命令**：当前运行行复制完整启动命令（含 `--lora flashgen-4step`）；其他模型复制各自 `h3 serve --model ...`；本地量化项复制 `h3 quantize --model ...`；无直连镜像项复制 `h3 download ...`
- **模型切换的安全边界**：`h3 serve` 将启动时选择的模型常驻内存，没有热切换 API。所以此窗口负责「选择/下载/复制启动命令」，不会在生成过程中擅自终止或重启推理服务；下载完成后按新命令重启即可换模型。

当前有直连镜像的项目：

| 项目 | 来源 | 大小 |
|---|---|---:|
| `fasth3` | ModelScope `FastVideo/FastH3-Omni-Comfy` | 22.21 GB |
| `h3-ref2va` | ModelScope `Comfy-Org/MiniMax-H3` | 20.97 GB |
| `--turbo` Taomate LoRA | ModelScope `Kijai/MiniMax-H3-experimental` | 0.177 GB |

`h3-image`、`singularity` 在 ModelScope 上的文件名/打包与 h3-rs-mlx 期望不一致，故窗口如实标为「无直连镜像」，只提供终端命令，不冒险下载错误权重。`h3-int4` / `fasth3-int4` 需要本地先量化。

## 文件

| 文件 | 作用 |
|---|---|
| [`proxy.py`](proxy.py) | Python 标准库反向代理；转发所有 API、上传、下载、文档和产物，仅对入口 HTML 注入皮肤 |
| [`skin.js`](skin.js) | 209 条中文词条、动态文案规则、DOM 翻译观察器、示例提示词点击本地化、原生 confirm 翻译 |
| [`hud.js`](hud.js) | Tela 风格监视窗口、模型仓库窗口、轮询、勾选、复制命令与下载任务 UI |
| [`hud.py`](hud.py) | 本机 CPU/内存/swap/磁盘/h3 进程采样、模型目录解析、ModelScope 直连下载管理器 |
| [`theme.css`](theme.css) | 青瓷主题变量和样式、中文排版、徽标、Tela HUD 卡片样式 |
| [`start.sh`](start.sh) | 启动脚本，自动检查 8188 上游是否在线 |
| [`preview.png`](preview.png) | 真实 WebKit 渲染截图（1440×1000 视口，2× Retina） |
| [`preview-hud-monitor.png`](preview-hud-monitor.png) | CPU / 内存监视 HUD 真实截图 |
| [`preview-model-dock.png`](preview-model-dock.png) | 模型下载 / 选择窗口真实截图 |
| [`README.md`](README.md) | 本说明 |

新增本地接口（仅皮肤代理，原 h3 不变）：

- `GET /__h3skin/api/host` — 真实本机遥测 JSON
- `GET /__h3skin/api/models` — 模型目录 + 状态 + 下载任务进度
- `POST /__h3skin/api/models/download` — `{"items":["fasth3"]}` 启动直连下载

## 验证记录

通过真实 WebKit（WKWebView）加载皮肤地址验证，而非只做静态字符串替换：

- 入口注入生效：`__h3skin/theme.css`、`__h3skin/skin.js`、`__h3skin/hud.js` 均 HTTP 200；原 JS/CSS 正常转发。
- `/v1/info`、上传与生成 API 转发到原 h3；上游仍监听 `127.0.0.1:8188`。
- `document.title = "h3 · 青瓷汉化"`、`html lang="zh-CN"`、`accent = #5fe3cf`、徽标可见（opacity 1）。
- 首页可见文本已全部中文化，仅保留技术名词 `Fun ControlNet`、`API`、`MLX`、`VAE`、`LoRA` 等。
- 依次点击「帧图」「参考素材」「局部编辑」「高级参数」后，四个模式和高级面板均渲染出中文标签与中文提示。
- 真实截图见 `preview.png`。
- **HUD 实测**：监视窗口显示真实 `Apple M5 Max · 18 核`、整机 CPU、`内存 used / 36.0 GiB`、MLX active/limit、swap、`h3 serve` PID 与 RSS（与系统进程一致）；趋势线随时钟推进。
- **模型窗口实测**：6 个模型 + Ref2VA 可选主模型 + Turbo 附加包均正确列出；勾选 `fasth3` 后按钮变为「下载所选 (1)」，未触发下载时后台任务保持 `idle`。
- **下载链路实测**：通过 `POST /__h3skin/api/models/download` 实际下载最小的 `--turbo` Taomate LoRA（176,723,664 字节）；进度轮询观察到 18.2% → 40.35% → 76.84% → `done`，最终文件以正确大小落到 h3 缓存，模型窗口状态转为「已就绪」。测试未启动额外大模型下载。

## 设计说明

- 原版 h3 `h3.ui.v1` 的 localStorage 状态键、接口路径、DOM 结构与事件处理全部保留；只改显示文本/样式与提示词示例点击后的文本。
- 皮肤地址与原生地址并存：喜欢原版或皮肤代理未启动时，仍可直接使用 `http://127.0.0.1:8188/`。
- 若原程序升级后 DOM 标签或文案改变，只需更新 `skin.js` 的 `TXT` 字典；未知新文案会原样显示，不影响功能。
- 该皮肤只做界面中文化与主题定制，不修改模型权重，也不提供任何绕过授权的功能。

## License

本项目代码采用 [MIT License](LICENSE)。h3-rs-mlx、MiniMax H3 及其模型权重遵循各自原有许可证；本仓库不包含原程序二进制或任何模型权重。
