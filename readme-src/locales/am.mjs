const TECH_CONTENT = `<details>
<summary><strong>ቁልል</strong></summary>

- **Electron** — የመድረክ-አቋራጭ የዴስክቶፕ ሼል
- **React 19** + **TypeScript** — UI
- **Tailwind CSS v4** — ቅጥ አሠጣጥ
- **Zustand** — የሁኔታ አስተዳደር
- **yt-dlp** + **ffmpeg** — የማውረድ እና mux የማውረጃ ሞተር (በ runtime ይወርዳል፡ yt-dlp ወቅታዊ ሆኖ ይቆያል፣ ffmpeg/ffprobe አንድ ጊዜ ተጭነው ከዝማኔዎች በኋላም ይቀጥላሉ)
- **Vite** + **electron-vite** — የግንባታ መሣሪያዎች
- **Vitest** + **Playwright** — የአሃዳዊ እና ከጫፍ-ወደ-ጫፍ ፈተናዎች

</details>

<details>
<summary><strong>ቅድመ ሁኔታዎች &amp; የመድረክ ማዋቀር — ሁሉም መድረኮች፣ Windows፣ macOS &amp; Linux</strong></summary>

### ሁሉም መድረኮች

| መሣሪያ | ስሪት | ጫን |
| --- | --- | --- |
| Git | ማንኛውም | [git-scm.com](https://git-scm.com) |
| Node.js | 24.21.0 | \`mise install\` ወይም \`.node-version\` |
| Bun | 1.4.2 | \`mise install\` ወይም \`package.json\` \`packageManager\` |

የሚመከር: \`mise\` ይጫኑ፣ ከዚያ በቼክአውት ውስጥ \`mise install\` ያሂዱ። mise ከሌለ፣ \`bun run bootstrap\` ከመሮጡ በፊት Node.jsን ከ\`.node-version\` እና Bunን ከ\`package.json\` በእጅ ያንቁ።

### Windows

\`\`\`powershell
powershell -c "irm bun.sh/install.ps1 | iex"
\`\`\`

ለ native rebuilds የ Visual Studio Build Tools (Desktop development with C++) እና Python ሊያስፈልጉ ይችላሉ።

### macOS

\`\`\`bash
brew install mise
xcode-select --install
\`\`\`

ከ clone በኋላ በቼክአውት ውስጥ \`mise trust && mise install\` ያሂዱ። shellዎ አስቀድሞ \`fnm\`፣ \`nvm\` ወይም Homebrew Bun የሚጠቀም ከሆነ፣ Creelbox Node.js 24.21.0 እና Bun 1.4.2 እንዲጠቀም \`~/.zshrc\` ውስጥ miseን ያንቁ:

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

### Clone &amp; አሂድ

\`\`\`bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
\`\`\`

### Build &amp; ጥቅል

\`\`\`bash
bun run build        # typecheck + compile
bun run dist         # ለአሁኑ OS ጥቅል
bun run dist:win     # በሚደገፍ አስተናጋጅ ላይ ሲሮጥ የ Windows ኢላማዎችን ጥቅል ያድርጉ
\`\`\`

> \`bun run bootstrap\` ጥገኞችን ይጭናል፣ Electron native ሞጁሎችን እንደገና ይገነባል፣ Electronን ያረጋግጣል፣ ለልማት የተከተተ ffmpeg/ffprobe ያዘጋጃል፣ እና Playwright Chromium ይጭናል። የልቀት ግንባታዎች yt-dlp፣ ffmpeg እና ffprobeን በመተግበሪያ ውሂብ አቃፊዎ ውስጥ በ runtime በንጽህና ያመጣሉ — አንዳቸውም በጫኙ ውስጥ አይላኩም።`;

export const am = {
  icon_alt: "የ Creelbox ምልክት",
  hero_image_alt: "Creelbox፡ አገናኝ ለመውረድ ዝግጁ የሆነበት የዩአርኤል ማያ ገጽ፣ አብሮ ከተሰራው አሳሽ ጎን።",
  hero_banner_line1: "አገናኝ ይለጥፉ፣",
  hero_banner_line2: "ወይም በቀላሉ ያስሱ።",
  title: "**ሁለንተናዊ የቪዲዮ ማውረጃ** ለYouTube እና ለ2,000+ ሌሎች ጣቢያዎች — አብሮ የተሰራ እውነተኛ አሳሽ ያለው።<br />ነፃ፣ ክፍት ምንጭ፣ እና በ**Windows፣ macOS፣ Linux እና Android** ላይ የእርስዎ ነው።",
  tagline: "ማስታወቂያ የለም። መለያ የለም። ተጨማሪ ሽያጭ የለም። ከማውረዱ በስተቀር ምንም ነገር ከኮምፒውተርዎ አይወጣም።",
  read_in_label: "አንብብ በ:",
  read_in_summary: "ይህንን README በ{{LANG_COUNT}} ቋንቋዎች ያንብቡ",
  badge_release_alt: "ስሪት",
  badge_build_alt: "ግንባታ",
  badge_website_alt: "ድር ጣቢያ",
  badge_platforms_alt: "መድረኮች",
  badge_license_alt: "ፈቃድ",
  badge_i18n_alt: "ቋንቋዎች",
    cta_website: "ድር ጣቢያ",
cta_latest: "↓ Creelboxን ይጫኑ",
  cta_screens: "ማያ ገጾቹን ያስሱ",
  cta_source: "ከምንጭ ይገንቡ",
  cta_issue: "ችግር ሪፖርት ያድርጉ",
  last_updated: "መጨረሻ የተዘመነው፦ {{LAST_UPDATED}}።",
  toc_heading: "ዝርዝር",
  nav_start: "የማውረጃ 3 መንገዶች",
  nav_screens: "4ቱ ማያ ገጾች",
  nav_can: "ምን ማውረድ ይችላል",
  nav_sites: "2,000+ ጣቢያዎች",
  nav_install: "ጫን",
  nav_privacy: "ግላዊነት",
  nav_faq: "ተደጋጋሚ ጥያቄዎች",
  nav_tech: "ግንባታ",
  start_h2: "ማውረድ ለመጀመር ሶስት መንገዶች",
  start_paste_h3: "አገናኝ ይለጥፉ",
  start_paste: "አድራሻ በማንኛውም ቦታ ይቅዱ እና ወደ Creelbox ሲመለሱ ዝግጁ ሆኖ ይጠብቅዎታል። በአንድ ጠቅታ ገቢር መገለጫዎ ወደ ወረፋው ይልከዋል፤ ሌላ ጠቅታ ደግሞ የቅርጸት መምረጫውን ደረጃ በደረጃ ይከፍታል።",
  start_browse_h3: "ወደ እሱ ያስሱ",
  start_browse: "**ዳሰሳ** በመተግበሪያው ውስጥ የተሰራ እውነተኛ ባለብዙ-ትር አሳሽ ነው። ቪዲዮን በተለመደው መንገድ ያግኙ፣ **አውርድ** የሚለውን ይጫኑ፣ በማንኛውም አገናኝ ላይ በቀኝ ጠቅ ያድርጉ፣ ወይም በገጽ መፈለጊያ በኩል ብዙ ዥረቶችን ይያዙ።",
  start_hotkey_h3: "የቁልፍ ሰሌዳ አቋራጭ ይጠቀሙ",
  start_hotkey: "ማንኛውንም አገናኝ ወደ ወረፋ ለመጨመር ከማንኛውም መተግበሪያ የቁልፍ ሰሌዳ አቋራጩን (`Ctrl+Shift+D` / `Cmd+Shift+D`) ይጫኑ። መስኮቶችን መቀያየር አያስፈልግም፣ ስለዚህ እርስዎ ማንበብዎን ሲቀጥሉ ማውረዱ ይጀምራል።",
  screens_h2: "አራቱ ማያ ገጾች",
  screen_url_h3: "ዩአርኤል",
  screen_url_subtitle: "ነጠላ አገናኞች እና ባች",
  screen_url: "አንድ አገናኝ ይለጥፉ እና Creelbox እዚያ ያለውን ነገር ያነባል — ነጠላ ቪዲዮ፣ አጫዋች ዝርዝር፣ ቻናል ወይም የቀጥታ ስርጭት — እና የሚስማሙ ምርጫዎችን ያቀርባል። ብዙ አገናኞችን በአንድ ጊዜ ይለጥፉ እና ብዜቶች በራስ-ሰር ይጸዳሉ።",
  screen_explore_h3: "ዳሰሳ",
  screen_explore_subtitle: "አብሮ የተሰራ የቀጥታ አሳሽ",
  screen_explore: "የቀጥታ ትሮች ያለው እውነተኛ አሳሽ፡ ትርን ትተው ሲመለሱ አሁንም እንደተሸበለለ እና እየተጫወተ ያገኙታል። የግል ወይም የአባል ቪዲዮዎችን ለማምጣት እዚህ አንድ ጊዜ ይግቡ፣ ኩኪ ፋይል መላክ አያስፈልግም፣ በተጨማሪም ለአሁኑ ገጽ የዥረት መፈለጊያ አለው።",
  screen_downloads_h3: "ማውረዶች",
  screen_downloads_subtitle: "ወረፋ እና መርማሪ",
  screen_downloads: "በሂደት ላይ ያሉ እና የተጠናቀቁ ነገሮች ሁሉ፣ እንደ ሊደረደር/ሊፈለግ የሚችል ሰንጠረዥ ወይም ሰፊ ካርዶች። በሁኔታ፣ በአይነት ወይም በጣቢያ ያጣሩ፤ በተመረጡ ረድፎች ላይ በቡድን እርምጃ ይውሰዱ፤ የተጻፉ ፋይሎችን፣ መንገዶችን እና ጥሬ ምዝግብ ማስታወሻዎችን በጎን ፓነል ውስጥ ይመርምሩ።",
  screen_profiles_h3: "መገለጫዎች",
  screen_profiles_subtitle: "የተቀመጡ የማውረጃ የምግብ አዘገጃጀቶች",
  screen_profiles: "መገለጫ ማለት <em>\"ይህ እንዴት መውረድ አለበት?\"</em> ለሚለው ጥያቄ የተቀመጠ መልስ ነው — ጥራት፣ ኮዴክ፣ ንዑስ ርዕሶች፣ SponsorBlock፣ አቃፊ እና የፋይል ስም ይካተታሉ። እስከ 5 የሚደርሱትን ወደ ዩአርኤል ፈጣን አሞሌ ይሰኩ ወይም ለእያንዳንዱ አጫዋች ዝርዝር ንጥል ይመድቡ።",
  more_screenshots_summary: "ተጨማሪ ቅጽበታዊ ገጽ እይታዎች — የጅምላ ዩአርኤሎች፣ የመገለጫ አርታኢ፣ የዳሰሳ መግቢያ፣ 8K HDR፣ መቁረጥ እና ገጽታዎች",
  shot_bulk_cap: "የጅምላ ዩአርኤሎች ባች ረድፎች",
  shot_editor_cap: "የመገለጫ አርታኢ እና የፋይል ስም ምልክቶች",
  shot_explore_cap: "የዳሰሳ መግቢያ ደህንነት መመሪያ",
  shot_8k_cap: "8K HDR እና ኮዴክ ምርጫ",
  shot_audio_cap: "ባለብዙ ቋንቋ የድምጽ ትራኮች",
  shot_part_cap: "የክልል ተንሸራታች እና የምዕራፍ ክሊፖች",
  shot_per_item_cap: "ለእያንዳንዱ ንጥል የአጫዋች ዝርዝር መገለጫ መሻሪያዎች",
  shot_themes_cap: "የጨለማ እና የብርሃን ገጽታዎች",
  android_h2: "Creelbox ለAndroid",
  android_intro: "ለ**Android 8.0+ (64-ቢት፡ `arm64-v8a`፣ `x86_64`)** የተዘጋጀ ተወላጅ የሞባይል ተሞክሮ — በCapacitor፣ በተካተተ `yt-dlp` + QuickJS-ng፣ ጥራት ሳይቀንስ በመሳሪያው ላይ `MediaMuxer` HD ውህደት፣ Share Sheet መቀበያ (`Share → Creelbox`)፣ ቀጥታ የገጽ አገናኝ ማግኛ ያለው አብሮገነብ ከማስታወቂያ ነፃ የዳሰሳ አሳሽ፣ SAF የማስቀመጫ አቃፊ መራጭ እና ከጀርባ የሚሰሩ የforeground-service ማውረዶች። ባለ 32-ቢት Android መሳሪያዎች አይደገፉም።",
  android_shot_pull: "ማውረድ እና ፈጣን መገለጫዎች",
  android_shot_explore: "ዳሰሳ እና ቀጥታ ፍለጋ",
  android_shot_downloads: "ዳውንሎዶች እና ቀጥታ ሂደት",
  android_shot_profiles: "ብጁ መገለጫዎች",
  can_h2: "ምን ማውረድ ይችላል",
  can_quality_h3: "ምስል እና ድምጽ",
  can_quality_summary: "• እስከ **8K (4320p) / 4K HDR10** በ 60 fps ወይም የታመቀ 480p–720p<br/>• **ምርጥ ምስል (AV1 · VP9)** ወይም **Smart TV (MP4 · H.264)**<br/>• የYouTube **AI-የተሻሻሉ** ዥረቶችን በነባሪ ይዘላል<br/>• ተኳሃኝ ስቴሪዮ፣ **Surround / Dolby** ድምጽ እና ባለብዙ ቋንቋ ትራኮች<br/>• **ድምጽ ብቻ** (እንደነበረው ወይም MP3፣ M4A፣ Opus፣ WAV፣ FLAC) እና ንዑስ ርዕሶች ብቻ",
  can_quality_1: "እስከ **8K (4320p)**፣ በ 4K UHD፣ 1440p፣ 1080p፣ 720p እና ከዚያ በታች",
  can_quality_2: "**60 fps እና HDR10** እንደነበሩ ይጠበቃሉ፣ ፈጽሞ አይቀነሱም",
  can_quality_3: "**AV1፣ VP9 እና H.264** — ኮዴኩን ይምረጡ፣ ወይም መገለጫ አንዱን እንዲመርጥ ይፍቀዱ",
  can_quality_4: "**Surround እና Dolby** የድምጽ ትራኮች ጣቢያው ሲያቀርባቸው",
  can_quality_5: "**በርካታ የድምጽ ቋንቋዎች** በአንድ ቪዲዮ ላይ፣ በእያንዳንዱ ማውረድ የተመረጡ",
  can_quality_6: "**ድምጽ ብቻ**፣ እንደነበረው ወይም ወደ MP3፣ M4A፣ Opus፣ WAV ወይም FLAC የተቀየረ",
  can_pick_h3: "ምን እንደሚወሰድ መምረጥ",
  can_pick_summary: "• ነጠላ ቪዲዮዎች፣ Mixes፣ አጫዋች ዝርዝሮች፣ ቻናሎች እና የቀጥታ ስርጭቶች<br/>• ክልሎችን ይምረጡ (ለምሳሌ `1–10`)፣ ምዕራፎች፣ ፍሬም-ትክክለኛ መቁረጫዎች ወይም የተወሰኑ ትራኮች<br/>• **ለእያንዳንዱ አጫዋች ዝርዝር ንጥል የተለያዩ መገለጫዎችን ይመድቡ**<br/>• **SponsorBlock** — እንደ ምዕራፎች ምልክት ያድርጉ ወይም 7 የክፍል ምድቦችን ይቁረጡ<br/>• ምዕራፎችን፣ ሜታዳታን፣ የሽፋን ምስልን እና `.m3u` አጫዋች ዝርዝሮችን ይክተቱ",
  can_pick_1: "**የቪዲዮ ክፍል** — ክልል ይጎትቱ፣ ወይም ምዕራፎችን ይምረጡ፣ ፍሬሙን በትክክል መቁረጥ ሲፈልጉ",
  can_pick_2: "**አጫዋች ዝርዝሮች እና ቻናሎች** — ሁሉም፣ የመጀመሪያዎቹ N፣ ወይም ምልክት ያደረጉባቸው",
  can_pick_3: "**ንዑስ ርዕሶች** ጣቢያው ባለው በማንኛውም ቋንቋ፣ የተከተቱ ወይም ከፋይሉ ጎን፣ ሌላ ምንም በማይኖርበት ጊዜ አውቶማቲክ መግለጫ ጽሑፎች",
  can_pick_4: "**SponsorBlock** ክፍሎች እንደ ምዕራፎች ምልክት የተደረገባቸው ወይም የተቆረጡ",
  can_pick_5: "**ጥፍር አከሎች፣ ምዕራፎች እና ሜታዳታ** በፋይሉ ውስጥ የተጻፉ",
  can_where_h3: "ወዴት እንደሚሄድ",
  can_where_summary: "• ዓለም አቀፍ መድረሻ ወይም ለእያንዳንዱ መገለጫ የአቃፊ መሻሪያዎች<br/>• አውቶማቲክ መገለጫ እና አጫዋች ዝርዝር ንዑስ አቃፊዎች ከ `.m3u` ዝርዝሮች ጋር<br/>• **14 የፋይል ስም ምልክቶች** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• ወደ ተደራራቢ አቃፊዎች በራስ-ሰር ለመደርደር በ አብነቶች ውስጥ `/` ይጠቀሙ<br/>• የፍጥነት ገደቦችን ለመከላከል የዋህ ጥያቄ ፍጥነት እና የፍጥነት ጣሪያዎች",
  can_where_1: "ለእያንዳንዱ መገለጫ አንድ አቃፊ፣ ወይም ለሁሉም ነገር አንድ",
  can_where_2: "ከአብነት የፋይል ስሞች — ርዕስ፣ ሰቃይ፣ ቀን፣ ጥራት፣ መረጃ ጠቋሚ",
  can_where_3: "አጫዋች ዝርዝሮች እንደ አቃፊዎች ይጠበቃሉ፣ ከጎናቸው `.m3u` ፋይል ጋር",
  can_where_4: "በርካታ ማውረዶች በአንድ ጊዜ፣ ከፈለጉ የፍጥነት ጣሪያ ያለው",
  sites_h2: "ጣቢያዎች",
  sites_line: "Creelbox ከ**YouTube** እና **2,000+ ሌሎች የቪዲዮ፣ የድምጽ እና የስርጭት ጣቢያዎች** ያወርዳል — Vimeo፣ Twitch፣ SoundCloud፣ Bandcamp፣ Reddit፣ Dailymotion እና PeerTubeን ጨምሮ። በ runtime የሚተዳደሩ `yt-dlp` እና `FFmpeg` የማውረጃ ሞተሮች የተጎለበተ ሲሆን እነዚህም በመተግበሪያው ውስጥ በራስ-ሰር ይዘመናሉ፣ ምንም የትእዛዝ መስመር ማዋቀር አያስፈልግም።",
  dl_h2: "ጫን",
  dl_requirements: "**መስፈርቶች፡** Windows 10/11 (x64) · macOS 13+ (Apple Silicon እና Intel) · Linux x86_64 (AppImage፣ Flatpak ወይም tar.gz) · Android 8.0+ (64-ቢት APK) — ምንም Python፣ FFmpeg ወይም CLI መሳሪያዎች አያስፈልጉም።",
  dl_oneline_note: "የLinux መጫኛ ስክሪፕቱ የ`x86_64` ግንባታውን ወደ `~/.local/bin` ይጭናል እና `~/.local/bin` ገና በPATHዎ ውስጥ ካልሆነ ያስጠነቅቃል።",
  dl_platform_col: "ሥርዓተ ክወና",
  dl_format_col: "አውርድ",
  dl_notes_col: "ማስታወሻዎች",
  dl_win_package_note: "መደበኛ የNSIS መጫኛ (`Setup.exe`)፣ ተንቀሳቃሽ (`.exe`፣ `%APPDATA%\\creelbox`ን ይጋራል) ወይም Scoop (`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`)።",
  dl_mac_package_note: "ወደ `Applications` ይጎትቱ (Apple Silicon & Intel)፣ ወይም በ Homebrew cask በኩል ይጫኑ።",
  dl_linux_package_note: "`x86_64` AppImage (`chmod +x`)፣ የFlatpak ጥቅል ወይም ተንቀሳቃሽ `.tar.gz` ማህደር።",
  dl_android_package_note: "የAndroid 8.0+ 64-ቢት APKs (`arm64-v8a`፣ `x86_64` ወይም 64-ቢት `universal`) ከመተግበሪያ ውስጥ አዘማኝ ጋር፤ ባለ 32-ቢት Android አይደገፍም።",
  dl_cli_summary: "Homebrew እና የአንድ መስመር ሼል ጫኝ ትዕዛዞች",
  dl_grab: "የቅርብ ጊዜውን ስሪት ያግኙ",
  dl_win_first_h3: "Windows: የመጀመሪያ ማስጀመሪያ",
  dl_win_smartscreen_intro: "Creelbox ገና በኮድ አልተፈረመም፣ ስለዚህ Windows SmartScreen ለመጀመሪያ ጊዜ ያስጠነቅቀዎታል። **ተጨማሪ መረጃ**ን ይምረጡ፣ ከዚያ **ለማንኛውም ያሂዱ**። በእያንዳንዱ ልቀት የታተሙት የቼክ ድምሮች ከማሄድዎ በፊት ፋይሉን እንዲያረጋግጡ ያስችሉዎታል።",
  dl_macos_first_h3: "macOS: የመጀመሪያ ማስጀመሪያ",
  dl_macos_first: "የHomebrew cask ይህን ለእርስዎ ያከናውናል። `.dmg`ን በቀጥታ ካወረዱ macOS የመጀመሪያውን ማስጀመር ያግዳል፤ **System Settings → Privacy & Security**ን ይክፈቱና **Open Anyway**ን ይምረጡ ወይም የquarantine ባንዲራውን ያጽዱ፡",
  dl_linux_first_h3: "Linux: የመጀመሪያ ማስጀመሪያ",
  dl_linux_first: "AppImage የሚተገበር ፈቃድ (`chmod +x`) ያስፈልገዋል። የFlatpak እና tar.gz ግንባታዎች እንዳሉ ይሰራሉ። በWayland ላይ Creelbox ለፋይል ንግግሮች እና ለአለምአቀፍ አቋራጮች ፖርታሉን ይጠቀማል (አስፈላጊ ከሆነ በዴስክቶፕዎ የቁልፍ ሰሌዳ አቋራጮች ቅንብሮች ውስጥ አቋራጩን ያረጋግጡ ወይም ያያይዙት)፤ የአሳሽ ኩኪ ምስጠራ ማፈታት የዴስክቶፑን Secret Service (`org.freedesktop.secrets`) ይጠቀማል። መስኮቱ በGPU ነጂ ችግር ምክንያት ባዶ ሆኖ ከተከፈተ በተጠቃሚ ውሂብ አቃፊዎ ውስጥ `argv.json`ን በ`{\"disable-hardware-acceleration\": true}` ይፍጠሩና እንደገና ያስጀምሩ።",
  shot_smartscreen_more_alt: "Windows SmartScreen፣ ተጨማሪ መረጃ ጎልቶ የሚታይበት",
  shot_smartscreen_run_alt: "Windows SmartScreen፣ ለማንኛውም ያሂዱ ጎልቶ የሚታይበት",
  privacy_h2: "ግላዊነት",
  privacy_tip_title: "በንድፍ የአካባቢ-መጀመሪያ።",
  privacy_tip_body: "Creelbox የተጠቃሚ መለያዎች፣ ማስታወቂያዎች እና ክትትል የሉትም። ማውረዶችዎ፣ መገለጫዎችዎ እና የዳሰሳ አሳሽ ክፍለ-ጊዜዎችዎ በእርስዎ ማሽን ላይ ብቻ ይቆያሉ።",
  privacy_1: "**ሳይጠይቅ ምንም አይወጣም።** Creelbox በነባሪ የሚያደርገው ብቸኛው ትራፊክ ወደ እርስዎ ወዳመለከቱት ድረ-ገጾች፣ ለራሱ ዝማኔዎች እና ለአሂድ ጊዜ `yt-dlp` / `FFmpeg` መሳሪያዎች ወደ GitHub፣ እና የክፍለ ጊዜ ቶከኖችን ለማዘጋጀት ሲጀመር ወደ YouTube የሚደረግ ጥያቄ ነው።",
  privacy_2: "**አማራጭ ስም-አልባ የልብ ምት (በነባሪ ጠፍቷል):** በ *ቅንብሮች → ባህሪ* ስር ከነቃ፣ የመተግበሪያ ስሪት፣ የመጫኛ ቻናል፣ OS፣ ቋንቋ፣ ሀገር እና የማውረጃ ሞተር ማዋቀር ጤናን ብቻ የያዘ ዕለታዊ ፒንግ ይልካል — **መታወቂያዎችን፣ ዩአርኤሎችን፣ የቪዲዮ ርዕሶችን ወይም የፋይል ስሞችን ፈጽሞ አይልክም**።",
  privacy_3: "**መግቢያዎች ተለይተው ይቆያሉ።** በዳሰሳ ውስጥ ያሉ ክፍለ ጊዜዎች በዲስክ ላይ በተገለለ የአሳሽ መገለጫ ውስጥ ይኖራሉ፤ ከገቡበት ድረ-ገጽ ሲያወርዱ ኩኪዎች በዚህ ኮምፒውተር ላይ ይነበቡና ይገለበጣሉ፣ ወደሚወረደው ድረ-ገጽ ብቻ ይላካሉ እንጂ ወደ Creelbox በጭራሽ አይላኩም።",
  privacy_4: "**ቤተ-መጽሐፍትዎ ተራ ፋይሎች ነው።** ቅንብሮች፣ የወረፋ ሁኔታ፣ የዳሰሳ መግቢያዎች እና የወረዱ መሳሪያዎች በተጠቃሚ ውሂብ አቃፊዎ ውስጥ ይቀመጣሉ (በWindows ላይ `%APPDATA%\\creelbox`፣ ተንቀሳቃሽ/Scoopን ጨምሮ፤ በmacOS ላይ `~/Library/Application Support/creelbox`፤ በLinux ላይ `${XDG_CONFIG_HOME:-~/.config}/creelbox`፤ እና በFlatpak ላይ `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox`)፤ ማራገፍ ለመሰረዝ ካልመረጡ በስተቀር ይህን አቃፊ አይነካውም። *የምርመራ ፋይል አስቀምጥ* ምዝግብ ማስታወሻዎችን ከማሸግ በፊት የOS የተጠቃሚ ስምዎን/መንገድዎን ያስወግዳል።",
  privacy_warn_title: "ኩኪዎችን / የዳሰሳ መግቢያን ሲጠቀሙ የመለያ ማስታወቂያ፡",
  privacy_warn_body: "እንደ YouTube ያሉ ጣቢያዎች ኩኪዎቻቸው በማውረጃ መሳሪያዎች ጥቅም ላይ የሚውሉ መለያዎችን ምልክት ሊያደርጉ — እና አንዳንድ ጊዜ ሊገድቡ — ይችላሉ። ለግል ወይም ለዕድሜ-የተገደቡ ቪዲዮዎች በዳሰሳ ውስጥ ከገቡ፣ በሚቻልበት ጊዜ ሁለተኛ መለያ ይጠቀሙ።",
  faq_h2: "ጥያቄዎች",
  faq_q1: "yt-dlp ወይም FFmpegን እኔ ራሴ መጫን አለብኝ?",
  faq_a1: "አይ። Creelbox ሁለቱንም በመጀመሪያ ማስጀመሪያ ያመጣል እና yt-dlpን በራሱ ወቅታዊ ያደርገዋል። FFmpeg አንድ ጊዜ ተጭኖ በዝማኔዎች ጊዜ ይቆያል።",
  faq_q2: "ለምን በማውረጃ ውስጥ አሳሽ?",
  faq_a2: "ምክንያቱም አንዳንድ ቪዲዮዎች ሊያዩዋቸው ለሚችሉ መለያዎች ብቻ ስለሚኖሩ፣ እና ቪዲዮ ማግኘት አድራሻውን ከመቅዳት የበለጠ ቀላል ስለሆነ። በዳሰሳ ውስጥ መግባት ማለት Creelbox ኩኪ ፋይል ሳይልኩ የራስዎን የግል ቪዲዮዎች፣ በኋላ ይመልከቱ እና የወደዷቸው ዝርዝሮችን ማምጣት ይችላል ማለት ነው።",
  faq_q3: "ሁለተኛ መለያ ጥሩ ሀሳብ ነው?",
  faq_a3: "ለYouTube፣ አዎ። ከአንድ መለያ ብዙ ማውረድ ትኩረት ሊስብ ይችላል። Creelbox ለዚያ ምክንያት በመጀመሪያ አጠቃቀም ላይ ሁለተኛ መለያ ይጠቁማል፣ እና ምርጫው የእርስዎ ነው።",
  faq_q4: "ጣቢያ ሲቀየር ይሰበራል?",
  faq_a4: "አንዳንድ ጊዜ፣ በአጭር ጊዜ። yt-dlp የሚላመደው ነው፣ እና Creelbox በራስ-ሰር ወቅታዊ ያደርገዋል፣ ስለዚህ አብዛኛዎቹ መቋረጦች ያለ መተግበሪያ ዝመና በራሳቸው ይስተካከላሉ።",
  faq_q5: "ለምን \"ምርጥ ምስል\" (AV1 / VP9) አንዳንድ ጊዜ በ QuickTime ወይም በአሮጌ ቲቪዎች አይጫወትም?",
  faq_a5: "AV1 እና VP9 በጣም ጥርት ያለ ጥራት በትንሽ ፋይል መጠን ያቀርባሉ እና በ VLC፣ mpv እና ዘመናዊ አሳሾች ውስጥ በንጽህና ይጫወታሉ። በአሮጌ ቲቪዎች፣ QuickTime ወይም የቪዲዮ አርታኢዎች ላይ ለተረጋገጠ ተኳኋኝነት፣ ማንኛውንም **Smart TV (MP4 · H.264)** መገለጫ ይምረጡ።",
  faq_q6: "ድምጹን ብቻ መውሰድ ወይም በትላልቅ አጫዋች ዝርዝሮች ላይ የፍጥነት ገደቦችን ማስወገድ እችላለሁ?",
  faq_a6: "አዎ — ድምጽን እንደነበረው ያውጡ ወይም ወደ MP3፣ M4A፣ Opus፣ WAV ወይም FLAC ከሽፋን ምስል እና ከተከተቱ መለያዎች ጋር ይቀይሩ። ለትላልቅ አጫዋች ዝርዝሮች፣ *ቅንብሮች → አውታረ መረብ* ስር *የዋህ ማውረዶችን* በ *ሚዛናዊ* ወይም *ጥንቃቄ* ላይ ያቆዩ እና *ማውረዶችን በአንድ ጊዜ* ዝቅተኛ (1–2) ያድርጉ።",
  faq_q7: "መተግበሪያው ስንት ቋንቋዎችን ይናገራል?",
  faq_a7: "በይነገጹ ወደ {{LANG_COUNT}} ቋንቋዎች ተተርጉሟል እና በነባሪ የእርስዎን ስርዓት ይከተላል።",
  faq_q8: "ይህ ህጋዊ ነው?",
  faq_a8: "የማግኘት መብት ያለዎትን ነገር ማውረድ ህጋዊ ነው። የሌለዎትን ማውረድ ህጋዊ አይደለም፣ እና ምንም መሳሪያ ያንን አይቀይርም። ከታች ያሉትን ደንቦች ይመልከቱ።",
  trouble_h2: "ችግር ሲፈጠር",
  trouble_intro: "1. **የረድፍ ምዝግብ ማስታወሻውን ይመርምሩ:** በማውረዶች ማያ ገጽ ላይ፣ ያልተሳካውን ንጥል ይምረጡ እና ትክክለኛውን የማውረጃ ሞተር መልእክት ለማየት በቀኝ በኩል ባለው መርማሪ ውስጥ ያለውን **ምዝግብ ማስታወሻዎች** ትር ይክፈቱ።\n2. **የምርመራ ፋይል ያስቀምጡ:** ስሪቶችን እና የቅርብ ጊዜ ምዝግብ ማስታወሻዎችን የተጠቃሚ አቃፊ መንገድዎ ተወግዶ ለመሰብሰብ ወደ *ቅንብሮች → ባህሪ → ምርመራዎችን አስቀምጥ* ይሂዱ።\n3. **ችግር ይክፈቱ:** በፍጥነት መባዛት እና ማስተካከል እንድንችል ያንን ጥቅል በ [GitHub Issues](https://github.com/MFayizE/creelbox/issues) ላይ ያያይዙ።",
  trouble_terminal_summary: "ለዝርዝር ማስጀመሪያ ምዝግብ ማስታወሻዎች ከተርሚናል ያስጀምሩ (<code>--enable-logging --v=1</code>)",
  trouble_logs_note: "የተፈጠረውን ፋይል ወይም የተርሚናል ውጤት ለችግር ሪፖርትዎ ያያይዙ።",
  tech_h2: "ከመከለያው በታች",
  tech_content: TECH_CONTENT,
  contrib_h2: "አስተዋጽኦ ማድረግ",
  contrib_line: "የሳንካ ሪፖርቶች፣ ትርጉሞች ({{LANG_COUNT}} ቋንቋዎች)፣ የ UI ማሻሻያ እና የ pull requests እንኳን ደህና መጡ። ለተለመዱ ኮሚቶች፣ የለውጥ ማስታወሻ ቁርጥራጮች፣ የእንግሊዝኛ-ብቻ PR ህጎች እና አስፈላጊ ፍተሻዎች [`CONTRIBUTING.md`](CONTRIBUTING.md)ን ያንብቡ፣ እና ለኮድ ቤዝ አርክቴክቸር [`AGENTS.md`](AGENTS.md)ን ያንብቡ።",
  tos_h2: "የአጠቃቀም ደንቦች &amp; ፈቃድ",
  tos_note: "Creelbox ለግል ጥቅም የሚውል ሁለገብ የዴስክቶፕ መሳሪያ ነው። በእሱ የሚያወርዱት ነገር፣ እና የማውረድ መብት እንዳለዎት፣ የእርስዎ መልስ ነው — የጣቢያ ደንቦችን እና የሚኖሩበትን የቅጂ መብት ህግ ጨምሮ። መብት የሌለዎትን ስራ ለመቅዳት ወይም እንደገና ለማሰራጨት አይጠቀሙበት፤ ደራሲዎቹ ለተሳሳተ አጠቃቀም ምንም አይነት ሃላፊነት አይወስዱም።",
  license_h2: "ፈቃድ",
  license_note: "በ [**GNU General Public License v3.0 or later (GPLv3)**](LICENSE) ስር የተለቀቀ — ነፃ፣ ክፍት ምንጭ እና የእርስዎ ነው። Creelbox የጀመረው በ[አንቶኒዮ ኦሪዮነስ](https://github.com/antonio-orionus) የተሰራው የ[Arroxy](https://github.com/Arroxy/Arroxy) ፎርክ ሆኖ ነው፣ የእሱ የቅጂ መብት ማስታወቂያዎች ያ ፈቃድ እንደሚጠይቀው በ `LICENSE` እና `THIRD_PARTY_NOTICES.txt` ውስጥ ይቆያሉ፤ Creelbox ያ ፕሮጀክት አይደለም፣ ምንም አይነት የምርት ስሙን አይይዝም፣ እና በደራሲው አልተደገፈም ወይም አልተረዳም። እዚህ ያሉ ሳንካዎች [በዚህ ማከማቻ](https://github.com/MFayizE/creelbox/issues) ውስጥ መቅረብ አለባቸው።",
  back_to_top: "↑ ወደ ላይ ተመለስ",
  footer_credit: "GPLv3 · የተገነባው በ <a href=\"https://github.com/MFayizE\">@MFayizE</a>",
};
