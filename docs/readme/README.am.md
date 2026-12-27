<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../brand/logo/wordmark-reversed.svg">
  <source media="(prefers-color-scheme: light)" srcset="../../brand/logo/wordmark-primary.svg">
  <img alt="Creelbox" src="../../brand/logo/wordmark-primary.svg" height="58">
</picture>

**ሁለንተናዊ የቪዲዮ ማውረጃ** ለYouTube እና ለ2,000+ ሌሎች ጣቢያዎች — አብሮ የተሰራ እውነተኛ አሳሽ ያለው።<br />ነፃ፣ ክፍት ምንጭ፣ እና በ**Windows፣ macOS፣ Linux እና Android** ላይ የእርስዎ ነው።

**ማስታወቂያ የለም። መለያ የለም። ተጨማሪ ሽያጭ የለም። ከማውረዱ በስተቀር ምንም ነገር ከኮምፒውተርዎ አይወጣም።**

[![ስሪት](https://img.shields.io/github/v/release/MFayizE/creelbox?label=Release&color=A7FF00&labelColor=071B18)](https://github.com/MFayizE/creelbox/releases/latest) [![ግንባታ](https://img.shields.io/github/actions/workflow/status/MFayizE/creelbox/release.yml?label=Build&labelColor=071B18)](https://github.com/MFayizE/creelbox/actions/workflows/release.yml) [![ድር ጣቢያ](https://img.shields.io/badge/Website-creelbox-A7FF00?labelColor=071B18)](https://mfayize.github.io/creelbox/) ![መድረኮች](https://img.shields.io/badge/platforms-Windows%20%7C%20macOS%20%7C%20Linux%20%7C%20Android-A7FF00?labelColor=071B18) [![ፈቃድ](https://img.shields.io/badge/licence-GPLv3-A7FF00?labelColor=071B18)](../../LICENSE) ![ቋንቋዎች](https://img.shields.io/badge/languages-50-A7FF00?labelColor=071B18)

[**ድር ጣቢያ ↗**](https://mfayize.github.io/creelbox/) &nbsp;·&nbsp; [**↓ Creelboxን ይጫኑ**](#install) &nbsp;·&nbsp; [ማያ ገጾቹን ያስሱ](#the-four-screens) &nbsp;·&nbsp; [ከምንጭ ይገንቡ](#under-the-hood) &nbsp;·&nbsp; [ችግር ሪፖርት ያድርጉ](https://github.com/MFayizE/creelbox/issues)

<img src="../../build/banners/am-2a7a7759ec.jpg" alt="Creelbox፡ አገናኝ ለመውረድ ዝግጁ የሆነበት የዩአርኤል ማያ ገጽ፣ አብሮ ከተሰራው አሳሽ ጎን።" width="1200" />

[የማውረጃ 3 መንገዶች](#three-ways-to-start-a-download) · [4ቱ ማያ ገጾች](#the-four-screens) · [ምን ማውረድ ይችላል](#what-it-can-fetch) · [2,000+ ጣቢያዎች](#sites) · [ጫን](#install) · [ግላዊነት](#privacy) · [ተደጋጋሚ ጥያቄዎች](#questions) · [ግንባታ](#under-the-hood)

</div>

<details>
<summary>🌐 ይህንን README በ50 ቋንቋዎች ያንብቡ</summary>

<br/>

[Afaan Oromoo](README.om.md) · [Bahasa Indonesia](README.id.md) · [Català](README.ca.md) · [Čeština](README.cs.md) · [Dansk](README.da.md) · [Deutsch](README.de.md) · [Eesti](README.et.md) · [English](../../README.md) · [Español](README.es.md) · [Euskara](README.eu.md) · [Français](README.fr.md) · [Galego](README.gl.md) · [Hrvatski](README.hr.md) · [Italiano](README.it.md) · [Kiswahili](README.sw.md) · [Latviešu](README.lv.md) · [Lietuvių](README.lt.md) · [Magyar](README.hu.md) · [Nederlands](README.nl.md) · [Norsk bokmål](README.nb.md) · [O'zbekcha](README.uz.md) · [Polski](README.pl.md) · [Português](README.pt.md) · [Română](README.ro.md) · [Slovenčina](README.sk.md) · [Slovenščina](README.sl.md) · [Suomi](README.fi.md) · [Svenska](README.sv.md) · [Tiếng Việt](README.vi.md) · [Türkçe](README.tr.md) · **አማርኛ** · [עברית](README.he.md) · [العربية](README.ar.md) · [اردو](README.ur.md) · [پښتو](README.ps.md) · [فارسی](README.fa.md) · [বাংলা](README.bn.md) · [हिन्दी](README.hi.md) · [ไทย](README.th.md) · [မြန်မာဘာသာ](README.my.md) · [ខ្មែរ](README.km.md) · [Ελληνικά](README.el.md) · [Български](README.bg.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Українська](README.uk.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [繁體中文](README.zh-Hant.md)

</details>

---

## <a id="three-ways-to-start-a-download"></a>ማውረድ ለመጀመር ሶስት መንገዶች

| 📋 አገናኝ ይለጥፉ | 🧭 ወደ እሱ ያስሱ | ⚡ የቁልፍ ሰሌዳ አቋራጭ ይጠቀሙ |
| :--- | :--- | :--- |
| አድራሻ በማንኛውም ቦታ ይቅዱ እና ወደ Creelbox ሲመለሱ ዝግጁ ሆኖ ይጠብቅዎታል። በአንድ ጠቅታ ገቢር መገለጫዎ ወደ ወረፋው ይልከዋል፤ ሌላ ጠቅታ ደግሞ የቅርጸት መምረጫውን ደረጃ በደረጃ ይከፍታል። | **ዳሰሳ** በመተግበሪያው ውስጥ የተሰራ እውነተኛ ባለብዙ-ትር አሳሽ ነው። ቪዲዮን በተለመደው መንገድ ያግኙ፣ **አውርድ** የሚለውን ይጫኑ፣ በማንኛውም አገናኝ ላይ በቀኝ ጠቅ ያድርጉ፣ ወይም በገጽ መፈለጊያ በኩል ብዙ ዥረቶችን ይያዙ። | ማንኛውንም አገናኝ ወደ ወረፋ ለመጨመር ከማንኛውም መተግበሪያ የቁልፍ ሰሌዳ አቋራጩን (`Ctrl+Shift+D` / `Cmd+Shift+D`) ይጫኑ። መስኮቶችን መቀያየር አያስፈልግም፣ ስለዚህ እርስዎ ማንበብዎን ሲቀጥሉ ማውረዱ ይጀምራል። |

## <a id="the-four-screens"></a>አራቱ ማያ ገጾች

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>1. ዩአርኤል — ነጠላ አገናኞች እና ባች</h3>
      <p>አንድ አገናኝ ይለጥፉ እና Creelbox እዚያ ያለውን ነገር ያነባል — ነጠላ ቪዲዮ፣ አጫዋች ዝርዝር፣ ቻናል ወይም የቀጥታ ስርጭት — እና የሚስማሙ ምርጫዎችን ያቀርባል። ብዙ አገናኞችን በአንድ ጊዜ ይለጥፉ እና ብዜቶች በራስ-ሰር ይጸዳሉ።</p>
      <img src="../../build/screenshots/am/Main-screenshot.webp" alt="Creelbox — URL stream deck with link ready to download" />
    </td>
    <td width="50%" valign="top">
      <h3>2. ዳሰሳ — አብሮ የተሰራ የቀጥታ አሳሽ</h3>
      <p>የቀጥታ ትሮች ያለው እውነተኛ አሳሽ፡ ትርን ትተው ሲመለሱ አሁንም እንደተሸበለለ እና እየተጫወተ ያገኙታል። የግል ወይም የአባል ቪዲዮዎችን ለማምጣት እዚህ አንድ ጊዜ ይግቡ፣ ኩኪ ፋይል መላክ አያስፈልግም፣ በተጨማሪም ለአሁኑ ገጽ የዥረት መፈለጊያ አለው።</p>
      <img src="../../build/screenshots/am/Explore-browsing-screenshot.webp" alt="Creelbox — Explore built-in browser" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>3. ማውረዶች — ወረፋ እና መርማሪ</h3>
      <p>በሂደት ላይ ያሉ እና የተጠናቀቁ ነገሮች ሁሉ፣ እንደ ሊደረደር/ሊፈለግ የሚችል ሰንጠረዥ ወይም ሰፊ ካርዶች። በሁኔታ፣ በአይነት ወይም በጣቢያ ያጣሩ፤ በተመረጡ ረድፎች ላይ በቡድን እርምጃ ይውሰዱ፤ የተጻፉ ፋይሎችን፣ መንገዶችን እና ጥሬ ምዝግብ ማስታወሻዎችን በጎን ፓነል ውስጥ ይመርምሩ።</p>
      <img src="../../build/screenshots/am/Downloading-in-parallel-screenshot.webp" alt="Creelbox — Downloads queue and live inspector" />
    </td>
    <td width="50%" valign="top">
      <h3>4. መገለጫዎች — የተቀመጡ የማውረጃ የምግብ አዘገጃጀቶች</h3>
      <p>መገለጫ ማለት <em>"ይህ እንዴት መውረድ አለበት?"</em> ለሚለው ጥያቄ የተቀመጠ መልስ ነው — ጥራት፣ ኮዴክ፣ ንዑስ ርዕሶች፣ SponsorBlock፣ አቃፊ እና የፋይል ስም ይካተታሉ። እስከ 5 የሚደርሱትን ወደ ዩአርኤል ፈጣን አሞሌ ይሰኩ ወይም ለእያንዳንዱ አጫዋች ዝርዝር ንጥል ይመድቡ።</p>
      <img src="../../build/screenshots/am/Download-profiles-screenshot.webp" alt="Creelbox — Download Profiles studio" />
    </td>
  </tr>
</table>

<details>
<summary>📸 ተጨማሪ ቅጽበታዊ ገጽ እይታዎች — የጅምላ ዩአርኤሎች፣ የመገለጫ አርታኢ፣ የዳሰሳ መግቢያ፣ 8K HDR፣ መቁረጥ እና ገጽታዎች</summary>

<br/>

<table>
  <tr>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/am/Bulk-urls-mode-screenshot.webp" alt="የጅምላ ዩአርኤሎች ባች ረድፎች" /><br/>
      <sub>የጅምላ ዩአርኤሎች ባች ረድፎች</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/am/Profile-editor-screenshot.webp" alt="የመገለጫ አርታኢ እና የፋይል ስም ምልክቶች" /><br/>
      <sub>የመገለጫ አርታኢ እና የፋይል ስም ምልክቶች</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/am/Explore-screenshot.webp" alt="የዳሰሳ መግቢያ ደህንነት መመሪያ" /><br/>
      <sub>የዳሰሳ መግቢያ ደህንነት መመሪያ</sub>
    </td>
  </tr>
  <tr>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/am/8K-HDR-video-screenshot.webp" alt="8K HDR እና ኮዴክ ምርጫ" /><br/>
      <sub>8K HDR እና ኮዴክ ምርጫ</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/am/Multi-lang-audio-support-screenshot.webp" alt="ባለብዙ ቋንቋ የድምጽ ትራኮች" /><br/>
      <sub>ባለብዙ ቋንቋ የድምጽ ትራኮች</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/am/Part-of-video-screenshot.webp" alt="የክልል ተንሸራታች እና የምዕራፍ ክሊፖች" /><br/>
      <sub>የክልል ተንሸራታች እና የምዕራፍ ክሊፖች</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="../../build/screenshots/am/Per-item-playlist-profiles-screenshot.webp" alt="ለእያንዳንዱ ንጥል የአጫዋች ዝርዝር መገለጫ መሻሪያዎች" /><br/>
      <sub>ለእያንዳንዱ ንጥል የአጫዋች ዝርዝር መገለጫ መሻሪያዎች</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="../../build/screenshots/am/Themes-screenshot.webp" alt="የጨለማ እና የብርሃን ገጽታዎች" /><br/>
      <sub>የጨለማ እና የብርሃን ገጽታዎች</sub>
    </td>
  </tr>
</table>

</details>

## <a id="android"></a>Creelbox ለAndroid

ለ**Android 8.0+ (64-ቢት፡ `arm64-v8a`፣ `x86_64`)** የተዘጋጀ ተወላጅ የሞባይል ተሞክሮ — በCapacitor፣ በተካተተ `yt-dlp` + QuickJS-ng፣ ጥራት ሳይቀንስ በመሳሪያው ላይ `MediaMuxer` HD ውህደት፣ Share Sheet መቀበያ (`Share → Creelbox`)፣ ቀጥታ የገጽ አገናኝ ማግኛ ያለው አብሮገነብ ከማስታወቂያ ነፃ የዳሰሳ አሳሽ፣ SAF የማስቀመጫ አቃፊ መራጭ እና ከጀርባ የሚሰሩ የforeground-service ማውረዶች። ባለ 32-ቢት Android መሳሪያዎች አይደገፉም።

<table>
  <tr>
    <td width="25%" align="center" valign="top">
      <img src="../../build/screenshots/android/android-pull.png" alt="ማውረድ እና ፈጣን መገለጫዎች" /><br/>
      <sub><strong>ማውረድ እና ፈጣን መገለጫዎች</strong></sub>
    </td>
    <td width="25%" align="center" valign="top">
      <img src="../../build/screenshots/android/android-explore.png" alt="ዳሰሳ እና ቀጥታ ፍለጋ" /><br/>
      <sub><strong>ዳሰሳ እና ቀጥታ ፍለጋ</strong></sub>
    </td>
    <td width="25%" align="center" valign="top">
      <img src="../../build/screenshots/android/android-downloads.png" alt="ዳውንሎዶች እና ቀጥታ ሂደት" /><br/>
      <sub><strong>ዳውንሎዶች እና ቀጥታ ሂደት</strong></sub>
    </td>
    <td width="25%" align="center" valign="top">
      <img src="../../build/screenshots/android/android-profiles.png" alt="ብጁ መገለጫዎች" /><br/>
      <sub><strong>ብጁ መገለጫዎች</strong></sub>
    </td>
  </tr>
</table>

## <a id="what-it-can-fetch"></a>ምን ማውረድ ይችላል

| 🎬 ምስል እና ድምጽ | 🎯 ምን እንደሚወሰድ መምረጥ | 📁 ወዴት እንደሚሄድ |
| :--- | :--- | :--- |
| • እስከ **8K (4320p) / 4K HDR10** በ 60 fps ወይም የታመቀ 480p–720p<br/>• **ምርጥ ምስል (AV1 · VP9)** ወይም **Smart TV (MP4 · H.264)**<br/>• የYouTube **AI-የተሻሻሉ** ዥረቶችን በነባሪ ይዘላል<br/>• ተኳሃኝ ስቴሪዮ፣ **Surround / Dolby** ድምጽ እና ባለብዙ ቋንቋ ትራኮች<br/>• **ድምጽ ብቻ** (እንደነበረው ወይም MP3፣ M4A፣ Opus፣ WAV፣ FLAC) እና ንዑስ ርዕሶች ብቻ | • ነጠላ ቪዲዮዎች፣ Mixes፣ አጫዋች ዝርዝሮች፣ ቻናሎች እና የቀጥታ ስርጭቶች<br/>• ክልሎችን ይምረጡ (ለምሳሌ `1–10`)፣ ምዕራፎች፣ ፍሬም-ትክክለኛ መቁረጫዎች ወይም የተወሰኑ ትራኮች<br/>• **ለእያንዳንዱ አጫዋች ዝርዝር ንጥል የተለያዩ መገለጫዎችን ይመድቡ**<br/>• **SponsorBlock** — እንደ ምዕራፎች ምልክት ያድርጉ ወይም 7 የክፍል ምድቦችን ይቁረጡ<br/>• ምዕራፎችን፣ ሜታዳታን፣ የሽፋን ምስልን እና `.m3u` አጫዋች ዝርዝሮችን ይክተቱ | • ዓለም አቀፍ መድረሻ ወይም ለእያንዳንዱ መገለጫ የአቃፊ መሻሪያዎች<br/>• አውቶማቲክ መገለጫ እና አጫዋች ዝርዝር ንዑስ አቃፊዎች ከ `.m3u` ዝርዝሮች ጋር<br/>• **14 የፋይል ስም ምልክቶች** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• ወደ ተደራራቢ አቃፊዎች በራስ-ሰር ለመደርደር በ አብነቶች ውስጥ `/` ይጠቀሙ<br/>• የፍጥነት ገደቦችን ለመከላከል የዋህ ጥያቄ ፍጥነት እና የፍጥነት ጣሪያዎች |

## <a id="sites"></a>ጣቢያዎች

Creelbox ከ**YouTube** እና **2,000+ ሌሎች የቪዲዮ፣ የድምጽ እና የስርጭት ጣቢያዎች** ያወርዳል — Vimeo፣ Twitch፣ SoundCloud፣ Bandcamp፣ Reddit፣ Dailymotion እና PeerTubeን ጨምሮ። በ runtime የሚተዳደሩ `yt-dlp` እና `FFmpeg` የማውረጃ ሞተሮች የተጎለበተ ሲሆን እነዚህም በመተግበሪያው ውስጥ በራስ-ሰር ይዘመናሉ፣ ምንም የትእዛዝ መስመር ማዋቀር አያስፈልግም።

## <a id="install"></a>📥 ጫን

**መስፈርቶች፡** Windows 10/11 (x64) · macOS 13+ (Apple Silicon እና Intel) · Linux x86_64 (AppImage፣ Flatpak ወይም tar.gz) · Android 8.0+ (64-ቢት APK) — ምንም Python፣ FFmpeg ወይም CLI መሳሪያዎች አያስፈልጉም።

| ሥርዓተ ክወና | አውርድ | ማስታወሻዎች |
| :--- | :--- | :--- |
| **Windows** | [![Windows Setup](https://img.shields.io/badge/Windows-Setup-0078D4?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-win-x64-Setup.exe) [![Windows Portable](https://img.shields.io/badge/Windows-Portable-0078D4?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-win-x64-Portable.exe) | መደበኛ የNSIS መጫኛ (`Setup.exe`)፣ ተንቀሳቃሽ (`.exe`፣ `%APPDATA%\creelbox`ን ይጋራል) ወይም Scoop (`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`)። |
| **macOS** | [![macOS Apple Silicon](https://img.shields.io/badge/macOS-Apple%20Silicon-000000?style=for-the-badge&logo=apple&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-mac-arm64.dmg) [![macOS Intel](https://img.shields.io/badge/macOS-Intel-000000?style=for-the-badge&logo=apple&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-mac-x64.dmg) | ወደ `Applications` ይጎትቱ (Apple Silicon & Intel)፣ ወይም በ Homebrew cask በኩል ይጫኑ። |
| **Linux** | [![Linux AppImage](https://img.shields.io/badge/Linux-AppImage-FCC624?style=for-the-badge&logo=linux&logoColor=black)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-linux-x64.AppImage) [![Linux Flatpak](https://img.shields.io/badge/Linux-Flatpak-4A90D9?style=for-the-badge&logo=flathub&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-linux-x64.flatpak) [![Linux tar.gz](https://img.shields.io/badge/Linux-tar.gz-6B7280?style=for-the-badge&logo=linux&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-linux-x64.tar.gz) | `x86_64` AppImage (`chmod +x`)፣ የFlatpak ጥቅል ወይም ተንቀሳቃሽ `.tar.gz` ማህደር። |
| **Android** | [![Android APK](https://img.shields.io/badge/Android-APK%20(arm64%20%2F%20universal)-3DDC84?style=for-the-badge&logo=android&logoColor=black)](https://github.com/MFayizE/creelbox/releases) | የAndroid 8.0+ 64-ቢት APKs (`arm64-v8a`፣ `x86_64` ወይም 64-ቢት `universal`) ከመተግበሪያ ውስጥ አዘማኝ ጋር፤ ባለ 32-ቢት Android አይደገፍም። |
| **Verify** | [![SHA256 Checksums](https://img.shields.io/badge/SHA256-Checksums-4B5563?style=for-the-badge&logo=github&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/SHA256SUMS) | [**የቅርብ ጊዜውን ስሪት ያግኙ**](https://github.com/MFayizE/creelbox/releases/latest) |

<details>
<summary><strong>Homebrew እና የአንድ መስመር ሼል ጫኝ ትዕዛዞች</strong></summary>

<br/>

```bash
# macOS (Homebrew)
brew install --cask MFayizE/creelbox/creelbox

# Linux — AppImage
curl -fsSL https://raw.githubusercontent.com/MFayizE/creelbox/main/scripts/install.sh | sh -s -- --appimage

# Linux — Flatpak
curl -fsSL https://raw.githubusercontent.com/MFayizE/creelbox/main/scripts/install.sh | sh -s -- --flatpak
```

የLinux መጫኛ ስክሪፕቱ የ`x86_64` ግንባታውን ወደ `~/.local/bin` ይጭናል እና `~/.local/bin` ገና በPATHዎ ውስጥ ካልሆነ ያስጠነቅቃል።

</details>

<details>
<summary><strong><a id="windows-first-launch"></a>Windows: የመጀመሪያ ማስጀመሪያ</strong></summary>

<br/>

Creelbox ገና በኮድ አልተፈረመም፣ ስለዚህ Windows SmartScreen ለመጀመሪያ ጊዜ ያስጠነቅቀዎታል። **ተጨማሪ መረጃ**ን ይምረጡ፣ ከዚያ **ለማንኛውም ያሂዱ**። በእያንዳንዱ ልቀት የታተሙት የቼክ ድምሮች ከማሄድዎ በፊት ፋይሉን እንዲያረጋግጡ ያስችሉዎታል።

<div align="center">
  <img src="../../build/win-smartscreen-more-info.png" width="46%" alt="Windows SmartScreen፣ ተጨማሪ መረጃ ጎልቶ የሚታይበት" />
  <img src="../../build/win-smartscreen-run-anyway.png" width="46%" alt="Windows SmartScreen፣ ለማንኛውም ያሂዱ ጎልቶ የሚታይበት" />
</div>

</details>

<details>
<summary><strong><a id="macos-first-launch"></a>macOS: የመጀመሪያ ማስጀመሪያ</strong></summary>

<br/>

የHomebrew cask ይህን ለእርስዎ ያከናውናል። `.dmg`ን በቀጥታ ካወረዱ macOS የመጀመሪያውን ማስጀመር ያግዳል፤ **System Settings → Privacy & Security**ን ይክፈቱና **Open Anyway**ን ይምረጡ ወይም የquarantine ባንዲራውን ያጽዱ፡

```bash
xattr -dr com.apple.quarantine /Applications/Creelbox.app
```

</details>

<details>
<summary><strong><a id="linux-first-launch"></a>Linux: የመጀመሪያ ማስጀመሪያ</strong></summary>

<br/>

AppImage የሚተገበር ፈቃድ (`chmod +x`) ያስፈልገዋል። የFlatpak እና tar.gz ግንባታዎች እንዳሉ ይሰራሉ። በWayland ላይ Creelbox ለፋይል ንግግሮች እና ለአለምአቀፍ አቋራጮች ፖርታሉን ይጠቀማል (አስፈላጊ ከሆነ በዴስክቶፕዎ የቁልፍ ሰሌዳ አቋራጮች ቅንብሮች ውስጥ አቋራጩን ያረጋግጡ ወይም ያያይዙት)፤ የአሳሽ ኩኪ ምስጠራ ማፈታት የዴስክቶፑን Secret Service (`org.freedesktop.secrets`) ይጠቀማል። መስኮቱ በGPU ነጂ ችግር ምክንያት ባዶ ሆኖ ከተከፈተ በተጠቃሚ ውሂብ አቃፊዎ ውስጥ `argv.json`ን በ`{"disable-hardware-acceleration": true}` ይፍጠሩና እንደገና ያስጀምሩ።

```bash
chmod +x Creelbox-linux-x64.AppImage
./Creelbox-linux-x64.AppImage
```

</details>

## <a id="privacy"></a>ግላዊነት

> [!TIP]
> **በንድፍ የአካባቢ-መጀመሪያ።** Creelbox የተጠቃሚ መለያዎች፣ ማስታወቂያዎች እና ክትትል የሉትም። ማውረዶችዎ፣ መገለጫዎችዎ እና የዳሰሳ አሳሽ ክፍለ-ጊዜዎችዎ በእርስዎ ማሽን ላይ ብቻ ይቆያሉ።

- **ሳይጠይቅ ምንም አይወጣም።** Creelbox በነባሪ የሚያደርገው ብቸኛው ትራፊክ ወደ እርስዎ ወዳመለከቱት ድረ-ገጾች፣ ለራሱ ዝማኔዎች እና ለአሂድ ጊዜ `yt-dlp` / `FFmpeg` መሳሪያዎች ወደ GitHub፣ እና የክፍለ ጊዜ ቶከኖችን ለማዘጋጀት ሲጀመር ወደ YouTube የሚደረግ ጥያቄ ነው።
- **አማራጭ ስም-አልባ የልብ ምት (በነባሪ ጠፍቷል):** በ *ቅንብሮች → ባህሪ* ስር ከነቃ፣ የመተግበሪያ ስሪት፣ የመጫኛ ቻናል፣ OS፣ ቋንቋ፣ ሀገር እና የማውረጃ ሞተር ማዋቀር ጤናን ብቻ የያዘ ዕለታዊ ፒንግ ይልካል — **መታወቂያዎችን፣ ዩአርኤሎችን፣ የቪዲዮ ርዕሶችን ወይም የፋይል ስሞችን ፈጽሞ አይልክም**።
- **መግቢያዎች ተለይተው ይቆያሉ።** በዳሰሳ ውስጥ ያሉ ክፍለ ጊዜዎች በዲስክ ላይ በተገለለ የአሳሽ መገለጫ ውስጥ ይኖራሉ፤ ከገቡበት ድረ-ገጽ ሲያወርዱ ኩኪዎች በዚህ ኮምፒውተር ላይ ይነበቡና ይገለበጣሉ፣ ወደሚወረደው ድረ-ገጽ ብቻ ይላካሉ እንጂ ወደ Creelbox በጭራሽ አይላኩም።
- **ቤተ-መጽሐፍትዎ ተራ ፋይሎች ነው።** ቅንብሮች፣ የወረፋ ሁኔታ፣ የዳሰሳ መግቢያዎች እና የወረዱ መሳሪያዎች በተጠቃሚ ውሂብ አቃፊዎ ውስጥ ይቀመጣሉ (በWindows ላይ `%APPDATA%\creelbox`፣ ተንቀሳቃሽ/Scoopን ጨምሮ፤ በmacOS ላይ `~/Library/Application Support/creelbox`፤ በLinux ላይ `${XDG_CONFIG_HOME:-~/.config}/creelbox`፤ እና በFlatpak ላይ `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox`)፤ ማራገፍ ለመሰረዝ ካልመረጡ በስተቀር ይህን አቃፊ አይነካውም። *የምርመራ ፋይል አስቀምጥ* ምዝግብ ማስታወሻዎችን ከማሸግ በፊት የOS የተጠቃሚ ስምዎን/መንገድዎን ያስወግዳል።

> [!WARNING]
> **ኩኪዎችን / የዳሰሳ መግቢያን ሲጠቀሙ የመለያ ማስታወቂያ፡** እንደ YouTube ያሉ ጣቢያዎች ኩኪዎቻቸው በማውረጃ መሳሪያዎች ጥቅም ላይ የሚውሉ መለያዎችን ምልክት ሊያደርጉ — እና አንዳንድ ጊዜ ሊገድቡ — ይችላሉ። ለግል ወይም ለዕድሜ-የተገደቡ ቪዲዮዎች በዳሰሳ ውስጥ ከገቡ፣ በሚቻልበት ጊዜ ሁለተኛ መለያ ይጠቀሙ።

## <a id="questions"></a>ጥያቄዎች

<details><summary><strong>ለምን "ምርጥ ምስል" (AV1 / VP9) አንዳንድ ጊዜ በ QuickTime ወይም በአሮጌ ቲቪዎች አይጫወትም?</strong></summary>

<br/>AV1 እና VP9 በጣም ጥርት ያለ ጥራት በትንሽ ፋይል መጠን ያቀርባሉ እና በ VLC፣ mpv እና ዘመናዊ አሳሾች ውስጥ በንጽህና ይጫወታሉ። በአሮጌ ቲቪዎች፣ QuickTime ወይም የቪዲዮ አርታኢዎች ላይ ለተረጋገጠ ተኳኋኝነት፣ ማንኛውንም **Smart TV (MP4 · H.264)** መገለጫ ይምረጡ።

</details>

<details><summary><strong>ድምጹን ብቻ መውሰድ ወይም በትላልቅ አጫዋች ዝርዝሮች ላይ የፍጥነት ገደቦችን ማስወገድ እችላለሁ?</strong></summary>

<br/>አዎ — ድምጽን እንደነበረው ያውጡ ወይም ወደ MP3፣ M4A፣ Opus፣ WAV ወይም FLAC ከሽፋን ምስል እና ከተከተቱ መለያዎች ጋር ይቀይሩ። ለትላልቅ አጫዋች ዝርዝሮች፣ *ቅንብሮች → አውታረ መረብ* ስር *የዋህ ማውረዶችን* በ *ሚዛናዊ* ወይም *ጥንቃቄ* ላይ ያቆዩ እና *ማውረዶችን በአንድ ጊዜ* ዝቅተኛ (1–2) ያድርጉ።

</details>

<details><summary><strong>ለምን በማውረጃ ውስጥ አሳሽ?</strong></summary>

<br/>ምክንያቱም አንዳንድ ቪዲዮዎች ሊያዩዋቸው ለሚችሉ መለያዎች ብቻ ስለሚኖሩ፣ እና ቪዲዮ ማግኘት አድራሻውን ከመቅዳት የበለጠ ቀላል ስለሆነ። በዳሰሳ ውስጥ መግባት ማለት Creelbox ኩኪ ፋይል ሳይልኩ የራስዎን የግል ቪዲዮዎች፣ በኋላ ይመልከቱ እና የወደዷቸው ዝርዝሮችን ማምጣት ይችላል ማለት ነው።

</details>

<details><summary><strong>yt-dlp ወይም FFmpegን እኔ ራሴ መጫን አለብኝ?</strong></summary>

<br/>አይ። Creelbox ሁለቱንም በመጀመሪያ ማስጀመሪያ ያመጣል እና yt-dlpን በራሱ ወቅታዊ ያደርገዋል። FFmpeg አንድ ጊዜ ተጭኖ በዝማኔዎች ጊዜ ይቆያል።

</details>

<details><summary><strong>ሁለተኛ መለያ ጥሩ ሀሳብ ነው?</strong></summary>

<br/>ለYouTube፣ አዎ። ከአንድ መለያ ብዙ ማውረድ ትኩረት ሊስብ ይችላል። Creelbox ለዚያ ምክንያት በመጀመሪያ አጠቃቀም ላይ ሁለተኛ መለያ ይጠቁማል፣ እና ምርጫው የእርስዎ ነው።

</details>

<details><summary><strong>ጣቢያ ሲቀየር ይሰበራል?</strong></summary>

<br/>አንዳንድ ጊዜ፣ በአጭር ጊዜ። yt-dlp የሚላመደው ነው፣ እና Creelbox በራስ-ሰር ወቅታዊ ያደርገዋል፣ ስለዚህ አብዛኛዎቹ መቋረጦች ያለ መተግበሪያ ዝመና በራሳቸው ይስተካከላሉ።

</details>

<details><summary><strong>መተግበሪያው ስንት ቋንቋዎችን ይናገራል?</strong></summary>

<br/>በይነገጹ ወደ 50 ቋንቋዎች ተተርጉሟል እና በነባሪ የእርስዎን ስርዓት ይከተላል።

</details>

<details><summary><strong>ይህ ህጋዊ ነው?</strong></summary>

<br/>የማግኘት መብት ያለዎትን ነገር ማውረድ ህጋዊ ነው። የሌለዎትን ማውረድ ህጋዊ አይደለም፣ እና ምንም መሳሪያ ያንን አይቀይርም። ከታች ያሉትን ደንቦች ይመልከቱ።

</details>

## <a id="when-something-goes-wrong"></a>ችግር ሲፈጠር

1. **የረድፍ ምዝግብ ማስታወሻውን ይመርምሩ:** በማውረዶች ማያ ገጽ ላይ፣ ያልተሳካውን ንጥል ይምረጡ እና ትክክለኛውን የማውረጃ ሞተር መልእክት ለማየት በቀኝ በኩል ባለው መርማሪ ውስጥ ያለውን **ምዝግብ ማስታወሻዎች** ትር ይክፈቱ።
2. **የምርመራ ፋይል ያስቀምጡ:** ስሪቶችን እና የቅርብ ጊዜ ምዝግብ ማስታወሻዎችን የተጠቃሚ አቃፊ መንገድዎ ተወግዶ ለመሰብሰብ ወደ *ቅንብሮች → ባህሪ → ምርመራዎችን አስቀምጥ* ይሂዱ።
3. **ችግር ይክፈቱ:** በፍጥነት መባዛት እና ማስተካከል እንድንችል ያንን ጥቅል በ [GitHub Issues](https://github.com/MFayizE/creelbox/issues) ላይ ያያይዙ።

<details>
<summary><strong>ለዝርዝር ማስጀመሪያ ምዝግብ ማስታወሻዎች ከተርሚናል ያስጀምሩ (<code>--enable-logging --v=1</code>)</strong></summary>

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

የተፈጠረውን ፋይል ወይም የተርሚናል ውጤት ለችግር ሪፖርትዎ ያያይዙ።

</details>

## <a id="under-the-hood"></a>ከመከለያው በታች

<details>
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
| Node.js | 24.21.0 | `mise install` ወይም `.node-version` |
| Bun | 1.4.2 | `mise install` ወይም `package.json` `packageManager` |

የሚመከር: `mise` ይጫኑ፣ ከዚያ በቼክአውት ውስጥ `mise install` ያሂዱ። mise ከሌለ፣ `bun run bootstrap` ከመሮጡ በፊት Node.jsን ከ`.node-version` እና Bunን ከ`package.json` በእጅ ያንቁ።

### Windows

```powershell
powershell -c "irm bun.sh/install.ps1 | iex"
```

ለ native rebuilds የ Visual Studio Build Tools (Desktop development with C++) እና Python ሊያስፈልጉ ይችላሉ።

### macOS

```bash
brew install mise
xcode-select --install
```

ከ clone በኋላ በቼክአውት ውስጥ `mise trust && mise install` ያሂዱ። shellዎ አስቀድሞ `fnm`፣ `nvm` ወይም Homebrew Bun የሚጠቀም ከሆነ፣ Creelbox Node.js 24.21.0 እና Bun 1.4.2 እንዲጠቀም `~/.zshrc` ውስጥ miseን ያንቁ:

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

### Clone &amp; አሂድ

```bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
```

### Build &amp; ጥቅል

```bash
bun run build        # typecheck + compile
bun run dist         # ለአሁኑ OS ጥቅል
bun run dist:win     # በሚደገፍ አስተናጋጅ ላይ ሲሮጥ የ Windows ኢላማዎችን ጥቅል ያድርጉ
```

> `bun run bootstrap` ጥገኞችን ይጭናል፣ Electron native ሞጁሎችን እንደገና ይገነባል፣ Electronን ያረጋግጣል፣ ለልማት የተከተተ ffmpeg/ffprobe ያዘጋጃል፣ እና Playwright Chromium ይጭናል። የልቀት ግንባታዎች yt-dlp፣ ffmpeg እና ffprobeን በመተግበሪያ ውሂብ አቃፊዎ ውስጥ በ runtime በንጽህና ያመጣሉ — አንዳቸውም በጫኙ ውስጥ አይላኩም።

## <a id="contributing"></a>አስተዋጽኦ ማድረግ

የሳንካ ሪፖርቶች፣ ትርጉሞች (50 ቋንቋዎች)፣ የ UI ማሻሻያ እና የ pull requests እንኳን ደህና መጡ። ለተለመዱ ኮሚቶች፣ የለውጥ ማስታወሻ ቁርጥራጮች፣ የእንግሊዝኛ-ብቻ PR ህጎች እና አስፈላጊ ፍተሻዎች [`CONTRIBUTING.md`](../../CONTRIBUTING.md)ን ያንብቡ፣ እና ለኮድ ቤዝ አርክቴክቸር [`AGENTS.md`](../../AGENTS.md)ን ያንብቡ።

## <a id="terms-of-use"></a><a id="licence"></a>የአጠቃቀም ደንቦች &amp; ፈቃድ

Creelbox ለግል ጥቅም የሚውል ሁለገብ የዴስክቶፕ መሳሪያ ነው። በእሱ የሚያወርዱት ነገር፣ እና የማውረድ መብት እንዳለዎት፣ የእርስዎ መልስ ነው — የጣቢያ ደንቦችን እና የሚኖሩበትን የቅጂ መብት ህግ ጨምሮ። መብት የሌለዎትን ስራ ለመቅዳት ወይም እንደገና ለማሰራጨት አይጠቀሙበት፤ ደራሲዎቹ ለተሳሳተ አጠቃቀም ምንም አይነት ሃላፊነት አይወስዱም።

በ [**GNU General Public License v3.0 or later (GPLv3)**](../../LICENSE) ስር የተለቀቀ — ነፃ፣ ክፍት ምንጭ እና የእርስዎ ነው። Creelbox የጀመረው በ[አንቶኒዮ ኦሪዮነስ](https://github.com/antonio-orionus) የተሰራው የ[Arroxy](https://github.com/Arroxy/Arroxy) ፎርክ ሆኖ ነው፣ የእሱ የቅጂ መብት ማስታወቂያዎች ያ ፈቃድ እንደሚጠይቀው በ `LICENSE` እና `THIRD_PARTY_NOTICES.txt` ውስጥ ይቆያሉ፤ Creelbox ያ ፕሮጀክት አይደለም፣ ምንም አይነት የምርት ስሙን አይይዝም፣ እና በደራሲው አልተደገፈም ወይም አልተረዳም። እዚህ ያሉ ሳንካዎች [በዚህ ማከማቻ](https://github.com/MFayizE/creelbox/issues) ውስጥ መቅረብ አለባቸው።

---

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../brand/logo/monogram-reversed.svg">
  <source media="(prefers-color-scheme: light)" srcset="../../brand/logo/monogram-primary.svg">
  <img alt="Creelbox" src="../../brand/logo/monogram-primary.svg" width="38" height="25">
</picture>

GPLv3 · የተገነባው በ <a href="https://github.com/MFayizE">@MFayizE</a> · <a href="#top">↑ ወደ ላይ ተመለስ</a>

<sub>መጨረሻ የተዘመነው፦ 2026-12-26።</sub>

</div>
