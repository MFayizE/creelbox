const TECH_CONTENT = `<details>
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
| Node.js | 24.21.0 | \`mise install\` vagy \`.node-version\` |
| Bun | 1.4.2 | \`mise install\` vagy \`package.json\` \`packageManager\` |

Ajánlott: telepítse a \`mise\`-t, majd futtassa a \`mise install\` parancsot a checkoutban. Mise nélkül a \`bun run bootstrap\` előtt kézzel aktiválja a Node.js-t a \`.node-version\`, a Bunt pedig a \`package.json\` alapján.

### Windows

\`\`\`powershell
powershell -c "irm bun.sh/install.ps1 | iex"
\`\`\`

A natív újrafordításokhoz szükség lehet a Visual Studio Build Tools (Asztali fejlesztés C++ nyelven) és a Python telepítésére.

### macOS

\`\`\`bash
brew install mise
xcode-select --install
\`\`\`

Klónozás után futtassa a \`mise trust && mise install\` parancsot a checkoutban. Ha a shell már \`fnm\`-et, \`nvm\`-et vagy Homebrew-s Bunt használ, aktiválja a mise-t a \`~/.zshrc\` fájlban, hogy a Creelbox a Node.js 24.21.0 és a Bun 1.4.2 verziót kapja:

\`\`\`bash
printf '\\n# mise\\nif command -v mise >/dev/null 2>&1; then\\n  eval "$(mise activate zsh)"\\nfi\\n' >> ~/.zshrc
exec zsh
\`\`\`

### Linux (Ubuntu / Debian)

\`\`\`bash
curl -fsSL https://bun.sh/install | bash

# Build + Electron futásidejű függőségek
sudo apt install -y build-essential python3 tar libgtk-3-0 libnss3 libasound2t64

# Csak E2E-tesztekhez (az Electronnak kijelző kell)
sudo apt install -y xvfb
\`\`\`

</details>

### Klónozás &amp; futtatás

\`\`\`bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
\`\`\`

### Fordítás &amp; csomagolás

\`\`\`bash
bun run build        # típusellenőrzés + fordítás
bun run dist         # csomagolás az aktuális operációs rendszerre
bun run dist:win     # Windows-célok csomagolása támogatott gépen futtatva
\`\`\`

> A \`bun run bootstrap\` telepíti a függőségeket, újrafordítja az Electron natív moduljait, ellenőrzi az Electront, előkészíti a fejlesztéshez beágyazott ffmpeg/ffprobe-ot, és telepíti a Playwright Chromiumot. A kiadási buildek a yt-dlp-t, az ffmpeg-et és az ffprobe-ot tisztán futásidőben, az alkalmazásadatok mappájában töltik le — egyik sem kerül a telepítőbe.`;

export const hu = {
  icon_alt: "A Creelbox ikonja",
  hero_image_alt: "Creelbox: a letöltésre kész hivatkozást mutató URL-képernyő a beépített böngésző mellett.",
  hero_banner_line1: "Illesszen be egy hivatkozást,",
  hero_banner_line2: "vagy csak böngésszen.",
  title: "**Az univerzális videóletöltő** YouTube-hoz és több mint 2000 másik webhelyhez — valódi beépített böngészővel.<br />Ingyenes, nyílt forráskódú, és örökre az Öné **Windowsra, macOS-re, Linuxra és Androidra**.",
  tagline: "Nincsenek hirdetések. Nincsenek fiókok. Nincsenek kéretlen ajánlatok. Semmi nem hagyja el a gépét, csak maga a letöltés.",
  read_in_label: "Olvassa el ezen a nyelven:",
  read_in_summary: "Olvassa el ezt a README-t {{LANG_COUNT}} nyelven",
  badge_release_alt: "Kiadás",
  badge_build_alt: "Build",
  badge_website_alt: "Weboldal",
  badge_platforms_alt: "Platformok",
  badge_license_alt: "Licenc",
  badge_i18n_alt: "Nyelvek",
    cta_website: "Weboldal",
cta_latest: "↓ Az Creelbox telepítése",
  cta_screens: "Képernyők bemutatása",
  cta_source: "Fordítás forráskódból",
  cta_issue: "Hiba jelentése",
  last_updated: "Utolsó frissítés: {{LAST_UPDATED}}.",
  toc_heading: "Tartalom",
  nav_start: "A letöltés 3 módja",
  nav_screens: "A 4 képernyő",
  nav_can: "Mit tud letölteni",
  nav_sites: "2000+ webhely",
  nav_install: "Telepítés",
  nav_privacy: "Adatvédelem",
  nav_faq: "GYIK",
  nav_tech: "Build",
  start_h2: "A letöltés indításának három módja",
  start_paste_h3: "Illesszen be egy hivatkozást",
  start_paste: "Másoljon ki bárhol egy címet, és amikor visszavált, a Creelbox már várja vele. Egy kattintással azonnal a sorba küldheti az aktív profillal; még eggyel pedig megnyithatja a lépésenkénti formátumválasztót.",
  start_browse_h3: "Böngésszen odáig",
  start_browse: "A **Felfedezés** egy valódi, több lapos böngésző, közvetlenül az alkalmazásba építve. Keresse meg a videót a szokásos módon, kattintson a **Letöltés** gombra, kattintson jobb gombbal bármelyik hivatkozásra, vagy szerezzen be több adatfolyamot az oldalészlelővel.",
  start_hotkey_h3: "Használja a gyorsbillentyűt",
  start_hotkey: "Nyomja meg a globális gyorsbillentyűt (`Ctrl+Shift+D` / `Cmd+Shift+D`) bármelyik alkalmazásban, hogy ablakváltás nélkül sorba állítsa a vágólapon lévő hivatkozást — így a letöltések elindulnak, miközben tovább olvas.",
  screens_h2: "A négy képernyő",
  screen_url_h3: "URL",
  screen_url_subtitle: "Egyedi hivatkozások és kötegek",
  screen_url: "Illesszen be egy hivatkozást, és a Creelbox felismeri, mi található ott valójában — egyetlen videó, lejátszási lista, csatorna vagy élő közvetítés —, majd a megfelelő lehetőségeket kínálja fel. Ha egyszerre több hivatkozást illeszt be, az ismétlődéseket automatikusan megtisztítja.",
  screen_explore_h3: "Felfedezés",
  screen_explore_subtitle: "Beépített élő böngésző",
  screen_explore: "Valódi böngésző élő lapokkal: hagyjon el egy lapot, és visszatérve ugyanott, görgetve és lejátszás közben találja. Jelentkezzen be itt egyszer a privát vagy tagoknak szóló videók letöltéséhez sütifájl exportálása nélkül, valamint használja az aktuális oldalhoz tartozó adatfolyam-észlelőt.",
  screen_downloads_h3: "Letöltések",
  screen_downloads_subtitle: "Sor és vizsgálópanel",
  screen_downloads: "Minden folyamatban lévő és befejezett elem rendezhető/kereshető táblázatként vagy tágas kártyákként. Szűrhet állapot, típus vagy webhely szerint; végezhet tömeges műveleteket a bejelölt sorokon; és megtekintheti a kiírt fájlokat, elérési utakat és nyers naplókat az oldalsó panelen.",
  screen_profiles_h3: "Profilok",
  screen_profiles_subtitle: "Mentett letöltési receptek",
  screen_profiles: "A profil egy mentett válasz arra, hogy <em>„hogyan legyen ez letöltve?”</em> — felbontás, kodek, feliratok, SponsorBlock, mappa és fájlnév. Rögzítsen legfeljebb 5-öt az URL gyorssávjára, vagy rendeljen profilt lejátszásilista-elemenként.",
  more_screenshots_summary: "További képernyőképek — Tömeges URL-ek, Profilszerkesztő, Felfedezés-bejelentkezés, 8K HDR, Vágás és Témák",
  shot_bulk_cap: "Tömeges URL-ek kötegelt sorai",
  shot_editor_cap: "Profilszerkesztő és fájlnévtokenek",
  shot_explore_cap: "Felfedezés-bejelentkezési biztonsági útmutató",
  shot_8k_cap: "8K HDR és kodekválasztás",
  shot_audio_cap: "Többnyelvű hangsávok",
  shot_part_cap: "Tartománycsúszka és fejezetklipek",
  shot_per_item_cap: "Lejátszásilista-elemenkénti profilfelülbírálások",
  shot_themes_cap: "Sötét és világos témák",
  android_h2: "Creelbox Androidra",
  android_intro: "Natív mobilélmény **Android 8.0+ (64 bites: `arm64-v8a`, `x86_64`)** rendszerre — Capacitorral építve, beágyazott `yt-dlp` + QuickJS-ng, veszteségmentes, eszközön belüli `MediaMuxer` HD-összefűzés, megosztási lapról történő fogadás (`Share → Creelbox`), beépített reklámmentes Felfedezés böngésző élő oldalhivatkozás-felismeréssel, SAF mentési mappaválasztó és háttérben futó előtérszolgáltatásos letöltések. A 32 bites Android-eszközök nem támogatottak.",
  android_shot_pull: "Letöltés és gyorsprofilok",
  android_shot_explore: "Felfedezés és élő felismerés",
  android_shot_downloads: "Letöltések és élő folyamatjelzés",
  android_shot_profiles: "Egyéni profilok",
  can_h2: "Mit tud letölteni",
  can_quality_h3: "Kép és hang",
  can_quality_summary: "• Akár **8K (4320p) / 4K HDR10** 60 fps mellett, vagy kompakt 480p–720p<br/>• **Legjobb kép (AV1 · VP9)** vagy **Okostévé (MP4 · H.264)**<br/>• Alapértelmezés szerint kihagyja a YouTube **MI-vel felskálázott** adatfolyamait<br/>• Kompatibilis sztereó, **Térhatású / Dolby** hang és többnyelvű hangsávok<br/>• **Csak hang** (változatlanul, vagy MP3, M4A, Opus, WAV, FLAC) és csak feliratok",
  can_quality_1: "Akár **8K (4320p)**, a 4K UHD, 1440p, 1080p, 720p és kisebb felbontásokon át",
  can_quality_2: "A **60 fps és a HDR10** változatlanul megmarad, soha nem laposodik el",
  can_quality_3: "**AV1, VP9 és H.264** — válassza ki a kodeket, vagy hagyja, hogy egy profil előnyben részesítsen egyet",
  can_quality_4: "**Térhatású és Dolby** hangsávok, ahol a webhely kínálja őket",
  can_quality_5: "**Több hangnyelv** egyetlen videón, letöltésenként kiválasztva",
  can_quality_6: "**Csak hang**, változatlanul megtartva vagy MP3, M4A, Opus, WAV vagy FLAC formátumba alakítva",
  can_pick_h3: "Kiválasztás",
  can_pick_summary: "• Egyedi videók, Mixek, lejátszási listák, csatornák és élő közvetítések<br/>• Tartományok (`1–10`), fejezetek, képkockapontos vágások vagy adott sávok kiválasztása<br/>• **Különböző profilok hozzárendelése lejátszásilista-elemenként**<br/>• **SponsorBlock** — megjelölés fejezetként vagy 7 szegmenskategória kivágása<br/>• Fejezetek, metaadatok, borítókép és `.m3u` lejátszási listák beágyazása",
  can_pick_1: "**A videó egy része** — húzzon ki egy tartományt, vagy válasszon fejezeteket, pontos vágással, ha képkockára van szüksége",
  can_pick_2: "**Lejátszási listák és csatornák** — az egész, az első N darab, vagy azok, amelyeket bejelöl",
  can_pick_3: "**Feliratok** bármely nyelven, amelyet a webhely kínál, beágyazva vagy a fájl mellett, automatikus feliratokkal, ha nincs más",
  can_pick_4: "**SponsorBlock**-szakaszok fejezetként jelölve vagy kivágva",
  can_pick_5: "**Miniatűrök, fejezetek és metaadatok** a fájlba írva",
  can_where_h3: "Hová kerül",
  can_where_summary: "• Globális célmappa vagy profilonkénti mappafelülbírálás<br/>• Automatikus profil- és lejátszásilista-almappák `.m3u` listákkal<br/>• **14 fájlnévtoken** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• Használjon `/` jelet a sablonokban az egymásba ágyazott mappákba rendezéshez<br/>• Kíméletes kérésütemezés és sebességkorlátok a sebességkorlátozások elkerülésére",
  can_where_1: "Profilonként egy mappa, vagy egyetlen mappa mindennek",
  can_where_2: "Fájlnevek sablonból — cím, feltöltő, dátum, felbontás, sorszám",
  can_where_3: "Mappaként kezelt lejátszási listák, mellettük egy `.m3u` fájllal",
  can_where_4: "Több letöltés egyszerre, kívánság szerint sebességkorláttal",
  sites_h2: "Webhelyek",
  sites_line: "A Creelbox letölt a **YouTube-ról** és **több mint 2000 másik videó-, hang- és közvetítő webhelyről** — köztük a Vimeóról, a Twitchről, a SoundCloudról, a Bandcampről, a Redditről, a Dailymotionről és a PeerTube-ról. Futásidőben kezelt `yt-dlp` és `FFmpeg` motorokra épül, amelyek automatikusan frissülnek az alkalmazáson belül, parancssori beállítás nélkül.",
  dl_h2: "Telepítés",
  dl_requirements: "**Követelmények:** Windows 10/11 (x64) · macOS 13+ (Apple Silicon és Intel) · Linux x86_64 (AppImage, Flatpak vagy tar.gz) · Android 8.0+ (64 bites APK) — nincs szükség Pythonra, FFmpegre vagy parancssori eszközökre.",
  dl_oneline_note: "A linuxos telepítőszkript az `x86_64` verziót a `~/.local/bin` mappába telepíti, és figyelmeztet, ha a `~/.local/bin` még nem szerepel a PATH változóban.",
  dl_platform_col: "Platform",
  dl_format_col: "Letöltés",
  dl_notes_col: "Megjegyzések",
  dl_win_package_note: "Szabványos NSIS-telepítő (`Setup.exe`), hordozható változat (`.exe`, megosztja a `%APPDATA%\\creelbox` mappát) vagy Scoop (`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`).",
  dl_mac_package_note: "Húzza az `Applications` mappába (Apple Silicon és Intel), vagy telepítse Homebrew caskon keresztül.",
  dl_linux_package_note: "`x86_64` AppImage (`chmod +x`), Flatpak-csomag vagy hordozható `.tar.gz` archívum.",
  dl_android_package_note: "Android 8.0+ 64 bites APK-k (`arm64-v8a`, `x86_64` vagy 64 bites `universal`) alkalmazáson belüli frissítővel; a 32 bites Android nem támogatott.",
  dl_cli_summary: "Homebrew és egysoros parancssori telepítőparancsok",
  dl_grab: "Legújabb kiadás letöltése",
  dl_win_first_h3: "Windows: első indítás",
  dl_win_smartscreen_intro: "A Creelbox még nincs kódaláírva, ezért a Windows SmartScreen első alkalommal figyelmeztetést jelenít meg. Válassza a **További információ**, majd a **Futtatás mindenképpen** lehetőséget. Az egyes kiadásokhoz közzétett ellenőrzőösszegekkel futtatás előtt ellenőrizheti a fájlt.",
  dl_macos_first_h3: "macOS: első indítás",
  dl_macos_first: "A Homebrew cask elvégzi ezt Ön helyett. Ha közvetlenül töltötte le a `.dmg` fájlt, a macOS blokkolja az első indítást; nyissa meg a **Rendszerbeállítások → Adatvédelem és biztonság** menüpontot, és válassza a **Megnyitás mindenképpen** lehetőséget, vagy távolítsa el a karanténjelzőt:",
  dl_linux_first_h3: "Linux: első indítás",
  dl_linux_first: "Az AppImage végrehajtási jogosultságot igényel (`chmod +x`). A Flatpak és a tar.gz verziók változtatás nélkül futnak. Waylanden a Creelbox a portált használja a fájlpárbeszédpanelekhez és a globális billentyűparancsokhoz (szükség esetén erősítse meg vagy rendelje hozzá a billentyűparancsot az asztali környezet Billentyűparancsok beállításaiban); a böngészősütik visszafejtése az asztali Secret Service (`org.freedesktop.secrets`) szolgáltatást használja. Ha az ablak GPU-illesztőprogram-hiba miatt üresen nyílik meg, hozzon létre egy `argv.json` fájlt a felhasználói adatmappában a `{\"disable-hardware-acceleration\": true}` tartalommal, majd indítsa újra.",
  shot_smartscreen_more_alt: "A Windows SmartScreen kiemelt További információ hivatkozással",
  shot_smartscreen_run_alt: "A Windows SmartScreen kiemelt Futtatás mindenképpen gombbal",
  privacy_h2: "Adatvédelem",
  privacy_tip_title: "Alapból helyi működés.",
  privacy_tip_body: "A Creelboxban nincsenek felhasználói fiókok, hirdetések és nyomkövetés. A letöltései, profiljai és a Felfedezés böngésző-munkamenetei szigorúan a saját gépén maradnak.",
  privacy_1: "**Semmi nem távozik engedély nélkül.** A Creelbox alapértelmezés szerint kizárólag a megadott webhelyekkel kommunikál, a GitHubbal a saját frissítéseihez és a futásidejű `yt-dlp` / `FFmpeg` eszközökhöz, valamint indításkor egyetlen kérést küld a YouTube-nak a munkamenet-tokenek előkészítéséhez.",
  privacy_2: "**Választható névtelen életjel (alapértelmezés szerint ki van kapcsolva):** Ha engedélyezi a *Beállítások → Viselkedés* alatt, naponta egyszer küld egy jelzést, amely csak az alkalmazás verzióját, a telepítési csatornát, az operációs rendszert, a nyelvet, az országot és a motor beállításának állapotát tartalmazza — **soha nem tartalmaz azonosítókat, URL-eket, videócímeket vagy fájlneveket**.",
  privacy_3: "**A bejelentkezések elkülönítve maradnak.** A Felfedezés munkamenetei egy elkülönített böngészőprofilban tárolódnak a lemezen; amikor olyan webhelyről tölt le, ahová be van jelentkezve, a sütik ezen a számítógépen kerülnek beolvasásra és másolásra, kizárólag a letöltés céljául szolgáló webhelyre kerülnek elküldésre, és soha nem jutnak el a Creelboxhoz.",
  privacy_4: "**A könyvtár egyszerű fájlokból áll.** A beállítások, a sor állapota, a Felfedezés bejelentkezései és a letöltött eszközök a felhasználói adatmappában találhatók (`%APPDATA%\\creelbox` Windowson, beleértve a hordozható változatot és a Scoop-ot is, `~/Library/Application Support/creelbox` macOS-en, `${XDG_CONFIG_HOME:-~/.config}/creelbox` Linuxon és `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox` Flatpaken); az eltávolítás érintetlenül hagyja ezt a mappát, hacsak nem kéri a törlését. A *Diagnosztikai fájl mentése* a naplók becsomagolása előtt eltávolítja az operációs rendszer felhasználónevét/elérési útját.",
  privacy_warn_title: "Fiókfigyelmeztetés Sütik / Felfedezés-bejelentkezés használatakor:",
  privacy_warn_body: "Az olyan webhelyek, mint a YouTube, megjelölhetik — és olykor korlátozhatják is — azokat a fiókokat, amelyek sütijeit letöltőeszközök használják. Ha privát vagy korhatáros videókhoz jelentkezik be a Felfedezésben, lehetőség szerint használjon másodlagos fiókot.",
  faq_h2: "Kérdések",
  faq_q1: "Magamnak kell telepítenem a yt-dlp-t vagy az FFmpeget?",
  faq_a1: "Nem. A Creelbox az első indításkor mindkettőt letölti, és a yt-dlp-t magától naprakészen tartja. Az FFmpeg egyszer települ, és a frissítések során megmarad.",
  faq_q2: "Miért van böngésző egy letöltőben?",
  faq_a2: "Mert bizonyos videók csak olyan fiók számára érhetők el, amely jogosult látni őket, és mert könnyebb megtalálni egy videót, mint kimásolni a címét. A Felfedezésben való bejelentkezéssel a Creelbox sütifájl exportálása nélkül is le tudja tölteni a saját privát videóit, valamint a Megtekintés később és a Kedvelt videók listáit.",
  faq_q3: "Jó ötlet egy másodlagos fiók?",
  faq_a3: "A YouTube esetében igen. Egyetlen fiókról történő intenzív letöltés felhívhatja rá a figyelmet. A Creelbox ezért javasol másodlagos fiókot az első használatkor, de a döntés az Öné.",
  faq_q4: "Elromlik, ha egy webhely megváltozik?",
  faq_a4: "Néha, rövid időre. A yt-dlp alkalmazkodik a változásokhoz, a Creelbox pedig automatikusan frissíti, így a legtöbb hiba alkalmazásfrissítés nélkül, magától megoldódik.",
  faq_q5: "Miért nem játszható le néha a „Legjobb kép” (AV1 / VP9) a QuickTime-ban vagy régebbi tévéken?",
  faq_a5: "Az AV1 és a VP9 nyújtja a legélesebb minőséget a legkisebb fájlméret mellett, és gond nélkül lejátszható a VLC-ben, az mpv-ben és a modern böngészőkben. A régebbi tévékkel, a QuickTime-mal vagy videószerkesztőkkel való garantált kompatibilitásért válassza bármelyik **Okostévé (MP4 · H.264)** profilt.",
  faq_q6: "Letölthetek csak hangot, vagy elkerülhetem a sebességkorlátozást nagy lejátszási listáknál?",
  faq_a6: "Igen — kinyerheti a hangot változatlanul, vagy átalakíthatja MP3, M4A, Opus, WAV vagy FLAC formátumba, beágyazott borítóképpel és címkékkel. Nagy lejátszási listák esetén tartsa a **Kíméletes letöltés** beállítást *Kiegyensúlyozott* vagy *Óvatos* értéken a *Beállítások → Hálózat* alatt, az *Egyidejű letöltések* értékét pedig alacsonyan (1–2).",
  faq_q7: "Hány nyelven beszél az alkalmazás?",
  faq_a7: "A felület {{LANG_COUNT}} nyelvre van lefordítva, és alapértelmezés szerint követi a rendszer nyelvét.",
  faq_q8: "Ez legális?",
  faq_a8: "Olyasmit letölteni, amire jogosultsága van, igen. Olyasmit letölteni, amire nincs, nem, és ezen egyetlen eszköz sem változtat. Lásd az alábbi feltételeket.",
  trouble_h2: "Ha valami nem sikerül",
  trouble_intro: "1. **Ellenőrizze a sor naplóját:** A *Letöltések* képernyőn jelölje ki a sikertelen elemet, és nyissa meg a **Naplók** fület a jobb oldali vizsgálópanelben a pontos motorüzenet megtekintéséhez.\n2. **Mentsen diagnosztikai fájlt:** Lépjen a *Beállítások → Viselkedés → Diagnosztikai fájl mentése* menüpontra a verziók és a legutóbbi naplók összecsomagolásához (a felhasználói mappa elérési útja el lesz távolítva).\n3. **Nyisson egy hibajegyet:** Csatolja a csomagot a [GitHub Issues](https://github.com/MFayizE/creelbox/issues) oldalon, hogy gyorsan reprodukálhassuk és kijavíthassuk.",
  trouble_terminal_summary: "Indítás terminálból részletes indítási naplókkal (<code>--enable-logging --v=1</code>)",
  trouble_logs_note: "Csatolja a létrehozott fájlt vagy a terminál kimenetét a hibajelentéshez.",
  tech_h2: "A motorháztető alatt",
  tech_content: TECH_CONTENT,
  contrib_h2: "Közreműködés",
  contrib_line: "Hibajelentések, fordítások ({{LANG_COUNT}} nyelv), felületi finomítások és pull requestek egyaránt szívesen látottak. Olvassa el a [`CONTRIBUTING.md`](CONTRIBUTING.md) fájlt a conventional commitokról, a változásnapló-töredékekről, a csak angol nyelvű PR-szabályokról és a kötelező ellenőrzésekről, valamint az [`AGENTS.md`](AGENTS.md) fájlt a kódbázis felépítéséről.",
  tos_h2: "Felhasználási feltételek &amp; Licenc",
  tos_note: "A Creelbox személyes használatra szánt általános célú asztali eszköz. Ön felel azért, mit tölt le vele, és van-e hozzá joga — beleértve a webhelyek feltételeit és a lakóhelye szerinti szerzői jogi törvényeket. Ne használja olyan mű másolására vagy terjesztésére, amelyre nincs jogosultsága; a szerzők nem vállalnak felelősséget a visszaélésekért.",
  license_h2: "Licenc",
  license_note: "A [**GNU General Public License v3.0 vagy újabb (GPLv3)**](LICENSE) alatt jelenik meg — ingyenes, nyílt forráskódú, és az Öné marad. A Creelbox [Antonio Orionus](https://github.com/antonio-orionus) [Arroxy](https://github.com/Arroxy/Arroxy) nevű projektjének elágazásaként indult, akinek szerzői jogi megjegyzései a licenc előírásának megfelelően megmaradnak a `LICENSE` és `THIRD_PARTY_NOTICES.txt` fájlokban; a Creelbox nem az a projekt, nem viseli annak arculatát, és a szerzője sem támogatja vagy tartja karban. Az itt talált hibák [ebbe a tárolóba](https://github.com/MFayizE/creelbox/issues) tartoznak.",
  back_to_top: "↑ Vissza a tetejére",
  footer_credit: "GPLv3 · Készítette: <a href=\"https://github.com/MFayizE\">@MFayizE</a>",
};
