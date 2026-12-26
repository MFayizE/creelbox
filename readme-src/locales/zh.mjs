const TECH_CONTENT = `<details>
<summary><strong>栈</strong></summary>

- **Electron** — 跨平台桌面外壳
- **React 19** + **TypeScript** — UI
- **Tailwind CSS v4** — 样式
- **Zustand** — 状态管理
- **yt-dlp** + **ffmpeg** — 下载与混流引擎（运行时获取：yt-dlp 保持更新，ffmpeg/ffprobe 安装一次并在更新中保留）
- **Vite** + **electron-vite** — 构建工具
- **Vitest** + **Playwright** — 单元测试与端到端测试

</details>

<details>
<summary><strong>前置要求与平台设置 — 所有平台、Windows、macOS 和 Linux</strong></summary>

### 所有平台

| 工具 | 版本 | 安装 |
| --- | --- | --- |
| Git | 任意 | [git-scm.com](https://git-scm.com) |
| Node.js | 24.21.0 | \`mise install\` 或 \`.node-version\` |
| Bun | 1.4.2 | \`mise install\` 或 \`package.json\` \`packageManager\` |

推荐：安装 \`mise\`，然后在 checkout 中运行 \`mise install\`。如果不使用 mise，请在 \`bun run bootstrap\` 之前手动从 \`.node-version\` 激活 Node.js，并从 \`package.json\` 激活 Bun。

### Windows

\`\`\`powershell
powershell -c "irm bun.sh/install.ps1 | iex"
\`\`\`

原生重建可能需要 Visual Studio Build Tools（桌面开发 C++）和 Python。

### macOS

\`\`\`bash
brew install mise
xcode-select --install
\`\`\`

克隆后，在 checkout 中运行 \`mise trust && mise install\`。如果你的 shell 已经使用 \`fnm\`、\`nvm\` 或 Homebrew Bun，请在 \`~/.zshrc\` 中激活 mise，以便 Creelbox 获取 Node.js 24.21.0 和 Bun 1.4.2：

\`\`\`bash
printf '\\n# mise\\nif command -v mise >/dev/null 2>&1; then\\n  eval "$(mise activate zsh)"\\nfi\\n' >> ~/.zshrc
exec zsh
\`\`\`

### Linux (Ubuntu / Debian)

\`\`\`bash
curl -fsSL https://bun.sh/install | bash

# 构建 + Electron 运行时依赖
sudo apt install -y build-essential python3 tar libgtk-3-0 libnss3 libasound2t64

# 仅 E2E 测试（Electron 需要显示器）
sudo apt install -y xvfb
\`\`\`

</details>

### 克隆并运行

\`\`\`bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
\`\`\`

### 构建与打包

\`\`\`bash
bun run build        # 类型检查 + 编译
bun run dist         # 为当前操作系统打包
bun run dist:win     # 在受支持的主机上打包 Windows 目标
\`\`\`

> \`bun run bootstrap\` 会安装依赖、重建 Electron 原生模块、验证 Electron、为开发准备嵌入式 ffmpeg/ffprobe，并安装 Playwright Chromium。发布版本在运行时于应用数据文件夹中干净地获取 yt-dlp、ffmpeg 和 ffprobe — 安装程序中不包含这些内容。`;

export const zh = {
  icon_alt: "Creelbox 图标",
  hero_image_alt: "Creelbox：网址界面，链接已就绪，可随时下载，旁边是内置浏览器。",
  hero_banner_line1: "粘贴链接，",
  hero_banner_line2: "或直接浏览。",
  title: "**通用的视频下载器**，适用于 YouTube 和 2000 多个其他网站，并内置了真正的浏览器。<br />免费、开源，可在 **Windows、macOS、Linux 和 Android** 上永久使用。",
  tagline: "无广告。无账号。无推销。除了下载内容本身，没有任何数据会离开你的机器。",
  read_in_label: "阅读语言：",
  read_in_summary: "阅读 {{LANG_COUNT}} 种语言版本的 README",
  badge_release_alt: "发布",
  badge_build_alt: "构建",
  badge_website_alt: "官方网站",
  badge_platforms_alt: "平台",
  badge_license_alt: "许可证",
  badge_i18n_alt: "语言",
    cta_website: "官方网站",
cta_latest: "↓ 安装 Creelbox",
  cta_screens: "探索界面",
  cta_source: "从源码构建",
  cta_issue: "报告问题",
  last_updated: "最后更新：{{LAST_UPDATED}}。",
  toc_heading: "目录",
  nav_start: "3 种下载方式",
  nav_screens: "4 个界面",
  nav_can: "功能概览",
  nav_sites: "2000+ 网站",
  nav_install: "安装",
  nav_privacy: "隐私",
  nav_faq: "常见问题",
  nav_tech: "构建",
  start_h2: "三种开始下载的方式",
  start_paste_h3: "粘贴链接",
  start_paste: "在任何地方复制地址，当你切换回 Creelbox 时，它已准备就绪。点击一次即可使用当前活动配置将其直接发送到队列；再点一次即可打开分步格式选择器。",
  start_browse_h3: "浏览下载",
  start_browse: "**探索**是一个内置于应用中的多标签页浏览器。像往常一样找到视频，点击**下载**，右键点击任意链接，或通过页面检测器获取多个流。",
  start_hotkey_h3: "使用快捷键",
  start_hotkey: "在任何应用中按下全局快捷键（`Ctrl+Shift+D` / `Cmd+Shift+D`），无需切换窗口即可将剪贴板中的链接加入队列，让你在阅读的同时开始下载。",
  screens_h2: "四个界面",
  screen_url_h3: "URL",
  screen_url_subtitle: "单个链接与批量下载",
  screen_url: "粘贴一个链接，Creelbox 会读取其内容（单个视频、播放列表、频道或直播），并提供合适的选项。一次粘贴多个链接时，会自动清理重复项。",
  screen_explore_h3: "探索",
  screen_explore_subtitle: "内置实时浏览器",
  screen_explore: "一个带有实时标签页的真实浏览器：离开标签页后返回，它仍保持滚动位置和播放状态。在此登录一次即可获取私密或会员视频，无需导出 cookie 文件，此外还提供当前页面的流检测功能。",
  screen_downloads_h3: "下载",
  screen_downloads_subtitle: "队列与检查器",
  screen_downloads: "所有进行中和已完成的任务，以可排序/可搜索的表格或宽敞的卡片形式呈现。按状态、类型或网站筛选；对勾选的行进行批量操作；在侧面板中检查已写入的文件、路径和原始日志。",
  screen_profiles_h3: "配置",
  screen_profiles_subtitle: "保存的下载方案",
  screen_profiles: "配置是针对<em>“该如何下载？”</em>这一问题的预设答案，包含分辨率、编码、字幕、SponsorBlock、文件夹和文件名。最多可将 5 个配置固定到 URL 快速栏，或为播放列表中的每一项指定配置。",
  more_screenshots_summary: "更多截图 — 批量 URL、配置编辑器、探索登录、8K HDR、剪辑与主题",
  shot_bulk_cap: "批量 URL 行",
  shot_editor_cap: "配置编辑器与文件名令牌",
  shot_explore_cap: "探索登录安全指南",
  shot_8k_cap: "8K HDR 与编码选择",
  shot_audio_cap: "多语言音轨",
  shot_part_cap: "范围滑块与章节片段",
  shot_per_item_cap: "播放列表单项配置覆盖",
  shot_themes_cap: "深色与浅色主题",
  android_h2: "Android 版 Creelbox",
  android_intro: "专为 **Android 8.0+（64 位：`arm64-v8a`、`x86_64`）**打造的原生移动体验——基于 Capacitor 构建，内置 `yt-dlp` + QuickJS-ng，支持通过 `MediaMuxer` 在设备端无损合并高清视频、通过系统分享面板导入（`分享 → Creelbox`）、内置无广告的探索浏览器并实时检测页面链接、SAF 保存文件夹选择器，以及前台服务后台下载。不支持 32 位 Android 设备。",
  android_shot_pull: "下载与快速配置",
  android_shot_explore: "探索与实时检测",
  android_shot_downloads: "下载与实时进度",
  android_shot_profiles: "自定义配置",
  can_h2: "功能概览",
  can_quality_h3: "画质与音质",
  can_quality_summary: "• 最高支持 **8K (4320p) / 4K HDR10** 60 fps 或紧凑的 480p–720p<br/>• **Best picture (AV1 · VP9)** 或 **Smart TV (MP4 · H.264)**<br/>• 默认跳过 YouTube **AI 放大**流<br/>• 兼容立体声、**环绕声 / Dolby** 音频及多语言音轨<br/>• **Audio only**（保持原样或转为 MP3、M4A、Opus、WAV、FLAC）及仅字幕",
  can_quality_1: "最高支持 **8K (4320p)**，涵盖 4K UHD、1440p、1080p、720p 及更低分辨率",
  can_quality_2: "**60 fps 和 HDR10** 保持原样，绝不压缩",
  can_quality_3: "**AV1、VP9 和 H.264** — 选择编码，或让配置自动偏好某种编码",
  can_quality_4: "网站提供的**环绕声和 Dolby** 音轨",
  can_quality_5: "视频包含的**多种音频语言**，可在下载时选择",
  can_quality_6: "**Audio only**，保持原样或转换为 MP3、M4A、Opus、WAV 或 FLAC",
  can_pick_h3: "选择内容",
  can_pick_summary: "• 单个视频、Mix、播放列表、频道及直播<br/>• 选择范围（例如 `1–10`）、章节、精确到帧的剪辑或特定音轨<br/>• **为播放列表中的每一项指定不同配置**<br/>• **SponsorBlock** — 标记为章节或剪掉 7 类片段<br/>• 嵌入章节、元数据、封面及 `.m3u` 播放列表",
  can_pick_1: "**视频片段** — 拖动范围或选择章节，在需要时进行精确到帧的剪辑",
  can_pick_2: "**播放列表和频道** — 全部下载、下载前 N 个，或仅下载勾选的内容",
  can_pick_3: "**字幕** — 网站提供的任何语言，可嵌入或作为独立文件，无字幕时自动生成",
  can_pick_4: "**SponsorBlock** 片段标记为章节或直接剪除",
  can_pick_5: "**缩略图、章节和元数据**写入文件",
  can_where_h3: "存储位置",
  can_where_summary: "• 全局目标文件夹或按配置覆盖文件夹<br/>• 自动配置及播放列表子文件夹，附带 `.m3u` 列表<br/>• **14 个文件名令牌** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• 在模板中使用 `/` 自动分类到嵌套文件夹<br/>• 温和的请求频率与速度限制，防止触发速率限制",
  can_where_1: "每个配置对应一个文件夹，或统一存储",
  can_where_2: "基于模板的文件名 — 标题、上传者、日期、分辨率、索引",
  can_where_3: "播放列表保持为文件夹，并在旁边生成 `.m3u` 文件",
  can_where_4: "同时进行多个下载，可根据需要设置速度上限",
  sites_h2: "支持网站",
  sites_line: "Creelbox 可从 **YouTube** 和 **2000 多个其他视频、音频及广播网站**下载内容，包括 Vimeo、Twitch、SoundCloud、Bandcamp、Reddit、Dailymotion 和 PeerTube。由运行时管理的 `yt-dlp` 和 `FFmpeg` 下载引擎驱动，在应用内自动更新，无需任何命令行配置。",
  dl_h2: "安装",
  dl_requirements: "**系统要求：** Windows 10/11 (x64) · macOS 13+（Apple Silicon 和 Intel）· Linux x86_64（AppImage、Flatpak 或 tar.gz）· Android 8.0+（64 位 APK）——无需 Python、FFmpeg 或命令行工具。",
  dl_oneline_note: "Linux 安装脚本会将 `x86_64` 构建安装到 `~/.local/bin`，如果 `~/.local/bin` 尚未加入 PATH 会发出提示。",
  dl_platform_col: "平台",
  dl_format_col: "下载",
  dl_notes_col: "说明",
  dl_win_package_note: "标准 NSIS 安装程序（`Setup.exe`）、便携版（`.exe`，共享 `%APPDATA%\\creelbox`），或 Scoop（`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`）。",
  dl_mac_package_note: "拖动到 `应用程序` (Apple Silicon & Intel)，或通过 Homebrew cask 安装。",
  dl_linux_package_note: "`x86_64` AppImage（`chmod +x`）、Flatpak 包或便携式 `.tar.gz` 压缩包。",
  dl_android_package_note: "内置更新器的 Android 8.0+ 64 位 APK（`arm64-v8a`、`x86_64` 或 64 位 `universal`）；不支持 32 位 Android。",
  dl_cli_summary: "Homebrew 和单行 shell 安装命令",
  dl_grab: "获取最新版本",
  dl_win_first_h3: "Windows：首次启动",
  dl_win_smartscreen_intro: "Creelbox 尚未进行代码签名，因此 Windows SmartScreen 首次运行时会发出警告。请选择**更多信息**，然后选择**仍要运行**。每个版本发布的校验和可让你在运行前验证文件。",
  dl_macos_first_h3: "macOS：首次启动",
  dl_macos_first: "Homebrew cask 会自动帮你处理。如果你直接下载了 `.dmg`，macOS 会拦截首次启动；请打开 **系统设置 → 隐私与安全性** 并选择 **仍要打开**，或清除隔离标记：",
  dl_linux_first_h3: "Linux：首次启动",
  dl_linux_first: "AppImage 需要赋予可执行权限（`chmod +x`）。Flatpak 和 tar.gz 版本可直接运行。在 Wayland 下，Creelbox 会通过 portal 调用文件对话框和全局快捷键（如有需要，请在桌面的键盘快捷键设置中确认或绑定快捷键）；浏览器 Cookie 解密使用桌面 Secret Service（`org.freedesktop.secrets`）。如果因 GPU 驱动问题导致窗口打开后为空白，请在用户数据文件夹中创建包含 `{\"disable-hardware-acceleration\": true}` 的 `argv.json` 文件并重启。",
  shot_smartscreen_more_alt: "Windows SmartScreen，突出显示“更多信息”",
  shot_smartscreen_run_alt: "Windows SmartScreen，突出显示“仍要运行”",
  privacy_h2: "隐私",
  privacy_tip_title: "设计上优先考虑本地化。",
  privacy_tip_body: "Creelbox 没有用户账号、广告或追踪。你的下载、配置和探索浏览器会话严格保留在你的机器上。",
  privacy_1: "**未经允许不会发送任何内容。** 默认情况下，Creelbox 仅会向你指定的站点发起连接，访问 GitHub 以检查自身更新及获取运行时 `yt-dlp` / `FFmpeg` 工具，并在启动时向 YouTube 发送一次请求以预热会话令牌。",
  privacy_2: "**可选的匿名心跳（默认关闭）：** 如果在 *设置 → 行为* 中启用，则发送每日 ping，仅包含应用版本、安装渠道、操作系统、语言、国家和引擎设置健康状况 — **绝不包含 ID、URL、视频标题或文件名**。",
  privacy_3: "**登录状态保持隔离。** 探索中的会话存储在磁盘上独立的浏览器配置中；当你从已登录的站点下载时，Cookie 会在本机读取和复制，仅发送给正在下载的目标站点，绝不会发送给 Creelbox。",
  privacy_4: "**你的资料库都是普通文件。** 设置、队列状态、探索登录信息和已下载工具均存放在你的用户数据文件夹中（Windows 上包括 Portable/Scoop 在内为 `%APPDATA%\\creelbox`，macOS 上为 `~/Library/Application Support/creelbox`，Linux 上为 `${XDG_CONFIG_HOME:-~/.config}/creelbox`，Flatpak 上为 `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox`）；卸载时不会删除此文件夹，除非你主动选择删除。*保存诊断文件* 在打包日志前会自动去除你的操作系统用户名和路径。",
  privacy_warn_title: "使用 Cookie / 探索登录时的账号注意事项：",
  privacy_warn_body: "YouTube 等网站可能会标记（有时会限制）下载工具所使用 Cookie 的账号。如果你为了私密或年龄限制视频而在探索中登录，请尽可能使用辅助账号。",
  faq_h2: "常见问题",
  faq_q1: "我需要自己安装 yt-dlp 或 FFmpeg 吗？",
  faq_a1: "不需要。Creelbox 会在首次运行时获取两者，并自行保持 yt-dlp 更新。FFmpeg 安装一次后会在更新中保留。",
  faq_q2: "为什么下载器里要内置浏览器？",
  faq_a2: "因为有些视频只有登录账号才能看到，而且查找视频比复制地址更方便。在探索中登录意味着 Creelbox 可以获取你的私密视频、“稍后观看”和“点赞”列表，无需你导出 cookie 文件。",
  faq_q3: "使用第二个账号是个好主意吗？",
  faq_a3: "对于 YouTube 来说，是的。从一个账号频繁下载可能会引起注意。出于这个原因，Creelbox 在首次使用时建议使用辅助账号，选择权在你。",
  faq_q4: "网站变动时它会失效吗？",
  faq_a4: "有时会短暂失效。yt-dlp 负责适配，而 Creelbox 会自动保持其更新，因此大多数故障无需更新应用即可自动修复。",
  faq_q5: "为什么“Best picture” (AV1 / VP9) 有时无法在 QuickTime 或旧电视上播放？",
  faq_a5: "AV1 和 VP9 以最小的文件大小提供最清晰的画质，并在 VLC、mpv 和现代浏览器中流畅播放。若要在旧电视、QuickTime 或视频编辑器上保证兼容性，请选择任意 **Smart TV (MP4 · H.264)** 配置。",
  faq_q6: "我可以只下载音频或避免大播放列表的速率限制吗？",
  faq_a6: "可以 — 提取音频并保持原样，或转换为 MP3、M4A、Opus、WAV 或 FLAC，并嵌入封面和标签。对于大型播放列表，请在 *设置 → 网络* 中将 **Gentle downloads** 设置为 *Balanced* 或 *Careful*，并保持 *Downloads at once* 较低（1–2）。",
  faq_q7: "应用支持多少种语言？",
  faq_a7: "界面已翻译为 {{LANG_COUNT}} 种语言，默认跟随你的系统设置。",
  faq_q8: "这合法吗？",
  faq_a8: "下载你有权拥有的内容是合法的。下载你无权拥有的内容则不然，任何工具都无法改变这一点。请参阅下方的条款。",
  trouble_h2: "遇到问题时",
  trouble_intro: "1. **检查行日志：** 在*下载*界面，选择失败的项目并打开右侧检查器中的**日志**标签页，查看具体的引擎消息。\n2. **保存诊断文件：** 前往 *设置 → 行为 → 保存诊断信息*，将版本和近期日志打包，并剥离你的用户文件夹路径。\n3. **提交问题：** 将该包附在 [GitHub Issues](https://github.com/MFayizE/creelbox/issues) 上，以便我们快速复现并修复。",
  trouble_terminal_summary: "从终端启动以获取详细的启动日志 (<code>--enable-logging --v=1</code>)",
  trouble_logs_note: "将生成的文件或终端输出附在你的问题报告中。",
  tech_h2: "技术栈",
  tech_content: TECH_CONTENT,
  contrib_h2: "贡献",
  contrib_line: "欢迎提交错误报告、翻译（{{LANG_COUNT}} 种语言）、UI 优化和 pull requests。阅读 [`CONTRIBUTING.md`](CONTRIBUTING.md) 了解常规提交、变更日志片段、仅限英文的 PR 规则及必要检查，阅读 [`AGENTS.md`](AGENTS.md) 了解代码库架构。",
  tos_h2: "使用条款与许可",
  tos_note: "Creelbox 是用于个人用途的通用桌面工具。你用它下载什么，以及你是否有权下载，由你自己负责 — 包括网站条款和你所在地区的版权法。请勿使用它复制或分发你无权处理的作品；作者对滥用行为不承担任何责任。",
  license_h2: "许可",
  license_note: "基于 [**GNU 通用公共许可协议 v3.0 或更高版本 (GPLv3)**](LICENSE) 发布 — 免费、开源，归你所有。Creelbox 最初是 [Antonio Orionus](https://github.com/antonio-orionus) 的 [Arroxy](https://github.com/Arroxy/Arroxy) 的分支，其版权声明按照许可要求保留在 `LICENSE` 和 `THIRD_PARTY_NOTICES.txt` 中；Creelbox 不是该项目，不带有其任何品牌，也不受其作者认可或支持。此处的错误请提交至 [此仓库](https://github.com/MFayizE/creelbox/issues)。",
  back_to_top: "↑ 回到顶部",
  footer_credit: "GPLv3 · 由 <a href=\"https://github.com/MFayizE\">@MFayizE</a> 构建",
};
