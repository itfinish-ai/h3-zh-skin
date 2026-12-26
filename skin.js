/* 青瓷 · 汉化皮肤 runtime for h3-rs-mlx Web Studio.
 * Non-invasive DOM localization: all changes happen in this browser only.
 * The upstream h3 binary/assets and generated media are never modified.
 */
(() => {
  "use strict";
  if (window.__H3_ZH_SKIN__) return;
  window.__H3_ZH_SKIN__ = "qingci-v1";

  const TXT = {
    // ---------- header / shell ----------
    "Compose": "创作",
    "Try": "示例提示词",
    "Inspector": "参数面板",
    "Advanced": "高级参数",
    "h3": "h3",
    "API": "API 文档",
    "Takes": "生成记录",
    "Clear all": "清空全部",
    "Engine ready": "引擎就绪",
    "Server offline": "服务离线",
    "Rendering": "渲染中",
    "Starting": "启动中",
    "Downloading model": "下载模型中",
    "Upscaling latent": "放大潜空间",
    "Reading the prompt": "理解提示词",
    "Denoising": "去噪采样",
    "Decoding video": "解码视频",
    "Mixing audio": "混合音频",
    "Text": "文本",
    "Prompt only": "仅使用提示词",
    "Frames": "帧图",
    "Start from a first and/or last image": "从首帧和／或尾帧图像开始",
    "Refs": "参考素材",
    "Pictures, videos and voices to use in the scene": "图片、视频与声音，用于构建场景",
    "Edit": "局部编辑",
    "Regenerate part of a video under a mask, optionally steered by a Fun ControlNet": "在蒙版区域内重绘视频片段，可选 Fun ControlNet 引导",
    "text · frames · references": "文本 · 帧 · 参考素材",
    "text · frames": "文本 · 帧",
    "Draft": "草稿",
    "0.25 MP: the fastest way to try a prompt": "0.25 MP：最快试用提示词",
    "Balanced": "均衡",
    "0.5 MP": "0.5 MP：速度与质量平衡",
    "HD": "高清",
    "1 MP: the model's native size": "1 MP：模型原生尺寸",

    // ---------- main static chrome ----------
    "Speed Presets": "速度预设",
    "🚀 Turbo 480p": "🚀 极速 480p",
    "⚡ Draft 768p": "⚡ 草稿 768p",
    "✨ Sharp 768p": "✨ 精修 768p",
    "⚡ Fast 480p": "⚡ 快速 480p",
    "🎯 Standard": "🎯 标准",
    "Format": "画幅",
    "px": "像素",
    "Length": "时长",
    "frames at": "帧 · 帧率",
    "fps": "帧／秒",
    "Segments (auto-extend)": "分段（自动延长）",
    "Sampling": "采样",
    "Steps": "步数",
    "Seed": "随机种子",
    "Variations (seed sweep)": "变体（种子遍历）",
    "Latent upscale": "潜空间放大",
    "MLX Acceleration": "MLX 加速",
    "Spark sparse attention": "Spark 稀疏注意力",
    "Video VAE": "视频 VAE",
    "TeaCache step reuse": "TeaCache 步数复用",
    "LoRA stack": "LoRA 叠加",
    "Add LoRA": "添加 LoRA",
    "Stack style LoRAs with Turbo LoRAs and set each strength. Turbo LoRAs need fewer steps: 8 for text and frames, 4 for references. Rated LoRAs are listed first: [A] recommended, [B] works but weaker, [C] not recommended.":
      "可将风格 LoRA 与 Turbo LoRA 叠加并分别设置强度。Turbo LoRA 需要更少的步数：文本与帧图用 8 步，参考素材用 4 步。已评级的 LoRA 排在前面：[A] 推荐，[B] 可用但较弱，[C] 不推荐。",
    "8 steps": "8 步",
    "4 steps": "4 步",
    "default": "默认",
    "4-bit SVDQuant": "4 位 SVDQuant 量化",
    "None": "无",
    "Default": "默认",
    "Stretch": "拉伸",
    "Crop": "裁剪",
    "Keep": "保留",
    "Regenerate": "重新生成",
    "Off": "关闭",
    "Auto": "自动",
    "Dense": "稠密",
    "Custom size": "自定义尺寸",
    "Duration": "时长",
    "Sampler": "采样器",
    "Reference image size": "参考图尺寸",
    "Reset to defaults": "恢复默认设置",
    "Server default:": "服务器默认：",

    // ---------- prompt textarea / preview ----------
    "Describe the scene, and the sound that goes with it: footsteps, rain, a voice saying something specific…": "描述画面，也描述随之而来的声音：脚步声、雨声，或一句具体的人声……",
    "Generate": "开始生成",
    "Draft Frame": "草稿帧",
    "Draft PNG": "草稿 PNG",
    "Generate a fast 1-frame still preview, then click Animate 5s": "快速生成一帧静态预览，再点「动画化 5 秒」",
    "Use as First Frame": "设为第一帧",
    "Attach this frame as First Frame": "把这一帧附加为首帧",
    "Animate 5s": "动画化 5 秒",
    "Use this frame and render 5s video with audio": "用这一帧生成 5 秒带声音的视频",
    "s": "秒",
    "· seed": "· 种子",
    "· rendered in": "· 耗时",
    "Close preview": "关闭预览",
    "Dismiss": "关闭提示",
    "Cancels the render": "取消本次渲染",
    "Cancel ·": "取消 ·",
    "Describe a scene, get a film clip with sound": "描述一个场景，生成带声音的电影片段",
    "Video and stereo audio come out of the same model, so mention what is heard as well as what is seen.": "画面与立体声由同一个模型生成，所以除了看到什么，也请描述听到了什么。",
    "Ctrl": "Ctrl",
    "to start.": "开始生成。",
    "click or drop": "点击或拖放",
    "Use this prompt and seed again": "再次使用这段提示词与种子",
    "Delete take": "删除这条记录",
    "Remove LoRA": "移除 LoRA",
    "Download PNG": "下载 PNG",
    "Download MP4": "下载 MP4",
    "Preview of": "预览：",
    "Preview": "预览",
    "Remove": "移除",

    // ---------- mode: frames / keyframes ----------
    "First frame": "首帧",
    "Last frame": "尾帧",
    "Keyframes": "关键帧",
    "Fit to canvas": "适应画布",
    "The canvas follows the first image's aspect ratio. Use a first frame alone to animate a picture, or both to bridge them.": "画布比例会跟随首张图片。只给首帧可让图片动起来；同时给首帧和尾帧可衔接两者。",
    "First frame stretched, last frame cropped (as in ComfyUI)": "首帧拉伸适配，尾帧裁剪适配（与 ComfyUI 一致）",
    "from your image": "来自你的图片",
    "Width in pixels": "宽度（像素）",
    "Height in pixels": "高度（像素）",
    "sampled at": "采样尺寸",
    ", delivered at": "，输出尺寸",
    "px (1.00 = pure latent upscale)": "像素（1.00 = 纯潜空间放大）",

    // ---------- mode: refs / edit / control ----------
    "Pictures": "图片",
    "Videos": "视频",
    "Audio": "音频",
    "Add a picture, clip or voice at a frame": "在指定帧添加图片、片段或声音",
    "Add the media this mode needs first": "请先添加此模式所需的素材",
    "Click a tag to put it in the prompt, e.g.": "点击标签即可插入提示词，例如",
    "walks through the scene of": "走过这样的场景：",
    ", speaking with the voice of": "，并以下述声音说话：",
    ". A video's soundtrack is the audio tag just before the audio files.": "。视频的原始声轨就是排在音频文件前一位的音频标签。",
    "The reference-to-video checkpoint is not installed on this server, so references will fall back to the standard model.": "本机未安装参考图生视频 checkpoint，参考素材将回退到标准模型处理。",
    "Source video": "源视频",
    "Mask (white = redo)": "蒙版（白色 = 重绘）",
    "The source and mask also go to the ControlNet as an inpainting hint.": "源视频和蒙版也会作为局部重绘提示提供给 ControlNet。",
    "The mask is an image or a video: white regenerates, black keeps the source, grey is partly. The video must be at least as long as the duration.": "蒙版可以是图片或视频：白色区域重新生成，黑色区域保留源画面，灰色区域部分重绘。视频长度必须不短于生成时长。",
    "Soundtrack": "声音处理",
    "Follow mask": "跟随蒙版",
    "Regenerate the audio over the frames where the mask is set": "在蒙版覆盖的帧上重新生成声音",
    "Ignore the source's audio": "忽略源视频的原声",
    "The soundtrack is then fully generated.": "随后将完整生成新的声音。",
    "Fun ControlNet": "Fun ControlNet",
    "Control video (depth, pose, edges…) — optional": "控制视频（深度、姿态、边缘……）— 可选",
    "Control": "控制",
    "Strength": "强度",
    "Starts at": "开始于",
    "Stops at": "结束于",
    "Guides": "锚点",
    "frame": "帧",
    "Frame the guide starts at; negative counts from the end": "引导开始的帧；负数从末尾倒数",
    "Anchors media at any frame (negative counts from the end). Clips are cut to 5, 22, 39… frames; audio is cropped to the remaining time.": "把素材锚定到任意帧（负数从末尾倒数）。视频片段会裁剪为 5、22、39…帧；音频会裁剪到剩余时长。",
    "Insert this tag into the prompt": "点击把此标签插入提示词",

    // ---------- inspector flags / hints ----------
    "Video shift": "视频偏移",
    "Audio shift": "音频偏移",
    "H.264 CRF": "H.264 CRF",
    "Ctrl+Enter": "Ctrl+Enter 生成",
    "Sample small, upscale, refine": "小尺寸采样、放大、精修",
    "Step": "步数",
    "The first steps run at the selected size, the learned latent upscaler enlarges the result, and the rest of the steps finish it at the larger size.": "前几步在所选尺寸上采样，随后由学习到的潜空间放大器放大，剩余步数在更大尺寸上完成精修。",
    " (Auto-downloads 0.7 GB upscaler on first use)": "（首次使用自动下载约 0.7 GB 放大器）",
    "Factor": "放大倍率",
    "Steps at selected size": "所选尺寸上的步数",
    "Fast VAE decode": "快速 VAE 解码",
    "Reduces spatial tile min-overlap from 64 px to 32 px (~33% fewer tiles at 480p, ~14% at 768p) with full temporal smoothing.": "将空间分块的最小重叠从 64 像素降到 32 像素（480p 约少 33% 分块，768p 约少 14%），同时保留完整的时间平滑。",
    "Normalize audio": "音频标准化",
    "Safely boosts quiet audio tracks up to -1 dB peak without clipping (ignores silence).": "安全提升偏小的音量，最高到 -1 dB 峰值且不削波（静音除外）。",
    "Top-32": "Top-32 稀疏",
    "Top-64": "Top-64 稀疏",
    "Up to ~3.5× attention speedup": "注意力计算最高约 3.5× 加速",
    "INT4 (—)": "INT4（不可用）",
    "4-bit SVDQuant Video VAE (fast, low RAM)": "4 位 SVDQuant 视频 VAE（更快、更省内存）",
    "Quantize vae-int4 first": "请先量化 vae-int4",
    "FP16 (—)": "FP16（不可用）",
    "Full FP16 Video VAE": "完整 FP16 视频 VAE",
    "FP16 Video VAE not present locally": "本地缺少 FP16 视频 VAE",
    "Conservative relative-L1 reuse": "保守的相对 L1 复用",
    "✓ h3-int4 ready": "✓ h3-int4 已就绪",
    "Quantize h3-int4": "量化 h3-int4",
    "✓ vae-int4 ready": "✓ vae-int4 已就绪",
    "Quantize vae-int4": "量化 vae-int4",
    "Match canvas": "匹配画布",
    "Scale references down to the generation's pixel area": "将参考素材缩小到生成的像素面积",
    "Max": "最大",
    "2048 px short edge: best identity fidelity, slower": "短边 2048 像素：主体一致性最佳，但速度更慢",
    "Mute video soundtracks": "静音视频原声",
    "Use only the audio files as sound references.": "仅使用音频文件作为声音参考。",
    "Set the width and height yourself (snapped to multiples of 32).": "自行设置宽高（自动对齐到 32 的倍数）。",
    "Reset resolution, steps, LoRA, and speedups to lossless defaults": "将分辨率、步数、LoRA 与加速项重置为无损默认值",

    // ---------- HUD model dock titles ----------
    "MiniMax H3 (official, ComfyUI int8)": "MiniMax H3 官方版（ComfyUI INT8）",
    "MiniMax H3 INT4 SVDQuant (4-bit + rank-32 BF16, 36 GB Mac)": "MiniMax H3 INT4 SVDQuant（4 位 + rank-32 BF16，适用 36GB Mac）",
    "MiniMax H3 Image (6-step single-frame T2I/I2I, int8)": "MiniMax H3 Image（6 步单帧文生图／图生图，INT8）",
    "FastH3 Omni (8-step distilled, text + references)": "FastH3 Omni（8 步蒸馏，支持文本与参考素材）",
    "FastH3 Omni INT4 SVDQuant (8-step, 36 GB Mac)": "FastH3 Omni INT4 SVDQuant（8 步，适用 36GB Mac）",
    "Singularity v2 (H3 ref2va fine-tune, int8)": "Singularity v2（H3 Ref2VA 微调版，INT8）",

    // ---------- title tooltips ----------
    "Turbo 480p (~5-6 min on M4 Max): 832×480, 3-step Taomate LoRA, Fast VAE, Spark-H3 top-K 32": "Turbo 480p（M4 Max 约 5–6 分钟）：832×480、Taomate 3 步 LoRA、Fast VAE、Spark-H3 top-K 32",
    "Fast draft: 640×384 -> 2× latent upscale (1280×768) with 0 high-res refine steps, 4-step FlashGen, Fast VAE": "快速草稿：640×384 → 2× 潜空间放大至 1280×768，0 步高分辨率精修，FlashGen 4 步，Fast VAE",
    "Sharp 768p: 640×384 -> 2× upscale with 2 high-res refine steps (split 0.75), 8-step Grade-A Pika LoRA (shift 6.0), Fast VAE, Spark 32, TeaCache 0.08": "精修 768p：640×384 → 2× 放大，2 步高分辨率精修（split 0.75），Grade-A Pika 8 步 LoRA（shift 6.0），Fast VAE，Spark 32，TeaCache 0.08",
    "832×480 native, 4-step FlashGen, Fast VAE": "832×480 原生尺寸，FlashGen 4 步，Fast VAE",
    "random": "随机",
    "Pick a random seed": "随机选一个种子",
    "Quantize local INT8 DiT to 4-bit SVDQuant (~13.5 GB, ~1m14s on M4 Max)": "把本地 INT8 DiT 量化为 4 位 SVDQuant（约 13.5 GB，M4 Max 约 1 分 14 秒）",
    "Quantize local FP16 Video VAE to 4-bit SVDQuant (~2.2 GB, ~15s on M4 Max)": "把本地 FP16 视频 VAE 量化为 4 位 SVDQuant（约 2.2 GB，M4 Max 约 15 秒）",

    // ---------- prompt sample chips ----------
    "Fox": "雪狐",
    "Violin": "雨夜小提琴",
    "Surf": "暮色海浪",
    "Café": "咖啡馆",

    // ---------- state / errors ----------
    "render failed": "渲染失败",
    "Restored PNG": "已恢复 PNG 预览",
    "running:": "运行中：",
    "failed:": "失败：",
    "INT4": "INT4",
    "FP16": "FP16",
    "euler": "Euler",
    "res_multistep": "ResMultistep",

    // ---------- full sentences in dialogs ----------
    "Delete this take? Its files on the server are removed too.": "删除这条生成记录？服务器上的文件也会一起删除。"
  };

  // Sample prompts: visible chips are localized above; this table also makes the
  // inserted prompt Chinese instead of only translating the tooltip.
  const PROMPTS = {
    "A red fox trots through fresh snow at dawn, breath steaming. Soft wind and crunching footsteps.":
      "清晨，一只赤狐踏过新雪，呼吸化作白雾。微风轻拂，脚下传来咯吱声。",
    "A street violinist plays under a neon-lit awning in heavy rain, cars hissing past, the melody echoing off wet brick.":
      "大雨滂沱，一位街头小提琴手站在霓虹灯棚下演奏，车辆驶过溅起水声，旋律在湿漉漉的砖墙上回荡。",
    "Waves crash against black rocks at sunset; gulls cry overhead and the surf roars, handheld camera drifting forward.":
      "夕阳下，海浪拍打黑色礁石；海鸥在头顶鸣叫，浪涛轰鸣，手持镜头缓缓向前漂移。",
    "A barista pours latte art in a sunlit cafe. The espresso machine hisses, cups clink, a woman laughs softly nearby.":
      "阳光洒进咖啡馆，咖啡师正在拉花。意式咖啡机嘶嘶作响，杯碟轻碰，旁边传来女子轻柔的笑声。"
  };
  Object.assign(TXT, PROMPTS);

  const ATTRS = ["placeholder", "title", "aria-label", "alt"];
  const SKIP = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "CODE", "PRE", "KBD", "SAMP", "TEXTAREA"]);
  const SKIN_PATHS = { js: "/__h3skin/skin.js", css: "/__h3skin/theme.css" };

  function dynamicEnglish(core) {
    let m;
    if ((m = core.match(/^Waiting · (\d+) ahead$/))) return `排队中 · 前面还有 ${m[1]} 个`;
    if ((m = core.match(/^Could not delete the take: ([\s\S]*)$/))) return `无法删除这条记录：${m[1]}`;
    if ((m = core.match(/^Server default: ([\s\S]*)$/))) return `服务器默认：${m[1]}`;
    if ((m = core.match(/^Unified: ([\s\S]*?) GiB · MLX peak: ([\s\S]*?) GiB$/))) return `统一内存：${m[1]} GiB · MLX 峰值：${m[2]} GiB`;
    if ((m = core.match(/^· Disk ([\d.]+) GiB$/))) return `· 磁盘 ${m[1]} GiB`;
    if ((m = core.match(/^(\d+)×(\d+) · (\d+) frames? · ([\d.]+) s$/))) return `${m[1]}×${m[2]} · ${m[3]} 帧 · ${m[4]} 秒`;
    if ((m = core.match(/^(\d+)×(\d+) · 1 frame draft$/))) return `${m[1]}×${m[2]} · 1 帧草稿`;
    if ((m = core.match(/^(\d+) · var (\d+)\/(\d+)$/))) return `${m[1]} · 变体 ${m[2]}/${m[3]}`;
    if ((m = core.match(/^(\d+) ×(\d+) segments?$/))) return `${m[1]} × ${m[2]} 段`;
    if ((m = core.match(/^(Remove LoRA) (\d+)$/))) return `${m[1]} ${m[2]}`.replace("Remove LoRA", "移除 LoRA");
    if ((m = core.match(/^Add (pictures|videos|audio)$/i))) return `添加${({ pictures: "图片", videos: "视频", audio: "音频" })[m[1].toLowerCase()]}`;
    if ((m = core.match(/^Preview of ([\s\S]+)$/))) return `预览：${m[1]}`;
    if ((m = core.match(/^Preview ([\s\S]+)$/))) return `预览 ${m[1]}`;
    if ((m = core.match(/^Remove ([\s\S]+)$/)) && !/^Remove (LoRA|PNG|MP4)$/.test(core)) return `移除 ${m[1]}`;
    if ((m = core.match(/^running: ([\s\S]*)$/))) return `运行中：${m[1]}`;
    if ((m = core.match(/^failed: ([\s\S]*)$/))) return `失败：${m[1]}`;
    // Status bar tooltip: "Rendering · 5.0 s · 0.12 s/step · about 12 s left"
    if (/^(Engine ready|Server offline|Rendering|Starting|Downloading model|Upscaling latent|Reading the prompt|Denoising|Decoding video|Mixing audio|Waiting) · /.test(core)) {
      return core
        .replace(/^Engine ready/, "引擎就绪")
        .replace(/^Server offline/, "服务离线")
        .replace(/^Rendering/, "渲染中")
        .replace(/^Starting/, "启动中")
        .replace(/^Downloading model/, "下载模型中")
        .replace(/^Upscaling latent/, "放大潜空间")
        .replace(/^Reading the prompt/, "理解提示词")
        .replace(/^Denoising/, "去噪采样")
        .replace(/^Decoding video/, "解码视频")
        .replace(/^Mixing audio/, "混合音频")
        .replace(/^Waiting · (\d+) ahead/, "排队中 · 前面还有 $1 个")
        .replace(/ s\/step/g, " 秒/步")
        .replace(/about (\d+) s left/g, "约剩 $1 秒");
    }
    return null;
  }

  function translateCore(core) {
    if (Object.prototype.hasOwnProperty.call(TXT, core)) return TXT[core];
    const dyn = dynamicEnglish(core);
    return dyn == null ? core : dyn;
  }

  function translateTextNode(node) {
    if (!node || node.nodeType !== 3) return;
    const parent = node.parentElement;
    if (parent && SKIP.has(parent.tagName)) return;
    const raw = node.nodeValue;
    if (!raw || !/[A-Za-z]/.test(raw)) return;
    const m = raw.match(/^(\s*)([\s\S]*?)(\s*)$/);
    if (!m) return;
    const core = m[2];
    const out = translateCore(core);
    if (out !== core) node.nodeValue = m[1] + out + m[3];
  }

  function translateAttr(el, attr) {
    if (!el || el.nodeType !== 1 || !ATTRS.includes(attr)) return;
    const raw = el.getAttribute(attr);
    if (!raw || !/[A-Za-z]/.test(raw)) return;
    if (attr === "title" && Object.prototype.hasOwnProperty.call(PROMPTS, raw)) {
      el.dataset.h3zhPrompt = raw;
    }
    const out = translateCore(raw);
    if (out !== raw) el.setAttribute(attr, out);
  }

  function translateNode(root) {
    if (!root) return;
    if (root.nodeType === 3) { translateTextNode(root); return; }
    if (root.nodeType !== 1) return;
    if (SKIP.has(root.tagName)) return;
    for (const attr of ATTRS) translateAttr(root, attr);
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = tw.nextNode())) translateTextNode(n);
    const ew = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT);
    while ((n = ew.nextNode())) for (const attr of ATTRS) translateAttr(n, attr);
  }

  function addBadge() {
    if (document.getElementById("h3-zh-skin-badge")) return;
    const header = document.querySelector("header");
    if (!header) return;
    const badge = document.createElement("span");
    badge.id = "h3-zh-skin-badge";
    badge.textContent = "青瓷汉化";
    badge.title = "h3-rs-mlx 中文皮肤 · 青瓷 v1";
    const anchor = header.querySelector('a[href="/docs"]');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(badge, anchor);
    else header.appendChild(badge);
  }

  function beautifyDocument() {
    document.documentElement.lang = "zh-CN";
    document.documentElement.dataset.h3ZhSkin = "qingci-v1";
    if (!document.title.includes("青瓷")) document.title = "h3 · 青瓷汉化";
    addBadge();
  }

  // Make native confirm() Chinese too. Only translates known UI sentences.
  try {
    const originalConfirm = window.confirm.bind(window);
    window.confirm = (message) => {
      const raw = String(message ?? "");
      return originalConfirm(translateCore(raw));
    };
  } catch (_) { /* non-fatal */ }

  // Sample-prompt click: the upstream handler inserts the original English
  // prompt; replace the textarea with the Chinese version right after it.
  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target.closest("button") : null;
    if (!target || !target.dataset || !target.dataset.h3zhPrompt) return;
    const chinese = PROMPTS[target.dataset.h3zhPrompt];
    if (!chinese) return;
    queueMicrotask(() => {
      const ta = document.querySelector("textarea");
      if (!ta) return;
      const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
      setter.call(ta, chinese);
      ta.dispatchEvent(new Event("input", { bubbles: true }));
    });
  }, true);

  const observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.type === "childList") {
        for (const n of m.addedNodes) translateNode(n);
        if (document.querySelector("header") && !document.getElementById("h3-zh-skin-badge")) addBadge();
      } else if (m.type === "characterData") {
        translateTextNode(m.target);
      } else if (m.type === "attributes") {
        translateAttr(m.target, m.attributeName);
      }
    }
  });
  observer.observe(document.documentElement, {
    subtree: true, childList: true, characterData: true,
    attributes: true, attributeFilter: ATTRS
  });

  const start = () => { beautifyDocument(); translateNode(document.body); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
