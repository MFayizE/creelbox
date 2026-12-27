<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../brand/logo/wordmark-reversed.svg">
  <source media="(prefers-color-scheme: light)" srcset="../../brand/logo/wordmark-primary.svg">
  <img alt="Creelbox" src="../../brand/logo/wordmark-primary.svg" height="58">
</picture>

**Az univerzális videóletöltő** YouTube-hoz és több mint 2000 másik webhelyhez — valódi beépített böngészővel.<br />Ingyenes, nyílt forráskódú, és örökre az Öné **Windowsra, macOS-re, Linuxra és Androidra**.

**Nincsenek hirdetések. Nincsenek fiókok. Nincsenek kéretlen ajánlatok. Semmi nem hagyja el a gépét, csak maga a letöltés.**

[![Kiadás](https://img.shields.io/github/v/release/MFayizE/creelbox?label=Release&color=A7FF00&labelColor=071B18)](https://github.com/MFayizE/creelbox/releases/latest) [![Build](https://img.shields.io/github/actions/workflow/status/MFayizE/creelbox/release.yml?label=Build&labelColor=071B18)](https://github.com/MFayizE/creelbox/actions/workflows/release.yml) [![Weboldal](https://img.shields.io/badge/Website-creelbox-A7FF00?labelColor=071B18)](https://mfayize.github.io/creelbox/) ![Platformok](https://img.shields.io/badge/platforms-Windows%20%7C%20macOS%20%7C%20Linux%20%7C%20Android-A7FF00?labelColor=071B18) [![Licenc](https://img.shields.io/badge/licence-GPLv3-A7FF00?labelColor=071B18)](../../LICENSE) ![Nyelvek](https://img.shields.io/badge/languages-50-A7FF00?labelColor=071B18)

[**Weboldal ↗**](https://mfayize.github.io/creelbox/) &nbsp;·&nbsp; [**↓ Az Creelbox telepítése**](#install) &nbsp;·&nbsp; [Képernyők bemutatása](#the-four-screens) &nbsp;·&nbsp; [Fordítás forráskódból](#under-the-hood) &nbsp;·&nbsp; [Hiba jelentése](https://github.com/MFayizE/creelbox/issues)

<img src="../../build/banners/hu-acc39a17a5.jpg" alt="Creelbox: a letöltésre kész hivatkozást mutató URL-képernyő a beépített böngésző mellett." width="1200" />

[A letöltés 3 módja](#three-ways-to-start-a-download) · [A 4 képernyő](#the-four-screens) · [Mit tud letölteni](#what-it-can-fetch) · [2000+ webhely](#sites) · [Telepítés](#install) · [Adatvédelem](#privacy) · [GYIK](#questions) · [Build](#under-the-hood)

</div>

<details>
<summary>🌐 Olvassa el ezt a README-t 50 nyelven</summary>

<br/>

[Afaan Oromoo](README.om.md) · [Bahasa Indonesia](README.id.md) · [Català](README.ca.md) · [Čeština](README.cs.md) · [Dansk](README.da.md) · [Deutsch](README.de.md) · [Eesti](README.et.md) · [English](../../README.md) · [Español](README.es.md) · [Euskara](README.eu.md) · [Français](README.fr.md) · [Galego](README.gl.md) · [Hrvatski](README.hr.md) · [Italiano](README.it.md) · [Kiswahili](README.sw.md) · [Latviešu](README.lv.md) · [Lietuvių](README.lt.md) · **Magyar** · [Nederlands](README.nl.md) · [Norsk bokmål](README.nb.md) · [O'zbekcha](README.uz.md) · [Polski](README.pl.md) · [Português](README.pt.md) · [Română](README.ro.md) · [Slovenčina](README.sk.md) · [Slovenščina](README.sl.md) · [Suomi](README.fi.md) · [Svenska](README.sv.md) · [Tiếng Việt](README.vi.md) · [Türkçe](README.tr.md) · [አማርኛ](README.am.md) · [עברית](README.he.md) · [العربية](README.ar.md) · [اردو](README.ur.md) · [پښتو](README.ps.md) · [فارسی](README.fa.md) · [বাংলা](README.bn.md) · [हिन्दी](README.hi.md) · [ไทย](README.th.md) · [မြန်မာဘာသာ](README.my.md) · [ខ្មែរ](README.km.md) · [Ελληνικά](README.el.md) · [Български](README.bg.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Українська](README.uk.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [繁體中文](README.zh-Hant.md)

</details>

---

## <a id="three-ways-to-start-a-download"></a>A letöltés indításának három módja

| 📋 Illesszen be egy hivatkozást | 🧭 Böngésszen odáig | ⚡ Használja a gyorsbillentyűt |
| :--- | :--- | :--- |
| Másoljon ki bárhol egy címet, és amikor visszavált, a Creelbox már várja vele. Egy kattintással azonnal a sorba küldheti az aktív profillal; még eggyel pedig megnyithatja a lépésenkénti formátumválasztót. | A **Felfedezés** egy valódi, több lapos böngésző, közvetlenül az alkalmazásba építve. Keresse meg a videót a szokásos módon, kattintson a **Letöltés** gombra, kattintson jobb gombbal bármelyik hivatkozásra, vagy szerezzen be több adatfolyamot az oldalészlelővel. | Nyomja meg a globális gyorsbillentyűt (`Ctrl+Shift+D` / `Cmd+Shift+D`) bármelyik alkalmazásban, hogy ablakváltás nélkül sorba állítsa a vágólapon lévő hivatkozást — így a letöltések elindulnak, miközben tovább olvas. |

## <a id="the-four-screens"></a>A négy képernyő

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>1. URL — Egyedi hivatkozások és kötegek</h3>
      <p>Illesszen be egy hivatkozást, és a Creelbox felismeri, mi található ott valójában — egyetlen videó, lejátszási lista, csatorna vagy élő közvetítés —, majd a megfelelő lehetőségeket kínálja fel. Ha egyszerre több hivatkozást illeszt be, az ismétlődéseket automatikusan megtisztítja.</p>
      <img src="../../build/screenshots/hu/Main-screenshot.webp" alt="Creelbox — URL stream deck with link ready to download" />
    </td>
    <td width="50%" valign="top">
      <h3>2. Felfedezés — Beépített élő böngésző</h3>
      <p>Valódi böngésző élő lapokkal: hagyjon el egy lapot, és visszatérve ugyanott, görgetve és lejátszás közben találja. Jelentkezzen be itt egyszer a privát vagy tagoknak szóló videók letöltéséhez sütifájl exportálása nélkül, valamint használja az aktuális oldalhoz tartozó adatfolyam-észlelőt.</p>
      <img src="../../build/screenshots/hu/Explore-browsing-screenshot.webp" alt="Creelbox — Explore built-in browser" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>3. Letöltések — Sor és vizsgálópanel</h3>
      <p>Minden folyamatban lévő és befejezett elem rendezhető/kereshető táblázatként vagy tágas kártyákként. Szűrhet állapot, típus vagy webhely szerint; végezhet tömeges műveleteket a bejelölt sorokon; és megtekintheti a kiírt fájlokat, elérési utakat és nyers naplókat az oldalsó panelen.</p>
      <img src="../../build/screenshots/hu/Downloading-in-parallel-screenshot.webp" alt="Creelbox — Downloads queue and live inspector" />
    </td>
    <td width="50%" valign="top">
      <h3>4. Profilok — Mentett letöltési receptek</h3>
      <p>A profil egy mentett válasz arra, hogy <em>„hogyan legyen ez letöltve?”</em> — felbontás, kodek, feliratok, SponsorBlock, mappa és fájlnév. Rögzítsen legfeljebb 5-öt az URL gyorssávjára, vagy rendeljen profilt lejátszásilista-elemenként.</p>
      <img src="../../build/screenshots/hu/Download-profiles-screenshot.webp" alt="Creelbox — Download Profiles studio" />
    </td>
  </tr>
</table>

<details>
<summary>📸 További képernyőképek — Tömeges URL-ek, Profilszerkesztő, Felfedezés-bejelentkezés, 8K HDR, Vágás és Témák</summary>

<br/>

<table>
  <tr>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/hu/Bulk-urls-mode-screenshot.webp" alt="Tömeges URL-ek kötegelt sorai" /><br/>
      <sub>Tömeges URL-ek kötegelt sorai</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/hu/Profile-editor-screenshot.webp" alt="Profilszerkesztő és fájlnévtokenek" /><br/>
      <sub>Profilszerkesztő és fájlnévtokenek</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/hu/Explore-screenshot.webp" alt="Felfedezés-bejelentkezési biztonsági útmutató" /><br/>
      <sub>Felfedezés-bejelentkezési biztonsági útmutató</sub>
    </td>
  </tr>
  <tr>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/hu/8K-HDR-video-screenshot.webp" alt="8K HDR és kodekválasztás" /><br/>
      <sub>8K HDR és kodekválasztás</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/hu/Multi-lang-audio-support-screenshot.webp" alt="Többnyelvű hangsávok" /><br/>
      <sub>Többnyelvű hangsávok</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/hu/Part-of-video-screenshot.webp" alt="Tartománycsúszka és fejezetklipek" /><br/>
      <sub>Tartománycsúszka és fejezetklipek</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="../../build/screenshots/hu/Per-item-playlist-profiles-screenshot.webp" alt="Lejátszásilista-elemenkénti profilfelülbírálások" /><br/>
      <sub>Lejátszásilista-elemenkénti profilfelülbírálások</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="../../build/screenshots/hu/Themes-screenshot.webp" alt="Sötét és világos témák" /><br/>
      <sub>Sötét és világos témák</sub>
    </td>
  </tr>
</table>

</details>

## <a id="android"></a>Creelbox Androidra

Natív mobilélmény **Android 8.0+ (64 bites: `arm64-v8a`, `x86_64`)** rendszerre — Capacitorral építve, beágyazott `yt-dlp` + QuickJS-ng, veszteségmentes, eszközön belüli `MediaMuxer` HD-összefűzés, megosztási lapról történő fogadás (`Share → Creelbox`), beépített reklámmentes Felfedezés böngésző élő oldalhivatkozás-felismeréssel, SAF mentési mappaválasztó és háttérben futó előtérszolgáltatásos letöltések. A 32 bites Android-eszközök nem támogatottak.

<table>
  <tr>
    <td width="25%" align="center" valign="top">
      <img src="../../build/screenshots/android/android-pull.png" alt="Letöltés és gyorsprofilok" /><br/>
      <sub><strong>Letöltés és gyorsprofilok</strong></sub>
    </td>
    <td width="25%" align="center" valign="top">
      <img src="../../build/screenshots/android/android-explore.png" alt="Felfedezés és élő felismerés" /><br/>
      <sub><strong>Felfedezés és élő felismerés</strong></sub>
    </td>
    <td width="25%" align="center" valign="top">
      <img src="../../build/screenshots/android/android-downloads.png" alt="Letöltések és élő folyamatjelzés" /><br/>
      <sub><strong>Letöltések és élő folyamatjelzés</strong></sub>
    </td>
    <td width="25%" align="center" valign="top">
      <img src="../../build/screenshots/android/android-profiles.png" alt="Egyéni profilok" /><br/>
      <sub><strong>Egyéni profilok</strong></sub>
    </td>
  </tr>
</table>

## <a id="what-it-can-fetch"></a>Mit tud letölteni

| 🎬 Kép és hang | 🎯 Kiválasztás | 📁 Hová kerül |
| :--- | :--- | :--- |
| • Akár **8K (4320p) / 4K HDR10** 60 fps mellett, vagy kompakt 480p–720p<br/>• **Legjobb kép (AV1 · VP9)** vagy **Okostévé (MP4 · H.264)**<br/>• Alapértelmezés szerint kihagyja a YouTube **MI-vel felskálázott** adatfolyamait<br/>• Kompatibilis sztereó, **Térhatású / Dolby** hang és többnyelvű hangsávok<br/>• **Csak hang** (változatlanul, vagy MP3, M4A, Opus, WAV, FLAC) és csak feliratok | • Egyedi videók, Mixek, lejátszási listák, csatornák és élő közvetítések<br/>• Tartományok (`1–10`), fejezetek, képkockapontos vágások vagy adott sávok kiválasztása<br/>• **Különböző profilok hozzárendelése lejátszásilista-elemenként**<br/>• **SponsorBlock** — megjelölés fejezetként vagy 7 szegmenskategória kivágása<br/>• Fejezetek, metaadatok, borítókép és `.m3u` lejátszási listák beágyazása | • Globális célmappa vagy profilonkénti mappafelülbírálás<br/>• Automatikus profil- és lejátszásilista-almappák `.m3u` listákkal<br/>• **14 fájlnévtoken** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• Használjon `/` jelet a sablonokban az egymásba ágyazott mappákba rendezéshez<br/>• Kíméletes kérésütemezés és sebességkorlátok a sebességkorlátozások elkerülésére |

## <a id="sites"></a>Webhelyek

A Creelbox letölt a **YouTube-ról** és **több mint 2000 másik videó-, hang- és közvetítő webhelyről** — köztük a Vimeóról, a Twitchről, a SoundCloudról, a Bandcampről, a Redditről, a Dailymotionről és a PeerTube-ról. Futásidőben kezelt `yt-dlp` és `FFmpeg` motorokra épül, amelyek automatikusan frissülnek az alkalmazáson belül, parancssori beállítás nélkül.

## <a id="install"></a>📥 Telepítés

**Követelmények:** Windows 10/11 (x64) · macOS 13+ (Apple Silicon és Intel) · Linux x86_64 (AppImage, Flatpak vagy tar.gz) · Android 8.0+ (64 bites APK) — nincs szükség Pythonra, FFmpegre vagy parancssori eszközökre.

| Platform | Letöltés | Megjegyzések |
| :--- | :--- | :--- |
| **Windows** | [![Windows Setup](https://img.shields.io/badge/Windows-Setup-0078D4?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-win-x64-Setup.exe) [![Windows Portable](https://img.shields.io/badge/Windows-Portable-0078D4?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-win-x64-Portable.exe) | Szabványos NSIS-telepítő (`Setup.exe`), hordozható változat (`.exe`, megosztja a `%APPDATA%\creelbox` mappát) vagy Scoop (`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`). |
| **macOS** | [![macOS Apple Silicon](https://img.shields.io/badge/macOS-Apple%20Silicon-000000?style=for-the-badge&logo=apple&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-mac-arm64.dmg) [![macOS Intel](https://img.shields.io/badge/macOS-Intel-000000?style=for-the-badge&logo=apple&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-mac-x64.dmg) | Húzza az `Applications` mappába (Apple Silicon és Intel), vagy telepítse Homebrew caskon keresztül. |
| **Linux** | [![Linux AppImage](https://img.shields.io/badge/Linux-AppImage-FCC624?style=for-the-badge&logo=linux&logoColor=black)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-linux-x64.AppImage) [![Linux Flatpak](https://img.shields.io/badge/Linux-Flatpak-4A90D9?style=for-the-badge&logo=flathub&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-linux-x64.flatpak) [![Linux tar.gz](https://img.shields.io/badge/Linux-tar.gz-6B7280?style=for-the-badge&logo=linux&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-linux-x64.tar.gz) | `x86_64` AppImage (`chmod +x`), Flatpak-csomag vagy hordozható `.tar.gz` archívum. |
| **Android** | [![Android APK](https://img.shields.io/badge/Android-APK%20(arm64%20%2F%20universal)-3DDC84?style=for-the-badge&logo=android&logoColor=black)](https://github.com/MFayizE/creelbox/releases) | Android 8.0+ 64 bites APK-k (`arm64-v8a`, `x86_64` vagy 64 bites `universal`) alkalmazáson belüli frissítővel; a 32 bites Android nem támogatott. |
| **Verify** | [![SHA256 Checksums](https://img.shields.io/badge/SHA256-Checksums-4B5563?style=for-the-badge&logo=github&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/SHA256SUMS) | [**Legújabb kiadás letöltése**](https://github.com/MFayizE/creelbox/releases/latest) |

<details>
<summary><strong>Homebrew és egysoros parancssori telepítőparancsok</strong></summary>

<br/>

```bash
# macOS (Homebrew)
brew install --cask MFayizE/creelbox/creelbox

# Linux — AppImage
curl -fsSL https://raw.githubusercontent.com/MFayizE/creelbox/main/scripts/install.sh | sh -s -- --appimage

# Linux — Flatpak
curl -fsSL https://raw.githubusercontent.com/MFayizE/creelbox/main/scripts/install.sh | sh -s -- --flatpak
```

A linuxos telepítőszkript az `x86_64` verziót a `~/.local/bin` mappába telepíti, és figyelmeztet, ha a `~/.local/bin` még nem szerepel a PATH változóban.

</details>

<details>
<summary><strong><a id="windows-first-launch"></a>Windows: első indítás</strong></summary>

<br/>

A Creelbox még nincs kódaláírva, ezért a Windows SmartScreen első alkalommal figyelmeztetést jelenít meg. Válassza a **További információ**, majd a **Futtatás mindenképpen** lehetőséget. Az egyes kiadásokhoz közzétett ellenőrzőösszegekkel futtatás előtt ellenőrizheti a fájlt.

<div align="center">
  <img src="../../build/win-smartscreen-more-info.png" width="46%" alt="A Windows SmartScreen kiemelt További információ hivatkozással" />
  <img src="../../build/win-smartscreen-run-anyway.png" width="46%" alt="A Windows SmartScreen kiemelt Futtatás mindenképpen gombbal" />
</div>

</details>

<details>
<summary><strong><a id="macos-first-launch"></a>macOS: első indítás</strong></summary>

<br/>

A Homebrew cask elvégzi ezt Ön helyett. Ha közvetlenül töltötte le a `.dmg` fájlt, a macOS blokkolja az első indítást; nyissa meg a **Rendszerbeállítások → Adatvédelem és biztonság** menüpontot, és válassza a **Megnyitás mindenképpen** lehetőséget, vagy távolítsa el a karanténjelzőt:

```bash
xattr -dr com.apple.quarantine /Applications/Creelbox.app
```

</details>

<details>
<summary><strong><a id="linux-first-launch"></a>Linux: első indítás</strong></summary>

<br/>

Az AppImage végrehajtási jogosultságot igényel (`chmod +x`). A Flatpak és a tar.gz verziók változtatás nélkül futnak. Waylanden a Creelbox a portált használja a fájlpárbeszédpanelekhez és a globális billentyűparancsokhoz (szükség esetén erősítse meg vagy rendelje hozzá a billentyűparancsot az asztali környezet Billentyűparancsok beállításaiban); a böngészősütik visszafejtése az asztali Secret Service (`org.freedesktop.secrets`) szolgáltatást használja. Ha az ablak GPU-illesztőprogram-hiba miatt üresen nyílik meg, hozzon létre egy `argv.json` fájlt a felhasználói adatmappában a `{"disable-hardware-acceleration": true}` tartalommal, majd indítsa újra.

```bash
chmod +x Creelbox-linux-x64.AppImage
./Creelbox-linux-x64.AppImage
```

</details>

## <a id="privacy"></a>Adatvédelem

> [!TIP]
> **Alapból helyi működés.** A Creelboxban nincsenek felhasználói fiókok, hirdetések és nyomkövetés. A letöltései, profiljai és a Felfedezés böngésző-munkamenetei szigorúan a saját gépén maradnak.

- **Semmi nem távozik engedély nélkül.** A Creelbox alapértelmezés szerint kizárólag a megadott webhelyekkel kommunikál, a GitHubbal a saját frissítéseihez és a futásidejű `yt-dlp` / `FFmpeg` eszközökhöz, valamint indításkor egyetlen kérést küld a YouTube-nak a munkamenet-tokenek előkészítéséhez.
- **Választható névtelen életjel (alapértelmezés szerint ki van kapcsolva):** Ha engedélyezi a *Beállítások → Viselkedés* alatt, naponta egyszer küld egy jelzést, amely csak az alkalmazás verzióját, a telepítési csatornát, az operációs rendszert, a nyelvet, az országot és a motor beállításának állapotát tartalmazza — **soha nem tartalmaz azonosítókat, URL-eket, videócímeket vagy fájlneveket**.
- **A bejelentkezések elkülönítve maradnak.** A Felfedezés munkamenetei egy elkülönített böngészőprofilban tárolódnak a lemezen; amikor olyan webhelyről tölt le, ahová be van jelentkezve, a sütik ezen a számítógépen kerülnek beolvasásra és másolásra, kizárólag a letöltés céljául szolgáló webhelyre kerülnek elküldésre, és soha nem jutnak el a Creelboxhoz.
- **A könyvtár egyszerű fájlokból áll.** A beállítások, a sor állapota, a Felfedezés bejelentkezései és a letöltött eszközök a felhasználói adatmappában találhatók (`%APPDATA%\creelbox` Windowson, beleértve a hordozható változatot és a Scoop-ot is, `~/Library/Application Support/creelbox` macOS-en, `${XDG_CONFIG_HOME:-~/.config}/creelbox` Linuxon és `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox` Flatpaken); az eltávolítás érintetlenül hagyja ezt a mappát, hacsak nem kéri a törlését. A *Diagnosztikai fájl mentése* a naplók becsomagolása előtt eltávolítja az operációs rendszer felhasználónevét/elérési útját.

> [!WARNING]
> **Fiókfigyelmeztetés Sütik / Felfedezés-bejelentkezés használatakor:** Az olyan webhelyek, mint a YouTube, megjelölhetik — és olykor korlátozhatják is — azokat a fiókokat, amelyek sütijeit letöltőeszközök használják. Ha privát vagy korhatáros videókhoz jelentkezik be a Felfedezésben, lehetőség szerint használjon másodlagos fiókot.

## <a id="questions"></a>Kérdések

<details><summary><strong>Miért nem játszható le néha a „Legjobb kép” (AV1 / VP9) a QuickTime-ban vagy régebbi tévéken?</strong></summary>

<br/>Az AV1 és a VP9 nyújtja a legélesebb minőséget a legkisebb fájlméret mellett, és gond nélkül lejátszható a VLC-ben, az mpv-ben és a modern böngészőkben. A régebbi tévékkel, a QuickTime-mal vagy videószerkesztőkkel való garantált kompatibilitásért válassza bármelyik **Okostévé (MP4 · H.264)** profilt.

</details>

<details><summary><strong>Letölthetek csak hangot, vagy elkerülhetem a sebességkorlátozást nagy lejátszási listáknál?</strong></summary>

<br/>Igen — kinyerheti a hangot változatlanul, vagy átalakíthatja MP3, M4A, Opus, WAV vagy FLAC formátumba, beágyazott borítóképpel és címkékkel. Nagy lejátszási listák esetén tartsa a **Kíméletes letöltés** beállítást *Kiegyensúlyozott* vagy *Óvatos* értéken a *Beállítások → Hálózat* alatt, az *Egyidejű letöltések* értékét pedig alacsonyan (1–2).

</details>

<details><summary><strong>Miért van böngésző egy letöltőben?</strong></summary>

<br/>Mert bizonyos videók csak olyan fiók számára érhetők el, amely jogosult látni őket, és mert könnyebb megtalálni egy videót, mint kimásolni a címét. A Felfedezésben való bejelentkezéssel a Creelbox sütifájl exportálása nélkül is le tudja tölteni a saját privát videóit, valamint a Megtekintés később és a Kedvelt videók listáit.

</details>

<details><summary><strong>Magamnak kell telepítenem a yt-dlp-t vagy az FFmpeget?</strong></summary>

<br/>Nem. A Creelbox az első indításkor mindkettőt letölti, és a yt-dlp-t magától naprakészen tartja. Az FFmpeg egyszer települ, és a frissítések során megmarad.

</details>

<details><summary><strong>Jó ötlet egy másodlagos fiók?</strong></summary>

<br/>A YouTube esetében igen. Egyetlen fiókról történő intenzív letöltés felhívhatja rá a figyelmet. A Creelbox ezért javasol másodlagos fiókot az első használatkor, de a döntés az Öné.

</details>

<details><summary><strong>Elromlik, ha egy webhely megváltozik?</strong></summary>

<br/>Néha, rövid időre. A yt-dlp alkalmazkodik a változásokhoz, a Creelbox pedig automatikusan frissíti, így a legtöbb hiba alkalmazásfrissítés nélkül, magától megoldódik.

</details>

<details><summary><strong>Hány nyelven beszél az alkalmazás?</strong></summary>

<br/>A felület 50 nyelvre van lefordítva, és alapértelmezés szerint követi a rendszer nyelvét.

</details>

<details><summary><strong>Ez legális?</strong></summary>

<br/>Olyasmit letölteni, amire jogosultsága van, igen. Olyasmit letölteni, amire nincs, nem, és ezen egyetlen eszköz sem változtat. Lásd az alábbi feltételeket.

</details>

## <a id="when-something-goes-wrong"></a>Ha valami nem sikerül

1. **Ellenőrizze a sor naplóját:** A *Letöltések* képernyőn jelölje ki a sikertelen elemet, és nyissa meg a **Naplók** fület a jobb oldali vizsgálópanelben a pontos motorüzenet megtekintéséhez.
2. **Mentsen diagnosztikai fájlt:** Lépjen a *Beállítások → Viselkedés → Diagnosztikai fájl mentése* menüpontra a verziók és a legutóbbi naplók összecsomagolásához (a felhasználói mappa elérési útja el lesz távolítva).
3. **Nyisson egy hibajegyet:** Csatolja a csomagot a [GitHub Issues](https://github.com/MFayizE/creelbox/issues) oldalon, hogy gyorsan reprodukálhassuk és kijavíthassuk.

<details>
<summary><strong>Indítás terminálból részletes indítási naplókkal (<code>--enable-logging --v=1</code>)</strong></summary>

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

Csatolja a létrehozott fájlt vagy a terminál kimenetét a hibajelentéshez.

</details>

## <a id="under-the-hood"></a>A motorháztető alatt

<details>
<summary><strong>Technológiák</strong></summary>

- **Electron** — platformfüggetlen asztali keretrendszer
- **React 19** + **TypeScript** — felhasználói felület
- **Tailwind CSS v4** — stílusok
- **Zustand** — állapotkezelés
- **yt-dlp** + **ffmpeg** — letöltő- és muxolómotor (futásidőben töltődik le: a yt-dlp naprakészen marad, az ffmpeg/ffprobe egyszer települ, és a frissítések után is megmarad)
- **Vite** + **electron-vite** — buildeszközök
- **Vitest** + **Playwright** — egység- és végpontok közötti tesztek

</details>

<details>
<summary><strong>Előfeltételek &amp; platformbeállítás — Minden platform, Windows, macOS &amp; Linux</strong></summary>

### Minden platform

| Eszköz | Verzió | Telepítés |
| --- | --- | --- |
| Git | bármely | [git-scm.com](https://git-scm.com) |
| Node.js | 24.21.0 | `mise install` vagy `.node-version` |
| Bun | 1.4.2 | `mise install` vagy `package.json` `packageManager` |

Ajánlott: telepítse a `mise`-t, majd futtassa a `mise install` parancsot a checkoutban. Mise nélkül a `bun run bootstrap` előtt kézzel aktiválja a Node.js-t a `.node-version`, a Bunt pedig a `package.json` alapján.

### Windows

```powershell
powershell -c "irm bun.sh/install.ps1 | iex"
```

A natív újrafordításokhoz szükség lehet a Visual Studio Build Tools (Asztali fejlesztés C++ nyelven) és a Python telepítésére.

### macOS

```bash
brew install mise
xcode-select --install
```

Klónozás után futtassa a `mise trust && mise install` parancsot a checkoutban. Ha a shell már `fnm`-et, `nvm`-et vagy Homebrew-s Bunt használ, aktiválja a mise-t a `~/.zshrc` fájlban, hogy a Creelbox a Node.js 24.21.0 és a Bun 1.4.2 verziót kapja:

```bash
printf '\n# mise\nif command -v mise >/dev/null 2>&1; then\n  eval "$(mise activate zsh)"\nfi\n' >> ~/.zshrc
exec zsh
```

### Linux (Ubuntu / Debian)

```bash
curl -fsSL https://bun.sh/install | bash

# Build + Electron futásidejű függőségek
sudo apt install -y build-essential python3 tar libgtk-3-0 libnss3 libasound2t64

# Csak E2E-tesztekhez (az Electronnak kijelző kell)
sudo apt install -y xvfb
```

</details>

### Klónozás &amp; futtatás

```bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
```

### Fordítás &amp; csomagolás

```bash
bun run build        # típusellenőrzés + fordítás
bun run dist         # csomagolás az aktuális operációs rendszerre
bun run dist:win     # Windows-célok csomagolása támogatott gépen futtatva
```

> A `bun run bootstrap` telepíti a függőségeket, újrafordítja az Electron natív moduljait, ellenőrzi az Electront, előkészíti a fejlesztéshez beágyazott ffmpeg/ffprobe-ot, és telepíti a Playwright Chromiumot. A kiadási buildek a yt-dlp-t, az ffmpeg-et és az ffprobe-ot tisztán futásidőben, az alkalmazásadatok mappájában töltik le — egyik sem kerül a telepítőbe.

## <a id="contributing"></a>Közreműködés

Hibajelentések, fordítások (50 nyelv), felületi finomítások és pull requestek egyaránt szívesen látottak. Olvassa el a [`CONTRIBUTING.md`](../../CONTRIBUTING.md) fájlt a conventional commitokról, a változásnapló-töredékekről, a csak angol nyelvű PR-szabályokról és a kötelező ellenőrzésekről, valamint az [`AGENTS.md`](../../AGENTS.md) fájlt a kódbázis felépítéséről.

## <a id="terms-of-use"></a><a id="licence"></a>Felhasználási feltételek &amp; Licenc

A Creelbox személyes használatra szánt általános célú asztali eszköz. Ön felel azért, mit tölt le vele, és van-e hozzá joga — beleértve a webhelyek feltételeit és a lakóhelye szerinti szerzői jogi törvényeket. Ne használja olyan mű másolására vagy terjesztésére, amelyre nincs jogosultsága; a szerzők nem vállalnak felelősséget a visszaélésekért.

A [**GNU General Public License v3.0 vagy újabb (GPLv3)**](../../LICENSE) alatt jelenik meg — ingyenes, nyílt forráskódú, és az Öné marad. A Creelbox [Antonio Orionus](https://github.com/antonio-orionus) [Arroxy](https://github.com/Arroxy/Arroxy) nevű projektjének elágazásaként indult, akinek szerzői jogi megjegyzései a licenc előírásának megfelelően megmaradnak a `LICENSE` és `THIRD_PARTY_NOTICES.txt` fájlokban; a Creelbox nem az a projekt, nem viseli annak arculatát, és a szerzője sem támogatja vagy tartja karban. Az itt talált hibák [ebbe a tárolóba](https://github.com/MFayizE/creelbox/issues) tartoznak.

---

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../brand/logo/monogram-reversed.svg">
  <source media="(prefers-color-scheme: light)" srcset="../../brand/logo/monogram-primary.svg">
  <img alt="Creelbox" src="../../brand/logo/monogram-primary.svg" width="38" height="25">
</picture>

GPLv3 · Készítette: <a href="https://github.com/MFayizE">@MFayizE</a> · <a href="#top">↑ Vissza a tetejére</a>

<sub>Utolsó frissítés: 2026-12-26.</sub>

</div>
