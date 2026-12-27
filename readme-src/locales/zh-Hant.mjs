const TECH_CONTENT = `<details>
<summary><strong>堆疊</strong></summary>

- **Electron** — 跨平台桌面外殼
- **React 19** + **TypeScript** — UI
- **Tailwind CSS v4** — 樣式
- **Zustand** — 狀態管理
- **yt-dlp** + **ffmpeg** — 下載與混流引擎（執行時擷取：yt-dlp 保持最新，ffmpeg/ffprobe 安裝一次並在更新後保留）
- **Vite** + **electron-vite** — 建置工具
- **Vitest** + **Playwright** — 單元測試與端到端測試

</details>

<details>
<summary><strong>先決條件與平台設定 — 所有平台、Windows、macOS 與 Linux</strong></summary>

### 所有平台

| 工具 | 版本 | 安裝 |
| --- | --- | --- |
| Git | 任意 | [git-scm.com](https://git-scm.com) |
| Node.js | 24.21.0 | \`mise install\` 或 \`.node-version\` |
| Bun | 1.4.2 | \`mise install\` 或 \`package.json\` \`packageManager\` |

建議：安裝 \`mise\`，然後在 checkout 中執行 \`mise install\`。若無 mise，請在執行 \`bun run bootstrap\` 前，手動從 \`.node-version\` 啟用 Node.js，並從 \`package.json\` 啟用 Bun。

### Windows

\`\`\`powershell
powershell -c "irm bun.sh/install.ps1 | iex"
\`\`\`

原生重建可能需要 Visual Studio Build Tools (桌面開發 C++) 與 Python。

### macOS

\`\`\`bash
brew install mise
xcode-select --install
\`\`\`

複製後，在 checkout 中執行 \`mise trust && mise install\`。如果您的 shell 已經使用 \`fnm\`、\`nvm\` 或 Homebrew Bun，請在 \`~/.zshrc\` 中啟用 mise，讓 Creelbox 取得 Node.js 24.21.0 與 Bun 1.4.2：

\`\`\`bash
printf '\\n# mise\\nif command -v mise >/dev/null 2>&1; then\\n  eval "$(mise activate zsh)"\\nfi\\n' >> ~/.zshrc
exec zsh
\`\`\`

### Linux (Ubuntu / Debian)

\`\`\`bash
curl -fsSL https://bun.sh/install | bash

# 建置 + Electron 執行時依賴
sudo apt install -y build-essential python3 tar libgtk-3-0 libnss3 libasound2t64

# 僅 E2E 測試 (Electron 需要顯示器)
sudo apt install -y xvfb
\`\`\`

</details>

### 複製並執行

\`\`\`bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
\`\`\`

### 建置與打包

\`\`\`bash
bun run build        # 型別檢查 + 編譯
bun run dist         # 為目前作業系統打包
bun run dist:win     # 在受支援的主機上打包 Windows 目標
\`\`\`

> \`bun run bootstrap\` 會安裝依賴、重建 Electron 原生模組、驗證 Electron、為開發準備嵌入式 ffmpeg/ffprobe，並安裝 Playwright Chromium。發行版本會在執行時於您的應用程式資料夾中乾淨地擷取 yt-dlp、ffmpeg 與 ffprobe — 安裝程式中不包含這些檔案。`;

export const zhHant = {
  icon_alt: "Creelbox 圖示",
  hero_image_alt: "Creelbox：網址畫面中已準備好下載的連結，旁邊是內建瀏覽器。",
  hero_banner_line1: "貼上連結，",
  hero_banner_line2: "或隨意瀏覽。",
  title: "**通用影片下載器**，適用於 YouTube 和 2,000 多個網站 — 內建真實瀏覽器。<br />免費、開源，且可永久保留在 **Windows、macOS、Linux 和 Android** 上。",
  tagline: "無廣告。無帳號。無推銷。除了下載內容本身，不會有任何資料離開您的電腦。",
  read_in_label: "閱讀語言：",
  read_in_summary: "以 {{LANG_COUNT}} 種語言閱讀此 README",
  badge_release_alt: "釋出",
  badge_build_alt: "建置",
  badge_website_alt: "官方網站",
  badge_platforms_alt: "平台",
  badge_license_alt: "授權條款",
  badge_i18n_alt: "語言",
    cta_website: "官方網站",
cta_latest: "↓ 安裝 Creelbox",
  cta_screens: "探索畫面",
  cta_source: "從原始碼建置",
  cta_issue: "回報問題",
  last_updated: "最後更新：{{LAST_UPDATED}}。",
  toc_heading: "目錄",
  nav_start: "3 種下載方式",
  nav_screens: "4 個畫面",
  nav_can: "支援內容",
  nav_sites: "2,000+ 網站",
  nav_install: "安裝",
  nav_privacy: "隱私權",
  nav_faq: "常見問題",
  nav_tech: "建置",
  start_h2: "三種開始下載的方式",
  start_paste_h3: "貼上連結",
  start_paste: "複製任何網址，當您切換回 Creelbox 時，它已準備就緒。按一下即可使用目前設定檔將其直接傳送到佇列；再按一下即可開啟逐步格式選擇器。",
  start_browse_h3: "瀏覽至該處",
  start_browse: "**探索**是內建於應用程式中的真實多分頁瀏覽器。以您習慣的方式找到影片，點擊**下載**、對任何連結按右鍵，或透過頁面偵測器抓取多個串流。",
  start_hotkey_h3: "使用快速鍵",
  start_hotkey: "在任何應用程式中按下全域快速鍵（`Ctrl+Shift+D` / `Cmd+Shift+D`），即可將剪貼簿中的連結加入佇列，無需切換視窗，讓您在閱讀的同時開始下載。",
  screens_h2: "四個畫面",
  screen_url_h3: "網址",
  screen_url_subtitle: "單一連結與批次處理",
  screen_url: "貼上一個連結，Creelbox 會讀取實際內容（單一影片、播放清單、頻道或直播），並提供合適的選項。一次貼上多個連結，系統會自動清除重複項目。",
  screen_explore_h3: "探索",
  screen_explore_subtitle: "內建即時瀏覽器",
  screen_explore: "一個擁有即時分頁的真實瀏覽器：離開分頁後返回，它仍保持捲動位置並持續播放。在此登入一次即可擷取私人或會員影片，無需匯出 Cookie 檔案，此外還具備目前頁面的串流偵測器。",
  screen_downloads_h3: "下載",
  screen_downloads_subtitle: "佇列與檢查器",
  screen_downloads: "所有進行中與已完成的項目，以可排序/搜尋的表格或寬敞的卡片呈現。依狀態、類型或網站篩選；對勾選的列進行批次操作；在側邊面板檢查已寫入的檔案、路徑與原始日誌。",
  screen_profiles_h3: "設定檔",
  screen_profiles_subtitle: "已儲存的下載配方",
  screen_profiles: "設定檔是針對<em>「該如何下載？」</em>問題的預存答案，包含解析度、編解碼器、字幕、SponsorBlock、資料夾與檔案名稱。最多可將 5 個設定檔釘選到網址快速列，或為播放清單項目指派個別設定檔。",
  more_screenshots_summary: "更多截圖 — 批次網址、設定檔編輯器、探索登入、8K HDR、剪輯與主題",
  shot_bulk_cap: "批次網址列",
  shot_editor_cap: "設定檔編輯器與檔案名稱代碼",
  shot_explore_cap: "探索登入安全指引",
  shot_8k_cap: "8K HDR 與編解碼器選擇",
  shot_audio_cap: "多語言音訊軌",
  shot_part_cap: "範圍滑桿與章節剪輯",
  shot_per_item_cap: "播放清單項目個別設定檔覆寫",
  shot_themes_cap: "深色與淺色主題",
  android_h2: "Android 版 Creelbox",
  android_intro: "專為 **Android 8.0+（64 位元：`arm64-v8a`、`x86_64`）**打造的原生行動體驗——使用 Capacitor 建置，內建 `yt-dlp` + QuickJS-ng，支援透過 `MediaMuxer` 在裝置端無損合併高畫質影片、透過系統分享表單匯入（`分享 → Creelbox`）、內建無廣告的探索瀏覽器並即時偵測頁面連結、SAF 儲存資料夾選擇器，以及透過前景服務進行背景下載。不支援 32 位元 Android 裝置。",
  android_shot_pull: "下載與快速設定檔",
  android_shot_explore: "探索與即時偵測",
  android_shot_downloads: "下載與即時進度",
  android_shot_profiles: "自訂設定檔",
  can_h2: "支援內容",
  can_quality_h3: "畫質與音質",
  can_quality_summary: "• 最高 **8K (4320p) / 4K HDR10** (60 fps) 或精簡的 480p–720p<br/>• **最佳畫質 (AV1 · VP9)** 或 **Smart TV (MP4 · H.264)**<br/>• 預設跳過 YouTube **AI 升頻**串流<br/>• 相容立體聲、**環繞音效 / Dolby** 音訊與多語言音軌<br/>• **僅音訊**（保持原樣或轉為 MP3、M4A、Opus、WAV、FLAC）與僅字幕",
  can_quality_1: "最高 **8K (4320p)**，包含 4K UHD、1440p、1080p、720p 及更低解析度",
  can_quality_2: "**60 fps 與 HDR10** 保持原樣，絕不壓縮",
  can_quality_3: "**AV1、VP9 與 H.264** — 選擇編解碼器，或讓設定檔自動偏好設定",
  can_quality_4: "網站提供的**環繞音效與 Dolby** 音訊軌",
  can_quality_5: "單一影片中的**多種音訊語言**，可於下載時選擇",
  can_quality_6: "**僅音訊**，保持原樣或轉換為 MP3、M4A、Opus、WAV 或 FLAC",
  can_pick_h3: "選擇內容",
  can_pick_summary: "• 單一影片、Mix、播放清單、頻道與直播<br/>• 選擇範圍（例如 `1–10`）、章節、精確剪輯或特定音軌<br/>• **為播放清單項目指派不同設定檔**<br/>• **SponsorBlock** — 標記為章節或剪除 7 種分類<br/>• 嵌入章節、中繼資料、封面與 `.m3u` 播放清單",
  can_pick_1: "**影片片段** — 拖曳範圍或選擇章節，在需要時進行精確剪輯",
  can_pick_2: "**播放清單與頻道** — 全部下載、下載前 N 個，或下載您勾選的項目",
  can_pick_3: "**字幕** — 網站提供的任何語言，可嵌入或儲存為獨立檔案，若無字幕則自動產生字幕",
  can_pick_4: "**SponsorBlock** 片段標記為章節或直接剪除",
  can_pick_5: "**縮圖、章節與中繼資料**寫入檔案中",
  can_where_h3: "儲存位置",
  can_where_summary: "• 全域目的地或個別設定檔資料夾覆寫<br/>• 自動設定檔與播放清單子資料夾，附帶 `.m3u` 清單<br/>• **14 種檔案名稱代碼** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• 在範本中使用 `/` 自動分類至巢狀資料夾<br/>• 溫和的請求步調與速度限制，防止觸發速率限制",
  can_where_1: "每個設定檔一個資料夾，或全部儲存於同一處",
  can_where_2: "來自範本的檔案名稱 — 標題、上傳者、日期、解析度、索引",
  can_where_3: "播放清單保持為資料夾，並附帶 `.m3u` 檔案",
  can_where_4: "同時進行多個下載，並可視需要設定速度上限",
  sites_h2: "網站",
  sites_line: "Creelbox 可從 **YouTube** 及 **2,000 多個其他影片、音訊與廣播網站**下載 — 包括 Vimeo、Twitch、SoundCloud、Bandcamp、Reddit、Dailymotion 和 PeerTube。由執行時管理的 `yt-dlp` 與 `FFmpeg` 引擎驅動，這些引擎會在應用程式內自動更新，無需任何命令列設定。",
  dl_h2: "安裝",
  dl_requirements: "**系統需求：** Windows 10/11 (x64) · macOS 13+（Apple Silicon 與 Intel）· Linux x86_64（AppImage、Flatpak 或 tar.gz）· Android 8.0+（64 位元 APK）——無需 Python、FFmpeg 或命令列工具。",
  dl_oneline_note: "Linux 安裝指令碼會將 `x86_64` 版本安裝至 `~/.local/bin`，且若 `~/.local/bin` 尚未加入你的 PATH，會發出提醒。",
  dl_platform_col: "平台",
  dl_format_col: "下載",
  dl_notes_col: "備註",
  dl_win_package_note: "標準 NSIS 安裝程式（`Setup.exe`）、可攜版（`.exe`，共用 `%APPDATA%\\creelbox`），或 Scoop（`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`）。",
  dl_mac_package_note: "拖曳至 `Applications` (Apple Silicon & Intel)，或透過 Homebrew cask 安裝。",
  dl_linux_package_note: "`x86_64` AppImage（`chmod +x`）、Flatpak 套件或可攜式 `.tar.gz` 壓縮檔。",
  dl_android_package_note: "內建更新程式的 Android 8.0+ 64 位元 APK（`arm64-v8a`、`x86_64` 或 64 位元 `universal`）；不支援 32 位元 Android。",
  dl_cli_summary: "Homebrew 與單行 Shell 安裝指令",
  dl_grab: "取得最新版本",
  dl_win_first_h3: "Windows：首次啟動",
  dl_win_smartscreen_intro: "Creelbox 尚未進行程式碼簽章，因此 Windows SmartScreen 首次執行時會發出警告。請選擇**其他資訊**，然後選擇**仍要執行**。每個版本發布時提供的校驗碼可讓您在執行前驗證檔案。",
  dl_macos_first_h3: "macOS：首次啟動",
  dl_macos_first: "Homebrew cask 會自動為你處理。若你是直接下載 `.dmg`，macOS 會封鎖首次啟動；請開啟 **系統設定 → 隱私權與安全性** 並選擇 **強制打開**，或清除隔離標記：",
  dl_linux_first_h3: "Linux：首次啟動",
  dl_linux_first: "AppImage 需要可執行權限（`chmod +x`）。Flatpak 與 tar.gz 版本可直接執行。在 Wayland 上，Creelbox 會透過 portal 使用檔案對話框與全域快捷鍵（如有需要，請在桌面的鍵盤快捷鍵設定中確認或綁定快捷鍵）；瀏覽器 Cookie 解密會使用桌面 Secret Service（`org.freedesktop.secrets`）。若因 GPU 驅動程式問題導致視窗開啟後為空白，請在使用者資料資料夾中建立包含 `{\"disable-hardware-acceleration\": true}` 的 `argv.json` 檔案並重新啟動。",
  shot_smartscreen_more_alt: "Windows SmartScreen，已反白顯示「其他資訊」",
  shot_smartscreen_run_alt: "Windows SmartScreen，已反白顯示「仍要執行」",
  privacy_h2: "隱私",
  privacy_tip_title: "預設以本機為優先。",
  privacy_tip_body: "Creelbox 沒有使用者帳號、廣告或追蹤。您的下載內容、設定檔與探索瀏覽器工作階段嚴格保留在您的電腦上。",
  privacy_1: "**未經詢問不會送出任何內容。** 預設情況下，Creelbox 只會連線到你指定的網站、連線至 GitHub 以取得自身更新與執行階段 `yt-dlp` / `FFmpeg` 工具，以及在啟動時向 YouTube 發送一次請求以預熱工作階段權杖。",
  privacy_2: "**可選的匿名心跳（預設關閉）：** 若在 *設定 → 行為* 中啟用，將傳送每日 Ping，僅包含應用程式版本、安裝管道、作業系統、語言、國家與引擎設定健康狀態 — **絕不包含 ID、網址、影片標題或檔案名稱**。",
  privacy_3: "**登入狀態維持隔離。** 探索中的工作階段儲存在磁碟上獨立的瀏覽器設定檔中；當你從已登入的網站下載時，Cookie 會在此電腦上讀取並複製，僅傳送給正在下載的目標網站，絕不會傳送給 Creelbox。",
  privacy_4: "**你的媒體庫都是一般檔案。** 設定、佇列狀態、探索登入資訊與已下載的工具皆位於你的使用者資料資料夾中（Windows 上含 Portable/Scoop 為 `%APPDATA%\\creelbox`，macOS 上為 `~/Library/Application Support/creelbox`，Linux 上為 `${XDG_CONFIG_HOME:-~/.config}/creelbox`，Flatpak 上為 `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox`）；解除安裝不會刪除此資料夾，除非你選擇刪除它。*儲存診斷檔案* 在封裝記錄前會自動移除你的作業系統使用者名稱與路徑。",
  privacy_warn_title: "使用 Cookie / 探索登入時的帳號注意事項：",
  privacy_warn_body: "YouTube 等網站可能會標記（有時會限制）下載工具所使用 Cookie 的帳號。如果您為了下載私人或年齡限制影片而在探索中登入，請盡可能使用次要帳號。",
  faq_h2: "常見問題",
  faq_q1: "我需要自己安裝 yt-dlp 或 FFmpeg 嗎？",
  faq_a1: "不需要。Creelbox 會在首次執行時擷取兩者，並自動保持 yt-dlp 為最新狀態。FFmpeg 安裝一次後，會在更新後保留。",
  faq_q2: "為什麼下載器內要內建瀏覽器？",
  faq_a2: "因為有些影片只有在登入帳號後才能看見，且尋找影片比複製網址更容易。在探索中登入意味著 Creelbox 可以擷取您的私人影片、「稍後觀看」與「喜歡的影片」清單，而無需您匯出 Cookie 檔案。",
  faq_q3: "使用第二個帳號是個好主意嗎？",
  faq_a3: "對於 YouTube 來說，是的。從單一帳號頻繁下載可能會引起注意。基於這個原因，Creelbox 在首次使用時建議使用次要帳號，選擇權在您手中。",
  faq_q4: "網站變更時會失效嗎？",
  faq_a4: "有時會短暫失效。yt-dlp 是負責適應變更的工具，而 Creelbox 會自動保持其更新，因此大多數問題無需更新應用程式即可自動修復。",
  faq_q5: "為什麼「最佳畫質」(AV1 / VP9) 有時無法在 QuickTime 或舊款電視上播放？",
  faq_a5: "AV1 和 VP9 以最小的檔案大小提供最清晰的畫質，並可在 VLC、mpv 和現代瀏覽器中流暢播放。若要在舊款電視、QuickTime 或影片編輯器上確保相容性，請選擇任何 **Smart TV (MP4 · H.264)** 設定檔。",
  faq_q6: "我可以只下載音訊或避免大型播放清單的速率限制嗎？",
  faq_a6: "可以 — 提取音訊並保持原樣，或轉換為 MP3、M4A、Opus、WAV 或 FLAC，並嵌入封面與標籤。對於大型播放清單，請在 *設定 → 網路* 中將 **溫和下載** 保持在 *平衡* 或 *謹慎*，並將 *同時下載數* 設定為較低值 (1–2)。",
  faq_q7: "應用程式支援多少種語言？",
  faq_a7: "介面已翻譯成 {{LANG_COUNT}} 種語言，並預設遵循您的系統語言。",
  faq_q8: "這合法嗎？",
  faq_a8: "下載您有權擁有的內容是合法的。下載您無權擁有的內容則否，任何工具都無法改變這一點。請參閱下方的條款。",
  trouble_h2: "當發生問題時",
  trouble_intro: "1. **檢查列日誌：** 在*下載*畫面上，選擇失敗的項目並開啟右側檢查器中的**日誌**分頁，查看確切的引擎訊息。\n2. **儲存診斷檔案：** 前往*設定 → 行為 → 儲存診斷資訊*，將版本與近期日誌打包，並移除您的使用者資料夾路徑。\n3. **開啟問題回報：** 將該壓縮檔附加到 [GitHub Issues](https://github.com/MFayizE/creelbox/issues)，以便我們快速重現並修復。",
  trouble_terminal_summary: "從終端機啟動以取得詳細啟動日誌 (<code>--enable-logging --v=1</code>)",
  trouble_logs_note: "將產生的檔案或終端機輸出附加到您的問題回報中。",
  tech_h2: "技術細節",
  tech_content: TECH_CONTENT,
  contrib_h2: "參與貢獻",
  contrib_line: "歡迎提交錯誤回報、翻譯 ({{LANG_COUNT}} 種語言)、UI 優化與 Pull Request。請閱讀 [`CONTRIBUTING.md`](CONTRIBUTING.md) 以了解慣例提交、變更日誌片段、僅限英文的 PR 規則與必要檢查，並閱讀 [`AGENTS.md`](AGENTS.md) 以了解程式碼架構。",
  tos_h2: "使用條款與授權",
  tos_note: "Creelbox 是一款供個人使用的通用桌面工具。您使用它下載的內容，以及您是否擁有相關權利，皆由您自行負責 — 包括網站條款與您所在地區的版權法。請勿使用它來複製或分發您無權擁有的作品；作者對任何濫用行為不承擔任何責任。",
  license_h2: "授權",
  license_note: "依據 [**GNU General Public License v3.0 或更新版本 (GPLv3)**](LICENSE) 發布 — 免費、開源，且可永久保留。Creelbox 最初是 [Antonio Orionus](https://github.com/antonio-orionus) 的 [Arroxy](https://github.com/Arroxy/Arroxy) 的分支，其版權聲明依該授權要求保留在 `LICENSE` 與 `THIRD_PARTY_NOTICES.txt` 中；Creelbox 並非該專案，不帶有其任何品牌，且未獲得其作者的背書或支援。此處的問題請回報至 [此儲存庫](https://github.com/MFayizE/creelbox/issues)。",
  back_to_top: "↑ 回到頂部",
  footer_credit: "GPLv3 · 由 <a href=\"https://github.com/MFayizE\">@MFayizE</a> 打造",
};
