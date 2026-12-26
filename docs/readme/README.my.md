<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../brand/logo/wordmark-reversed.svg">
  <source media="(prefers-color-scheme: light)" srcset="../../brand/logo/wordmark-primary.svg">
  <img alt="Creelbox" src="../../brand/logo/wordmark-primary.svg" height="58">
</picture>

**Universal ဗီဒီယိုဒေါင်းလုဒ်ဆွဲကိရိယာ** — YouTube နှင့် အခြားဝဘ်ဆိုက်ပေါင်း 2,000 ကျော်အတွက် အသုံးပြုနိုင်ပြီး ဘရောက်ဇာပါဝင်သည်။<br />အခမဲ့၊ အရင်းအမြစ်ဖွင့် (Open Source) ဖြစ်ပြီး **Windows၊ macOS၊ Linux နှင့် Android** တို့တွင် အသုံးပြုနိုင်ပါသည်။

**ကြော်ငြာမပါ၊ အကောင့်မလို၊ ရောင်းချမှုမရှိပါ။ ဒေါင်းလုဒ်ဖိုင်မှလွဲ၍ မည်သည့်အရာမျှ သင့်စက်မှ ထွက်မသွားပါ။**

[![Release](https://img.shields.io/github/v/release/MFayizE/creelbox?label=Release&color=A7FF00&labelColor=071B18)](https://github.com/MFayizE/creelbox/releases/latest) [![Build](https://img.shields.io/github/actions/workflow/status/MFayizE/creelbox/release.yml?label=Build&labelColor=071B18)](https://github.com/MFayizE/creelbox/actions/workflows/release.yml) [![ဝဘ်ဆိုက်](https://img.shields.io/badge/Website-creelbox-A7FF00?labelColor=071B18)](https://mfayize.github.io/creelbox/) ![ပလပ်ဖောင်းများ](https://img.shields.io/badge/platforms-Windows%20%7C%20macOS%20%7C%20Linux%20%7C%20Android-A7FF00?labelColor=071B18) [![လိုင်စင်](https://img.shields.io/badge/licence-GPLv3-A7FF00?labelColor=071B18)](../../LICENSE) ![ဘာသာစကားများ](https://img.shields.io/badge/languages-50-A7FF00?labelColor=071B18)

[**ဝဘ်ဆိုက် ↗**](https://mfayize.github.io/creelbox/) &nbsp;·&nbsp; [**↓ Creelbox ကို ထည့်သွင်းပါ**](#install) &nbsp;·&nbsp; [မျက်နှာပြင်များကို ကြည့်ရှုရန်](#the-four-screens) &nbsp;·&nbsp; [ရင်းမြစ်ကုဒ်မှ တည်ဆောက်ရန်](#under-the-hood) &nbsp;·&nbsp; [ပြဿနာတစ်ခုကို တိုင်ကြားရန်](https://github.com/MFayizE/creelbox/issues)

<img src="../../build/banners/my-ff15db969c.jpg" alt="လင့်ခ်တစ်ခုကို ကူးထည့်ရန် အသင့်ဖြစ်နေသော Creelbox ၏ URL မျက်နှာပြင်နှင့် ဘေးတွင်ပါဝင်သည့် ဘရောက်ဇာ။" width="1200" />

[ဒေါင်းလုဒ်ဆွဲနည်း ၃ မျိုး](#three-ways-to-start-a-download) · [မျက်နှာပြင် ၄ ခု](#the-four-screens) · [ရယူနိုင်သည့်အရာများ](#what-it-can-fetch) · [ဝဘ်ဆိုက်ပေါင်း 2,000+](#sites) · [ထည့်သွင်းရန်](#install) · [ကိုယ်ရေးအချက်အလက်](#privacy) · [မေးလေ့ရှိသောမေးခွန်းများ](#questions) · [တည်ဆောက်ပုံ](#under-the-hood)

</div>

<details>
<summary>🌐 ဤ README ကို 50 ဘာသာစကားဖြင့် ဖတ်ရှုနိုင်သည်</summary>

<br/>

[Afaan Oromoo](README.om.md) · [Bahasa Indonesia](README.id.md) · [Català](README.ca.md) · [Čeština](README.cs.md) · [Dansk](README.da.md) · [Deutsch](README.de.md) · [Eesti](README.et.md) · [English](../../README.md) · [Español](README.es.md) · [Euskara](README.eu.md) · [Français](README.fr.md) · [Galego](README.gl.md) · [Hrvatski](README.hr.md) · [Italiano](README.it.md) · [Kiswahili](README.sw.md) · [Latviešu](README.lv.md) · [Lietuvių](README.lt.md) · [Magyar](README.hu.md) · [Nederlands](README.nl.md) · [Norsk bokmål](README.nb.md) · [O'zbekcha](README.uz.md) · [Polski](README.pl.md) · [Português](README.pt.md) · [Română](README.ro.md) · [Slovenčina](README.sk.md) · [Slovenščina](README.sl.md) · [Suomi](README.fi.md) · [Svenska](README.sv.md) · [Tiếng Việt](README.vi.md) · [Türkçe](README.tr.md) · [አማርኛ](README.am.md) · [עברית](README.he.md) · [العربية](README.ar.md) · [اردو](README.ur.md) · [پښتو](README.ps.md) · [فارسی](README.fa.md) · [বাংলা](README.bn.md) · [हिन्दी](README.hi.md) · [ไทย](README.th.md) · **မြန်မာဘာသာ** · [ខ្មែរ](README.km.md) · [Ελληνικά](README.el.md) · [Български](README.bg.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Українська](README.uk.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [繁體中文](README.zh-Hant.md)

</details>

---

## <a id="three-ways-to-start-a-download"></a>ဒေါင်းလုဒ်စတင်ရန် နည်းလမ်းသုံးမျိုး

| 📋 လင့်ခ်ကို ကူးထည့်ပါ | 🧭 ဘရောက်ဇာဖြင့် ရှာဖွေပါ | ⚡ Hotkeys ကို အသုံးပြုပါ |
| :--- | :--- | :--- |
| လိပ်စာတစ်ခုခုကို ကူးယူလိုက်ပါ၊ သင်ပြန်ရောက်လာသည့်အခါ Creelbox က အသင့်စောင့်နေပါလိမ့်မည်။ တစ်ချက်နှိပ်ရုံဖြင့် သင်၏ တက်ကြွနေသော ပရိုဖိုင်ဖြင့် တန်းစီစာရင်းသို့ တိုက်ရိုက်ပေးပို့နိုင်ပြီး၊ နောက်တစ်ချက်နှိပ်လျှင် အဆင့်ဆင့် ဖော်မတ်ရွေးချယ်မှုကို ဖွင့်ပေးပါမည်။ | **စူးစမ်းရန်** (Explore) သည် အက်ပ်အတွင်း တပ်ဆင်ထားသော တက်ဘ်များစွာပါသည့် ဘရောက်ဇာအစစ်ဖြစ်သည်။ ဗီဒီယိုကို ပုံမှန်အတိုင်း ရှာဖွေပါ၊ **ဒေါင်းလုဒ်** ကို နှိပ်ပါ၊ လင့်ခ်တစ်ခုခုကို ညာကလစ်နှိပ်ပါ သို့မဟုတ် စာမျက်နှာ detector မှတစ်ဆင့် စီးကြောင်းများစွာကို ရယူပါ။ | မည်သည့်အက်ပ်မှမဆို ကမ္ဘာလုံးဆိုင်ရာဖြတ်လမ်း (`Ctrl+Shift+D` / `Cmd+Shift+D`) ကို နှိပ်၍ ဝင်းဒိုးပြောင်းစရာမလိုဘဲ ကလစ်ဘုတ်ပေါ်ရှိ လင့်ခ်ကို တန်းစီစာရင်းသို့ ပို့ပေးပါ။ ထို့ကြောင့် သင်ဖတ်ရှုနေစဉ်မှာပင် ဒေါင်းလုဒ်များ စတင်နေပါလိမ့်မည်။ |

## <a id="the-four-screens"></a>မျက်နှာပြင်လေးခု

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>1. URL — လင့်ခ်တစ်ခုချင်းနှင့် အစုလိုက်</h3>
      <p>လင့်ခ်တစ်ခုကို ကူးထည့်လိုက်ပါ၊ Creelbox က ဗီဒီယို၊ ပလေးလစ်၊ ချန်နယ် သို့မဟုတ် တိုက်ရိုက်ထုတ်လွှင့်မှု ဟုတ်မဟုတ်ကို စစ်ဆေးပြီး သင့်လျော်သည့် ရွေးချယ်မှုများကို ပြသပေးပါမည်။ လင့်ခ်များစွာကို တစ်ပြိုင်နက် ကူးထည့်ပါက ထပ်နေသော လင့်ခ်များကို အလိုအလျောက် ဖယ်ရှားပေးပါမည်။</p>
      <img src="../../build/screenshots/my/Main-screenshot.webp" alt="Creelbox — URL stream deck with link ready to download" />
    </td>
    <td width="50%" valign="top">
      <h3>2. စူးစမ်းရန် — အက်ပ်အတွင်း တပ်ဆင်ထားသော ဘရောက်ဇာ</h3>
      <p>တက်ဘ်များပါဝင်သည့် ဘရောက်ဇာအစစ်ဖြစ်သည်။ တက်ဘ်တစ်ခုမှ ထွက်သွားပြီး ပြန်လာသည့်အခါတွင်လည်း ယခင်အတိုင်း ဆက်လက်ရှိနေပါမည်။ ကိုယ်ပိုင် သို့မဟုတ် အဖွဲ့ဝင်ဗီဒီယိုများကို ရယူရန် ဤနေရာတွင် တစ်ကြိမ်ဝင်ရောက်ထားပါ (cookie ဖိုင် ထုတ်ယူရန် မလိုပါ)။ ထို့အပြင် လက်ရှိစာမျက်နှာအတွက် စီးကြောင်း detector လည်း ပါဝင်သည်။</p>
      <img src="../../build/screenshots/my/Explore-browsing-screenshot.webp" alt="Creelbox — Explore built-in browser" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>3. ဒေါင်းလုဒ်များ — တန်းစီစာရင်းနှင့် စစ်ဆေးရေးကိရိယာ</h3>
      <p>ဒေါင်းလုဒ်ဆွဲနေဆဲနှင့် ပြီးဆုံးသွားသော အရာအားလုံးကို စာရင်းဇယား သို့မဟုတ် ကတ်ပုံစံဖြင့် ကြည့်ရှုနိုင်သည်။ အခြေအနေ၊ အမျိုးအစား သို့မဟုတ် ဝဘ်ဆိုက်အလိုက် စစ်ထုတ်ပါ၊ ရွေးချယ်ထားသော အတန်းများကို အစုလိုက် လုပ်ဆောင်ပါ၊ ဘေးဘက် panel တွင် ဖိုင်များ၊ လမ်းကြောင်းများနှင့် ကုန်ကြမ်းမှတ်တမ်းများကို စစ်ဆေးပါ။</p>
      <img src="../../build/screenshots/my/Downloading-in-parallel-screenshot.webp" alt="Creelbox — Downloads queue and live inspector" />
    </td>
    <td width="50%" valign="top">
      <h3>4. ပရိုဖိုင်များ — သိမ်းဆည်းထားသော ဒေါင်းလုဒ်နည်းလမ်းများ</h3>
      <p>ပရိုဖိုင်ဆိုသည်မှာ <em>"ဒေါင်းလုဒ်ကို မည်သို့လုပ်ဆောင်ရမည်နည်း?"</em> ဟူသော မေးခွန်းအတွက် သိမ်းဆည်းထားသော အဖြေဖြစ်သည် — ကြည်လင်ပြတ်သားမှု၊ ကိုဒက်၊ စာတန်းထိုး၊ SponsorBlock၊ ဖိုင်တွဲနှင့် ဖိုင်အမည်တို့ ပါဝင်သည်။ ၅ ခုအထိ URL Quick Bar တွင် ချိတ်ထားနိုင်သည် သို့မဟုတ် ပလေးလစ်တစ်ခုချင်းစီအတွက် သတ်မှတ်နိုင်သည်။</p>
      <img src="../../build/screenshots/my/Download-profiles-screenshot.webp" alt="Creelbox — Download Profiles studio" />
    </td>
  </tr>
</table>

<details>
<summary>📸 နောက်ထပ် ဖန်သားပြင်ဓာတ်ပုံများ — အစုလိုက် URL များ၊ ပရိုဖိုင်တည်းဖြတ်သူ၊ စူးစမ်းရန် (Explore) ဝင်ရောက်မှု၊ 8K HDR၊ ဖြတ်တောက်ခြင်းနှင့် အပြင်အဆင်များ</summary>

<br/>

<table>
  <tr>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/my/Bulk-urls-mode-screenshot.webp" alt="အစုလိုက် URL များ၏ အတန်းများ" /><br/>
      <sub>အစုလိုက် URL များ၏ အတန်းများ</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/my/Profile-editor-screenshot.webp" alt="ပရိုဖိုင်တည်းဖြတ်သူနှင့် ဖိုင်အမည် တိုကင်များ" /><br/>
      <sub>ပရိုဖိုင်တည်းဖြတ်သူနှင့် ဖိုင်အမည် တိုကင်များ</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/my/Explore-screenshot.webp" alt="စူးစမ်းရန် (Explore) ဝင်ရောက်မှုအတွက် လုံခြုံရေးလမ်းညွှန်ချက်" /><br/>
      <sub>စူးစမ်းရန် (Explore) ဝင်ရောက်မှုအတွက် လုံခြုံရေးလမ်းညွှန်ချက်</sub>
    </td>
  </tr>
  <tr>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/my/8K-HDR-video-screenshot.webp" alt="8K HDR နှင့် ကိုဒက်ရွေးချယ်မှု" /><br/>
      <sub>8K HDR နှင့် ကိုဒက်ရွေးချယ်မှု</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/my/Multi-lang-audio-support-screenshot.webp" alt="ဘာသာစကားမျိုးစုံပါသော အသံလမ်းကြောင်းများ" /><br/>
      <sub>ဘာသာစကားမျိုးစုံပါသော အသံလမ်းကြောင်းများ</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/my/Part-of-video-screenshot.webp" alt="အပိုင်းအခြား slider နှင့် အခန်းအပိုင်းအစများ" /><br/>
      <sub>အပိုင်းအခြား slider နှင့် အခန်းအပိုင်းအစများ</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="../../build/screenshots/my/Per-item-playlist-profiles-screenshot.webp" alt="ပလေးလစ်တစ်ခုချင်းစီအတွက် ပရိုဖိုင်သတ်မှတ်ချက်များ" /><br/>
      <sub>ပလေးလစ်တစ်ခုချင်းစီအတွက် ပရိုဖိုင်သတ်မှတ်ချက်များ</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="../../build/screenshots/my/Themes-screenshot.webp" alt="အမှောင်နှင့် အလင်း အပြင်အဆင်များ" /><br/>
      <sub>အမှောင်နှင့် အလင်း အပြင်အဆင်များ</sub>
    </td>
  </tr>
</table>

</details>

## <a id="android"></a>Android အတွက် Creelbox

**Android 8.0+ (64-bit: `arm64-v8a`, `x86_64`)** အတွက် မူရင်းမိုဘိုင်းအတွေ့အကြုံ — Capacitor ဖြင့် တည်ဆောက်ထားပြီး `yt-dlp` + QuickJS-ng ပါဝင်ကာ စက်ပေါ်တွင် အရည်အသွေးမလျော့သော `MediaMuxer` HD ပေါင်းစပ်ခြင်း၊ Share Sheet လက်ခံခြင်း (`Share → Creelbox`)၊ စာမျက်နှာလင့်ခ်များကို တိုက်ရိုက်ရှာဖွေနိုင်သော ကြော်ငြာကင်းသည့် စူးစမ်းရန် ဘရောက်ဆာ၊ SAF သိမ်းဆည်းဖိုလ်ဒါ ရွေးချယ်ကိရိယာနှင့် နောက်ခံ foreground-service ဒေါင်းလုဒ်များ ပါဝင်ပါသည်။ 32-bit Android စက်များကို မပံ့ပိုးပါ။

<table>
  <tr>
    <td width="25%" align="center" valign="top">
      <img src="../../build/screenshots/android/android-pull.png" alt="ဒေါင်းလုဒ်နှင့် အမြန်ပရိုဖိုင်များ" /><br/>
      <sub><strong>ဒေါင်းလုဒ်နှင့် အမြန်ပရိုဖိုင်များ</strong></sub>
    </td>
    <td width="25%" align="center" valign="top">
      <img src="../../build/screenshots/android/android-explore.png" alt="စူးစမ်းရန်နှင့် တိုက်ရိုက်ရှာဖွေမှု" /><br/>
      <sub><strong>စူးစမ်းရန်နှင့် တိုက်ရိုက်ရှာဖွေမှု</strong></sub>
    </td>
    <td width="25%" align="center" valign="top">
      <img src="../../build/screenshots/android/android-downloads.png" alt="ဒေါင်းလုဒ်များနှင့် တိုက်ရိုက်တိုးတက်မှု" /><br/>
      <sub><strong>ဒေါင်းလုဒ်များနှင့် တိုက်ရိုက်တိုးတက်မှု</strong></sub>
    </td>
    <td width="25%" align="center" valign="top">
      <img src="../../build/screenshots/android/android-profiles.png" alt="စိတ်ကြိုက်ပရိုဖိုင်များ" /><br/>
      <sub><strong>စိတ်ကြိုက်ပရိုဖိုင်များ</strong></sub>
    </td>
  </tr>
</table>

## <a id="what-it-can-fetch"></a>ရယူနိုင်သည့်အရာများ

| 🎬 ရုပ်ပုံနှင့် အသံ | 🎯 ရွေးချယ်နိုင်သည့်အရာများ | 📁 သိမ်းဆည်းမည့်နေရာ |
| :--- | :--- | :--- |
| • 60 fps ဖြင့် 8K (4320p) / 4K HDR10 အထိ သို့မဟုတ် ကျစ်လစ်သော 480p–720p<br/>• **Best picture (AV1 · VP9)** သို့မဟုတ် **Smart TV (MP4 · H.264)**<br/>• YouTube ၏ **AI-upscaled** စီးကြောင်းများကို မူလအတိုင်း ကျော်သွားသည်<br/>• စတီရီယို၊ **Surround / Dolby** အသံနှင့် ဘာသာစကားမျိုးစုံပါသော လမ်းကြောင်းများ<br/>• **Audio only** (မူလအတိုင်း သို့မဟုတ် MP3, M4A, Opus, WAV, FLAC) နှင့် စာတန်းထိုးများသာ | • ဗီဒီယိုတစ်ခုချင်း၊ Mixes၊ ပလေးလစ်များ၊ ချန်နယ်များနှင့် တိုက်ရိုက်ထုတ်လွှင့်မှုများ<br/>• အပိုင်းအခြားများ (ဥပမာ `1–10`)၊ အခန်းများ၊ အတိအကျဖြတ်တောက်မှုများ သို့မဟုတ် သီးခြားလမ်းကြောင်းများ<br/>• **ပလေးလစ်တစ်ခုချင်းစီအတွက် ပရိုဖိုင်အမျိုးမျိုး သတ်မှတ်နိုင်သည်**<br/>• **SponsorBlock** — အခန်းများအဖြစ် အမှတ်အသားပြုပါ သို့မဟုတ် ကဏ္ဍ ၇ ခုကို ဖြတ်တောက်ပါ<br/>• အခန်းများ၊ မက်တာဒေတာ၊ ကာဗာပုံနှင့် `.m3u` ပလေးလစ်များကို ထည့်သွင်းပါ | • ကမ္ဘာလုံးဆိုင်ရာ သိမ်းဆည်းမည့်နေရာ သို့မဟုတ် ပရိုဖိုင်တစ်ခုချင်းစီအတွက် ဖိုင်တွဲသတ်မှတ်ချက်များ<br/>• `.m3u` စာရင်းများပါသော အလိုအလျောက် ပရိုဖိုင်နှင့် ပလေးလစ် ဖိုင်တွဲခွဲများ<br/>• ဖိုင်အမည် တိုကင် ၁၄ ခု (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• ဖိုင်တွဲခွဲများအတွင်း အလိုအလျောက် စီရန်အတွက် တမ်းပလိတ်များတွင် `/` ကို အသုံးပြုပါ<br/>• နှုန်းထားကန့်သတ်ချက်များကို ရှောင်ရှားရန် နှေးကွေးသော တောင်းဆိုမှုများနှင့် အမြန်နှုန်း ကန့်သတ်ချက်များ |

## <a id="sites"></a>ဝဘ်ဆိုက်များ

Creelbox သည် **YouTube** နှင့် အခြားဗီဒီယို၊ အသံနှင့် ထုတ်လွှင့်သည့် ဝဘ်ဆိုက်ပေါင်း **2,000 ကျော်** မှ ဒေါင်းလုဒ်ဆွဲနိုင်သည် — Vimeo, Twitch, SoundCloud, Bandcamp, Reddit, Dailymotion နှင့် PeerTube တို့ ပါဝင်သည်။ အက်ပ်အတွင်း အလိုအလျောက် အပ်ဒိတ်လုပ်ပေးသည့် `yt-dlp` နှင့် `FFmpeg` ဒေါင်းလုဒ်အင်ဂျင်များဖြင့် စွမ်းဆောင်ထားပြီး command-line setup မလိုပါ။

## <a id="install"></a>📥 ထည့်သွင်းရန်

**လိုအပ်ချက်များ-** Windows 10/11 (x64) · macOS 13+ (Apple Silicon နှင့် Intel) · Linux x86_64 (AppImage, Flatpak သို့မဟုတ် tar.gz) · Android 8.0+ (64-bit APK) — Python, FFmpeg သို့မဟုတ် CLI ကိရိယာများ မလိုအပ်ပါ။

| Platform | ဒေါင်းလုဒ် | မှတ်စုများ |
| :--- | :--- | :--- |
| **Windows** | [![Windows Setup](https://img.shields.io/badge/Windows-Setup-0078D4?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-win-x64-Setup.exe) [![Windows Portable](https://img.shields.io/badge/Windows-Portable-0078D4?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-win-x64-Portable.exe) | စံ NSIS ထည့်သွင်းကိရိယာ (`Setup.exe`), Portable (`.exe`, `%APPDATA%\creelbox` ကို မျှဝေသုံးစွဲသည်) သို့မဟုတ် Scoop (`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`)။ |
| **macOS** | [![macOS Apple Silicon](https://img.shields.io/badge/macOS-Apple%20Silicon-000000?style=for-the-badge&logo=apple&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-mac-arm64.dmg) [![macOS Intel](https://img.shields.io/badge/macOS-Intel-000000?style=for-the-badge&logo=apple&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-mac-x64.dmg) | Applications ဖိုင်တွဲသို့ ဆွဲထည့်ပါ (Apple Silicon & Intel) သို့မဟုတ် Homebrew cask မှတစ်ဆင့် ထည့်သွင်းပါ။ |
| **Linux** | [![Linux AppImage](https://img.shields.io/badge/Linux-AppImage-FCC624?style=for-the-badge&logo=linux&logoColor=black)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-linux-x64.AppImage) [![Linux Flatpak](https://img.shields.io/badge/Linux-Flatpak-4A90D9?style=for-the-badge&logo=flathub&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-linux-x64.flatpak) [![Linux tar.gz](https://img.shields.io/badge/Linux-tar.gz-6B7280?style=for-the-badge&logo=linux&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-linux-x64.tar.gz) | `x86_64` AppImage (`chmod +x`), Flatpak အထုပ် သို့မဟုတ် portable `.tar.gz` ဖိုင်။ |
| **Android** | [![Android APK](https://img.shields.io/badge/Android-APK%20(arm64%20%2F%20universal)-3DDC84?style=for-the-badge&logo=android&logoColor=black)](https://github.com/MFayizE/creelbox/releases) | အက်ပ်အတွင်း အပ်ဒိတ်လုပ်နိုင်သော Android 8.0+ 64-bit APK များ (`arm64-v8a`, `x86_64` သို့မဟုတ် 64-bit `universal`)။ 32-bit Android ကို မပံ့ပိုးပါ။ |
| **Verify** | [![SHA256 Checksums](https://img.shields.io/badge/SHA256-Checksums-4B5563?style=for-the-badge&logo=github&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/SHA256SUMS) | [**နောက်ဆုံးထွက်ဗားရှင်းကို ရယူရန် →**](https://github.com/MFayizE/creelbox/releases/latest) |

<details>
<summary><strong>Homebrew နှင့် တစ်ကြောင်းတည်းပါသော shell installer command များ</strong></summary>

<br/>

```bash
# macOS (Homebrew)
brew install --cask MFayizE/creelbox/creelbox

# Linux — AppImage
curl -fsSL https://raw.githubusercontent.com/MFayizE/creelbox/main/scripts/install.sh | sh -s -- --appimage

# Linux — Flatpak
curl -fsSL https://raw.githubusercontent.com/MFayizE/creelbox/main/scripts/install.sh | sh -s -- --flatpak
```

Linux ထည့်သွင်းမှု script သည် `x86_64` build ကို `~/.local/bin` သို့ ထည့်သွင်းပြီး `~/.local/bin` သည် သင့် PATH ထဲတွင် မရှိသေးပါက သတိပေးပါမည်။

</details>

<details>
<summary><strong><a id="windows-first-launch"></a>Windows: ပထမဆုံးဖွင့်ခြင်း</strong></summary>

<br/>

Creelbox ကို code-sign မလုပ်ရသေးသောကြောင့် Windows SmartScreen က ပထမဆုံးအကြိမ်တွင် သတိပေးပါလိမ့်မည်။ **More info** ကို ရွေးပြီးနောက် **Run anyway** ကို နှိပ်ပါ။ ထုတ်ဝေမှုတိုင်းနှင့်အတူ ပါရှိသော checksum များဖြင့် သင်မဖွင့်မီ ဖိုင်ကို စစ်ဆေးနိုင်ပါသည်။

<div align="center">
  <img src="../../build/win-smartscreen-more-info.png" width="46%" alt="Windows SmartScreen၊ More info ကို ထင်ရှားအောင်ပြထားသည်" />
  <img src="../../build/win-smartscreen-run-anyway.png" width="46%" alt="Windows SmartScreen၊ Run anyway ကို ထင်ရှားအောင်ပြထားသည်" />
</div>

</details>

<details>
<summary><strong><a id="macos-first-launch"></a>macOS: ပထမဆုံးဖွင့်ခြင်း</strong></summary>

<br/>

Homebrew cask က သင့်အတွက် ဤအဆင့်ကို လုပ်ဆောင်ပေးပါသည်။ `.dmg` ကို တိုက်ရိုက်ဒေါင်းလုဒ်လုပ်ခဲ့ပါက macOS သည် ပထမဆုံးဖွင့်မှုကို ပိတ်ဆို့ပါမည်။ **စနစ်ဆက်တင်များ → ကိုယ်ရေးလုံခြုံမှုနှင့် လုံခြုံရေး** ကို ဖွင့်ပြီး **မည်သို့ပင်ဖြစ်စေ ဖွင့်ပါ** ကို ရွေးချယ်ပါ သို့မဟုတ် quarantine အလံကို ရှင်းလင်းပါ-

```bash
xattr -dr com.apple.quarantine /Applications/Creelbox.app
```

</details>

<details>
<summary><strong><a id="linux-first-launch"></a>Linux: ပထမဆုံးဖွင့်ခြင်း</strong></summary>

<br/>

AppImage သည် လုပ်ဆောင်ခွင့် (`chmod +x`) လိုအပ်ပါသည်။ Flatpak နှင့် tar.gz build များသည် ရှိသည့်အတိုင်း အလုပ်လုပ်ပါသည်။ Wayland တွင် Creelbox သည် ဖိုင်ဒိုင်ယာလော့ဂ်များနှင့် ကမ္ဘာလုံးဆိုင်ရာ ဖြတ်လမ်းခလုတ်များအတွက် portal ကို အသုံးပြုပါသည် (လိုအပ်ပါက သင့်ဒက်စ်တော့၏ ကီးဘုတ်ဖြတ်လမ်းခလုတ် ဆက်တင်များတွင် ဖြတ်လမ်းခလုတ်ကို အတည်ပြုပါ သို့မဟုတ် သတ်မှတ်ပါ)။ ဘရောက်ဆာ ကွတ်ကီး ကုဒ်ဖြည်ခြင်းသည် ဒက်စ်တော့ Secret Service (`org.freedesktop.secrets`) ကို အသုံးပြုပါသည်။ GPU ဒရိုက်ဘာ ပြဿနာကြောင့် ဝင်းဒိုးအလွတ် ပွင့်လာပါက သင့်အသုံးပြုသူ ဒေတာဖိုလ်ဒါတွင် `{"disable-hardware-acceleration": true}` ပါဝင်သော `argv.json` ကို ဖန်တီးပြီး ပြန်လည်စတင်ပါ။

```bash
chmod +x Creelbox-linux-x64.AppImage
./Creelbox-linux-x64.AppImage
```

</details>

## <a id="privacy"></a>ကိုယ်ရေးကိုယ်တာ

> [!TIP]
> **ဒီဇိုင်းအရ Local-first ဖြစ်သည်။** Creelbox တွင် အသုံးပြုသူအကောင့်၊ ကြော်ငြာနှင့် ခြေရာခံမှုများ မရှိပါ။ သင်၏ ဒေါင်းလုဒ်များ၊ ပရိုဖိုင်များနှင့် စူးစမ်းရန် (Explore) ဘရောက်ဇာ session များသည် သင့်စက်တွင်သာ ရှိနေပါသည်။

- **မေးမြန်းခြင်းမရှိဘဲ မည်သည့်အရာမှ မထွက်ခွာပါ။** Creelbox မှ ပုံမှန်အားဖြင့် ပြုလုပ်သော ကွန်ရက်အသွားအလာများမှာ သင်ညွှန်ပြသော ဝဘ်ဆိုက်များသို့၊ ကိုယ်ပိုင်အပ်ဒိတ်များနှင့် runtime `yt-dlp` / `FFmpeg` ကိရိယာများအတွက် GitHub သို့နှင့် စတင်ချိန်တွင် ဆက်ရှင်တိုကင်များ ပြင်ဆင်ရန် YouTube သို့ တောင်းဆိုမှုတစ်ခုတို့သာ ဖြစ်ပါသည်။
- **ရွေးချယ်နိုင်သော အမည်မသိ heartbeat (ပုံမှန်အားဖြင့် ပိတ်ထားသည်):** အကယ်၍ *Settings → Behaviour* တွင် ဖွင့်ထားပါက အက်ပ်ဗားရှင်း၊ ထည့်သွင်းသည့် ချန်နယ်၊ OS၊ ဘာသာစကား၊ နိုင်ငံနှင့် ဒေါင်းလုဒ်အင်ဂျင် အခြေအနေတို့ကိုသာ နေ့စဉ် ပေးပို့ပါမည် — **IDs, URLs, ဗီဒီယိုခေါင်းစဉ်များ သို့မဟုတ် ဖိုင်အမည်များ လုံးဝမပါဝင်ပါ**။
- **အကောင့်ဝင်မှုများသည် သီးခြားခွဲခြားထားမြဲ ဖြစ်ပါသည်။** စူးစမ်းရန် အတွင်းရှိ ဆက်ရှင်များကို ဒစ်ပေါ်ရှိ သီးခြားဘရောက်ဆာ ပရိုဖိုင်တစ်ခုတွင် သိမ်းဆည်းထားပါသည်။ သင်အကောင့်ဝင်ထားသော ဝဘ်ဆိုက်မှ ဒေါင်းလုဒ်လုပ်သည့်အခါ ကွတ်ကီးများကို ဤကွန်ပျူတာပေါ်တွင် ဖတ်၍ ကူးယူပြီး ဒေါင်းလုဒ်လုပ်နေသော ဝဘ်ဆိုက်သို့သာ ပေးပို့ကာ Creelbox သို့ မည်သည့်အခါမျှ မပေးပို့ပါ။
- **သင့်စာကြည့်တိုက်သည် ရိုးရိုးဖိုင်များသာ ဖြစ်ပါသည်။** ဆက်တင်များ၊ တန်းစီစာရင်း အခြေအနေ၊ စူးစမ်းရန် အကောင့်ဝင်မှုများနှင့် ဒေါင်းလုဒ်လုပ်ထားသော ကိရိယာများသည် သင့်အသုံးပြုသူ ဒေတာဖိုလ်ဒါတွင် တည်ရှိပါသည် (Portable/Scoop အပါအဝင် Windows တွင် `%APPDATA%\creelbox`, macOS တွင် `~/Library/Application Support/creelbox`, Linux တွင် `${XDG_CONFIG_HOME:-~/.config}/creelbox` နှင့် Flatpak တွင် `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox`)။ အက်ပ်ကို ဖျက်လိုက်သော်လည်း သင်ဖျက်ရန် မရွေးချယ်သမျှ ဤဖိုလ်ဒါကို မဖျက်ဘဲ ထားရှိပါမည်။ *စစ်ဆေးချက်ဖိုင် သိမ်းရန်* သည် မှတ်တမ်းများကို မစုစည်းမီ သင့် OS အသုံးပြုသူအမည်/လမ်းကြောင်းကို ဖယ်ရှားပေးပါသည်။

> [!WARNING]
> **Cookies / စူးစမ်းရန် (Explore) ဝင်ရောက်မှု အသုံးပြုသည့်အခါ အကောင့်သတိပေးချက်:** YouTube ကဲ့သို့သော ဝဘ်ဆိုက်များသည် ဒေါင်းလုဒ်ကိရိယာများမှ အသုံးပြုသည့် cookies များပါသော အကောင့်များကို အမှတ်အသားပြုခြင်း သို့မဟုတ် ကန့်သတ်ခြင်း ပြုလုပ်နိုင်သည်။ အကယ်၍ သင်သည် ကိုယ်ပိုင် သို့မဟုတ် အသက်ကန့်သတ်ထားသော ဗီဒီယိုများအတွက် စူးစမ်းရန် (Explore) တွင် ဝင်ရောက်ပါက ဖြစ်နိုင်လျှင် အရန်အကောင့်တစ်ခုကို အသုံးပြုပါ။

## <a id="questions"></a>မေးလေ့ရှိသောမေးခွန်းများ

<details><summary><strong>ဘာကြောင့် "Best picture" (AV1 / VP9) သည် QuickTime သို့မဟုတ် အဟောင်းစက်များတွင် တစ်ခါတစ်ရံ မဖွင့်နိုင်ရသနည်း?</strong></summary>

<br/>AV1 နှင့် VP9 တို့သည် အသေးငယ်ဆုံး ဖိုင်အရွယ်အစားဖြင့် အကြည်လင်ဆုံး အရည်အသွေးကို ပေးစွမ်းပြီး VLC, mpv နှင့် ခေတ်မီဘရောက်ဇာများတွင် ကောင်းစွာ အလုပ်လုပ်သည်။ အဟောင်းစက်များ၊ QuickTime သို့မဟုတ် ဗီဒီယိုတည်းဖြတ်သူများတွင် သေချာပေါက် အလုပ်လုပ်စေရန် **Smart TV (MP4 · H.264)** ပရိုဖိုင်ကို ရွေးချယ်ပါ။

</details>

<details><summary><strong>အသံကိုသာ ရယူနိုင်သလား သို့မဟုတ် ပလေးလစ်ကြီးများတွင် နှုန်းထားကန့်သတ်ချက်များကို ရှောင်ရှားနိုင်သလား?</strong></summary>

<br/>ရပါသည်။ — အသံကို မူလအတိုင်း ထုတ်ယူပါ သို့မဟုတ် ကာဗာပုံနှင့် တဂ်များပါဝင်သည့် MP3, M4A, Opus, WAV သို့မဟုတ် FLAC သို့ ပြောင်းလဲပါ။ ပလေးလစ်ကြီးများအတွက် *Settings → Network* တွင် **Gentle downloads** ကို *Balanced* သို့မဟုတ် *Careful* တွင် ထားရှိပြီး *Downloads at once* ကို နည်းနည်း (1–2) ထားပါ။

</details>

<details><summary><strong>ဒေါင်းလုဒ်ဆွဲကိရိယာထဲတွင် ဘရောက်ဇာတစ်ခု ဘာကြောင့်ပါဝင်ရသနည်း?</strong></summary>

<br/>အချို့ဗီဒီယိုများသည် ၎င်းတို့ကို ကြည့်ရှုနိုင်သည့် အကောင့်တစ်ခုအတွက်သာ ရှိနေသောကြောင့်နှင့် ဗီဒီယိုတစ်ခုကို ရှာဖွေခြင်းသည် လိပ်စာကို ကူးယူခြင်းထက် ပိုမိုလွယ်ကူသောကြောင့်ဖြစ်သည်။ စူးစမ်းရန် (Explore) တွင် ဝင်ရောက်ခြင်းဖြင့် Creelbox သည် cookie ဖိုင်ကို ထုတ်ယူစရာမလိုဘဲ သင့်ကိုယ်ပိုင် ဗီဒီယိုများ၊ Watch Later နှင့် Liked စာရင်းများကို ရယူနိုင်သည်။

</details>

<details><summary><strong>yt-dlp သို့မဟုတ် FFmpeg ကို ကျွန်ုပ်ကိုယ်တိုင် ထည့်သွင်းရန် လိုအပ်ပါသလား?</strong></summary>

<br/>မလိုပါ။ Creelbox သည် ပထမဆုံးဖွင့်ချိန်တွင် နှစ်ခုလုံးကို ရယူပြီး yt-dlp ကို အလိုအလျောက် နောက်ဆုံးပေါ်ဖြစ်အောင် ထိန်းထားပေးသည်။ FFmpeg ကို တစ်ကြိမ်သာ ထည့်သွင်းပြီး အပ်ဒိတ်များတစ်လျှောက် ဆက်လက်အသုံးပြုသည်။

</details>

<details><summary><strong>အရန်အကောင့်တစ်ခုကို အသုံးပြုခြင်းသည် ကောင်းသောစိတ်ကူးလား?</strong></summary>

<br/>YouTube အတွက်ဆိုလျှင် ဟုတ်ပါသည်။ အကောင့်တစ်ခုမှ အလွန်အကျွံ ဒေါင်းလုဒ်ဆွဲခြင်းသည် အာရုံစိုက်ခံရနိုင်သည်။ ထို့ကြောင့် Creelbox က ပထမဆုံးအသုံးပြုချိန်တွင် အရန်အကောင့်တစ်ခုကို အသုံးပြုရန် အကြံပြုထားပြီး ရွေးချယ်မှုမှာ သင့်လက်ထဲတွင် ရှိသည်။

</details>

<details><summary><strong>ဝဘ်ဆိုက်တစ်ခု ပြောင်းလဲသွားပါက ၎င်းသည် ပျက်သွားမည်လား?</strong></summary>

<br/>တစ်ခါတစ်ရံ ခဏတာ ဖြစ်နိုင်သည်။ yt-dlp သည် လိုက်လျောညီထွေဖြစ်အောင် လုပ်ဆောင်ပေးပြီး Creelbox က ၎င်းကို အလိုအလျောက် အပ်ဒိတ်လုပ်ပေးသောကြောင့် အက်ပ်ကို အပ်ဒိတ်လုပ်စရာမလိုဘဲ ပြဿနာအများစုမှာ အလိုအလျောက် ပြေလည်သွားပါမည်။

</details>

<details><summary><strong>အက်ပ်တွင် ဘာသာစကားမည်မျှ ပါဝင်သနည်း?</strong></summary>

<br/>အင်တာဖေ့စ်ကို ဘာသာစကား 50 မျိုးဖြင့် ဘာသာပြန်ထားပြီး ပုံမှန်အားဖြင့် သင့်စနစ်အတိုင်း လိုက်နာပါသည်။

</details>

<details><summary><strong>ဒါက တရားဝင်လား?</strong></summary>

<br/>သင်ပိုင်ဆိုင်ခွင့်ရှိသည့်အရာကို ဒေါင်းလုဒ်ဆွဲခြင်းသည် တရားဝင်သည်။ သင်မပိုင်ဆိုင်သည့်အရာကို ဒေါင်းလုဒ်ဆွဲခြင်းသည် တရားမဝင်ပါ၊ မည်သည့်ကိရိယာကမျှ ၎င်းကို ပြောင်းလဲပေးနိုင်မည်မဟုတ်ပါ။ အောက်ပါ စည်းကမ်းချက်များကို ကြည့်ပါ။

</details>

## <a id="when-something-goes-wrong"></a>ပြဿနာတစ်ခုခု ဖြစ်ပေါ်လာသောအခါ

1. **အတန်းမှတ်တမ်းကို စစ်ဆေးပါ:** *Downloads* မျက်နှာပြင်တွင်၊ မအောင်မြင်သော အရာကို ရွေးချယ်ပြီး ညာဘက်ရှိ စစ်ဆေးရေးကိရိယာတွင် **Logs** တက်ဘ်ကို ဖွင့်၍ အင်ဂျင်၏ မက်ဆေ့ချ်ကို ကြည့်ပါ။
2. **Diagnostics ဖိုင်ကို သိမ်းဆည်းပါ:** ဗားရှင်းများနှင့် မကြာသေးမီက မှတ်တမ်းများကို စုစည်းရန် *Settings → Behaviour → Save diagnostics* သို့ သွားပါ။
3. **ပြဿနာတစ်ခုကို ဖွင့်ပါ:** ထိုဖိုင်ကို [GitHub Issues](https://github.com/MFayizE/creelbox/issues) တွင် ပူးတွဲတင်ပြပါ၊ သို့မှသာ ကျွန်ုပ်တို့ ပြန်လည်စစ်ဆေးပြီး အမြန်ဆုံး ပြင်ဆင်ပေးနိုင်ပါမည်။

<details>
<summary><strong>အသေးစိတ် မှတ်တမ်းများအတွက် terminal မှတစ်ဆင့် စတင်ပါ (<code>--enable-logging --v=1</code>)</strong></summary>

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

ထုတ်ပေးထားသော ဖိုင် သို့မဟုတ် terminal output ကို သင့်ပြဿနာတင်ပြချက်တွင် ပူးတွဲပါ။

</details>

## <a id="under-the-hood"></a>အတွင်းပိုင်း တည်ဆောက်ပုံ

<details>
<summary><strong>Stack</strong></summary>

- **Electron** — cross-platform desktop shell
- **React 19** + **TypeScript** — UI
- **Tailwind CSS v4** — styling
- **Zustand** — state management
- **yt-dlp** + **ffmpeg** — ဒေါင်းလုဒ်နှင့် mux အင်ဂျင် (runtime တွင် ရယူသည်: yt-dlp ကို နောက်ဆုံးပေါ်ဖြစ်အောင် ထိန်းထားပြီး ffmpeg/ffprobe ကို တစ်ကြိမ်သာ ထည့်သွင်းကာ အပ်ဒိတ်များတစ်လျှောက် ဆက်လက်အသုံးပြုသည်)
- **Vite** + **electron-vite** — build tooling
- **Vitest** + **Playwright** — unit နှင့် end-to-end tests

</details>

<details>
<summary><strong>လိုအပ်ချက်များနှင့် ပလပ်ဖောင်းပြင်ဆင်မှု — Windows, macOS & Linux</strong></summary>

### ပလပ်ဖောင်းအားလုံး

| Tool | ဗားရှင်း | ထည့်သွင်းရန် |
| --- | --- | --- |
| Git | မည်သည့်ဗားရှင်းမဆို | [git-scm.com](https://git-scm.com) |
| Node.js | 24.21.0 | `mise install` သို့မဟုတ် `.node-version` |
| Bun | 1.4.2 | `mise install` သို့မဟုတ် `package.json` `packageManager` |

အကြံပြုချက်: `mise` ကို ထည့်သွင်းပြီးနောက် checkout တွင် `mise install` ကို run ပါ။ mise မရှိပါက `bun run bootstrap` မလုပ်မီ `.node-version` မှ Node.js နှင့် `package.json` မှ Bun ကို manual activate လုပ်ပါ။

### Windows

```powershell
powershell -c "irm bun.sh/install.ps1 | iex"
```

Native rebuilds အတွက် Visual Studio Build Tools (Desktop development with C++) နှင့် Python လိုအပ်နိုင်သည်။

### macOS

```bash
brew install mise
xcode-select --install
```

Clone ပြီးနောက် checkout တွင် `mise trust && mise install` ကို run ပါ။ သင့် shell က `fnm`, `nvm` သို့မဟုတ် Homebrew Bun ကို အသုံးပြုနေပါက Creelbox သည် Node.js 24.21.0 နှင့် Bun 1.4.2 ကို ရရှိစေရန် `~/.zshrc` တွင် mise ကို activate လုပ်ပါ:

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

### Clone & run

```bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
```

### Build & package

```bash
bun run build        # typecheck + compile
bun run dist         # လက်ရှိ OS အတွက် package ထုတ်ရန်
bun run dist:win     # supported host တွင် Windows targets package ထုတ်ရန်
```

> `bun run bootstrap` သည် dependencies ကို ထည့်သွင်းပြီး Electron native modules များကို rebuild လုပ်သည်၊ Electron ကို စစ်ဆေးသည်၊ development အတွက် embedded ffmpeg/ffprobe ကို ပြင်ဆင်သည်၊ Playwright Chromium ကို ထည့်သွင်းသည်။ Release build များသည် yt-dlp, ffmpeg နှင့် ffprobe ကို runtime တွင် သင့်အက်ပ်ဒေတာ ဖိုင်တွဲ၌ သီးသန့်ရယူသည် — installer ထဲတွင် မပါဝင်ပါ။

## <a id="contributing"></a>ပါဝင်ကူညီခြင်း

Bug တိုင်ကြားခြင်း၊ ဘာသာပြန်ခြင်း (50 ဘာသာစကား)၊ UI ပြင်ဆင်ခြင်းနှင့် pull requests များကို ကြိုဆိုပါသည်။ Conventional commits၊ changelog အပိုင်းအစများ၊ အင်္ဂလိပ်ဘာသာစကားဖြင့်သာ PR စည်းမျဉ်းများနှင့် လိုအပ်သော စစ်ဆေးမှုများအတွက် [`CONTRIBUTING.md`](../../CONTRIBUTING.md) ကို ဖတ်ရှုပါ။ Codebase တည်ဆောက်ပုံအတွက် [`AGENTS.md`](../../AGENTS.md) ကို ဖတ်ရှုပါ။

## <a id="terms-of-use"></a><a id="licence"></a>အသုံးပြုမှုသဘောတူညီချက်နှင့် လိုင်စင်

Creelbox သည် ကိုယ်ရေးကိုယ်တာအတွက် အသုံးပြုသည့် ယေဘုယျသုံး ဒက်စတော့ကိရိယာတစ်ခုဖြစ်သည်။ သင်ဒေါင်းလုဒ်ဆွဲသည့်အရာနှင့် သင်ပိုင်ဆိုင်ခွင့်ရှိမရှိမှာ သင့်တာဝန်သာဖြစ်သည် — ဝဘ်ဆိုက်စည်းကမ်းချက်များနှင့် သင်နေထိုင်ရာနိုင်ငံ၏ မူပိုင်ခွင့်ဥပဒေများ အပါအဝင်ဖြစ်သည်။ သင်ပိုင်ဆိုင်ခွင့်မရှိသော အလုပ်များကို ကူးယူခြင်း သို့မဟုတ် ဖြန့်ဝေခြင်းအတွက် အသုံးမပြုပါနှင့်။ စာရေးသူများသည် အလွဲသုံးမှုအတွက် မည်သည့်တာဝန်မျှ မယူပါ။

[**GNU General Public License v3.0 or later (GPLv3)**](../../LICENSE) အောက်တွင် ထုတ်ဝေထားသည် — အခမဲ့၊ အရင်းအမြစ်ဖွင့် (Open Source) ဖြစ်သည်။ Creelbox သည် [Antonio Orionus](https://github.com/antonio-orionus) ၏ [Arroxy](https://github.com/Arroxy/Arroxy) မှ ခွဲထွက်လာခြင်းဖြစ်ပြီး ၎င်း၏ မူပိုင်ခွင့်အမှတ်အသားများသည် လိုင်စင်လိုအပ်ချက်အရ `LICENSE` နှင့် `THIRD_PARTY_NOTICES.txt` တွင် ရှိနေပါသည်။ Creelbox သည် ထိုပရောဂျက်မဟုတ်ပါ၊ ၎င်း၏ အမှတ်တံဆိပ်ကို အသုံးမပြုပါ၊ ၎င်း၏ စာရေးသူမှ ထောက်ခံခြင်း သို့မဟုတ် ပံ့ပိုးခြင်း မရှိပါ။ ဤနေရာရှိ Bug များကို [ဤ repository](https://github.com/MFayizE/creelbox/issues) တွင် တိုင်ကြားပါ။

---

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../brand/logo/monogram-reversed.svg">
  <source media="(prefers-color-scheme: light)" srcset="../../brand/logo/monogram-primary.svg">
  <img alt="Creelbox" src="../../brand/logo/monogram-primary.svg" width="38" height="25">
</picture>

GPLv3 · <a href="https://github.com/MFayizE">@MFayizE</a> မှ တည်ဆောက်ထားသည် · <a href="#top">↑ အပေါ်သို့ ပြန်သွားရန်</a>

<sub>နောက်ဆုံးအပ်ဒိတ်: 2026-12-26။</sub>

</div>
