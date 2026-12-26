const TECH_CONTENT = `<details>
<summary><strong>Tehnoloogiapinu</strong></summary>

- **Electron** — platvormideülene töölauaraamistik
- **React 19** + **TypeScript** — kasutajaliides
- **Tailwind CSS v4** — stiilid
- **Zustand** — olekuhaldus
- **yt-dlp** + **ffmpeg** — allalaadimis- ja muksimismootor (tuuakse käitusajal: yt-dlp hoitakse ajakohasena, ffmpeg/ffprobe paigaldatakse üks kord ja säilivad uuenduste vahel)
- **Vite** + **electron-vite** — ehitustööriistad
- **Vitest** + **Playwright** — ühik- ja otspunktitestid

</details>

<details>
<summary><strong>Eeltingimused ja platvormi seadistus — kõik platvormid, Windows, macOS ja Linux</strong></summary>

### Kõik platvormid

| Tööriist | Versioon | Paigaldamine |
| --- | --- | --- |
| Git | mis tahes | [git-scm.com](https://git-scm.com) |
| Node.js | 24.21.0 | \`mise install\` või \`.node-version\` |
| Bun | 1.4.2 | \`mise install\` või \`package.json\` \`packageManager\` |

Soovitatav: paigaldage \`mise\` ja käivitage kloonitud kaustas \`mise install\`. Ilma miseta aktiveerige enne käsku \`bun run bootstrap\` käsitsi Node.js failist \`.node-version\` ja Bun failist \`package.json\`.

### Windows

\`\`\`powershell
powershell -c "irm bun.sh/install.ps1 | iex"
\`\`\`

Natiivseks ümberehitamiseks võivad olla vajalikud Visual Studio Build Tools (Desktop development with C++) ja Python.

### macOS

\`\`\`bash
brew install mise
xcode-select --install
\`\`\`

Pärast kloonimist käivitage kloonitud kaustas \`mise trust && mise install\`. Kui teie kest juba kasutab \`fnm\`, \`nvm\` või Homebrew Bunit, aktiveerige mise failis \`~/.zshrc\`, et Creelbox saaks Node.js 24.21.0 ja Bun 1.4.2:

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

### Kloonimine ja käivitamine

\`\`\`bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
\`\`\`

### Ehitamine ja pakendamine

\`\`\`bash
bun run build        # typecheck + compile
bun run dist         # package for current OS
bun run dist:win     # package Windows targets when run on a supported host
\`\`\`

> \`bun run bootstrap\` paigaldab sõltuvused, ehitab Electroni natiivmoodulid ümber, kontrollib Electroni, valmistab arenduseks ette manustatud ffmpeg/ffprobe ja paigaldab Playwrighti Chromiumi. Väljalaskeversioonid toovad yt-dlp, ffmpegi ja ffprobe’i puhtalt käitusajal teie rakenduse andmekausta — ükski neist ei tule paigaldajaga kaasa.`;

export const et = {
  icon_alt: "Creelboxi ikoon",
  hero_image_alt: "Creelbox: URL-i kuva allalaadimiseks valmis lingiga sisseehitatud brauseri kõrval.",
  hero_banner_line1: "Kleepige link,",
  hero_banner_line2: "või lihtsalt sirvige.",
  title: "**Universaalne videoallalaadija** YouTube’i ja enam kui 2000 muu saidi jaoks — koos sisseehitatud päris brauseriga.<br />Tasuta, avatud lähtekoodiga ja alatiseks teie oma süsteemides **Windows, macOS, Linux ja Android**.",
  tagline: "Reklaamideta. Kontodeta. Lisamüügita. Teie arvutist ei välju midagi peale allalaadimise enda.",
  read_in_label: "Loe keeles:",
  read_in_summary: "Lugege seda README-d {{LANG_COUNT}} keeles",
  badge_release_alt: "Väljalase",
  badge_build_alt: "Ehitus",
  badge_website_alt: "Veebileht",
  badge_platforms_alt: "Platvormid",
  badge_license_alt: "Litsents",
  badge_i18n_alt: "Keeled",
    cta_website: "Veebileht",
cta_latest: "↓ Paigaldage Creelbox",
  cta_screens: "Tutvuge vaadetega",
  cta_source: "Ehitage lähtekoodist",
  cta_issue: "Teatage veast",
  last_updated: "Viimati uuendatud: {{LAST_UPDATED}}.",
  toc_heading: "Sisukord",
  nav_start: "3 allalaadimisviisi",
  nav_screens: "4 vaadet",
  nav_can: "Mida see toob",
  nav_sites: "2000+ saiti",
  nav_install: "Paigaldamine",
  nav_privacy: "Privaatsus",
  nav_faq: "KKK",
  nav_tech: "Ehitamine",
  start_h2: "Kolm viisi allalaadimise alustamiseks",
  start_paste_h3: "Kleepige link",
  start_paste: "Kopeerige aadress ükskõik kust ja Creelboxis ootab see teid tagasi tulles ees. Üks klõps saadab selle aktiivse profiiliga otse järjekorda; teine avab samm-sammulise vorminguvalija.",
  start_browse_h3: "Sirvige selleni",
  start_browse: "**Avasta** on päris mitme vahekaardiga brauser otse rakenduse sees. Leidke video nii nagu tavaliselt, klõpsake **Laadi alla**, paremklõpsake mis tahes lingil või haarake lehetuvasti kaudu mitu voogu korraga.",
  start_hotkey_h3: "Kasutage kiirklahvi",
  start_hotkey: "Vajutage mis tahes rakenduses globaalset kiirklahvi (`Ctrl+Shift+D` / `Cmd+Shift+D`), et panna lõikelaual olev link järjekorda ilma aknaid vahetamata — nii algavad allalaadimised samal ajal, kui te edasi loete.",
  screens_h2: "Neli vaadet",
  screen_url_h3: "URL",
  screen_url_subtitle: "Üksiklingid ja partiid",
  screen_url: "Kleepige üks link ja Creelbox tuvastab, mis seal tegelikult on — üksik video, esitusloend, kanal või otseülekanne — ning pakub sobivaid valikuid. Kleepige mitu linki korraga ja duplikaadid eemaldatakse automaatselt.",
  screen_explore_h3: "Avasta",
  screen_explore_subtitle: "Sisseehitatud reaalajas brauser",
  screen_explore: "Päris brauser elavate vahekaartidega: lahkuge vahekaardilt ja naastes on see endiselt samas kohas keritud ja mängimas. Logige siin ühe korra sisse, et laadida alla privaatseid või liikmetele mõeldud videoid ilma küpsisefaili eksportimata, lisaks lehepõhine vootuvasti.",
  screen_downloads_h3: "Allalaadimised",
  screen_downloads_subtitle: "Järjekord ja üksikasjade paneel",
  screen_downloads: "Kõik käimasolevad ja lõpetatud allalaadimised sorditavas ja otsitavas tabelis või avarate kaartidena. Filtreerige oleku, tüübi või saidi järgi; tehke hulgitoiminguid märgitud ridadel; uurige külgpaneelis salvestatud faile, teid ja toorlogisid.",
  screen_profiles_h3: "Profiilid",
  screen_profiles_subtitle: "Salvestatud allalaadimisretseptid",
  screen_profiles: "Profiil on salvestatud vastus küsimusele <em>„kuidas see peaks alla laaditama?”</em> — eraldusvõime, koodek, subtiitrid, SponsorBlock, kaust ja failinimi. Kinnitage kuni 5 profiili URL-i kiirribale või määrake need esitusloendi üksuste kaupa.",
  more_screenshots_summary: "Rohkem ekraanipilte — Hulgi-URL-id, Profiiliredaktor, Avasta sisselogimine, 8K HDR, Kärpimine ja Kujundused",
  shot_bulk_cap: "Hulgi-URL-ide partiiread",
  shot_editor_cap: "Profiiliredaktor ja failinime sümbolid",
  shot_explore_cap: "Avasta sisselogimise ohutusjuhised",
  shot_8k_cap: "8K HDR ja koodeki valik",
  shot_audio_cap: "Mitmekeelsed helirajad",
  shot_part_cap: "Vahemikuliugur ja peatükiklipid",
  shot_per_item_cap: "Esitusloendi üksusepõhised profiilialistused",
  shot_themes_cap: "Tume ja hele kujundus",
  android_h2: "Creelbox Androidile",
  android_intro: "Natiivne mobiilikogemus operatsioonisüsteemile **Android 8.0+ (64-bitine: `arm64-v8a`, `x86_64`)** — loodud Capacitoriga, sisseehitatud `yt-dlp` + QuickJS-ng, kadudeta seadmesisene `MediaMuxer` HD-ühendamine, jagamislehe kaudu lisamine (`Share → Creelbox`), sisseehitatud reklaamivaba brauser Avasta reaalajas lehelinkide tuvastamisega, SAF salvestuskausta valija ja taustal esiplaani teenusega allalaadimised. 32-bitiseid Android-seadmeid ei toetata.",
  android_shot_pull: "Allalaadimine ja kiirprofiilid",
  android_shot_explore: "Avasta ja reaalajas tuvastus",
  android_shot_downloads: "Allalaadimised ja reaalajas edenemine",
  android_shot_profiles: "Kohandatud profiilid",
  can_h2: "Mida see suudab tuua",
  can_quality_h3: "Pilt ja heli",
  can_quality_summary: "• Kuni **8K (4320p) / 4K HDR10** kiirusel 60 fps või kompaktne 480p–720p<br/>• **Parim pilt (AV1 · VP9)** või **Nutiteler (MP4 · H.264)**<br/>• Jätab YouTube’i **tehisintellektiga skaleeritud** vood vaikimisi vahele<br/>• Ühilduv stereo, **Ruumiheli / Dolby** heli ja mitmekeelsed rajad<br/>• **Ainult heli** (muutmata kujul või MP3, M4A, Opus, WAV, FLAC) ja ainult subtiitrid",
  can_quality_1: "Kuni **8K (4320p)**, läbi 4K UHD, 1440p, 1080p, 720p ja madalamate",
  can_quality_2: "**60 fps ja HDR10** säilitatakse muutmata kujul, neid ei lamendata kunagi",
  can_quality_3: "**AV1, VP9 ja H.264** — valige koodek ise või laske profiilil ühte eelistada",
  can_quality_4: "**Ruumiheli ja Dolby** helirajad seal, kus sait neid pakub",
  can_quality_5: "**Mitu helikeelt** ühel videol, valitavad allalaadimise kohta",
  can_quality_6: "**Ainult heli**, säilitatud muutmata kujul või teisendatud MP3-, M4A-, Opus-, WAV- või FLAC-vormingusse",
  can_pick_h3: "Valimine, mida võtta",
  can_pick_summary: "• Üksikud videod, Mixid, esitusloendid, kanalid ja otseülekanded<br/>• Valige vahemikke (nt `1–10`), peatükke, kaadritäpseid lõikeid või konkreetseid radasid<br/>• **Määrake esitusloendi üksustele erinevad profiilid**<br/>• **SponsorBlock** — märkige peatükkidena või lõigake välja 7 lõigukategooriat<br/>• Manustage peatükid, metaandmed, kaanepilt ja `.m3u` esitusloendid",
  can_pick_1: "**Osa videost** — lohistage vahemikku või valige peatükid, vajadusel kaadritäpse lõikega",
  can_pick_2: "**Esitusloendid ja kanalid** — kõik, esimesed N või teie märgitud",
  can_pick_3: "**Subtiitrid** igas saidi pakutavas keeles, manustatuna või faili kõrval, koos automaatsete subtiitritega, kui muud pole",
  can_pick_4: "**SponsorBlocki** lõigud märgituna peatükkidena või välja lõigatuna",
  can_pick_5: "**Pisipildid, peatükid ja metaandmed** kirjutatuna faili sisse",
  can_where_h3: "Kuhu see läheb",
  can_where_summary: "• Globaalne sihtkoht või profiilipõhised kaustaalistused<br/>• Automaatsed profiili- ja esitusloendi alamkaustad koos `.m3u` loenditega<br/>• **14 failinime sümbolit** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• Kasutage mallides märki `/`, et sortida automaatselt pesastatud kaustadesse<br/>• Leebe päringutempo ja kiirusepiirangud piiramise vältimiseks",
  can_where_1: "Kaust iga profiili jaoks või üks kõige jaoks",
  can_where_2: "Failinimed mallist — pealkiri, üleslaadija, kuupäev, eraldusvõime, järjekorranumber",
  can_where_3: "Esitusloendid hoituna kaustadena, kõrval `.m3u` fail",
  can_where_4: "Mitu allalaadimist korraga, soovi korral kiirusepiiranguga",
  sites_h2: "Saidid",
  sites_line: "Creelbox laadib alla **YouTube’ist** ja **enam kui 2000 muust video-, heli- ja ülekandesaidist** — sealhulgas Vimeo, Twitch, SoundCloud, Bandcamp, Reddit, Dailymotion ja PeerTube. Töötab käitusajal hallatavate `yt-dlp` ja `FFmpeg` mootorite abil, mis uuenevad rakenduses automaatselt ilma käsureal seadistamata.",
  dl_h2: "Paigaldamine",
  dl_requirements: "**Nõuded:** Windows 10/11 (x64) · macOS 13+ (Apple Silicon ja Intel) · Linux x86_64 (AppImage, Flatpak või tar.gz) · Android 8.0+ (64-bitine APK) — Pythonit, FFmpegi ega käsureatööriistu pole vaja.",
  dl_oneline_note: "Linuxi paigaldusskript paigaldab `x86_64` järgu kausta `~/.local/bin` ja hoiatab, kui `~/.local/bin` ei ole veel Teie PATH-muutujas.",
  dl_platform_col: "Platvorm",
  dl_format_col: "Allalaadimine",
  dl_notes_col: "Märkused",
  dl_win_package_note: "Standardne NSIS-paigaldaja (`Setup.exe`), teisaldatav versioon (`.exe`, jagab kausta `%APPDATA%\\creelbox`) või Scoop (`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`).",
  dl_mac_package_note: "Lohistage kausta `Applications` (Apple Silicon ja Intel) või paigaldage Homebrew caski kaudu.",
  dl_linux_package_note: "`x86_64` AppImage (`chmod +x`), Flatpak-pakett või teisaldatav `.tar.gz` arhiiv.",
  dl_android_package_note: "Android 8.0+ 64-bitised APK-failid (`arm64-v8a`, `x86_64` või 64-bitine `universal`) rakendusesisese uuendajaga; 32-bitist Androidi ei toetata.",
  dl_cli_summary: "Homebrew ja üherealised kesta paigalduskäsud",
  dl_grab: "Hankige uusim väljalase",
  dl_win_first_h3: "Windows: esmakäivitus",
  dl_win_smartscreen_intro: "Creelbox pole veel koodiallkirjastatud, seega hoiatab Windows SmartScreen teid esimesel korral. Valige **Lisateave** ja seejärel **Käivita ikkagi**. Iga väljalaskega avaldatud kontrollsummad võimaldavad faili enne käivitamist kontrollida.",
  dl_macos_first_h3: "macOS: esmakäivitus",
  dl_macos_first: "Homebrew cask teeb selle Teie eest ära. Kui laadisite `.dmg` otse alla, blokeerib macOS esmakäivituse; avage **Süsteemisätted → Privaatsus ja turvalisus** ja valige **Ava ikkagi** või eemaldage karantiinimärgis:",
  dl_linux_first_h3: "Linux: esmakäivitus",
  dl_linux_first: "AppImage vajab käivitamisõigust (`chmod +x`). Flatpak- ja tar.gz-järgud käivituvad sellisena, nagu need on. Waylandis kasutab Creelbox failidialoogide ja globaalsete kiirklahvide jaoks portaali (vajadusel kinnitage või siduge otsetee oma töölaua Klaviatuuri otseteede sätetes); brauseriküpsiste dekrüpteerimine kasutab töölaua saladuste teenust (`org.freedesktop.secrets`). Kui aken avaneb GPU-draiveri probleemi tõttu tühjana, looge oma kasutajaandmete kausta fail `argv.json` sisuga `{\"disable-hardware-acceleration\": true}` ja taaskäivitage.",
  shot_smartscreen_more_alt: "Windows SmartScreen, kus on esile tõstetud Lisateave",
  shot_smartscreen_run_alt: "Windows SmartScreen, kus on esile tõstetud Käivita ikkagi",
  privacy_h2: "Privaatsus",
  privacy_tip_title: "Loodud kohalikuks kasutamiseks.",
  privacy_tip_body: "Creelboxis pole kasutajakontosid, reklaame ega jälgimist. Teie allalaadimised, profiilid ja Avasta brauseriseansid jäävad rangelt teie enda masinasse.",
  privacy_1: "**Miski ei lahku küsimata.** Ainus liiklus, mida Creelbox vaikimisi teeb, on saitidele, millele Te selle suunate, GitHubi omaenda uuenduste ja käitusaja `yt-dlp` / `FFmpeg` tööriistade jaoks ning käivitamisel üks päring YouTube'i seansitunnuste ettevalmistamiseks.",
  privacy_2: "**Valikuline anonüümne elusolekusignaal (vaikimisi väljas):** Kui see on lubatud jaotises *Sätted → Käitumine*, saadab see kord päevas signaali ainult rakenduse versiooni, paigalduskanali, operatsioonisüsteemi, keele, riigi ja mootori seadistuse seisundiga — **mitte kunagi ID-sid, URL-e, videopealkirju ega failinimesid**.",
  privacy_3: "**Sisselogimised jäävad eraldatuks.** Avasta seansid asuvad kettal eraldatud brauseriprofiilis; kui laadite alla saidilt, kuhu olete sisse logitud, loetakse ja kopeeritakse küpsised selles arvutis, saadetakse ainult allalaaditavale saidile ja neid ei saadeta kunagi Creelboxile.",
  privacy_4: "**Teie kogu koosneb tavalistest failidest.** Sätted, järjekorra olek, Avasta sisselogimised ja allalaaditud tööriistad asuvad Teie kasutajaandmete kaustas (`%APPDATA%\\creelbox` Windowsis, sh teisaldatav versioon ja Scoop, `~/Library/Application Support/creelbox` macOS-is, `${XDG_CONFIG_HOME:-~/.config}/creelbox` Linuxis ja `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox` Flatpakis); desinstallimine jätab selle kausta alles, kui Te ei vali selle kustutamist. *Salvesta diagnostikafail* eemaldab enne logide pakkimist Teie operatsioonisüsteemi kasutajanime ja tee.",
  privacy_warn_title: "Konto märkus küpsiste / Avasta sisselogimise kasutamisel:",
  privacy_warn_body: "Sellised saidid nagu YouTube võivad märgistada — ja vahel piirata — kontosid, mille küpsiseid allalaadimistööriistad kasutavad. Kui logite Avastas sisse privaatsete või vanusepiiranguga videote jaoks, kasutage võimaluse korral teisest kontot.",
  faq_h2: "Küsimused",
  faq_q1: "Kas pean yt-dlp või FFmpegi ise paigaldama?",
  faq_a1: "Ei. Creelbox hangib mõlemad esmakäivitusel ja hoiab yt-dlp-d ise ajakohasena. FFmpeg paigaldatakse üks kord ja säilib uuenduste vahel.",
  faq_q2: "Miks on allalaadija sees brauser?",
  faq_a2: "Sest mõned videod on nähtavad ainult kontole, millel on neile juurdepääs, ja sest video leidmine on lihtsam kui selle aadressi kopeerimine. Avastas sisselogimine tähendab, et Creelbox saab tuua teie enda privaatsed videod ning loendid Vaata hiljem ja Meeldinud videod ilma küpsisefaili eksportimata.",
  faq_q3: "Kas teisene konto on hea mõte?",
  faq_a3: "YouTube’i puhul jah. Suures mahus allalaadimine ühelt kontolt võib sellele tähelepanu tõmmata. Creelbox soovitab sel põhjusel esmakordsel kasutamisel teisest kontot, kuid valik on teie.",
  faq_q4: "Kas see läheb katki, kui mõni sait muutub?",
  faq_a4: "Vahel, lühidalt. Kohaneb yt-dlp ja Creelbox hoiab selle automaatselt ajakohasena, nii et enamik tõrkeid laheneb iseenesest ilma rakendust uuendamata.",
  faq_q5: "Miks ei mängi „Parim pilt“ (AV1 / VP9) mõnikord QuickTime’is või vanemates telerites?",
  faq_a5: "AV1 ja VP9 pakuvad suurima teravuse vähima failimahu juures ning mängivad sujuvalt VLC-s, mpv-s ja tänapäevastes brauserites. Garanteeritud ühilduvuse jaoks vanemates telerites, QuickTime’is või videoredaktorites valige mis tahes **Nutiteleri (MP4 · H.264)** profiil.",
  faq_q6: "Kas saan võtta ainult heli või vältida suurtes esitusloendites kiiruspiiranguid?",
  faq_a6: "Jah — eraldage heli muutmata kujul või teisendage see MP3-, M4A-, Opus-, WAV- või FLAC-vormingusse koos manustatud kaanepildi ja siltidega. Suurte esitusloendite jaoks hoidke jaotises *Sätted → Võrk* valik **Õrn allalaadimine** tasemel *Tasakaalustatud* või *Ettevaatlik* ning hoidke *Allalaadimisi korraga* madalana (1–2).",
  faq_q7: "Mitmes keeles rakendus räägib?",
  faq_a7: "Kasutajaliides on tõlgitud {{LANG_COUNT}} keelde ja järgib vaikimisi teie süsteemi keelt.",
  faq_q8: "Kas see on seaduslik?",
  faq_a8: "Mille omamiseks teil on õigus, selle allalaadimine on seaduslik. Milleks teil õigust pole, selle allalaadimine ei ole, ja ükski tööriist seda ei muuda. Vaadake tingimusi allpool.",
  trouble_h2: "Kui midagi läheb valesti",
  trouble_intro: "1. **Vaadake rea logi:** Valige kuval *Allalaadimised* ebaõnnestunud üksus ja avage parempoolses üksikasjade paneelis vahekaart **Logid**, et näha täpset mootori teadet.\n2. **Salvestage diagnostikafail:** Avage *Sätted → Käitumine → Salvesta diagnostikafail*, et pakkida kokku versioonid ja hiljutised logid ilma teie kasutajakausta teeta.\n3. **Avage probleemiaruanne:** Lisage see pakett lehel [GitHub Issues](https://github.com/MFayizE/creelbox/issues), et saaksime vea kiiresti taasesitada ja parandada.",
  trouble_terminal_summary: "Käivitage terminalist üksikasjalike käivituslogide jaoks (<code>--enable-logging --v=1</code>)",
  trouble_logs_note: "Lisage loodud fail või terminali väljund oma probleemiaruandele.",
  tech_h2: "Kapoti all",
  tech_content: TECH_CONTENT,
  contrib_h2: "Panustamine",
  contrib_line: "Veateated, tõlked ({{LANG_COUNT}} keelt), kasutajaliidese lihvimine ja tõmbepäringud on teretulnud. Lugege failist [`CONTRIBUTING.md`](CONTRIBUTING.md) tavapäraste commitide, muudatuste logi fragmentide, ainult inglise keeles PR-ide reeglite ja nõutavate kontrollide kohta ning failist [`AGENTS.md`](AGENTS.md) koodibaasi arhitektuuri kohta.",
  tos_h2: "Kasutustingimused ja litsents",
  tos_note: "Creelbox on üldotstarbeline töölauatööriist isiklikuks kasutamiseks. See, mida sellega alla laadite ja kas teil on selleks õigus, on teie enda vastutus — sealhulgas saidi tingimused ja teie elukoha autoriõiguse seadus. Ärge kasutage seda teoste kopeerimiseks või levitamiseks, milleks teil õigust pole; autorid ei võta väärkasutuse eest mingit vastutust.",
  license_h2: "Litsents",
  license_note: "Avaldatud litsentsi [**GNU General Public License v3.0 or later (GPLv3)**](LICENSE) all — tasuta, avatud lähtekoodiga ja teie oma. Creelbox sai alguse [Arroxy](https://github.com/Arroxy/Arroxy) (autor [Antonio Orionus](https://github.com/antonio-orionus)) haruna, mille autori autoriõiguse teated jäävad failidesse `LICENSE` ja `THIRD_PARTY_NOTICES.txt`, nagu see litsents nõuab; Creelbox ei ole see projekt, ei kanna selle brändingut ning selle autor ei ole seda kinnitanud ega toeta seda. Selle projekti vead kuuluvad [sellesse hoidlasse](https://github.com/MFayizE/creelbox/issues).",
  back_to_top: "↑ Tagasi üles",
  footer_credit: "GPLv3 · Loodud <a href=\"https://github.com/MFayizE\">@MFayizE</a> poolt",
};
