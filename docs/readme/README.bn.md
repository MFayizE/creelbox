<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../brand/logo/wordmark-reversed.svg">
  <source media="(prefers-color-scheme: light)" srcset="../../brand/logo/wordmark-primary.svg">
  <img alt="Creelbox" src="../../brand/logo/wordmark-primary.svg" height="58">
</picture>

**সার্বজনীন ভিডিও ডাউনলোডার** — YouTube ও ২,০০০+ সাইটের জন্য, সাথে রয়েছে একটি আসল ব্রাউজার।<br />বিনামূল্যে, ওপেন সোর্স এবং **Windows, macOS, Linux ও Android**-এ ব্যবহারের জন্য আপনার নিজের।

**কোনো বিজ্ঞাপন নেই। কোনো অ্যাকাউন্ট নেই। কোনো আপসেল নেই। ডাউনলোড ছাড়া আপনার মেশিন থেকে কিছুই বাইরে যায় না।**

[![রিলিজ](https://img.shields.io/github/v/release/MFayizE/creelbox?label=Release&color=A7FF00&labelColor=071B18)](https://github.com/MFayizE/creelbox/releases/latest) [![বিল্ড](https://img.shields.io/github/actions/workflow/status/MFayizE/creelbox/release.yml?label=Build&labelColor=071B18)](https://github.com/MFayizE/creelbox/actions/workflows/release.yml) [![ওয়েবসাইট](https://img.shields.io/badge/Website-creelbox-A7FF00?labelColor=071B18)](https://mfayize.github.io/creelbox/) ![প্ল্যাটফর্ম](https://img.shields.io/badge/platforms-Windows%20%7C%20macOS%20%7C%20Linux%20%7C%20Android-A7FF00?labelColor=071B18) [![লাইসেন্স](https://img.shields.io/badge/licence-GPLv3-A7FF00?labelColor=071B18)](../../LICENSE) ![ভাষাসমূহ](https://img.shields.io/badge/languages-50-A7FF00?labelColor=071B18)

[**ওয়েবসাইট ↗**](https://mfayize.github.io/creelbox/) &nbsp;·&nbsp; [**↓ Creelbox ইনস্টল করুন**](#install) &nbsp;·&nbsp; [স্ক্রিনগুলো দেখুন](#the-four-screens) &nbsp;·&nbsp; [সোর্স থেকে বিল্ড করুন](#under-the-hood) &nbsp;·&nbsp; [সমস্যা রিপোর্ট করুন](https://github.com/MFayizE/creelbox/issues)

<img src="../../build/banners/bn-8863f3d845.jpg" alt="Creelbox: ইউআরএল স্ক্রিন যেখানে একটি লিংক ডাউনলোডের জন্য প্রস্তুত, পাশে অন্তর্নির্মিত ব্রাউজার।" width="1200" />

[ডাউনলোড শুরুর ৩টি উপায়](#three-ways-to-start-a-download) · [৪টি স্ক্রিন](#the-four-screens) · [যা যা ডাউনলোড করা যায়](#what-it-can-fetch) · [২,০০০+ সাইট](#sites) · [ইনস্টল](#install) · [গোপনীয়তা](#privacy) · [সাধারণ প্রশ্নোত্তর](#questions) · [বিল্ড](#under-the-hood)

</div>

<details>
<summary>🌐 50টি ভাষায় এই README পড়ুন</summary>

<br/>

[Afaan Oromoo](README.om.md) · [Bahasa Indonesia](README.id.md) · [Català](README.ca.md) · [Čeština](README.cs.md) · [Dansk](README.da.md) · [Deutsch](README.de.md) · [Eesti](README.et.md) · [English](../../README.md) · [Español](README.es.md) · [Euskara](README.eu.md) · [Français](README.fr.md) · [Galego](README.gl.md) · [Hrvatski](README.hr.md) · [Italiano](README.it.md) · [Kiswahili](README.sw.md) · [Latviešu](README.lv.md) · [Lietuvių](README.lt.md) · [Magyar](README.hu.md) · [Nederlands](README.nl.md) · [Norsk bokmål](README.nb.md) · [O'zbekcha](README.uz.md) · [Polski](README.pl.md) · [Português](README.pt.md) · [Română](README.ro.md) · [Slovenčina](README.sk.md) · [Slovenščina](README.sl.md) · [Suomi](README.fi.md) · [Svenska](README.sv.md) · [Tiếng Việt](README.vi.md) · [Türkçe](README.tr.md) · [አማርኛ](README.am.md) · [עברית](README.he.md) · [العربية](README.ar.md) · [اردو](README.ur.md) · [پښتو](README.ps.md) · [فارسی](README.fa.md) · **বাংলা** · [हिन्दी](README.hi.md) · [ไทย](README.th.md) · [မြန်မာဘာသာ](README.my.md) · [ខ្មែរ](README.km.md) · [Ελληνικά](README.el.md) · [Български](README.bg.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Українська](README.uk.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [繁體中文](README.zh-Hant.md)

</details>

---

## <a id="three-ways-to-start-a-download"></a>ডাউনলোড শুরুর তিনটি উপায়

| 📋 লিংক পেস্ট করুন | 🧭 ব্রাউজ করে ডাউনলোড | ⚡ হটকি ব্যবহার করুন |
| :--- | :--- | :--- |
| যেকোনো জায়গা থেকে একটি ঠিকানা কপি করুন, আপনি ফিরে আসার পর Creelbox সেটি প্রস্তুত রাখবে। একটি ক্লিকেই আপনার সক্রিয় প্রোফাইল দিয়ে সেটি সরাসরি সারিতে চলে যাবে; আরও একটি ক্লিকে ধাপে ধাপে ফরম্যাট বাছাইয়ের অপশন খুলবে। | **অন্বেষণ** হলো অ্যাপের ভেতরেই তৈরি একটি মাল্টি-ট্যাব ব্রাউজার। স্বাভাবিকভাবে ভিডিও খুঁজুন, **ডাউনলোড** বাটনে ক্লিক করুন, যেকোনো লিংকে রাইট-ক্লিক করুন, অথবা পেজ ডিটেক্টরের মাধ্যমে একাধিক স্ট্রিম সংগ্রহ করুন। | যেকোনো অ্যাপ থেকে গ্লোবাল শর্টকাট (`Ctrl+Shift+D` / `Cmd+Shift+D`) চাপুন, উইন্ডো পরিবর্তন না করেই ক্লিপবোর্ডে থাকা লিংক সারিতে যোগ করুন, যাতে আপনি পড়ার পাশাপাশি ডাউনলোড শুরু করতে পারেন। |

## <a id="the-four-screens"></a>চারটি স্ক্রিন

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>1. ইউআরএল — একক লিংক ও ব্যাচ</h3>
      <p>একটি লিংক পেস্ট করুন এবং Creelbox সেটি পড়ে দেখবে — একক ভিডিও, প্লেলিস্ট, চ্যানেল বা লাইভ স্ট্রিম — এবং সেই অনুযায়ী অপশন দেবে। একসাথে একাধিক লিংক পেস্ট করলে ডুপ্লিকেটগুলো স্বয়ংক্রিয়ভাবে মুছে যাবে।</p>
      <img src="../../build/screenshots/bn/Main-screenshot.webp" alt="Creelbox — URL stream deck with link ready to download" />
    </td>
    <td width="50%" valign="top">
      <h3>2. অন্বেষণ — অন্তর্নির্মিত লাইভ ব্রাউজার</h3>
      <p>লাইভ ট্যাবসহ একটি আসল ব্রাউজার: একটি ট্যাব ছেড়ে অন্যটিতে গেলেও সেটি আগের মতোই স্ক্রল করা ও প্লে হওয়া অবস্থায় পাবেন। কুকি ফাইল এক্সপোর্ট না করেই প্রাইভেট বা মেম্বার ভিডিও দেখার জন্য এখানে একবার সাইন ইন করুন, সাথে বর্তমান পেজের জন্য স্ট্রিম ডিটেক্টর তো থাকছেই।</p>
      <img src="../../build/screenshots/bn/Explore-browsing-screenshot.webp" alt="Creelbox — Explore built-in browser" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>3. ডাউনলোড — সারি ও ইন্সপেক্টর</h3>
      <p>চলমান ও সম্পন্ন হওয়া সবকিছু, একটি সর্টযোগ্য/সার্চযোগ্য টেবিল বা কার্ড হিসেবে। স্ট্যাটাস, ধরন বা সাইট অনুযায়ী ফিল্টার করুন; টিক দেওয়া সারিগুলোতে ব্যাচ অ্যাকশন নিন; সাইড প্যানেলে ফাইল, পাথ ও র-লগ ইন্সপেক্ট করুন।</p>
      <img src="../../build/screenshots/bn/Downloading-in-parallel-screenshot.webp" alt="Creelbox — Downloads queue and live inspector" />
    </td>
    <td width="50%" valign="top">
      <h3>4. প্রোফাইল — সংরক্ষিত ডাউনলোড রেসিপি</h3>
      <p>একটি প্রোফাইল হলো <em>"এটি কীভাবে ডাউনলোড করা উচিত?"</em> প্রশ্নের একটি সংরক্ষিত উত্তর — রেজোলিউশন, কোডেক, সাবটাইটেল, SponsorBlock, ফোল্ডার ও ফাইলের নাম। ইউআরএল কুইক বারে ৫টি পর্যন্ত পিন করুন অথবা প্লেলিস্ট আইটেম অনুযায়ী অ্যাসাইন করুন।</p>
      <img src="../../build/screenshots/bn/Download-profiles-screenshot.webp" alt="Creelbox — Download Profiles studio" />
    </td>
  </tr>
</table>

<details>
<summary>📸 আরও স্ক্রিনশট — বাল্ক ইউআরএল, প্রোফাইল এডিটর, অন্বেষণ সাইন-ইন, 8K HDR, ট্রিমিং ও থিম</summary>

<br/>

<table>
  <tr>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/bn/Bulk-urls-mode-screenshot.webp" alt="বাল্ক ইউআরএল ব্যাচ সারি" /><br/>
      <sub>বাল্ক ইউআরএল ব্যাচ সারি</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/bn/Profile-editor-screenshot.webp" alt="প্রোফাইল এডিটর ও ফাইলের নাম টোকেন" /><br/>
      <sub>প্রোফাইল এডিটর ও ফাইলের নাম টোকেন</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/bn/Explore-screenshot.webp" alt="অন্বেষণ সাইন-ইন নিরাপত্তা নির্দেশিকা" /><br/>
      <sub>অন্বেষণ সাইন-ইন নিরাপত্তা নির্দেশিকা</sub>
    </td>
  </tr>
  <tr>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/bn/8K-HDR-video-screenshot.webp" alt="8K HDR ও কোডেক সিলেকশন" /><br/>
      <sub>8K HDR ও কোডেক সিলেকশন</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/bn/Multi-lang-audio-support-screenshot.webp" alt="মাল্টি-ল্যাঙ্গুয়েজ অডিও ট্র্যাক" /><br/>
      <sub>মাল্টি-ল্যাঙ্গুয়েজ অডিও ট্র্যাক</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/bn/Part-of-video-screenshot.webp" alt="রেঞ্জ স্লাইডার ও চ্যাপ্টার ক্লিপ" /><br/>
      <sub>রেঞ্জ স্লাইডার ও চ্যাপ্টার ক্লিপ</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="../../build/screenshots/bn/Per-item-playlist-profiles-screenshot.webp" alt="প্রতিটি প্লেলিস্ট আইটেমের জন্য প্রোফাইল ওভাররাইড" /><br/>
      <sub>প্রতিটি প্লেলিস্ট আইটেমের জন্য প্রোফাইল ওভাররাইড</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="../../build/screenshots/bn/Themes-screenshot.webp" alt="ডার্ক ও লাইট থিম" /><br/>
      <sub>ডার্ক ও লাইট থিম</sub>
    </td>
  </tr>
</table>

</details>

## <a id="android"></a>Android-এর জন্য Creelbox

**Android 8.0+ (64-বিট: `arm64-v8a`, `x86_64`)**-এর জন্য নেটিভ মোবাইল অভিজ্ঞতা — Capacitor দিয়ে তৈরি, এতে রয়েছে এম্বেড করা `yt-dlp` + QuickJS-ng, ডিভাইসেই মান অক্ষুণ্ণ রেখে `MediaMuxer` HD মার্জিং, Share Sheet থেকে গ্রহণ (`Share → Creelbox`), লাইভ পেজ লিংক শনাক্তকরণসহ বিল্ট-ইন বিজ্ঞাপনমুক্ত অন্বেষণ ব্রাউজার, SAF সেভ ফোল্ডার পিকার এবং ব্যাকগ্রাউন্ড foreground-service ডাউনলোড। 32-বিট Android ডিভাইস সমর্থিত নয়।

<table>
  <tr>
    <td width="25%" align="center" valign="top">
      <img src="../../build/screenshots/android/android-pull.png" alt="ডাউনলোড ও দ্রুত প্রোফাইল" /><br/>
      <sub><strong>ডাউনলোড ও দ্রুত প্রোফাইল</strong></sub>
    </td>
    <td width="25%" align="center" valign="top">
      <img src="../../build/screenshots/android/android-explore.png" alt="অন্বেষণ ও সরাসরি শনাক্তকরণ" /><br/>
      <sub><strong>অন্বেষণ ও সরাসরি শনাক্তকরণ</strong></sub>
    </td>
    <td width="25%" align="center" valign="top">
      <img src="../../build/screenshots/android/android-downloads.png" alt="ডাউনলোড ও সরাসরি অগ্রগতি" /><br/>
      <sub><strong>ডাউনলোড ও সরাসরি অগ্রগতি</strong></sub>
    </td>
    <td width="25%" align="center" valign="top">
      <img src="../../build/screenshots/android/android-profiles.png" alt="কাস্টম প্রোফাইল" /><br/>
      <sub><strong>কাস্টম প্রোফাইল</strong></sub>
    </td>
  </tr>
</table>

## <a id="what-it-can-fetch"></a>যা যা ডাউনলোড করা যায়

| 🎬 ছবি ও শব্দ | 🎯 যা নিতে চান তা বাছাই | 📁 যেখানে ফাইল জমা হয় |
| :--- | :--- | :--- |
| • ৬০ fps-এ ৮K (৪৩২০p) / ৪K HDR১০ পর্যন্ত অথবা কমপ্যাক্ট ৪৮০p–৭২০p<br/>• **সেরা ছবি (AV১ · VP৯)** অথবা **Smart TV (MP৪ · H.২৬৪)**<br/>• ডিফল্টভাবে YouTube **AI-আপস্কেলড** স্ট্রিম এড়িয়ে চলে<br/>• সামঞ্জস্যপূর্ণ স্টেরিও, **সাররাউন্ড / ডলবি** অডিও ও মাল্টি-ল্যাঙ্গুয়েজ ট্র্যাক<br/>• **শুধু অডিও** (যেমন আছে তেমন অথবা MP৩, M৪A, Opus, WAV, FLAC) ও শুধু সাবটাইটেল | • একক ভিডিও, মিক্স, প্লেলিস্ট, চ্যানেল ও লাইভ স্ট্রিম<br/>• রেঞ্জ (যেমন `১–১০`), চ্যাপ্টার, ফ্রেম-এক্স্যাক্ট ট্রিম বা নির্দিষ্ট ট্র্যাক বাছাই<br/>• **প্রতিটি প্লেলিস্ট আইটেমের জন্য আলাদা প্রোফাইল অ্যাসাইন করুন**<br/>• **SponsorBlock** — চ্যাপ্টার হিসেবে চিহ্নিত করুন বা ৭টি সেগমেন্ট ক্যাটাগরি কেটে ফেলুন<br/>• চ্যাপ্টার, মেটাডেটা, কভার আর্ট ও `.m৩u` প্লেলিস্ট এমবেড করুন | • গ্লোবাল ডেস্টিনেশন বা প্রোফাইল অনুযায়ী ফোল্ডার ওভাররাইড<br/>• `.m৩u` লিস্টসহ স্বয়ংক্রিয় প্রোফাইল ও প্লেলিস্ট সাবফোল্ডার<br/>• ১৪টি ফাইলের নাম টোকেন (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• নেস্টেড ফোল্ডারে স্বয়ংক্রিয়ভাবে সাজাতে টেমপ্লেটে `/` ব্যবহার করুন<br/>• রেট-লিমিট এড়াতে জেন্টল রিকোয়েস্ট পেসিং ও স্পিড ক্যাপ |

## <a id="sites"></a>সাইটসমূহ

Creelbox **YouTube** এবং **২,০০০+ অন্যান্য ভিডিও, অডিও ও ব্রডকাস্ট সাইট** থেকে ডাউনলোড করে — যার মধ্যে Vimeo, Twitch, SoundCloud, Bandcamp, Reddit, Dailymotion ও PeerTube অন্তর্ভুক্ত। রানটাইম-ম্যানেজড `yt-dlp` ও `FFmpeg` ইঞ্জিন দ্বারা চালিত, যা অ্যাপের ভেতরেই স্বয়ংক্রিয়ভাবে আপডেট হয়, কোনো কমান্ড-লাইন সেটআপের প্রয়োজন নেই।

## <a id="install"></a>📥 ইনস্টল

**প্রয়োজনীয়তা:** Windows 10/11 (x64) · macOS 13+ (Apple Silicon ও Intel) · Linux x86_64 (AppImage, Flatpak বা tar.gz) · Android 8.0+ (64-বিট APK) — কোনো Python, FFmpeg বা CLI টুলের প্রয়োজন নেই।

| প্ল্যাটফর্ম | ডাউনলোড | নোট |
| :--- | :--- | :--- |
| **Windows** | [![Windows Setup](https://img.shields.io/badge/Windows-Setup-0078D4?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-win-x64-Setup.exe) [![Windows Portable](https://img.shields.io/badge/Windows-Portable-0078D4?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-win-x64-Portable.exe) | সাধারণ NSIS ইনস্টলার (`Setup.exe`), পোর্টেবল (`.exe`, `%APPDATA%\creelbox` শেয়ার করে), অথবা Scoop (`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`)। |
| **macOS** | [![macOS Apple Silicon](https://img.shields.io/badge/macOS-Apple%20Silicon-000000?style=for-the-badge&logo=apple&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-mac-arm64.dmg) [![macOS Intel](https://img.shields.io/badge/macOS-Intel-000000?style=for-the-badge&logo=apple&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-mac-x64.dmg) | `Applications`-এ ড্র্যাগ করুন (Apple Silicon ও Intel), অথবা Homebrew cask-এর মাধ্যমে ইনস্টল করুন। |
| **Linux** | [![Linux AppImage](https://img.shields.io/badge/Linux-AppImage-FCC624?style=for-the-badge&logo=linux&logoColor=black)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-linux-x64.AppImage) [![Linux Flatpak](https://img.shields.io/badge/Linux-Flatpak-4A90D9?style=for-the-badge&logo=flathub&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-linux-x64.flatpak) [![Linux tar.gz](https://img.shields.io/badge/Linux-tar.gz-6B7280?style=for-the-badge&logo=linux&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-linux-x64.tar.gz) | `x86_64` AppImage (`chmod +x`), Flatpak বান্ডেল, অথবা পোর্টেবল `.tar.gz` আর্কাইভ। |
| **Android** | [![Android APK](https://img.shields.io/badge/Android-APK%20(arm64%20%2F%20universal)-3DDC84?style=for-the-badge&logo=android&logoColor=black)](https://github.com/MFayizE/creelbox/releases) | ইন-অ্যাপ আপডেটারসহ Android 8.0+ 64-বিট APK সমূহ (`arm64-v8a`, `x86_64`, অথবা 64-বিট `universal`); 32-বিট Android সমর্থিত নয়। |
| **Verify** | [![SHA256 Checksums](https://img.shields.io/badge/SHA256-Checksums-4B5563?style=for-the-badge&logo=github&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/SHA256SUMS) | [**সর্বশেষ রিলিজ নিন**](https://github.com/MFayizE/creelbox/releases/latest) |

<details>
<summary><strong>Homebrew ও ওয়ান-লাইন শেল ইনস্টলার কমান্ড</strong></summary>

<br/>

```bash
# macOS (Homebrew)
brew install --cask MFayizE/creelbox/creelbox

# Linux — AppImage
curl -fsSL https://raw.githubusercontent.com/MFayizE/creelbox/main/scripts/install.sh | sh -s -- --appimage

# Linux — Flatpak
curl -fsSL https://raw.githubusercontent.com/MFayizE/creelbox/main/scripts/install.sh | sh -s -- --flatpak
```

Linux ইনস্টলার স্ক্রিপ্টটি `x86_64` বিল্ডটি `~/.local/bin`-এ ইনস্টল করে এবং `~/.local/bin` আপনার PATH-এ না থাকলে সতর্ক করে।

</details>

<details>
<summary><strong><a id="windows-first-launch"></a>Windows: প্রথম লঞ্চ</strong></summary>

<br/>

Creelbox এখনো কোড-সাইন করা হয়নি, তাই প্রথমবার Windows SmartScreen আপনাকে সতর্ক করবে। **More info** বেছে নিন, তারপর **Run anyway** ক্লিক করুন। প্রতিটি রিলিজের সাথে প্রকাশিত চেকসামগুলো দিয়ে রান করার আগে ফাইলটি যাচাই করতে পারেন।

<div align="center">
  <img src="../../build/win-smartscreen-more-info.png" width="46%" alt="Windows SmartScreen, যেখানে More info হাইলাইট করা" />
  <img src="../../build/win-smartscreen-run-anyway.png" width="46%" alt="Windows SmartScreen, যেখানে Run anyway হাইলাইট করা" />
</div>

</details>

<details>
<summary><strong><a id="macos-first-launch"></a>macOS: প্রথম লঞ্চ</strong></summary>

<br/>

Homebrew cask এটি আপনার হয়ে করে দেয়। আপনি সরাসরি `.dmg` ডাউনলোড করলে macOS প্রথমবার চালু হতে বাধা দেবে; **System Settings → Privacy & Security** খুলে **Open Anyway** নির্বাচন করুন, অথবা quarantine ফ্ল্যাগটি মুছে ফেলুন:

```bash
xattr -dr com.apple.quarantine /Applications/Creelbox.app
```

</details>

<details>
<summary><strong><a id="linux-first-launch"></a>Linux: প্রথম লঞ্চ</strong></summary>

<br/>

AppImage-এর এক্সিকিউটেবল অনুমতি (`chmod +x`) প্রয়োজন। Flatpak এবং tar.gz বিল্ডগুলো সরাসরি চলে। Wayland-এ Creelbox ফাইল ডায়ালগ ও গ্লোবাল শর্টকাটের জন্য পোর্টাল ব্যবহার করে (প্রয়োজনে আপনার ডেস্কটপের Keyboard Shortcuts সেটিংসে শর্টকাটটি নিশ্চিত বা নির্ধারণ করুন); ব্রাউজার কুকি ডিক্রিপশন ডেস্কটপের Secret Service (`org.freedesktop.secrets`) ব্যবহার করে। GPU ড্রাইভার সমস্যার কারণে উইন্ডোটি ফাঁকা খুললে আপনার ইউজার ডেটা ফোল্ডারে `{"disable-hardware-acceleration": true}` সহ `argv.json` তৈরি করে পুনরায় চালু করুন।

```bash
chmod +x Creelbox-linux-x64.AppImage
./Creelbox-linux-x64.AppImage
```

</details>

## <a id="privacy"></a>গোপনীয়তা

> [!TIP]
> **ডিজাইন অনুযায়ী লোকাল-ফার্স্ট।** Creelbox-এ কোনো ইউজার অ্যাকাউন্ট, বিজ্ঞাপন বা ট্র্যাকিং নেই। আপনার ডাউনলোড, প্রোফাইল ও অন্বেষণ ব্রাউজার সেশনগুলো কঠোরভাবে আপনার নিজের মেশিনে থাকে।

- **জিজ্ঞেস না করে কিছুই বাইরে যায় না।** ডিফল্টভাবে Creelbox শুধুমাত্র আপনি যে সাইটগুলোতে নির্দেশ করেন সেখানে, নিজের আপডেট এবং রানটাইম `yt-dlp` / `FFmpeg` টুলের জন্য GitHub-এ, এবং সেশন টোকেন প্রস্তুত করতে চালুর সময় YouTube-এ একটি অনুরোধ পাঠায়।
- **ঐচ্ছিক বেনামী হার্টবিট (ডিফল্টভাবে বন্ধ):** *Settings → Behaviour*-এর অধীনে সক্রিয় করলে, এটি প্রতিদিন শুধুমাত্র অ্যাপ ভার্সন, ইনস্টল চ্যানেল, OS, ভাষা, দেশ ও ইঞ্জিন সেটআপের স্বাস্থ্য নিয়ে একটি পিং পাঠায় — **কখনোই আইডি, ইউআরএল, ভিডিও শিরোনাম বা ফাইলের নাম নয়**।
- **সাইন-ইন আলাদা রাখা হয়।** অন্বেষণ-এর সেশনগুলো ডিস্কে একটি বিচ্ছিন্ন ব্রাউজার প্রোফাইলে থাকে; আপনি সাইন-ইন করা কোনো সাইট থেকে ডাউনলোড করলে কুকিগুলো এই কম্পিউটারেই পড়া ও কপি করা হয়, শুধুমাত্র সেই সাইটেই পাঠানো হয় এবং কখনোই Creelbox-এ পাঠানো হয় না।
- **আপনার লাইব্রেরি সাধারণ ফাইল হিসেবে থাকে।** সেটিংস, সারির অবস্থা, অন্বেষণ সাইন-ইন এবং ডাউনলোড করা টুলগুলো আপনার ইউজার ডেটা ফোল্ডারে থাকে (পোর্টেবল/Scoop-সহ Windows-এ `%APPDATA%\creelbox`, macOS-এ `~/Library/Application Support/creelbox`, Linux-এ `${XDG_CONFIG_HOME:-~/.config}/creelbox`, এবং Flatpak-এ `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox`); আপনি নিজে মুছে ফেলার অপশন না বেছে নিলে আনইনস্টল করার পরেও এই ফোল্ডারটি অক্ষত থাকে। *ডায়াগনস্টিক সংরক্ষণ করুন* লগ বান্ডেল করার আগে আপনার OS ইউজারনেম/পাথ মুছে ফেলে।

> [!WARNING]
> **কুকি / অন্বেষণ সাইন-ইন ব্যবহারের সময় অ্যাকাউন্টের সতর্কতা:** YouTube-এর মতো সাইটগুলো এমন অ্যাকাউন্ট ফ্ল্যাগ করতে পারে — এবং মাঝে মাঝে সীমাবদ্ধ করতে পারে — যেগুলোর কুকি ডাউনলোড টুলে ব্যবহৃত হয়। প্রাইভেট বা বয়স-সীমাবদ্ধ ভিডিওর জন্য অন্বেষণে সাইন ইন করলে, সম্ভব হলে একটি সেকেন্ডারি অ্যাকাউন্ট ব্যবহার করুন।

## <a id="questions"></a>প্রশ্নোত্তর

<details><summary><strong>কেন "সেরা ছবি" (AV১ / VP৯) মাঝে মাঝে QuickTime বা পুরনো টিভিতে চলে না?</strong></summary>

<br/>AV১ ও VP৯ ছোট ফাইলে সবচেয়ে শার্প কোয়ালিটি দেয় এবং VLC, mpv ও আধুনিক ব্রাউজারে পরিষ্কারভাবে চলে। পুরনো টিভি, QuickTime বা ভিডিও এডিটরে নিশ্চিত সামঞ্জস্যের জন্য, যেকোনো **Smart TV (MP৪ · H.২৬৪)** প্রোফাইল বেছে নিন।

</details>

<details><summary><strong>আমি কি শুধু অডিও নিতে পারি বা বড় প্লেলিস্টে রেট-লিমিট এড়াতে পারি?</strong></summary>

<br/>হ্যাঁ — অডিও যেমন আছে তেমন এক্সট্রাক্ট করুন অথবা কভার আর্ট ও এমবেড করা ট্যাগসহ MP৩, M৪A, Opus, WAV বা FLAC-এ কনভার্ট করুন। বড় প্লেলিস্টের জন্য, *Settings → Network*-এর অধীনে *Gentle downloads*-কে *Balanced* বা *Careful*-এ রাখুন এবং *Downloads at once* কম (১–২) রাখুন।

</details>

<details><summary><strong>ডাউনলোডারের ভেতরে ব্রাউজার কেন?</strong></summary>

<br/>কারণ কিছু ভিডিও শুধুমাত্র সেই অ্যাকাউন্টের জন্যই থাকে যারা সেগুলো দেখতে পারে, এবং ভিডিওর ঠিকানা কপি করার চেয়ে ভিডিও খুঁজে পাওয়া সহজ। অন্বেষণে সাইন ইন করার মানে হলো Creelbox আপনার কুকি ফাইল এক্সপোর্ট না করেই আপনার প্রাইভেট ভিডিও, Watch Later ও Liked লিস্ট নিতে পারে।

</details>

<details><summary><strong>আমাকে কি নিজে yt-dlp বা FFmpeg ইনস্টল করতে হবে?</strong></summary>

<br/>না। Creelbox প্রথমবার চালানোর সময় উভয়ই নিয়ে নেয় এবং yt-dlp-কে স্বয়ংক্রিয়ভাবে আপডেট রাখে। FFmpeg একবার ইনস্টল হয় এবং আপডেটের পরেও থেকে যায়।

</details>

<details><summary><strong>সেকেন্ডারি অ্যাকাউন্ট ব্যবহার করা কি ভালো আইডিয়া?</strong></summary>

<br/>YouTube-এর জন্য, হ্যাঁ। একটি অ্যাকাউন্ট থেকে প্রচুর ডাউনলোড করলে সেটি নজরে আসতে পারে। সেই কারণে Creelbox প্রথম ব্যবহারের সময় একটি সেকেন্ডারি অ্যাকাউন্টের পরামর্শ দেয়, সিদ্ধান্ত আপনার।

</details>

<details><summary><strong>সাইটে পরিবর্তন আসলে কি এটি কাজ করা বন্ধ করে দেবে?</strong></summary>

<br/>মাঝে মাঝে, অল্প সময়ের জন্য। yt-dlp হলো সেই টুল যা মানিয়ে নেয়, এবং Creelbox এটিকে স্বয়ংক্রিয়ভাবে আপডেট রাখে, তাই বেশিরভাগ সমস্যা অ্যাপ আপডেট ছাড়াই ঠিক হয়ে যায়।

</details>

<details><summary><strong>অ্যাপটি কতগুলো ভাষায় কথা বলে?</strong></summary>

<br/>ইন্টারফেসটি 50টি ভাষায় অনূদিত এবং ডিফল্টভাবে আপনার সিস্টেম অনুসরণ করে।

</details>

<details><summary><strong>এটি কি বৈধ?</strong></summary>

<br/>আপনার অধিকার আছে এমন কিছু ডাউনলোড করা বৈধ। আপনার অধিকার নেই এমন কিছু ডাউনলোড করা বৈধ নয়, এবং কোনো টুলই তা পরিবর্তন করতে পারে না। নিচের শর্তাবলী দেখুন।

</details>

## <a id="when-something-goes-wrong"></a>যখন কিছু ভুল হয়

১. **সারি লগ ইন্সপেক্ট করুন:** *Downloads* স্ক্রিনে, ব্যর্থ আইটেমটি সিলেক্ট করুন এবং ডানদিকের ইন্সপেক্টরে **Logs** ট্যাবটি খুলুন, ইঞ্জিনের সঠিক বার্তাটি দেখতে।
২. **ডায়াগনস্টিক ফাইল সেভ করুন:** আপনার ইউজার ফোল্ডার পাথ মুছে ভার্সন ও সাম্প্রতিক লগ বান্ডেল করতে *Settings → Behaviour → Save diagnostics*-এ যান।
৩. **সমস্যা রিপোর্ট করুন:** সেই বান্ডেলটি [GitHub Issues](https://github.com/MFayizE/creelbox/issues)-এ অ্যাটাচ করুন যাতে আমরা তা পুনরুৎপাদন করে দ্রুত ঠিক করতে পারি।

<details>
<summary><strong>ভার্বোস স্টার্টআপ লগের জন্য টার্মিনাল থেকে লঞ্চ করুন (<code>--enable-logging --v=১</code>)</strong></summary>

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

আপনার ইস্যু রিপোর্টে জেনারেট করা ফাইল বা টার্মিনাল আউটপুট অ্যাটাচ করুন।

</details>

## <a id="under-the-hood"></a>আড়ালে যা আছে

<details>
<summary><strong>স্ট্যাক</strong></summary>

- **Electron** — ক্রস-প্ল্যাটফর্ম ডেস্কটপ শেল
- **React ১৯** + **TypeScript** — UI
- **Tailwind CSS v৪** — স্টাইলিং
- **Zustand** — স্টেট ম্যানেজমেন্ট
- **yt-dlp** + **ffmpeg** — ডাউনলোড ও মাক্স ইঞ্জিন (রানটাইমে আনা হয়: yt-dlp আপ টু ডেট রাখা হয়, ffmpeg/ffprobe একবার ইনস্টল হয়ে আপডেটের পরও থেকে যায়)
- **Vite** + **electron-vite** — বিল্ড টুলিং
- **Vitest** + **Playwright** — ইউনিট ও এন্ড-টু-এন্ড টেস্ট

</details>

<details>
<summary><strong>পূর্বশর্ত ও প্ল্যাটফর্ম সেটআপ — সব প্ল্যাটফর্ম, Windows, macOS ও Linux</strong></summary>

### সব প্ল্যাটফর্ম

| টুল | ভার্সন | ইনস্টল |
| --- | --- | --- |
| Git | যেকোনো | [git-scm.com](https://git-scm.com) |
| Node.js | ২৪.২১.০ | `mise install` বা `.node-version` |
| Bun | ১.৪.২ | `mise install` বা `package.json` `packageManager` |

সুপারিশ: `mise` ইনস্টল করুন, তারপর চেকআউটে `mise install` চালান। mise ছাড়া, `bun run bootstrap`-এর আগে `.node-version` থেকে Node.js এবং `package.json` থেকে Bun ম্যানুয়ালি অ্যাক্টিভেট করুন।

### Windows

```powershell
powershell -c "irm bun.sh/install.ps1 | iex"
```

নেটিভ রিবিল্ডের জন্য Visual Studio Build Tools (Desktop development with C++) এবং Python প্রয়োজন হতে পারে।

### macOS

```bash
brew install mise
xcode-select --install
```

ক্লোন করার পর, চেকআউট থেকে `mise trust && mise install` চালান। যদি আপনার শেল আগে থেকেই `fnm`, `nvm` বা Homebrew Bun ব্যবহার করে, তবে `~/.zshrc`-এ mise অ্যাক্টিভেট করুন যাতে Creelbox Node.js ২৪.২১.০ এবং Bun ১.৪.২ পায়:

```bash
printf '\n# mise\nif command -v mise >/dev/null 2>&1; then\n  eval "$(mise activate zsh)"\nfi\n' >> ~/.zshrc
exec zsh
```

### Linux (Ubuntu / Debian)

```bash
curl -fsSL https://bun.sh/install | bash

# বিল্ড + Electron রানটাইম ডিপেন্ডেন্সি
sudo apt install -y build-essential python৩ tar libgtk-৩-০ libnss৩ libasound২t৬৪

# শুধুমাত্র E2E টেস্ট (Electron-এর ডিসপ্লে প্রয়োজন)
sudo apt install -y xvfb
```

</details>

### ক্লোন করুন ও চালান

```bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
```

### বিল্ড ও প্যাকেজ

```bash
bun run build        # টাইপচেক + কম্পাইল
bun run dist         # বর্তমান OS-এর জন্য প্যাকেজ
bun run dist:win     # সমর্থিত হোস্টে Windows টার্গেট প্যাকেজ
```

> `bun run bootstrap` ডিপেন্ডেন্সি ইনস্টল করে, Electron নেটিভ মডিউল রিবিল্ড করে, Electron যাচাই করে, ডেভেলপমেন্টের জন্য এমবেডেড ffmpeg/ffprobe প্রস্তুত করে এবং Playwright Chromium ইনস্টল করে। রিলিজ বিল্ডগুলো রানটাইমে আপনার অ্যাপ ডেটা ফোল্ডারে yt-dlp, ffmpeg ও ffprobe পরিষ্কারভাবে নিয়ে নেয় — ইনস্টলারের ভেতরে কিছুই থাকে না।

## <a id="contributing"></a>অবদান রাখা

বাগ রিপোর্ট, অনুবাদ (50টি ভাষা), UI পলিশ এবং পুল রিকোয়েস্ট স্বাগত। কনভেনশনাল কমিট, চেঞ্জলগ ফ্র্যাগমেন্ট, শুধুমাত্র ইংরেজি PR নিয়ম এবং প্রয়োজনীয় চেকের জন্য [`CONTRIBUTING.md`](../../CONTRIBUTING.md) পড়ুন, এবং কোডবেস আর্কিটেকচারের জন্য [`AGENTS.md`](../../AGENTS.md) পড়ুন।

## <a id="terms-of-use"></a><a id="licence"></a>ব্যবহারের শর্তাবলী ও লাইসেন্স

Creelbox ব্যক্তিগত ব্যবহারের জন্য একটি সাধারণ ডেস্কটপ টুল। আপনি এটি দিয়ে কী ডাউনলোড করছেন এবং আপনার তা করার অধিকার আছে কিনা, তা আপনার নিজের দেখার বিষয় — যার মধ্যে সাইটের শর্তাবলী ও আপনার এলাকার কপিরাইট আইন অন্তর্ভুক্ত। আপনার অধিকার নেই এমন কাজ কপি বা রিডিস্ট্রিবিউট করতে এটি ব্যবহার করবেন না; অপব্যবহারের জন্য লেখকরা কোনো দায়ভার গ্রহণ করেন না।

[**GNU General Public License v৩.০ বা তার পরবর্তী (GPLv৩)**](../../LICENSE)-এর অধীনে রিলিজ করা হয়েছে — বিনামূল্যে, ওপেন সোর্স এবং আপনার ব্যবহারের জন্য। Creelbox [আন্তোনিও ওরিওনাসের](https://github.com/antonio-orionus) [Arroxy](https://github.com/Arroxy/Arroxy)-এর ফর্ক হিসেবে শুরু হয়েছিল, যার কপিরাইট নোটিশ লাইসেন্সের নিয়ম অনুযায়ী `LICENSE` ও `THIRD_PARTY_NOTICES.txt`-এ রাখা হয়েছে; Creelbox সেই প্রজেক্ট নয়, এর কোনো ব্র্যান্ডিং বহন করে না এবং এর লেখকের দ্বারা অনুমোদিত বা সমর্থিত নয়। এখানকার বাগগুলো [এই রিপোজিটরিতে](https://github.com/MFayizE/creelbox/issues) জানান।

---

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../brand/logo/monogram-reversed.svg">
  <source media="(prefers-color-scheme: light)" srcset="../../brand/logo/monogram-primary.svg">
  <img alt="Creelbox" src="../../brand/logo/monogram-primary.svg" width="38" height="25">
</picture>

GPLv৩ · তৈরি করেছেন <a href="https://github.com/MFayizE">@MFayizE</a> · <a href="#top">↑ উপরে ফিরে যান</a>

<sub>সর্বশেষ আপডেট: 2026-12-26।</sub>

</div>
