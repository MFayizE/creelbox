const TECH_CONTENT = `<details>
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
| Node.js | 24.21.0 | \`mise install\` or \`.node-version\` |
| Bun | 1.4.2 | \`mise install\` or \`package.json\` \`packageManager\` |

Recommended: install \`mise\`, then run \`mise install\` in the checkout. Without mise, manually activate Node.js from \`.node-version\` and Bun from \`package.json\` before \`bun run bootstrap\`.

### Windows

\`\`\`powershell
powershell -c "irm bun.sh/install.ps1 | iex"
\`\`\`

Visual Studio Build Tools (Desktop development with C++) and Python may be needed for native rebuilds.

### macOS

\`\`\`bash
brew install mise
xcode-select --install
\`\`\`

After cloning, run \`mise trust && mise install\` from the checkout. If your shell already uses \`fnm\`, \`nvm\`, or a Homebrew Bun, activate mise in \`~/.zshrc\` so Creelbox gets Node.js 24.21.0 and Bun 1.4.2:

\`\`\`bash
printf '\\n# mise\\nif command -v mise >/dev/null 2>&1; then\\n  eval "$(mise activate zsh)"\\nfi\\n' >> ~/.zshrc
exec zsh
\`\`\`

### Linux (Ubuntu / Debian)

\`\`\`bash
curl -fsSL https://bun.sh/install | bash

# Build + Electron runtime deps
sudo apt install -y build-essential python3 tar libgtk-3-0 libnss3 libasound2t64

# E2E tests only (Electron needs a display)
sudo apt install -y xvfb
\`\`\`

</details>

### Clone &amp; run

\`\`\`bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
\`\`\`

### Build &amp; package

\`\`\`bash
bun run build        # typecheck + compile
bun run dist         # package for current OS
bun run dist:win     # package Windows targets when run on a supported host
\`\`\`

> \`bun run bootstrap\` installs dependencies, rebuilds Electron native modules, verifies Electron, prepares embedded ffmpeg/ffprobe for development, and installs Playwright Chromium. Release builds fetch yt-dlp, ffmpeg, and ffprobe cleanly at runtime in your app data folder — none ship inside the installer.`;

export const en = {
  icon_alt: "Creelbox icon",
  hero_image_alt: "Creelbox: the URL screen with a link ready to download, beside the built-in browser.",
  hero_banner_line1: "Paste a link,",
  hero_banner_line2: "or just browse.",

  title: "**The universal video downloader** for YouTube and 2,000+ other sites — with a real browser built in.<br />Free, open source, and yours to keep on **Windows, macOS, Linux, and Android**.",
  tagline: "No ads. No accounts. No upsell. Nothing leaves your machine but the download itself.",

  read_in_label: "Read in:",
  read_in_summary: "Read this README in {{LANG_COUNT}} languages",
  badge_release_alt: "Release",
  badge_build_alt: "Build",
  badge_website_alt: "Website",
  badge_platforms_alt: "Platforms",
  badge_license_alt: "License",
  badge_i18n_alt: "Languages",
  cta_website: "Website",
  cta_latest: "\u2193 Install Creelbox",
  cta_screens: "Explore the screens",
  cta_source: "Build from source",
  cta_issue: "Report an issue",
  last_updated: "Last updated: {{LAST_UPDATED}}.",
  toc_heading: "Contents",

  nav_start: "3 Ways to Pull",
  nav_screens: "The 4 Screens",
  nav_can: "What It Fetches",
  nav_sites: "2,000+ Sites",
  nav_install: "Install",
  nav_privacy: "Privacy",
  nav_faq: "FAQ",
  nav_tech: "Build",

  start_h2: "Three ways to start a download",
  start_paste_h3: "Paste a link",
  start_paste: "Copy an address anywhere and Creelbox has it waiting when you switch back. One click sends it straight to the queue with your active profile; one more opens the step-by-step format picker.",
  start_browse_h3: "Browse to it",
  start_browse: "**Explore** is a real multi-tab browser built right into the app. Find a video the way you normally would, click **Download**, right-click any link, or grab multiple streams via the page detector.",
  start_hotkey_h3: "Use the hotkey",
  start_hotkey: "Press the global shortcut (`Ctrl+Shift+D` / `Cmd+Shift+D`) from any app to queue whatever link is on your clipboard without switching windows, so downloads start while you keep reading.",

  screens_h2: "The four screens",
  screen_url_h3: "URL",
  screen_url_subtitle: "Single links & batches",
  screen_url: "Paste one link and Creelbox reads what is actually there — a single video, playlist, channel, or live stream — and offers the choices that fit. Paste several links at once and duplicates are cleaned automatically.",
  screen_explore_h3: "Explore",
  screen_explore_subtitle: "Built-in live browser",
  screen_explore: "A real browser with live tabs: leave a tab and return to find it still scrolled and playing. Sign in once here to fetch private or member videos with no cookie file to export, plus a stream detector for the current page.",
  screen_downloads_h3: "Downloads",
  screen_downloads_subtitle: "Queue & inspector",
  screen_downloads: "Everything in flight and finished, as a sortable/searchable table or spacious cards. Filter by status, type, or site; batch-act on ticked rows; inspect written files, paths, and raw logs in the side panel.",
  screen_profiles_h3: "Profiles",
  screen_profiles_subtitle: "Saved download recipes",
  screen_profiles: "A profile is a saved answer to <em>\"how should this be downloaded?\"</em> — resolution, codec, subtitles, SponsorBlock, folder, and filename. Pin up to 5 to the URL Quick Bar or assign per playlist item.",
  more_screenshots_summary: "More screenshots — Bulk URLs, Profile editor, Explore sign-in, 8K HDR, Trimming & Themes",
  shot_bulk_cap: "Bulk URLs batch rows",
  shot_editor_cap: "Profile editor & filename tokens",
  shot_explore_cap: "Explore sign-in safety guidance",
  shot_8k_cap: "8K HDR & codec selection",
  shot_audio_cap: "Multi-language audio tracks",
  shot_part_cap: "Range slider & chapter clips",
  shot_per_item_cap: "Per-item playlist profile overrides",
  shot_themes_cap: "Dark & Light themes",

  android_h2: "Creelbox for Android",
  android_intro: "Native mobile experience for **Android 8.0+ (64-bit: `arm64-v8a`, `x86_64`)** — built with Capacitor, embedded `yt-dlp` + QuickJS-ng, lossless on-device `MediaMuxer` HD merging, Share Sheet intake (`Share → Creelbox`), built-in ad-free Explore browser with live page link detection, SAF save folder picker, and background foreground-service downloads. 32-bit Android devices are not supported.",
  android_shot_pull: "Pull & Quick Profiles",
  android_shot_explore: "Explore & Live Sniffer",
  android_shot_downloads: "Downloads & Live Progress",
  android_shot_profiles: "Custom Profiles",

  can_h2: "What it can fetch",
  can_quality_h3: "Picture and sound",
  can_quality_summary: "• Up to **8K (4320p) / 4K HDR10** at 60 fps or compact 480p–720p<br/>• **Best picture (AV1 · VP9)** or **Smart TV (MP4 · H.264)**<br/>• Skips YouTube **AI-upscaled** streams by default<br/>• Compatible stereo, **Surround / Dolby** audio & multi-language tracks<br/>• **Audio only** (kept as-is or MP3, M4A, Opus, WAV, FLAC) & subtitles only",
  can_quality_1: "Up to **8K (4320p)**, through 4K UHD, 1440p, 1080p, 720p and below",
  can_quality_2: "**60 fps and HDR10** kept as they are, never flattened",
  can_quality_3: "**AV1, VP9 and H.264** \u2014 pick the codec, or let a profile prefer one",
  can_quality_4: "**Surround and Dolby** audio tracks where a site offers them",
  can_quality_5: "**Several audio languages** on one video, chosen per download",
  can_quality_6: "**Audio only**, kept as-is or converted to MP3, M4A, Opus, WAV or FLAC",
  can_pick_h3: "Choosing what to take",
  can_pick_summary: "• Single videos, Mixes, playlists, channels & live streams<br/>• Pick ranges (e.g., `1–10`), chapters, frame-exact trims or specific tracks<br/>• **Assign different profiles per playlist item**<br/>• **SponsorBlock** — mark as chapters or cut 7 segment categories<br/>• Embed chapters, metadata, cover art & `.m3u` playlists",
  can_pick_1: "**Part of a video** \u2014 drag a range, or pick chapters, with an exact cut when you need the frame",
  can_pick_2: "**Playlists and channels** \u2014 all of it, the first N, or the ones you tick",
  can_pick_3: "**Subtitles** in any language the site has, embedded or beside the file, with automatic captions when there is nothing else",
  can_pick_4: "**SponsorBlock** segments marked as chapters or cut out",
  can_pick_5: "**Thumbnails, chapters and metadata** written into the file",
  can_where_h3: "Where it goes",
  can_where_summary: "• Global destination or per-profile folder overrides<br/>• Automatic profile & playlist subfolders with `.m3u` lists<br/>• **14 filename tokens** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• Use `/` in templates to auto-sort into nested folders<br/>• Gentle request pacing & speed caps to prevent rate-limits",
  can_where_1: "A folder per profile, or one for everything",
  can_where_2: "Filenames from a template \u2014 title, uploader, date, resolution, index",
  can_where_3: "Playlists kept as folders, with an `.m3u` beside them",
  can_where_4: "Several downloads at once, with a speed cap if you want one",

  sites_h2: "Sites",
  sites_line: "Creelbox downloads from **YouTube** and **2,000+ other video, audio, and broadcast sites** — including Vimeo, Twitch, SoundCloud, Bandcamp, Reddit, Dailymotion, and PeerTube. Powered by runtime-managed `yt-dlp` and `FFmpeg` engines that update automatically inside the app with zero command-line setup.",

  dl_h2: "Install",
  dl_requirements: "**Requirements:** Windows 10/11 (x64) \u00b7 macOS 13+ (Apple Silicon & Intel) \u00b7 Linux x86_64 (AppImage, Flatpak or tar.gz) \u00b7 Android 8.0+ (64-bit APK) \u2014 no Python, FFmpeg, or CLI tools required.",
  dl_oneline_note: "The Linux installer script installs the `x86_64` build into `~/.local/bin` and warns if `~/.local/bin` is not yet on your PATH.",
  dl_platform_col: "Platform",
  dl_format_col: "Download",
  dl_notes_col: "Notes",
  dl_win_package_note: "Standard NSIS installer (`Setup.exe`), Portable (`.exe`, shares `%APPDATA%\\creelbox`), or Scoop (`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`).",
  dl_mac_package_note: "Drag to `Applications` (Apple Silicon & Intel), or install via Homebrew cask.",
  dl_linux_package_note: "`x86_64` AppImage (`chmod +x`), Flatpak bundle, or portable `.tar.gz` archive.",
  dl_android_package_note: "Android 8.0+ 64-bit APKs (`arm64-v8a`, `x86_64`, or 64-bit `universal`) with in-app updater; 32-bit Android is not supported.",
  dl_cli_summary: "Homebrew & one-line shell installer commands",
  dl_grab: "Get the latest release",
  dl_win_first_h3: "Windows: first launch",
  dl_win_smartscreen_intro: "Creelbox is not code-signed yet, so Windows SmartScreen will warn you the first time. Choose **More info**, then **Run anyway**. The checksums published with each release let you verify the file before you run it.",
  dl_macos_first_h3: "macOS: first launch",
  dl_macos_first: "The Homebrew cask handles this for you. If you downloaded the `.dmg` directly, macOS will block the first launch; open **System Settings \u2192 Privacy & Security** and choose **Open Anyway**, or clear the quarantine flag:",
  dl_linux_first_h3: "Linux: first launch",
  dl_linux_first: "The AppImage needs the executable bit (`chmod +x`). Flatpak and tar.gz builds run as they are. On Wayland, Creelbox uses the portal for file dialogs and global shortcuts (confirm or bind the shortcut in your desktop's Keyboard Shortcuts settings if needed); browser cookie decryption uses the desktop Secret Service (`org.freedesktop.secrets`). If the window opens blank on a GPU driver issue, create `argv.json` in your user data folder with `{\"disable-hardware-acceleration\": true}` and restart.",
  shot_smartscreen_more_alt: "Windows SmartScreen, with More info highlighted",
  shot_smartscreen_run_alt: "Windows SmartScreen, with Run anyway highlighted",

  privacy_h2: "Privacy",
  privacy_tip_title: "Local-first by design.",
  privacy_tip_body: "Creelbox has no user accounts, no ads, and no tracking. Your downloads, profiles, and Explore browser sessions stay strictly on your own machine.",
  privacy_1: "**Nothing leaves without asking.** The only traffic Creelbox makes by default is to the sites you point it at, to GitHub for its own updates and runtime `yt-dlp` / `FFmpeg` tools, and a request to YouTube at startup to warm up session tokens.",
  privacy_2: "**Optional anonymous heartbeat (off by default):** If enabled under *Settings \u2192 Behaviour*, sends a daily ping with only app version, install channel, OS, language, country, and engine setup health \u2014 **never IDs, URLs, video titles, or filenames**.",
  privacy_3: "**Sign-ins stay partitioned.** Sessions in Explore live in an isolated browser profile on disk; when you download from a site you are signed in to, cookies are read and copied on this computer, sent only to the site being downloaded, and never sent to Creelbox.",
  privacy_4: "**Your library is plain files.** Settings, queue state, Explore sign-ins, and downloaded tools live in your user data folder (`%APPDATA%\\creelbox` on Windows including Portable/Scoop, `~/Library/Application Support/creelbox` on macOS, `${XDG_CONFIG_HOME:-~/.config}/creelbox` on Linux, and `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox` on Flatpak); uninstalling leaves this folder alone unless you opt in to delete it. *Save diagnostics* strips your OS username/path before bundling logs.",
  privacy_warn_title: "Account notice when using Cookies / Explore sign-in:",
  privacy_warn_body: "Sites like YouTube may flag \u2014 and sometimes restrict \u2014 accounts whose cookies are used by download tools. If you sign in inside Explore for private or age-restricted videos, use a secondary account when possible.",

  faq_h2: "Questions",
  faq_q1: "Do I need to install yt-dlp or FFmpeg myself?",
  faq_a1: "No. Creelbox fetches both on first run and keeps yt-dlp current on its own. FFmpeg is installed once and kept across updates.",
  faq_q2: "Why a browser inside a downloader?",
  faq_a2: "Because some videos only exist for an account that can see them, and because finding a video is easier than copying its address. Signing in inside Explore means Creelbox can fetch your own private videos, Watch Later and Liked lists without you exporting a cookie file.",
  faq_q3: "Is a second account a good idea?",
  faq_a3: "For YouTube, yes. Heavy downloading from one account can draw attention to it. Creelbox suggests a secondary account on first use for that reason, and the choice is yours.",
  faq_q4: "Will it break when a site changes?",
  faq_a4: "Sometimes, briefly. yt-dlp is what adapts, and Creelbox keeps it up to date automatically, so most breakages fix themselves without an app update.",
  faq_q5: "Why does \"Best picture\" (AV1 / VP9) sometimes not play in QuickTime or older TVs?",
  faq_a5: "AV1 and VP9 deliver the sharpest quality at the smallest file size and play cleanly in VLC, mpv, and modern browsers. For guaranteed compatibility on older TVs, QuickTime, or video editors, pick any **Smart TV (MP4 \u00b7 H.264)** profile.",
  faq_q6: "Can I take just the audio or avoid rate-limits on big playlists?",
  faq_a6: "Yes \u2014 extract audio as-is or convert to MP3, M4A, Opus, WAV, or FLAC with cover art and tags embedded. For large playlists, keep **Gentle downloads** on *Balanced* or *Careful* under *Settings \u2192 Network* and keep *Downloads at once* low (1\u20132).",
  faq_q7: "How many languages does the app speak?",
  faq_a7: "The interface is translated into {{LANG_COUNT}} languages and follows your system by default.",
  faq_q8: "Is this legal?",
  faq_a8: "Downloading something you have the right to have is. Downloading something you do not is not, and no tool changes that. See the terms below.",

  trouble_h2: "When something goes wrong",
  trouble_intro: "1. **Inspect the row log:** On the *Downloads* screen, select the failed item and open the **Logs** tab in the right-hand inspector to see the exact engine message.\n2. **Save a diagnostics file:** Go to *Settings \u2192 Behaviour \u2192 Save diagnostics* to bundle versions and recent logs with your user folder path stripped.\n3. **Open an issue:** Attach that bundle on [GitHub Issues](https://github.com/MFayizE/creelbox/issues) so we can reproduce and fix it quickly.",
  trouble_terminal_summary: "Launch from terminal for verbose startup logs (<code>--enable-logging --v=1</code>)",
  trouble_logs_note: "Attach the generated file or terminal output to your issue report.",

  tech_h2: "Under the hood",
  tech_content: TECH_CONTENT,

  contrib_h2: "Contributing",
  contrib_line: "Bug reports, translations ({{LANG_COUNT}} languages), UI polish, and pull requests are welcome. Read [`CONTRIBUTING.md`](CONTRIBUTING.md) for conventional commits, changelog fragments, English-only PR rules, and required checks, and [`AGENTS.md`](AGENTS.md) for codebase architecture.",

  tos_h2: "Terms of use &amp; Licence",
  tos_note: "Creelbox is a general-purpose desktop tool for personal use. What you download with it, and whether you have the right to, is yours to answer \u2014 including site terms and the copyright law where you live. Do not use it to copy or redistribute work you have no right to; the authors accept no liability for misuse.",
  license_h2: "Licence",
  license_note: "Released under the [**GNU General Public License v3.0 or later (GPLv3)**](LICENSE) \u2014 free, open source, and yours to keep. Creelbox began as a fork of [Arroxy](https://github.com/Arroxy/Arroxy) by [Antonio Orionus](https://github.com/antonio-orionus), whose copyright notices stay in `LICENSE` and `THIRD_PARTY_NOTICES.txt` as that licence requires; Creelbox is not that project, carries none of its branding, and is neither endorsed nor supported by its author. Bugs here belong in [this repository](https://github.com/MFayizE/creelbox/issues).",

  back_to_top: "\u2191 Back to top",
  footer_credit: 'GPLv3 \u00b7 Built by <a href="https://github.com/MFayizE">@MFayizE</a>',
};
