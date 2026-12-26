<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="brand/logo/wordmark-reversed.svg">
  <source media="(prefers-color-scheme: light)" srcset="brand/logo/wordmark-primary.svg">
  <img alt="Creelbox" src="brand/logo/wordmark-primary.svg" height="58">
</picture>

**The universal video downloader** for YouTube and 2,000+ other sites — with a real browser built in.<br />Free, open source, and yours to keep on **Windows, macOS, Linux, and Android**.

**No ads. No accounts. No upsell. Nothing leaves your machine but the download itself.**

[![Release](https://img.shields.io/github/v/release/MFayizE/creelbox?label=Release&color=A7FF00&labelColor=071B18)](https://github.com/MFayizE/creelbox/releases/latest) [![Build](https://img.shields.io/github/actions/workflow/status/MFayizE/creelbox/release.yml?label=Build&labelColor=071B18)](https://github.com/MFayizE/creelbox/actions/workflows/release.yml) [![Website](https://img.shields.io/badge/Website-creelbox-A7FF00?labelColor=071B18)](https://mfayize.github.io/creelbox/) ![Platforms](https://img.shields.io/badge/platforms-Windows%20%7C%20macOS%20%7C%20Linux%20%7C%20Android-A7FF00?labelColor=071B18) [![License](https://img.shields.io/badge/licence-GPLv3-A7FF00?labelColor=071B18)](LICENSE) ![Languages](https://img.shields.io/badge/languages-50-A7FF00?labelColor=071B18)

[**Website ↗**](https://mfayize.github.io/creelbox/) &nbsp;·&nbsp; [**↓ Install Creelbox**](#install) &nbsp;·&nbsp; [Explore the screens](#the-four-screens) &nbsp;·&nbsp; [Build from source](#under-the-hood) &nbsp;·&nbsp; [Report an issue](https://github.com/MFayizE/creelbox/issues)

<img src="build/banners/en-cad9e345fc.jpg" alt="Creelbox: the URL screen with a link ready to download, beside the built-in browser." width="1200" />

[3 Ways to Pull](#three-ways-to-start-a-download) · [The 4 Screens](#the-four-screens) · [What It Fetches](#what-it-can-fetch) · [2,000+ Sites](#sites) · [Install](#install) · [Privacy](#privacy) · [FAQ](#questions) · [Build](#under-the-hood)

</div>

<details>
<summary>🌐 Read this README in 50 languages</summary>

<br/>

[Afaan Oromoo](docs/readme/README.om.md) · [Bahasa Indonesia](docs/readme/README.id.md) · [Català](docs/readme/README.ca.md) · [Čeština](docs/readme/README.cs.md) · [Dansk](docs/readme/README.da.md) · [Deutsch](docs/readme/README.de.md) · [Eesti](docs/readme/README.et.md) · **English** · [Español](docs/readme/README.es.md) · [Euskara](docs/readme/README.eu.md) · [Français](docs/readme/README.fr.md) · [Galego](docs/readme/README.gl.md) · [Hrvatski](docs/readme/README.hr.md) · [Italiano](docs/readme/README.it.md) · [Kiswahili](docs/readme/README.sw.md) · [Latviešu](docs/readme/README.lv.md) · [Lietuvių](docs/readme/README.lt.md) · [Magyar](docs/readme/README.hu.md) · [Nederlands](docs/readme/README.nl.md) · [Norsk bokmål](docs/readme/README.nb.md) · [O'zbekcha](docs/readme/README.uz.md) · [Polski](docs/readme/README.pl.md) · [Português](docs/readme/README.pt.md) · [Română](docs/readme/README.ro.md) · [Slovenčina](docs/readme/README.sk.md) · [Slovenščina](docs/readme/README.sl.md) · [Suomi](docs/readme/README.fi.md) · [Svenska](docs/readme/README.sv.md) · [Tiếng Việt](docs/readme/README.vi.md) · [Türkçe](docs/readme/README.tr.md) · [አማርኛ](docs/readme/README.am.md) · [עברית](docs/readme/README.he.md) · [العربية](docs/readme/README.ar.md) · [اردو](docs/readme/README.ur.md) · [پښتو](docs/readme/README.ps.md) · [فارسی](docs/readme/README.fa.md) · [বাংলা](docs/readme/README.bn.md) · [हिन्दी](docs/readme/README.hi.md) · [ไทย](docs/readme/README.th.md) · [မြန်မာဘာသာ](docs/readme/README.my.md) · [ខ្មែរ](docs/readme/README.km.md) · [Ελληνικά](docs/readme/README.el.md) · [Български](docs/readme/README.bg.md) · [Русский](docs/readme/README.ru.md) · [Српски](docs/readme/README.sr.md) · [Українська](docs/readme/README.uk.md) · [中文](docs/readme/README.zh.md) · [日本語](docs/readme/README.ja.md) · [한국어](docs/readme/README.ko.md) · [繁體中文](docs/readme/README.zh-Hant.md)

</details>

---

## <a id="three-ways-to-start-a-download"></a>Three ways to start a download

| 📋 Paste a link | 🧭 Browse to it | ⚡ Use the hotkey |
| :--- | :--- | :--- |
| Copy an address anywhere and Creelbox has it waiting when you switch back. One click sends it straight to the queue with your active profile; one more opens the step-by-step format picker. | **Explore** is a real multi-tab browser built right into the app. Find a video the way you normally would, click **Download**, right-click any link, or grab multiple streams via the page detector. | Press the global shortcut (`Ctrl+Shift+D` / `Cmd+Shift+D`) from any app to queue whatever link is on your clipboard without switching windows, so downloads start while you keep reading. |

## <a id="the-four-screens"></a>The four screens

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>1. URL — Single links & batches</h3>
      <p>Paste one link and Creelbox reads what is actually there — a single video, playlist, channel, or live stream — and offers the choices that fit. Paste several links at once and duplicates are cleaned automatically.</p>
      <img src="build/screenshots/en/Main-screenshot.webp" alt="Creelbox — URL stream deck with link ready to download" />
    </td>
    <td width="50%" valign="top">
      <h3>2. Explore — Built-in live browser</h3>
      <p>A real browser with live tabs: leave a tab and return to find it still scrolled and playing. Sign in once here to fetch private or member videos with no cookie file to export, plus a stream detector for the current page.</p>
      <img src="build/screenshots/en/Explore-browsing-screenshot.webp" alt="Creelbox — Explore built-in browser" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>3. Downloads — Queue & inspector</h3>
      <p>Everything in flight and finished, as a sortable/searchable table or spacious cards. Filter by status, type, or site; batch-act on ticked rows; inspect written files, paths, and raw logs in the side panel.</p>
      <img src="build/screenshots/en/Downloading-in-parallel-screenshot.webp" alt="Creelbox — Downloads queue and live inspector" />
    </td>
    <td width="50%" valign="top">
      <h3>4. Profiles — Saved download recipes</h3>
      <p>A profile is a saved answer to <em>"how should this be downloaded?"</em> — resolution, codec, subtitles, SponsorBlock, folder, and filename. Pin up to 5 to the URL Quick Bar or assign per playlist item.</p>
      <img src="build/screenshots/en/Download-profiles-screenshot.webp" alt="Creelbox — Download Profiles studio" />
    </td>
  </tr>
</table>

<details>
<summary>📸 More screenshots — Bulk URLs, Profile editor, Explore sign-in, 8K HDR, Trimming & Themes</summary>

<br/>

<table>
  <tr>
    <td width="33.3%" align="center" valign="top">
      <img src="build/screenshots/en/Bulk-urls-mode-screenshot.webp" alt="Bulk URLs batch rows" /><br/>
      <sub>Bulk URLs batch rows</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="build/screenshots/en/Profile-editor-screenshot.webp" alt="Profile editor & filename tokens" /><br/>
      <sub>Profile editor & filename tokens</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="build/screenshots/en/Explore-screenshot.webp" alt="Explore sign-in safety guidance" /><br/>
      <sub>Explore sign-in safety guidance</sub>
    </td>
  </tr>
  <tr>
    <td width="33.3%" align="center" valign="top">
      <img src="build/screenshots/en/8K-HDR-video-screenshot.webp" alt="8K HDR & codec selection" /><br/>
      <sub>8K HDR & codec selection</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="build/screenshots/en/Multi-lang-audio-support-screenshot.webp" alt="Multi-language audio tracks" /><br/>
      <sub>Multi-language audio tracks</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="build/screenshots/en/Part-of-video-screenshot.webp" alt="Range slider & chapter clips" /><br/>
      <sub>Range slider & chapter clips</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="build/screenshots/en/Per-item-playlist-profiles-screenshot.webp" alt="Per-item playlist profile overrides" /><br/>
      <sub>Per-item playlist profile overrides</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="build/screenshots/en/Themes-screenshot.webp" alt="Dark & Light themes" /><br/>
      <sub>Dark & Light themes</sub>
    </td>
  </tr>
</table>

</details>

## <a id="android"></a>Creelbox for Android

Native mobile experience for **Android 8.0+ (64-bit: `arm64-v8a`, `x86_64`)** — built with Capacitor, embedded `yt-dlp` + QuickJS-ng, lossless on-device `MediaMuxer` HD merging, Share Sheet intake (`Share → Creelbox`), built-in ad-free Explore browser with live page link detection, SAF save folder picker, and background foreground-service downloads. 32-bit Android devices are not supported.

<table>
  <tr>
    <td width="25%" align="center" valign="top">
      <img src="build/screenshots/android/android-pull.png" alt="Pull & Quick Profiles" /><br/>
      <sub><strong>Pull & Quick Profiles</strong></sub>
    </td>
    <td width="25%" align="center" valign="top">
      <img src="build/screenshots/android/android-explore.png" alt="Explore & Live Sniffer" /><br/>
      <sub><strong>Explore & Live Sniffer</strong></sub>
    </td>
    <td width="25%" align="center" valign="top">
      <img src="build/screenshots/android/android-downloads.png" alt="Downloads & Live Progress" /><br/>
      <sub><strong>Downloads & Live Progress</strong></sub>
    </td>
    <td width="25%" align="center" valign="top">
      <img src="build/screenshots/android/android-profiles.png" alt="Custom Profiles" /><br/>
      <sub><strong>Custom Profiles</strong></sub>
    </td>
  </tr>
</table>

## <a id="what-it-can-fetch"></a>What it can fetch

| 🎬 Picture and sound | 🎯 Choosing what to take | 📁 Where it goes |
| :--- | :--- | :--- |
| • Up to **8K (4320p) / 4K HDR10** at 60 fps or compact 480p–720p<br/>• **Best picture (AV1 · VP9)** or **Smart TV (MP4 · H.264)**<br/>• Skips YouTube **AI-upscaled** streams by default<br/>• Compatible stereo, **Surround / Dolby** audio & multi-language tracks<br/>• **Audio only** (kept as-is or MP3, M4A, Opus, WAV, FLAC) & subtitles only | • Single videos, Mixes, playlists, channels & live streams<br/>• Pick ranges (e.g., `1–10`), chapters, frame-exact trims or specific tracks<br/>• **Assign different profiles per playlist item**<br/>• **SponsorBlock** — mark as chapters or cut 7 segment categories<br/>• Embed chapters, metadata, cover art & `.m3u` playlists | • Global destination or per-profile folder overrides<br/>• Automatic profile & playlist subfolders with `.m3u` lists<br/>• **14 filename tokens** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• Use `/` in templates to auto-sort into nested folders<br/>• Gentle request pacing & speed caps to prevent rate-limits |

## <a id="sites"></a>Sites

Creelbox downloads from **YouTube** and **2,000+ other video, audio, and broadcast sites** — including Vimeo, Twitch, SoundCloud, Bandcamp, Reddit, Dailymotion, and PeerTube. Powered by runtime-managed `yt-dlp` and `FFmpeg` engines that update automatically inside the app with zero command-line setup.

## <a id="install"></a>📥 Install

**Requirements:** Windows 10/11 (x64) · macOS 13+ (Apple Silicon & Intel) · Linux x86_64 (AppImage, Flatpak or tar.gz) · Android 8.0+ (64-bit APK) — no Python, FFmpeg, or CLI tools required.

| Platform | Download | Notes |
| :--- | :--- | :--- |
| **Windows** | [![Windows Setup](https://img.shields.io/badge/Windows-Setup-0078D4?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-win-x64-Setup.exe) [![Windows Portable](https://img.shields.io/badge/Windows-Portable-0078D4?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-win-x64-Portable.exe) | Standard NSIS installer (`Setup.exe`), Portable (`.exe`, shares `%APPDATA%\creelbox`), or Scoop (`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`). |
| **macOS** | [![macOS Apple Silicon](https://img.shields.io/badge/macOS-Apple%20Silicon-000000?style=for-the-badge&logo=apple&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-mac-arm64.dmg) [![macOS Intel](https://img.shields.io/badge/macOS-Intel-000000?style=for-the-badge&logo=apple&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-mac-x64.dmg) | Drag to `Applications` (Apple Silicon & Intel), or install via Homebrew cask. |
| **Linux** | [![Linux AppImage](https://img.shields.io/badge/Linux-AppImage-FCC624?style=for-the-badge&logo=linux&logoColor=black)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-linux-x64.AppImage) [![Linux Flatpak](https://img.shields.io/badge/Linux-Flatpak-4A90D9?style=for-the-badge&logo=flathub&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-linux-x64.flatpak) [![Linux tar.gz](https://img.shields.io/badge/Linux-tar.gz-6B7280?style=for-the-badge&logo=linux&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-linux-x64.tar.gz) | `x86_64` AppImage (`chmod +x`), Flatpak bundle, or portable `.tar.gz` archive. |
| **Android** | [![Android APK](https://img.shields.io/badge/Android-APK%20(arm64%20%2F%20universal)-3DDC84?style=for-the-badge&logo=android&logoColor=black)](https://github.com/MFayizE/creelbox/releases) | Android 8.0+ 64-bit APKs (`arm64-v8a`, `x86_64`, or 64-bit `universal`) with in-app updater; 32-bit Android is not supported. |
| **Verify** | [![SHA256 Checksums](https://img.shields.io/badge/SHA256-Checksums-4B5563?style=for-the-badge&logo=github&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/SHA256SUMS) | [**Get the latest release**](https://github.com/MFayizE/creelbox/releases/latest) |

<details>
<summary><strong>Homebrew & one-line shell installer commands</strong></summary>

<br/>

```bash
# macOS (Homebrew)
brew install --cask MFayizE/creelbox/creelbox

# Linux — AppImage
curl -fsSL https://raw.githubusercontent.com/MFayizE/creelbox/main/scripts/install.sh | sh -s -- --appimage

# Linux — Flatpak
curl -fsSL https://raw.githubusercontent.com/MFayizE/creelbox/main/scripts/install.sh | sh -s -- --flatpak
```

The Linux installer script installs the `x86_64` build into `~/.local/bin` and warns if `~/.local/bin` is not yet on your PATH.

</details>

<details>
<summary><strong><a id="windows-first-launch"></a>Windows: first launch</strong></summary>

<br/>

Creelbox is not code-signed yet, so Windows SmartScreen will warn you the first time. Choose **More info**, then **Run anyway**. The checksums published with each release let you verify the file before you run it.

<div align="center">
  <img src="build/win-smartscreen-more-info.png" width="46%" alt="Windows SmartScreen, with More info highlighted" />
  <img src="build/win-smartscreen-run-anyway.png" width="46%" alt="Windows SmartScreen, with Run anyway highlighted" />
</div>

</details>

<details>
<summary><strong><a id="macos-first-launch"></a>macOS: first launch</strong></summary>

<br/>

The Homebrew cask handles this for you. If you downloaded the `.dmg` directly, macOS will block the first launch; open **System Settings → Privacy & Security** and choose **Open Anyway**, or clear the quarantine flag:

```bash
xattr -dr com.apple.quarantine /Applications/Creelbox.app
```

</details>

<details>
<summary><strong><a id="linux-first-launch"></a>Linux: first launch</strong></summary>

<br/>

The AppImage needs the executable bit (`chmod +x`). Flatpak and tar.gz builds run as they are. On Wayland, Creelbox uses the portal for file dialogs and global shortcuts (confirm or bind the shortcut in your desktop's Keyboard Shortcuts settings if needed); browser cookie decryption uses the desktop Secret Service (`org.freedesktop.secrets`). If the window opens blank on a GPU driver issue, create `argv.json` in your user data folder with `{"disable-hardware-acceleration": true}` and restart.

```bash
chmod +x Creelbox-linux-x64.AppImage
./Creelbox-linux-x64.AppImage
```

</details>

## <a id="privacy"></a>Privacy

> [!TIP]
> **Local-first by design.** Creelbox has no user accounts, no ads, and no tracking. Your downloads, profiles, and Explore browser sessions stay strictly on your own machine.

- **Nothing leaves without asking.** The only traffic Creelbox makes by default is to the sites you point it at, to GitHub for its own updates and runtime `yt-dlp` / `FFmpeg` tools, and a request to YouTube at startup to warm up session tokens.
- **Optional anonymous heartbeat (off by default):** If enabled under *Settings → Behaviour*, sends a daily ping with only app version, install channel, OS, language, country, and engine setup health — **never IDs, URLs, video titles, or filenames**.
- **Sign-ins stay partitioned.** Sessions in Explore live in an isolated browser profile on disk; when you download from a site you are signed in to, cookies are read and copied on this computer, sent only to the site being downloaded, and never sent to Creelbox.
- **Your library is plain files.** Settings, queue state, Explore sign-ins, and downloaded tools live in your user data folder (`%APPDATA%\creelbox` on Windows including Portable/Scoop, `~/Library/Application Support/creelbox` on macOS, `${XDG_CONFIG_HOME:-~/.config}/creelbox` on Linux, and `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox` on Flatpak); uninstalling leaves this folder alone unless you opt in to delete it. *Save diagnostics* strips your OS username/path before bundling logs.

> [!WARNING]
> **Account notice when using Cookies / Explore sign-in:** Sites like YouTube may flag — and sometimes restrict — accounts whose cookies are used by download tools. If you sign in inside Explore for private or age-restricted videos, use a secondary account when possible.

## <a id="questions"></a>Questions

<details><summary><strong>Why does "Best picture" (AV1 / VP9) sometimes not play in QuickTime or older TVs?</strong></summary>

<br/>AV1 and VP9 deliver the sharpest quality at the smallest file size and play cleanly in VLC, mpv, and modern browsers. For guaranteed compatibility on older TVs, QuickTime, or video editors, pick any **Smart TV (MP4 · H.264)** profile.

</details>

<details><summary><strong>Can I take just the audio or avoid rate-limits on big playlists?</strong></summary>

<br/>Yes — extract audio as-is or convert to MP3, M4A, Opus, WAV, or FLAC with cover art and tags embedded. For large playlists, keep **Gentle downloads** on *Balanced* or *Careful* under *Settings → Network* and keep *Downloads at once* low (1–2).

</details>

<details><summary><strong>Why a browser inside a downloader?</strong></summary>

<br/>Because some videos only exist for an account that can see them, and because finding a video is easier than copying its address. Signing in inside Explore means Creelbox can fetch your own private videos, Watch Later and Liked lists without you exporting a cookie file.

</details>

<details><summary><strong>Do I need to install yt-dlp or FFmpeg myself?</strong></summary>

<br/>No. Creelbox fetches both on first run and keeps yt-dlp current on its own. FFmpeg is installed once and kept across updates.

</details>

<details><summary><strong>Is a second account a good idea?</strong></summary>

<br/>For YouTube, yes. Heavy downloading from one account can draw attention to it. Creelbox suggests a secondary account on first use for that reason, and the choice is yours.

</details>

<details><summary><strong>Will it break when a site changes?</strong></summary>

<br/>Sometimes, briefly. yt-dlp is what adapts, and Creelbox keeps it up to date automatically, so most breakages fix themselves without an app update.

</details>

<details><summary><strong>How many languages does the app speak?</strong></summary>

<br/>The interface is translated into 50 languages and follows your system by default.

</details>

<details><summary><strong>Is this legal?</strong></summary>

<br/>Downloading something you have the right to have is. Downloading something you do not is not, and no tool changes that. See the terms below.

</details>

## <a id="when-something-goes-wrong"></a>When something goes wrong

1. **Inspect the row log:** On the *Downloads* screen, select the failed item and open the **Logs** tab in the right-hand inspector to see the exact engine message.
2. **Save a diagnostics file:** Go to *Settings → Behaviour → Save diagnostics* to bundle versions and recent logs with your user folder path stripped.
3. **Open an issue:** Attach that bundle on [GitHub Issues](https://github.com/MFayizE/creelbox/issues) so we can reproduce and fix it quickly.

<details>
<summary><strong>Launch from terminal for verbose startup logs (<code>--enable-logging --v=1</code>)</strong></summary>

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

Attach the generated file or terminal output to your issue report.

</details>

## <a id="under-the-hood"></a>Under the hood

<details>
<summary><strong>Stack</strong></summary>

- **Electron** — cross-platform desktop shell
- **React 19** + **TypeScript** — UI
- **Tailwind CSS v4** — styling
- **Zustand** — state management
- **yt-dlp** + **ffmpeg** — download and mux engine (fetched at runtime: yt-dlp kept up to date, ffmpeg/ffprobe installed once and kept across updates)
- **Vite** + **electron-vite** — build tooling
- **Vitest** + **Playwright** — unit and end-to-end tests

</details>

<details>
<summary><strong>Prerequisites &amp; platform setup — All platforms, Windows, macOS &amp; Linux</strong></summary>

### All platforms

| Tool | Version | Install |
| --- | --- | --- |
| Git | any | [git-scm.com](https://git-scm.com) |
| Node.js | 24.21.0 | `mise install` or `.node-version` |
| Bun | 1.4.2 | `mise install` or `package.json` `packageManager` |

Recommended: install `mise`, then run `mise install` in the checkout. Without mise, manually activate Node.js from `.node-version` and Bun from `package.json` before `bun run bootstrap`.

### Windows

```powershell
powershell -c "irm bun.sh/install.ps1 | iex"
```

Visual Studio Build Tools (Desktop development with C++) and Python may be needed for native rebuilds.

### macOS

```bash
brew install mise
xcode-select --install
```

After cloning, run `mise trust && mise install` from the checkout. If your shell already uses `fnm`, `nvm`, or a Homebrew Bun, activate mise in `~/.zshrc` so Creelbox gets Node.js 24.21.0 and Bun 1.4.2:

```bash
printf '\n# mise\nif command -v mise >/dev/null 2>&1; then\n  eval "$(mise activate zsh)"\nfi\n' >> ~/.zshrc
exec zsh
```

### Linux (Ubuntu / Debian)

```bash
curl -fsSL https://bun.sh/install | bash

# Build + Electron runtime deps
sudo apt install -y build-essential python3 tar libgtk-3-0 libnss3 libasound2t64

# E2E tests only (Electron needs a display)
sudo apt install -y xvfb
```

</details>

### Clone &amp; run

```bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
```

### Build &amp; package

```bash
bun run build        # typecheck + compile
bun run dist         # package for current OS
bun run dist:win     # package Windows targets when run on a supported host
```

> `bun run bootstrap` installs dependencies, rebuilds Electron native modules, verifies Electron, prepares embedded ffmpeg/ffprobe for development, and installs Playwright Chromium. Release builds fetch yt-dlp, ffmpeg, and ffprobe cleanly at runtime in your app data folder — none ship inside the installer.

## <a id="contributing"></a>Contributing

Bug reports, translations (50 languages), UI polish, and pull requests are welcome. Read [`CONTRIBUTING.md`](CONTRIBUTING.md) for conventional commits, changelog fragments, English-only PR rules, and required checks, and [`AGENTS.md`](AGENTS.md) for codebase architecture.

## <a id="terms-of-use"></a><a id="licence"></a>Terms of use &amp; Licence

Creelbox is a general-purpose desktop tool for personal use. What you download with it, and whether you have the right to, is yours to answer — including site terms and the copyright law where you live. Do not use it to copy or redistribute work you have no right to; the authors accept no liability for misuse.

Released under the [**GNU General Public License v3.0 or later (GPLv3)**](LICENSE) — free, open source, and yours to keep. Creelbox began as a fork of [Arroxy](https://github.com/Arroxy/Arroxy) by [Antonio Orionus](https://github.com/antonio-orionus), whose copyright notices stay in `LICENSE` and `THIRD_PARTY_NOTICES.txt` as that licence requires; Creelbox is not that project, carries none of its branding, and is neither endorsed nor supported by its author. Bugs here belong in [this repository](https://github.com/MFayizE/creelbox/issues).

---

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="brand/logo/monogram-reversed.svg">
  <source media="(prefers-color-scheme: light)" srcset="brand/logo/monogram-primary.svg">
  <img alt="Creelbox" src="brand/logo/monogram-primary.svg" width="38" height="25">
</picture>

GPLv3 · Built by <a href="https://github.com/MFayizE">@MFayizE</a> · <a href="#top">↑ Back to top</a>

<sub>Last updated: 2026-12-26.</sub>

</div>
