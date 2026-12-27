const TECH_CONTENT = `<details>
<summary><strong>Stack</strong></summary>

- **Electron** — multiplatformový desktopový obal
- **React 19** + **TypeScript** — používateľské rozhranie
- **Tailwind CSS v4** — štýlovanie
- **Zustand** — správa stavu
- **yt-dlp** + **ffmpeg** — nástroj na sťahovanie a multiplexovanie (preberané za behu: yt-dlp sa udržiava aktuálny, ffmpeg/ffprobe sa nainštalujú raz a zostávajú aj po aktualizáciách)
- **Vite** + **electron-vite** — nástroje na zostavenie
- **Vitest** + **Playwright** — jednotkové a end-to-end testy

</details>

<details>
<summary><strong>Požiadavky &amp; nastavenie platformy — Všetky platformy, Windows, macOS &amp; Linux</strong></summary>

### Všetky platformy

| Nástroj | Verzia | Inštalácia |
| --- | --- | --- |
| Git | akákoľvek | [git-scm.com](https://git-scm.com) |
| Node.js | 24.21.0 | \`mise install\` alebo \`.node-version\` |
| Bun | 1.4.2 | \`mise install\` alebo \`package.json\` \`packageManager\` |

Odporúčané: nainštalujte \`mise\`, potom spustite \`mise install\` v checkout-e. Bez mise ručne aktivujte Node.js z \`.node-version\` a Bun z \`package.json\` pred \`bun run bootstrap\`.

### Windows

\`\`\`powershell
powershell -c "irm bun.sh/install.ps1 | iex"
\`\`\`

Pre natívne prebudovanie môžu byť potrebné Visual Studio Build Tools (Desktop development with C++) a Python.

### macOS

\`\`\`bash
brew install mise
xcode-select --install
\`\`\`

Po klonovaní spustite \`mise trust && mise install\` z checkout-u. Ak váš shell už používa \`fnm\`, \`nvm\` alebo Homebrew Bun, aktivujte mise v \`~/.zshrc\`, aby Creelbox dostal Node.js 24.21.0 a Bun 1.4.2:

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

### Klonovanie &amp; spustenie

\`\`\`bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
\`\`\`

### Zostavenie &amp; balenie

\`\`\`bash
bun run build        # typecheck + compile
bun run dist         # package for current OS
bun run dist:win     # package Windows targets when run on a supported host
\`\`\`

> \`bun run bootstrap\` nainštaluje závislosti, prebuduje natívne moduly Electron, overí Electron, pripraví vstavaný ffmpeg/ffprobe na vývoj a nainštaluje Playwright Chromium. Vydané zostavy sťahujú yt-dlp, ffmpeg a ffprobe čisto za behu vo vašom priečinku s údajmi aplikácie — žiadny z nich nie je súčasťou inštalátora.`;

export const sk = {
  icon_alt: "Ikona Creelbox",
  hero_image_alt: "Creelbox: obrazovka URL s odkazom pripraveným na stiahnutie, vedľa vstavaného prehliadača.",
  hero_banner_line1: "Vložte odkaz,",
  hero_banner_line2: "alebo len prehliadajte web.",
  title: "**Univerzálny nástroj na sťahovanie videí** z YouTube a viac než 2000 ďalších stránok — so skutočným vstavaným prehliadačom.<br />Bezplatný, s otvoreným zdrojovým kódom a navždy váš pre **Windows, macOS, Linux a Android**.",
  tagline: "Žiadne reklamy. Žiadne účty. Žiadne vnucovanie predplatného. Z vášho počítača neodchádza nič okrem samotného sťahovania.",
  read_in_label: "Čítajte v jazyku:",
  read_in_summary: "Prečítajte si tento README v {{LANG_COUNT}} jazykoch",
  badge_release_alt: "Vydanie",
  badge_build_alt: "Zostava",
  badge_website_alt: "Webstránka",
  badge_platforms_alt: "Platformy",
  badge_license_alt: "Licencia",
  badge_i18n_alt: "Jazyky",
    cta_website: "Webstránka",
cta_latest: "↓ Nainštalujte Creelbox",
  cta_screens: "Preskúmajte obrazovky",
  cta_source: "Zostaviť zo zdrojového kódu",
  cta_issue: "Nahlásiť problém",
  last_updated: "Posledná aktualizácia: {{LAST_UPDATED}}.",
  toc_heading: "Obsah",
  nav_start: "3 spôsoby sťahovania",
  nav_screens: "4 obrazovky",
  nav_can: "Čo dokáže stiahnuť",
  nav_sites: "2000+ stránok",
  nav_install: "Inštalácia",
  nav_privacy: "Súkromie",
  nav_faq: "FAQ",
  nav_tech: "Zostavenie",
  start_h2: "Tri spôsoby, ako začať sťahovanie",
  start_paste_h3: "Vloženie odkazu",
  start_paste: "Skopírujte adresu kdekoľvek a Creelbox ju bude mať pripravenú, keď sa vrátite. Jedným kliknutím ju odošlete priamo do radu s vaším aktívnym profilom; ďalším kliknutím otvoríte výber formátu krok za krokom.",
  start_browse_h3: "Prehliadanie",
  start_browse: "**Preskúmať** je skutočný prehliadač s viacerými kartami zabudovaný priamo v aplikácii. Nájdite video bežným spôsobom, kliknite na **Stiahnuť**, kliknite pravým tlačidlom na akýkoľvek odkaz alebo zachyťte viacero streamov pomocou detektora stránky.",
  start_hotkey_h3: "Použitie klávesovej skratky",
  start_hotkey: "Stlačte globálnu skratku (`Ctrl+Shift+D` / `Cmd+Shift+D`) z akejkoľvek aplikácie a zaraďte do radu odkaz zo schránky bez prepínania okien, takže sťahovanie začne, zatiaľ čo vy pokračujete v čítaní.",
  screens_h2: "Štyri obrazovky",
  screen_url_h3: "URL",
  screen_url_subtitle: "Jednotlivé odkazy a dávky",
  screen_url: "Vložte jeden odkaz a Creelbox prečíta, čo sa tam skutočne nachádza — či ide o video, zoznam skladieb, kanál alebo živý prenos — a ponúkne vhodné možnosti. Vložte viacero odkazov naraz a duplikáty sa automaticky vyčistia.",
  screen_explore_h3: "Preskúmať",
  screen_explore_subtitle: "Vstavaný prehliadač naživo",
  screen_explore: "Skutočný prehliadač so živými kartami: opustite kartu a vráťte sa k nej, stále bude posunutá a prehrávaná. Prihláste sa tu raz, aby ste získali prístup k súkromným videám alebo videám pre členov bez nutnosti exportovať súbor cookie, navyše s detektorom streamov pre aktuálnu stránku.",
  screen_downloads_h3: "Downloads",
  screen_downloads_subtitle: "Rad a inšpektor",
  screen_downloads: "Všetko, čo prebieha alebo je dokončené, v tabuľke s možnosťou triedenia/vyhľadávania alebo v priestranných kartách. Filtrujte podľa stavu, typu alebo stránky; vykonávajte hromadné akcie na označených riadkoch; kontrolujte zapísané súbory, cesty a surové protokoly v bočnom paneli.",
  screen_profiles_h3: "Profily",
  screen_profiles_subtitle: "Uložené recepty na sťahovanie",
  screen_profiles: "Profil je uložená odpoveď na otázku <em>„ako by sa to malo stiahnuť?“</em> — rozlíšenie, kodek, titulky, SponsorBlock, priečinok a názov súboru. Pripnite si až 5 profilov do rýchleho panela URL alebo ich priraďte ku každej položke zoznamu skladieb.",
  more_screenshots_summary: "Ďalšie snímky obrazovky — Hromadné URL, editor profilov, prihlásenie v Preskúmať, 8K HDR, orezávanie a témy",
  shot_bulk_cap: "Riadky dávky hromadných URL",
  shot_editor_cap: "Editor profilov a tokeny názvov súborov",
  shot_explore_cap: "Bezpečnostné pokyny pre prihlásenie v Preskúmať",
  shot_8k_cap: "8K HDR a výber kodeku",
  shot_audio_cap: "Viacjazyčné zvukové stopy",
  shot_part_cap: "Posuvník rozsahu a klipy kapitol",
  shot_per_item_cap: "Prepísanie profilu pre jednotlivé položky zoznamu skladieb",
  shot_themes_cap: "Tmavé a svetlé témy",
  android_h2: "Creelbox pre Android",
  android_intro: "Natívna mobilná aplikácia pre **Android 8.0+ (64-bit: `arm64-v8a`, `x86_64`)** — vytvorená pomocou Capacitor, so vstavaným `yt-dlp` + QuickJS-ng, bezstratovým spájaním HD priamo v zariadení cez `MediaMuxer`, podporou ponuky Zdieľať (`Share → Creelbox`), vstavaným prehliadačom Preskúmať bez reklám s detekciou odkazov na stránke v reálnom čase, výberom priečinka na ukladanie SAF a sťahovaním na pozadí cez službu na popredí. 32-bitové zariadenia Android nie sú podporované.",
  android_shot_pull: "Sťahovanie a rýchle profily",
  android_shot_explore: "Preskúmať a živé zisťovanie",
  android_shot_downloads: "Sťahovania a živý priebeh",
  android_shot_profiles: "Vlastné profily",
  can_h2: "Čo dokáže stiahnuť",
  can_quality_h3: "Obraz a zvuk",
  can_quality_summary: "• Až **8K (4320p) / 4K HDR10** pri 60 fps alebo kompaktné 480p–720p<br/>• **Best picture (AV1 · VP9)** alebo **Smart TV (MP4 · H.264)**<br/>• Štandardne preskakuje YouTube streamy **AI-upscaled**<br/>• Kompatibilné stereo, **Surround / Dolby** zvuk a viacjazyčné stopy<br/>• **Audio only** (ponechané tak, ako je, alebo MP3, M4A, Opus, WAV, FLAC) a iba titulky",
  can_quality_1: "Až **8K (4320p)**, cez 4K UHD, 1440p, 1080p, 720p a nižšie",
  can_quality_2: "**60 fps a HDR10** ponechané tak, ako sú, nikdy sa neznižuje kvalita",
  can_quality_3: "**AV1, VP9 a H.264** — vyberte kodek alebo nechajte profil, aby uprednostnil jeden z nich",
  can_quality_4: "**Surround a Dolby** zvukové stopy, ak ich stránka ponúka",
  can_quality_5: "**Niekoľko zvukových jazykov** v jednom videu, zvolených pri každom sťahovaní",
  can_quality_6: "**Audio only**, ponechané tak, ako je, alebo prevedené na MP3, M4A, Opus, WAV alebo FLAC",
  can_pick_h3: "Výber obsahu",
  can_pick_summary: "• Jednotlivé videá, Mixy, zoznamy skladieb, kanály a živé prenosy<br/>• Výber rozsahov (napr. `1–10`), kapitol, presných orezov alebo konkrétnych stôp<br/>• **Priradenie rôznych profilov pre jednotlivé položky zoznamu skladieb**<br/>• **SponsorBlock** — označenie ako kapitoly alebo vystrihnutie 7 kategórií segmentov<br/>• Vloženie kapitol, metadát, obalu a `.m3u` zoznamov",
  can_pick_1: "**Časť videa** — potiahnite rozsah alebo vyberte kapitoly s presným rezom, keď potrebujete konkrétny snímok",
  can_pick_2: "**Zoznamy skladieb a kanály** — všetko, prvých N alebo tie, ktoré zaškrtnete",
  can_pick_3: "**Titulky** v akomkoľvek jazyku, ktorý stránka má, vložené alebo vedľa súboru, s automatickými titulkami, ak nie je k dispozícii nič iné",
  can_pick_4: "**SponsorBlock** segmenty označené ako kapitoly alebo vystrihnuté",
  can_pick_5: "**Miniatúry, kapitoly a metadáta** zapísané do súboru",
  can_where_h3: "Kam sa ukladá",
  can_where_summary: "• Globálny cieľ alebo prepísanie priečinka podľa profilu<br/>• Automatické podpriečinky pre profily a zoznamy skladieb so zoznamami `.m3u`<br/>• **14 tokenov názvov súborov** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• Použite `/` v šablónach na automatické triedenie do vnorených priečinkov<br/>• Jemné tempo požiadaviek a limity rýchlosti na zabránenie obmedzeniam rýchlosti",
  can_where_1: "Priečinok pre každý profil alebo jeden pre všetko",
  can_where_2: "Názvy súborov zo šablóny — názov, autor, dátum, rozlíšenie, index",
  can_where_3: "Zoznamy skladieb ponechané ako priečinky so zoznamom `.m3u` vedľa nich",
  can_where_4: "Niekoľko sťahovaní naraz, s limitom rýchlosti, ak si ho želáte",
  sites_h2: "Stránky",
  sites_line: "Creelbox sťahuje z **YouTube** a **2000+ ďalších video, audio a vysielacích stránok** — vrátane Vimeo, Twitch, SoundCloud, Bandcamp, Reddit, Dailymotion a PeerTube. Poháňané nástrojmi `yt-dlp` a `FFmpeg`, ktoré sa automaticky aktualizujú v aplikácii bez nutnosti nastavovania príkazového riadka.",
  dl_h2: "Inštalácia",
  dl_requirements: "**Požiadavky:** Windows 10/11 (x64) · macOS 13+ (Apple Silicon a Intel) · Linux x86_64 (AppImage, Flatpak alebo tar.gz) · Android 8.0+ (64-bitový APK) — nie je potrebný Python, FFmpeg ani nástroje CLI.",
  dl_oneline_note: "Inštalačný skript pre Linux nainštaluje zostavu `x86_64` do `~/.local/bin` a upozorní vás, ak `~/.local/bin` ešte nie je v premennej PATH.",
  dl_platform_col: "Platforma",
  dl_format_col: "Stiahnuť",
  dl_notes_col: "Poznámky",
  dl_win_package_note: "Štandardný inštalátor NSIS (`Setup.exe`), prenosná verzia (`.exe`, zdieľa `%APPDATA%\\creelbox`) alebo Scoop (`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`).",
  dl_mac_package_note: "Presuňte do `Applications` (Apple Silicon & Intel) alebo nainštalujte cez Homebrew cask.",
  dl_linux_package_note: "`x86_64` AppImage (`chmod +x`), balík Flatpak alebo prenosný archív `.tar.gz`.",
  dl_android_package_note: "64-bitové súbory APK pre Android 8.0+ (`arm64-v8a`, `x86_64` alebo 64-bitový `universal`) so vstavaným nástrojom na aktualizáciu; 32-bitový Android nie je podporovaný.",
  dl_cli_summary: "Príkazy Homebrew a inštalačného skriptu na jeden riadok",
  dl_grab: "Získať najnovšie vydanie",
  dl_win_first_h3: "Windows: prvé spustenie",
  dl_win_smartscreen_intro: "Creelbox zatiaľ nie je podpísaný certifikátom, takže Windows SmartScreen vás pri prvom spustení upozorní. Vyberte **Ďalšie informácie** a potom **Aj tak spustiť**. Kontrolné súčty zverejnené pri každom vydaní vám umožňujú overiť súbor pred jeho spustením.",
  dl_macos_first_h3: "macOS: prvé spustenie",
  dl_macos_first: "Cask v Homebrew sa o to postará za vás. Ak ste si `.dmg` stiahli priamo, macOS zablokuje prvé spustenie; otvorte **Nastavenia systému → Súkromie a bezpečnosť** a vyberte **Otvoriť aj tak**, alebo odstráňte príznak karantény:",
  dl_linux_first_h3: "Linux: prvé spustenie",
  dl_linux_first: "AppImage potrebuje oprávnenie na spustenie (`chmod +x`). Zostavy Flatpak a tar.gz fungujú hneď. Na Wayland používa Creelbox portál na dialógy súborov a globálne klávesové skratky (v prípade potreby skratku potvrďte alebo priraďte v nastaveniach klávesových skratiek pracovného prostredia); dešifrovanie súborov cookie prehliadača využíva systémovú službu Secret Service (`org.freedesktop.secrets`). Ak sa okno otvorí prázdne pre problém s ovládačom GPU, vytvorte v priečinku používateľských údajov súbor `argv.json` s obsahom `{\"disable-hardware-acceleration\": true}` a aplikáciu reštartujte.",
  shot_smartscreen_more_alt: "Windows SmartScreen so zvýraznenými Ďalšími informáciami",
  shot_smartscreen_run_alt: "Windows SmartScreen so zvýrazneným Aj tak spustiť",
  privacy_h2: "Súkromie",
  privacy_tip_title: "Dizajn zameraný na lokálne dáta.",
  privacy_tip_body: "Creelbox nemá žiadne používateľské účty, reklamy ani sledovanie. Vaše sťahovania, profily a relácie prehliadača Preskúmať zostávajú striktne na vašom vlastnom počítači.",
  privacy_1: "**Nič neodchádza bez opýtania.** Jediná sieťová prevádzka, ktorú Creelbox predvolene vytvára, smeruje na weby, ktoré zadáte, na GitHub kvôli vlastným aktualizáciám a nástrojom `yt-dlp` / `FFmpeg` a na jednu požiadavku na YouTube pri spustení na prípravu tokenov relácie.",
  privacy_2: "**Voliteľný anonymný heartbeat (štandardne vypnutý):** Ak je povolený v *Nastavenia → Správanie*, odosiela denný ping iba s verziou aplikácie, inštalačným kanálom, OS, jazykom, krajinou a stavom nastavenia nástroja — **nikdy nie ID, URL, názvy videí alebo názvy súborov**.",
  privacy_3: "**Prihlásenia zostávajú oddelené.** Relácie v sekcii Preskúmať sa uchovávajú v izolovanom profile prehliadača na disku; keď sťahujete z webu, na ktorom ste prihlásení, súbory cookie sa čítajú a kopírujú v tomto počítači, odosielajú sa iba na sťahovaný web a nikdy do aplikácie Creelbox.",
  privacy_4: "**Vaša knižnica sú obyčajné súbory.** Nastavenia, stav radu, prihlásenia v sekcii Preskúmať a stiahnuté nástroje sú uložené v priečinku používateľských údajov (`%APPDATA%\\creelbox` vo Windows vrátane prenosnej verzie/Scoop, `~/Library/Application Support/creelbox` v macOS, `${XDG_CONFIG_HOME:-~/.config}/creelbox` v Linuxe a `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox` vo Flatpak); odinštalovanie tento priečinok ponechá, pokiaľ sa nerozhodnete odstrániť ho. *Uložiť diagnostický súbor* pred zabalením denníkov odstráni vaše používateľské meno a cestu OS.",
  privacy_warn_title: "Upozornenie k účtu pri používaní súborov cookie / prihlásenia v Preskúmať:",
  privacy_warn_body: "Stránky ako YouTube môžu označiť — a niekedy obmedziť — účty, ktorých súbory cookie používajú nástroje na sťahovanie. Ak sa prihlásite v rámci Preskúmať kvôli súkromným videám alebo videám s vekovým obmedzením, ak je to možné, použite sekundárny účet.",
  faq_h2: "Otázky",
  faq_q1: "Musím si yt-dlp alebo FFmpeg nainštalovať sám?",
  faq_a1: "Nie. Creelbox si oba stiahne pri prvom spustení a yt-dlp udržiava aktuálny sám. FFmpeg sa nainštaluje raz a zostáva aj po aktualizáciách.",
  faq_q2: "Prečo prehliadač vo vnútri sťahovača?",
  faq_a2: "Pretože niektoré videá existujú iba pre účet, ktorý ich vidí, a pretože nájsť video je jednoduchšie ako kopírovať jeho adresu. Prihlásenie v rámci Preskúmať znamená, že Creelbox môže získať vaše súkromné videá, zoznamy Pozrieť neskôr a Páči sa mi bez toho, aby ste museli exportovať súbor cookie.",
  faq_q3: "Je druhý účet dobrý nápad?",
  faq_a3: "Pre YouTube áno. Intenzívne sťahovanie z jedného účtu môže naň upriamiť pozornosť. Creelbox z tohto dôvodu pri prvom použití navrhuje sekundárny účet a výber je na vás.",
  faq_q4: "Pokazí sa to, keď sa stránka zmení?",
  faq_a4: "Niekedy, nakrátko. yt-dlp je to, čo sa prispôsobuje, a Creelbox ho udržiava automaticky aktuálny, takže väčšina porúch sa opraví sama bez aktualizácie aplikácie.",
  faq_q5: "Prečo sa „Best picture“ (AV1 / VP9) niekedy neprehráva v QuickTime alebo na starších TV?",
  faq_a5: "AV1 a VP9 poskytujú najostrejšiu kvalitu pri najmenšej veľkosti súboru a prehrávajú sa čisto vo VLC, mpv a moderných prehliadačoch. Pre zaručenú kompatibilitu na starších TV, QuickTime alebo video editoroch vyberte akýkoľvek profil **Smart TV (MP4 · H.264)**.",
  faq_q6: "Môžem získať iba zvuk alebo sa vyhnúť limitom pri veľkých zoznamoch skladieb?",
  faq_a6: "Áno — extrahujte zvuk tak, ako je, alebo ho preveďte na MP3, M4A, Opus, WAV alebo FLAC s vloženým obalom a značkami. Pre veľké zoznamy skladieb ponechajte **Jemné sťahovanie** na *Vyvážené* alebo *Opatrné* v *Nastavenia → Sieť* a udržujte *Sťahovanie naraz* nízke (1–2).",
  faq_q7: "Koľkými jazykmi aplikácia hovorí?",
  faq_a7: "Rozhranie je preložené do {{LANG_COUNT}} jazykov a štandardne nasleduje váš systém.",
  faq_q8: "Je to legálne?",
  faq_a8: "Sťahovanie niečoho, na čo máte právo, je legálne. Sťahovanie niečoho, na čo právo nemáte, nie je, a žiadny nástroj to nezmení. Pozrite si podmienky nižšie.",
  trouble_h2: "Keď sa niečo pokazí",
  trouble_intro: "1. **Skontrolujte protokol riadku:** Na obrazovke *Downloads* vyberte zlyhanú položku a otvorte kartu **Protokoly** v pravom inšpektore, aby ste videli presnú správu nástroja.\n2. **Uložte diagnostický súbor:** Prejdite do *Nastavenia → Správanie → Uložiť diagnostiku* a zabaľte verzie a nedávne protokoly s odstránenou cestou k vášmu používateľskému priečinku.\n3. **Otvorte problém:** Priložte tento balík na [GitHub Issues](https://github.com/MFayizE/creelbox/issues), aby sme ho mohli rýchlo reprodukovať a opraviť.",
  trouble_terminal_summary: "Spustite z terminálu pre podrobné protokoly spustenia (<code>--enable-logging --v=1</code>)",
  trouble_logs_note: "K svojmu hláseniu problému priložte vygenerovaný súbor alebo výstup terminálu.",
  tech_h2: "Pod kapotou",
  tech_content: TECH_CONTENT,
  contrib_h2: "Prispievanie",
  contrib_line: "Hlásenia chýb, preklady ({{LANG_COUNT}} jazykov), vylepšenia UI a pull requesty sú vítané. Prečítajte si [`CONTRIBUTING.md`](CONTRIBUTING.md) pre konvenčné commity, fragmenty changelogu, pravidlá pre PR iba v angličtine a požadované kontroly, a [`AGENTS.md`](AGENTS.md) pre architektúru kódu.",
  tos_h2: "Podmienky používania &amp; Licencia",
  tos_note: "Creelbox je desktopový nástroj na všeobecné použitie pre osobné účely. To, čo s ním sťahujete a či na to máte právo, je na vašej zodpovednosti — vrátane podmienok stránok a autorského zákona v mieste, kde žijete. Nepoužívajte ho na kopírovanie alebo redistribúciu diel, na ktoré nemáte právo; autori nepreberajú žiadnu zodpovednosť za zneužitie.",
  license_h2: "Licencia",
  license_note: "Vydané pod licenciou [**GNU General Public License v3.0 or later (GPLv3)**](LICENSE) — bezplatné, s otvoreným zdrojovým kódom a navždy vaše. Creelbox začal ako fork projektu [Arroxy](https://github.com/Arroxy/Arroxy) od [Antonia Orionusa](https://github.com/antonio-orionus), ktorého autorské práva zostávajú v `LICENSE` a `THIRD_PARTY_NOTICES.txt`, ako to licencia vyžaduje; Creelbox nie je tento projekt, nenesie žiadnu z jeho značiek a nie je podporovaný ani schválený jeho autorom. Chyby patria do [tohto repozitára](https://github.com/MFayizE/creelbox/issues).",
  back_to_top: "↑ Späť na začiatok",
  footer_credit: "GPLv3 · Vytvoril <a href=\"https://github.com/MFayizE\">@MFayizE</a>",
};
