<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../brand/logo/wordmark-reversed.svg">
  <source media="(prefers-color-scheme: light)" srcset="../../brand/logo/wordmark-primary.svg">
  <img alt="Creelbox" src="../../brand/logo/wordmark-primary.svg" height="58">
</picture>

**通用桌面影片下載器**，適用於 YouTube 和 2,000 多個網站 — 內建真實瀏覽器。<br />免費、開源，且可永久保留在 **Windows、macOS 和 Linux** 上。

**無廣告。無帳號。無推銷。除了下載內容本身，不會有任何資料離開您的電腦。**

[![釋出](https://img.shields.io/github/v/release/MFayizE/creelbox?label=Release&color=A7FF00&labelColor=071B18)](https://github.com/MFayizE/creelbox/releases/latest) [![建置](https://img.shields.io/github/actions/workflow/status/MFayizE/creelbox/release.yml?label=Build&labelColor=071B18)](https://github.com/MFayizE/creelbox/actions/workflows/release.yml) [![官方網站](https://img.shields.io/badge/Website-creelbox-A7FF00?labelColor=071B18)](https://mfayize.github.io/creelbox/) ![平台](https://img.shields.io/badge/platforms-Windows%20%7C%20macOS%20%7C%20Linux%20%7C%20Android-A7FF00?labelColor=071B18) [![授權條款](https://img.shields.io/badge/licence-GPLv3-A7FF00?labelColor=071B18)](../../LICENSE) ![語言](https://img.shields.io/badge/languages-50-A7FF00?labelColor=071B18)

[**官方網站 ↗**](https://mfayize.github.io/creelbox/) &nbsp;·&nbsp; [**↓ 安裝 Creelbox**](#install) &nbsp;·&nbsp; [探索畫面](#the-four-screens) &nbsp;·&nbsp; [從原始碼建置](#under-the-hood) &nbsp;·&nbsp; [回報問題](https://github.com/MFayizE/creelbox/issues)

<img src="../../build/banners/zh-Hant-f05378f284.jpg" alt="Creelbox：網址畫面中已準備好下載的連結，旁邊是內建瀏覽器。" width="1200" />

[3 種下載方式](#three-ways-to-start-a-download) · [4 個畫面](#the-four-screens) · [支援內容](#what-it-can-fetch) · [2,000+ 網站](#sites) · [安裝](#install) · [隱私權](#privacy) · [常見問題](#questions) · [建置](#under-the-hood)

</div>

<details>
<summary>🌐 以 50 種語言閱讀此 README</summary>

<br/>

[Afaan Oromoo](README.om.md) · [Bahasa Indonesia](README.id.md) · [Català](README.ca.md) · [Čeština](README.cs.md) · [Dansk](README.da.md) · [Deutsch](README.de.md) · [Eesti](README.et.md) · [English](../../README.md) · [Español](README.es.md) · [Euskara](README.eu.md) · [Français](README.fr.md) · [Galego](README.gl.md) · [Hrvatski](README.hr.md) · [Italiano](README.it.md) · [Kiswahili](README.sw.md) · [Latviešu](README.lv.md) · [Lietuvių](README.lt.md) · [Magyar](README.hu.md) · [Nederlands](README.nl.md) · [Norsk bokmål](README.nb.md) · [O'zbekcha](README.uz.md) · [Polski](README.pl.md) · [Português](README.pt.md) · [Română](README.ro.md) · [Slovenčina](README.sk.md) · [Slovenščina](README.sl.md) · [Suomi](README.fi.md) · [Svenska](README.sv.md) · [Tiếng Việt](README.vi.md) · [Türkçe](README.tr.md) · [አማርኛ](README.am.md) · [עברית](README.he.md) · [العربية](README.ar.md) · [اردو](README.ur.md) · [پښتو](README.ps.md) · [فارسی](README.fa.md) · [বাংলা](README.bn.md) · [हिन्दी](README.hi.md) · [ไทย](README.th.md) · [မြန်မာဘာသာ](README.my.md) · [ខ្មែរ](README.km.md) · [Ελληνικά](README.el.md) · [Български](README.bg.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Українська](README.uk.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · **繁體中文**

</details>

---

## <a id="three-ways-to-start-a-download"></a>三種開始下載的方式

| 📋 貼上連結 | 🧭 瀏覽至該處 | ⚡ 使用快速鍵 |
| :--- | :--- | :--- |
| 複製任何網址，當您切換回 Creelbox 時，它已準備就緒。按一下即可使用目前設定檔將其直接傳送到佇列；再按一下即可開啟逐步格式選擇器。 | **探索**是內建於應用程式中的真實多分頁瀏覽器。以您習慣的方式找到影片，點擊**下載**、對任何連結按右鍵，或透過頁面偵測器抓取多個串流。 | 在任何應用程式中按下全域快速鍵（`Ctrl+Shift+D` / `Cmd+Shift+D`），即可將剪貼簿中的連結加入佇列，無需切換視窗，讓您在閱讀的同時開始下載。 |

## <a id="the-four-screens"></a>四個畫面

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>1. 網址 — 單一連結與批次處理</h3>
      <p>貼上一個連結，Creelbox 會讀取實際內容（單一影片、播放清單、頻道或直播），並提供合適的選項。一次貼上多個連結，系統會自動清除重複項目。</p>
      <img src="../../build/screenshots/zh-Hant/Main-screenshot.webp" alt="Creelbox — URL stream deck with link ready to download" />
    </td>
    <td width="50%" valign="top">
      <h3>2. 探索 — 內建即時瀏覽器</h3>
      <p>一個擁有即時分頁的真實瀏覽器：離開分頁後返回，它仍保持捲動位置並持續播放。在此登入一次即可擷取私人或會員影片，無需匯出 Cookie 檔案，此外還具備目前頁面的串流偵測器。</p>
      <img src="../../build/screenshots/zh-Hant/Explore-browsing-screenshot.webp" alt="Creelbox — Explore built-in browser" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>3. 下載 — 佇列與檢查器</h3>
      <p>所有進行中與已完成的項目，以可排序/搜尋的表格或寬敞的卡片呈現。依狀態、類型或網站篩選；對勾選的列進行批次操作；在側邊面板檢查已寫入的檔案、路徑與原始日誌。</p>
      <img src="../../build/screenshots/zh-Hant/Downloading-in-parallel-screenshot.webp" alt="Creelbox — Downloads queue and live inspector" />
    </td>
    <td width="50%" valign="top">
      <h3>4. 設定檔 — 已儲存的下載配方</h3>
      <p>設定檔是針對<em>「該如何下載？」</em>問題的預存答案，包含解析度、編解碼器、字幕、SponsorBlock、資料夾與檔案名稱。最多可將 5 個設定檔釘選到網址快速列，或為播放清單項目指派個別設定檔。</p>
      <img src="../../build/screenshots/zh-Hant/Download-profiles-screenshot.webp" alt="Creelbox — Download Profiles studio" />
    </td>
  </tr>
</table>

<details>
<summary>📸 更多截圖 — 批次網址、設定檔編輯器、探索登入、8K HDR、剪輯與主題</summary>

<br/>

<table>
  <tr>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/zh-Hant/Bulk-urls-mode-screenshot.webp" alt="批次網址列" /><br/>
      <sub>批次網址列</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/zh-Hant/Profile-editor-screenshot.webp" alt="設定檔編輯器與檔案名稱代碼" /><br/>
      <sub>設定檔編輯器與檔案名稱代碼</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/zh-Hant/Explore-screenshot.webp" alt="探索登入安全指引" /><br/>
      <sub>探索登入安全指引</sub>
    </td>
  </tr>
  <tr>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/zh-Hant/8K-HDR-video-screenshot.webp" alt="8K HDR 與編解碼器選擇" /><br/>
      <sub>8K HDR 與編解碼器選擇</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/zh-Hant/Multi-lang-audio-support-screenshot.webp" alt="多語言音訊軌" /><br/>
      <sub>多語言音訊軌</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/zh-Hant/Part-of-video-screenshot.webp" alt="範圍滑桿與章節剪輯" /><br/>
      <sub>範圍滑桿與章節剪輯</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="../../build/screenshots/zh-Hant/Per-item-playlist-profiles-screenshot.webp" alt="播放清單項目個別設定檔覆寫" /><br/>
      <sub>播放清單項目個別設定檔覆寫</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="../../build/screenshots/zh-Hant/Themes-screenshot.webp" alt="深色與淺色主題" /><br/>
      <sub>深色與淺色主題</sub>
    </td>
  </tr>
</table>

</details>

## <a id="android"></a>Creelbox for Android

Native mobile experience for **Android 8.0+ (64-bit: `arm64-v8a`, `x86_64`)** — built with Capacitor, embedded `yt-dlp` + QuickJS-ng, lossless on-device `MediaMuxer` HD merging, Share Sheet intake (`Share → Creelbox`), built-in ad-free Explore browser with live page link detection, SAF save folder picker, and background foreground-service downloads. 32-bit Android devices are not supported.

<table>
  <tr>
    <td width="25%" align="center" valign="top">
      <img src="../../build/screenshots/android/android-pull.png" alt="Pull & Quick Profiles" /><br/>
      <sub><strong>Pull & Quick Profiles</strong></sub>
    </td>
    <td width="25%" align="center" valign="top">
      <img src="../../build/screenshots/android/android-explore.png" alt="Explore & Live Sniffer" /><br/>
      <sub><strong>Explore & Live Sniffer</strong></sub>
    </td>
    <td width="25%" align="center" valign="top">
      <img src="../../build/screenshots/android/android-downloads.png" alt="Downloads & Live Progress" /><br/>
      <sub><strong>Downloads & Live Progress</strong></sub>
    </td>
    <td width="25%" align="center" valign="top">
      <img src="../../build/screenshots/android/android-profiles.png" alt="Custom Profiles" /><br/>
      <sub><strong>Custom Profiles</strong></sub>
    </td>
  </tr>
</table>

## <a id="what-it-can-fetch"></a>支援內容

| 🎬 畫質與音質 | 🎯 選擇內容 | 📁 儲存位置 |
| :--- | :--- | :--- |
| • 最高 **8K (4320p) / 4K HDR10** (60 fps) 或精簡的 480p–720p<br/>• **最佳畫質 (AV1 · VP9)** 或 **Smart TV (MP4 · H.264)**<br/>• 預設跳過 YouTube **AI 升頻**串流<br/>• 相容立體聲、**環繞音效 / Dolby** 音訊與多語言音軌<br/>• **僅音訊**（保持原樣或轉為 MP3、M4A、Opus、WAV、FLAC）與僅字幕 | • 單一影片、Mix、播放清單、頻道與直播<br/>• 選擇範圍（例如 `1–10`）、章節、精確剪輯或特定音軌<br/>• **為播放清單項目指派不同設定檔**<br/>• **SponsorBlock** — 標記為章節或剪除 7 種分類<br/>• 嵌入章節、中繼資料、封面與 `.m3u` 播放清單 | • 全域目的地或個別設定檔資料夾覆寫<br/>• 自動設定檔與播放清單子資料夾，附帶 `.m3u` 清單<br/>• **14 種檔案名稱代碼** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• 在範本中使用 `/` 自動分類至巢狀資料夾<br/>• 溫和的請求步調與速度限制，防止觸發速率限制 |

## <a id="sites"></a>網站

Creelbox 可從 **YouTube** 及 **2,000 多個其他影片、音訊與廣播網站**下載 — 包括 Vimeo、Twitch、SoundCloud、Bandcamp、Reddit、Dailymotion 和 PeerTube。由執行時管理的 `yt-dlp` 與 `FFmpeg` 引擎驅動，這些引擎會在應用程式內自動更新，無需任何命令列設定。

## <a id="install"></a>📥 安裝

**系統需求：** Windows 10/11 (x64) · macOS 13+ (Apple Silicon & Intel) · Linux (AppImage, Flatpak 或 tar.gz) — 無需 Python、FFmpeg 或 CLI 工具。

| 平台 | 下載 | 備註 |
| :--- | :--- | :--- |
| **Windows** | [![Windows Setup](https://img.shields.io/badge/Windows-Setup-0078D4?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-win-x64-Setup.exe) [![Windows Portable](https://img.shields.io/badge/Windows-Portable-0078D4?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-win-x64-Portable.exe) | 標準 NSIS 安裝程式 (`Setup.exe`) 或免安裝可攜版 (`.exe`)。 |
| **macOS** | [![macOS Apple Silicon](https://img.shields.io/badge/macOS-Apple%20Silicon-000000?style=for-the-badge&logo=apple&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-mac-arm64.dmg) [![macOS Intel](https://img.shields.io/badge/macOS-Intel-000000?style=for-the-badge&logo=apple&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-mac-x64.dmg) | 拖曳至 `Applications` (Apple Silicon & Intel)，或透過 Homebrew cask 安裝。 |
| **Linux** | [![Linux AppImage](https://img.shields.io/badge/Linux-AppImage-FCC624?style=for-the-badge&logo=linux&logoColor=black)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-linux-x64.AppImage) [![Linux Flatpak](https://img.shields.io/badge/Linux-Flatpak-4A90D9?style=for-the-badge&logo=flathub&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-linux-x64.flatpak) [![Linux tar.gz](https://img.shields.io/badge/Linux-tar.gz-6B7280?style=for-the-badge&logo=linux&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-linux-x64.tar.gz) | AppImage (`chmod +x`)、Flatpak 套件或可攜式 `.tar.gz` 封存檔。 |
| **Android** | [![Android APK](https://img.shields.io/badge/Android-APK%20(arm64%20%2F%20universal)-3DDC84?style=for-the-badge&logo=android&logoColor=black)](https://github.com/MFayizE/creelbox/releases) | Android 8.0+ 64-bit APKs (`arm64-v8a`, `x86_64`, or 64-bit `universal`) with in-app updater; 32-bit Android is not supported. |
| **Verify** | [![SHA256 Checksums](https://img.shields.io/badge/SHA256-Checksums-4B5563?style=for-the-badge&logo=github&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/SHA256SUMS) | [**取得最新版本**](https://github.com/MFayizE/creelbox/releases/latest) |

<details>
<summary><strong>Homebrew 與單行 Shell 安裝指令</strong></summary>

<br/>

```bash
# macOS (Homebrew)
brew install --cask MFayizE/creelbox/creelbox

# Linux — AppImage
curl -fsSL https://raw.githubusercontent.com/MFayizE/creelbox/main/scripts/install.sh | sh -s -- --appimage

# Linux — Flatpak
curl -fsSL https://raw.githubusercontent.com/MFayizE/creelbox/main/scripts/install.sh | sh -s -- --flatpak
```

安裝指令碼會為您的機器選擇正確的版本並將其加入 PATH。

</details>

<details>
<summary><strong><a id="windows-first-launch"></a>Windows：首次啟動</strong></summary>

<br/>

Creelbox 尚未進行程式碼簽章，因此 Windows SmartScreen 首次執行時會發出警告。請選擇**其他資訊**，然後選擇**仍要執行**。每個版本發布時提供的校驗碼可讓您在執行前驗證檔案。

<div align="center">
  <img src="../../build/win-smartscreen-more-info.png" width="46%" alt="Windows SmartScreen，已反白顯示「其他資訊」" />
  <img src="../../build/win-smartscreen-run-anyway.png" width="46%" alt="Windows SmartScreen，已反白顯示「仍要執行」" />
</div>

</details>

<details>
<summary><strong><a id="macos-first-launch"></a>macOS：首次啟動</strong></summary>

<br/>

Homebrew cask 會為您處理此問題。如果您直接下載了 `.dmg`，macOS 會顯示無法驗證該應用程式；請在 Finder 中透過 **Control 鍵 + 按一下 → 開啟**來開啟，或清除隔離標記：

```bash
xattr -dr com.apple.quarantine /Applications/Creelbox.app
```

</details>

<details>
<summary><strong><a id="linux-first-launch"></a>Linux：首次啟動</strong></summary>

<br/>

AppImage 需要執行權限 (`chmod +x`)。Flatpak 和 tar.gz 版本可直接執行。在 Wayland 上，Creelbox 使用 portal 進行檔案對話框。

```bash
chmod +x Creelbox-linux-x64.AppImage
./Creelbox-linux-x64.AppImage
```

</details>

## <a id="privacy"></a>隱私

> [!TIP]
> **預設以本機為優先。** Creelbox 沒有使用者帳號、廣告或追蹤。您的下載內容、設定檔與探索瀏覽器工作階段嚴格保留在您的電腦上。

- **未經詢問，資料絕不外流。** Creelbox 預設唯一的流量是傳送至您指定的網站，以及傳送至 GitHub 以進行自身更新與執行時 `yt-dlp` / `FFmpeg` 工具的更新。
- **可選的匿名心跳（預設關閉）：** 若在 *設定 → 行為* 中啟用，將傳送每日 Ping，僅包含應用程式版本、安裝管道、作業系統、語言、國家與引擎設定健康狀態 — **絕不包含 ID、網址、影片標題或檔案名稱**。
- **登入資訊保持隔離。** 探索中的工作階段存在於磁碟上隔離的瀏覽器設定檔中；Creelbox 從不讀取、複製或上傳這些資訊。
- **您的媒體庫即為純檔案。** 佇列狀態與設定檔位於您的使用者資料夾中；刪除它們，Creelbox 就會遺忘。*儲存診斷資訊*會在打包日誌前移除您的作業系統使用者名稱/路徑。

> [!WARNING]
> **使用 Cookie / 探索登入時的帳號注意事項：** YouTube 等網站可能會標記（有時會限制）下載工具所使用 Cookie 的帳號。如果您為了下載私人或年齡限制影片而在探索中登入，請盡可能使用次要帳號。

## <a id="questions"></a>常見問題

<details><summary><strong>為什麼「最佳畫質」(AV1 / VP9) 有時無法在 QuickTime 或舊款電視上播放？</strong></summary>

<br/>AV1 和 VP9 以最小的檔案大小提供最清晰的畫質，並可在 VLC、mpv 和現代瀏覽器中流暢播放。若要在舊款電視、QuickTime 或影片編輯器上確保相容性，請選擇任何 **Smart TV (MP4 · H.264)** 設定檔。

</details>

<details><summary><strong>我可以只下載音訊或避免大型播放清單的速率限制嗎？</strong></summary>

<br/>可以 — 提取音訊並保持原樣，或轉換為 MP3、M4A、Opus、WAV 或 FLAC，並嵌入封面與標籤。對於大型播放清單，請在 *設定 → 網路* 中將 **溫和下載** 保持在 *平衡* 或 *謹慎*，並將 *同時下載數* 設定為較低值 (1–2)。

</details>

<details><summary><strong>為什麼下載器內要內建瀏覽器？</strong></summary>

<br/>因為有些影片只有在登入帳號後才能看見，且尋找影片比複製網址更容易。在探索中登入意味著 Creelbox 可以擷取您的私人影片、「稍後觀看」與「喜歡的影片」清單，而無需您匯出 Cookie 檔案。

</details>

<details><summary><strong>我需要自己安裝 yt-dlp 或 FFmpeg 嗎？</strong></summary>

<br/>不需要。Creelbox 會在首次執行時擷取兩者，並自動保持 yt-dlp 為最新狀態。FFmpeg 安裝一次後，會在更新後保留。

</details>

<details><summary><strong>使用第二個帳號是個好主意嗎？</strong></summary>

<br/>對於 YouTube 來說，是的。從單一帳號頻繁下載可能會引起注意。基於這個原因，Creelbox 在首次使用時建議使用次要帳號，選擇權在您手中。

</details>

<details><summary><strong>網站變更時會失效嗎？</strong></summary>

<br/>有時會短暫失效。yt-dlp 是負責適應變更的工具，而 Creelbox 會自動保持其更新，因此大多數問題無需更新應用程式即可自動修復。

</details>

<details><summary><strong>應用程式支援多少種語言？</strong></summary>

<br/>介面已翻譯成 50 種語言，並預設遵循您的系統語言。

</details>

<details><summary><strong>這合法嗎？</strong></summary>

<br/>下載您有權擁有的內容是合法的。下載您無權擁有的內容則否，任何工具都無法改變這一點。請參閱下方的條款。

</details>

## <a id="when-something-goes-wrong"></a>當發生問題時

1. **檢查列日誌：** 在*下載*畫面上，選擇失敗的項目並開啟右側檢查器中的**日誌**分頁，查看確切的引擎訊息。
2. **儲存診斷檔案：** 前往*設定 → 行為 → 儲存診斷資訊*，將版本與近期日誌打包，並移除您的使用者資料夾路徑。
3. **開啟問題回報：** 將該壓縮檔附加到 [GitHub Issues](https://github.com/MFayizE/creelbox/issues)，以便我們快速重現並修復。

<details>
<summary><strong>從終端機啟動以取得詳細啟動日誌 (<code>--enable-logging --v=1</code>)</strong></summary>

<br/>

```powershell
# Windows (portable) — PowerShell, from the folder holding the exe
.\Creelbox-win-x64-Portable.exe --enable-logging --v=1
```

```bash
# macOS
/Applications/Creelbox.app/Contents/MacOS/Creelbox --enable-logging --v=1

# Linux (AppImage)
./Creelbox-linux-x64.AppImage --enable-logging --v=1
```

將產生的檔案或終端機輸出附加到您的問題回報中。

</details>

## <a id="under-the-hood"></a>技術細節

<details>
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
| Node.js | 24.21.0 | `mise install` 或 `.node-version` |
| Bun | 1.4.2 | `mise install` 或 `package.json` `packageManager` |

建議：安裝 `mise`，然後在 checkout 中執行 `mise install`。若無 mise，請在執行 `bun run bootstrap` 前，手動從 `.node-version` 啟用 Node.js，並從 `package.json` 啟用 Bun。

### Windows

```powershell
powershell -c "irm bun.sh/install.ps1 | iex"
```

原生重建可能需要 Visual Studio Build Tools (桌面開發 C++) 與 Python。

### macOS

```bash
brew install mise
xcode-select --install
```

複製後，在 checkout 中執行 `mise trust && mise install`。如果您的 shell 已經使用 `fnm`、`nvm` 或 Homebrew Bun，請在 `~/.zshrc` 中啟用 mise，讓 Creelbox 取得 Node.js 24.21.0 與 Bun 1.4.2：

```bash
printf '\n# mise\nif command -v mise >/dev/null 2>&1; then\n  eval "$(mise activate zsh)"\nfi\n' >> ~/.zshrc
exec zsh
```

### Linux (Ubuntu / Debian)

```bash
curl -fsSL https://bun.sh/install | bash

# 建置 + Electron 執行時依賴
sudo apt install -y build-essential python3 tar libgtk-3-0 libnss3 libasound2t64

# 僅 E2E 測試 (Electron 需要顯示器)
sudo apt install -y xvfb
```

</details>

### 複製並執行

```bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
```

### 建置與打包

```bash
bun run build        # 型別檢查 + 編譯
bun run dist         # 為目前作業系統打包
bun run dist:win     # 在受支援的主機上打包 Windows 目標
```

> `bun run bootstrap` 會安裝依賴、重建 Electron 原生模組、驗證 Electron、為開發準備嵌入式 ffmpeg/ffprobe，並安裝 Playwright Chromium。發行版本會在執行時於您的應用程式資料夾中乾淨地擷取 yt-dlp、ffmpeg 與 ffprobe — 安裝程式中不包含這些檔案。

## <a id="contributing"></a>參與貢獻

歡迎提交錯誤回報、翻譯 (50 種語言)、UI 優化與 Pull Request。請閱讀 [`CONTRIBUTING.md`](../../CONTRIBUTING.md) 以了解慣例提交、變更日誌片段、僅限英文的 PR 規則與必要檢查，並閱讀 [`AGENTS.md`](../../AGENTS.md) 以了解程式碼架構。

## <a id="terms-of-use"></a><a id="licence"></a>使用條款與授權

Creelbox 是一款供個人使用的通用桌面工具。您使用它下載的內容，以及您是否擁有相關權利，皆由您自行負責 — 包括網站條款與您所在地區的版權法。請勿使用它來複製或分發您無權擁有的作品；作者對任何濫用行為不承擔任何責任。

依據 [**GNU General Public License v3.0 或更新版本 (GPLv3)**](../../LICENSE) 發布 — 免費、開源，且可永久保留。Creelbox 最初是 Antonio Orionus 的 GPLv3 專案的分支，其版權聲明依該授權要求保留在 `LICENSE` 與 `THIRD_PARTY_NOTICES.txt` 中；Creelbox 並非該專案，不帶有其任何品牌，且未獲得其作者的背書或支援。此處的問題請回報至 [此儲存庫](https://github.com/MFayizE/creelbox/issues)。

---

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../brand/logo/monogram-reversed.svg">
  <source media="(prefers-color-scheme: light)" srcset="../../brand/logo/monogram-primary.svg">
  <img alt="Creelbox" src="../../brand/logo/monogram-primary.svg" width="38" height="25">
</picture>

GPLv3 · 由 <a href="https://github.com/MFayizE">@MFayizE</a> 打造 · <a href="#top">↑ 回到頂部</a>

<sub>最後更新：2026-12-25。</sub>

</div>
