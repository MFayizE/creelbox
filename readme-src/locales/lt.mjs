const TECH_CONTENT = `<details>
<summary><strong>Technologijos</strong></summary>

- **Electron** — daugiaplatformis darbalaukio apvalkalas
- **React 19** + **TypeScript** — naudotojo sąsaja
- **Tailwind CSS v4** — stiliai
- **Zustand** — būsenos valdymas
- **yt-dlp** + **ffmpeg** — atsisiuntimo ir maišymo variklis (parsisiunčiami veikimo metu: yt-dlp nuolat atnaujinamas, o ffmpeg/ffprobe įdiegiami vieną kartą ir išlieka per naujinimus)
- **Vite** + **electron-vite** — kūrimo įrankiai
- **Vitest** + **Playwright** — vienetų ir visapusiški (end-to-end) testai

</details>

<details>
<summary><strong>Būtinosios sąlygos ir platformos sąranka – Visoms platformoms, Windows, macOS ir Linux</strong></summary>

### Visoms platformoms

| Įrankis | Versija | Diegimas |
| --- | --- | --- |
| Git | bet kuri | [git-scm.com](https://git-scm.com) |
| Node.js | 24.21.0 | \`mise install\` arba \`.node-version\` |
| Bun | 1.4.2 | \`mise install\` arba \`package.json\` \`packageManager\` |

Rekomenduojama: įdiekite \`mise\`, tada saugykloje paleiskite \`mise install\`. Be mise prieš \`bun run bootstrap\` rankiniu būdu aktyvuokite Node.js iš \`.node-version\` ir Bun iš \`package.json\`.

### Windows

\`\`\`powershell
powershell -c "irm bun.sh/install.ps1 | iex"
\`\`\`

Perkuriant gimtąsias priklausomybes gali prireikti Visual Studio Build Tools (Desktop development with C++) ir Python.

### macOS

\`\`\`bash
brew install mise
xcode-select --install
\`\`\`

Nuklonavę saugyklą, joje paleiskite \`mise trust && mise install\`. Jei jūsų apvalkalas jau naudoja \`fnm\`, \`nvm\` arba Homebrew Bun, aktyvuokite mise faile \`~/.zshrc\`, kad Creelbox gautų Node.js 24.21.0 ir Bun 1.4.2:

\`\`\`bash
printf '\\n# mise\\nif command -v mise >/dev/null 2>&1; then\\n  eval "$(mise activate zsh)"\\nfi\\n' >> ~/.zshrc
exec zsh
\`\`\`

### Linux (Ubuntu / Debian)

\`\`\`bash
curl -fsSL https://bun.sh/install | bash

# Kūrimo ir Electron vykdymo priklausomybės
sudo apt install -y build-essential python3 tar libgtk-3-0 libnss3 libasound2t64

# Tik E2E testams (Electron reikia ekrano)
sudo apt install -y xvfb
\`\`\`

</details>

### Klonavimas ir paleidimas

\`\`\`bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
\`\`\`

### Kompiliavimas ir pakavimas

\`\`\`bash
bun run build        # tipų tikrinimas + kompiliavimas
bun run dist         # paketas dabartinei OS
bun run dist:win     # Windows paketai palaikomame kompiuteryje
\`\`\`

> \`bun run bootstrap\` įdiegia priklausomybes, perkuria Electron gimtuosius modulius, patikrina Electron, paruošia integruotus ffmpeg/ffprobe kūrimui ir įdiegia Playwright Chromium. Išleidžiamosios versijos yt-dlp, ffmpeg ir ffprobe tvarkingai parsisiunčia veikimo metu į jūsų programos duomenų aplanką – nė vienas jų nėra įtrauktas į diegimo programą.`;

export const lt = {
  icon_alt: "Creelbox piktograma",
  hero_image_alt: "Creelbox: URL ekranas su paruošta atsisiųsti nuoroda šalia integruotos naršyklės.",
  hero_banner_line1: "Įklijuokite nuorodą,",
  hero_banner_line2: "arba tiesiog naršykite.",
  title: "**Universali vaizdo įrašų atsisiuntimo programa**, skirta YouTube ir daugiau nei 2000 kitų svetainių – su integruota tikra naršykle.<br />Nemokama, atvirojo kodo ir visada jūsų – **Windows, macOS, Linux ir Android** sistemose.",
  tagline: "Jokių reklamų. Jokių paskyrų. Jokių mokamų pasiūlymų. Niekas nepalieka jūsų kompiuterio, išskyrus patį atsisiuntimą.",
  read_in_label: "Skaityti kalba:",
  read_in_summary: "Skaitykite šį README {{LANG_COUNT}} kalbomis",
  badge_release_alt: "Laida",
  badge_build_alt: "Kūrinys",
  badge_website_alt: "Svetainė",
  badge_platforms_alt: "Platformos",
  badge_license_alt: "Licencija",
  badge_i18n_alt: "Kalbos",
    cta_website: "Svetainė",
cta_latest: "↓ Įdiegti Creelbox",
  cta_screens: "Apžiūrėti ekranus",
  cta_source: "Kurti iš šaltinio kodo",
  cta_issue: "Pranešti apie problemą",
  last_updated: "Paskutinį kartą atnaujinta: {{LAST_UPDATED}}.",
  toc_heading: "Turinys",
  nav_start: "3 būdai atsisiųsti",
  nav_screens: "4 ekranai",
  nav_can: "Ką atsisiunčia",
  nav_sites: "2000+ svetainių",
  nav_install: "Diegimas",
  nav_privacy: "Privatumas",
  nav_faq: "DUK",
  nav_tech: "Kūrimas",
  start_h2: "Trys būdai pradėti atsisiuntimą",
  start_paste_h3: "Įklijuokite nuorodą",
  start_paste: "Nukopijuokite adresą bet kur ir grįžus Creelbox jau lauks su juo. Vienas spustelėjimas nusiunčia jį tiesiai į eilę su jūsų aktyviu profiliu; dar vienas atveria žingsnis po žingsnio formatų parinkiklį.",
  start_browse_h3: "Naršykite iki jo",
  start_browse: "**Naršymas** yra tikra kelių skirtukų naršyklė, integruota tiesiai į programą. Raskite vaizdo įrašą taip, kaip įpratę, spustelėkite **Atsisiųsti**, spustelėkite dešiniuoju pelės mygtuku bet kurią nuorodą arba paimkite kelis srautus naudodami puslapio detektorių.",
  start_hotkey_h3: "Naudokite spartųjį klavišą",
  start_hotkey: "Paspauskite visuotinį spartųjį klavišą (`Ctrl+Shift+D` / `Cmd+Shift+D`) bet kurioje programoje, kad įtrauktumėte iškarpinėje esančią nuorodą į eilę neperjungdami langų – taip atsisiuntimai prasidės, kol jūs toliau skaitote.",
  screens_h2: "Keturi ekranai",
  screen_url_h3: "URL",
  screen_url_subtitle: "Pavienės nuorodos ir paketai",
  screen_url: "Įklijuokite vieną nuorodą ir Creelbox nuskaitys, kas joje iš tikrųjų yra – pavienis vaizdo įrašas, grojaraštis, kanalas ar tiesioginė transliacija – bei pasiūlys tinkamus pasirinkimus. Įklijavus kelias nuorodas iš karto, pasikartojimai pašalinami automatiškai.",
  screen_explore_h3: "Naršymas",
  screen_explore_subtitle: "Integruota gyva naršyklė",
  screen_explore: "Tikra naršyklė su gyvais skirtukais: išeikite iš skirtuko ir grįžę rasite jį toje pačioje slinkties vietoje bei tebe grojantį. Prisijunkite čia vieną kartą, kad atsisiųstumėte privačius ar narių vaizdo įrašus be slapukų failo eksportavimo, be to, čia yra dabartinio puslapio srautų detektorius.",
  screen_downloads_h3: "Atsisiuntimai",
  screen_downloads_subtitle: "Eilė ir inspektorius",
  screen_downloads: "Viskas, kas vyksta ir jau baigta, kaip rikiuojama bei ieškoma lentelė arba erdvios kortelės. Filtruokite pagal būseną, tipą ar svetainę; atlikite grupinius veiksmus su pažymėtomis eilutėmis; peržiūrėkite įrašytus failus, kelius ir neapdorotus žurnalus šoniniame skydelyje.",
  screen_profiles_h3: "Profiliai",
  screen_profiles_subtitle: "Išsaugoti atsisiuntimo receptai",
  screen_profiles: "Profilis yra išsaugotas atsakymas į klausimą <em>„kaip tai turėtų būti atsisiųsta?“</em> – skiriamoji geba, kodekas, subtitrai, SponsorBlock, aplankas ir failo pavadinimas. Prisekite iki 5 prie URL sparčiosios juostos arba priskirkite kiekvienam grojaraščio elementui.",
  more_screenshots_summary: "Daugiau ekrano nuotraukų – Kelios nuorodos, Profilių rengyklė, Naršymo prisijungimas, 8K HDR, Apkarpymas ir Temos",
  shot_bulk_cap: "Kelių URL paketo eilutės",
  shot_editor_cap: "Profilių rengyklė ir failų pavadinimų žymės",
  shot_explore_cap: "Naršymo prisijungimo saugos patarimai",
  shot_8k_cap: "8K HDR ir kodeko pasirinkimas",
  shot_audio_cap: "Kelių kalbų garso takeliai",
  shot_part_cap: "Intervalo slankiklis ir skyrių klipai",
  shot_per_item_cap: "Atskiri grojaraščio elementų profiliai",
  shot_themes_cap: "Tamsioji ir šviesioji temos",
  android_h2: "„Creelbox“, skirta „Android“",
  android_intro: "Savoji mobilioji patirtis **Android 8.0+ (64 bitų: `arm64-v8a`, `x86_64`)** — sukurta su Capacitor, integruotu `yt-dlp` + QuickJS-ng, nenuostolingu `MediaMuxer` HD sujungimu įrenginyje, bendrinimo meniu priėmimu (`Share → Creelbox`), integruota Naršymas naršykle be reklamų su tiesioginiu puslapio nuorodų aptikimu, SAF įrašymo aplanko pasirinkimu ir foniniais atsisiuntimais per priekinio plano paslaugą. 32 bitų Android įrenginiai nepalaikomi.",
  android_shot_pull: "Atsisiuntimas ir spartieji profiliai",
  android_shot_explore: "Naršymas ir tiesioginis aptikimas",
  android_shot_downloads: "Atsisiuntimai ir tiesioginė eiga",
  android_shot_profiles: "Pasirinktiniai profiliai",
  can_h2: "Ką programa gali atsisiųsti",
  can_quality_h3: "Vaizdas ir garsas",
  can_quality_summary: "• Iki **8K (4320p) / 4K HDR10** esant 60 kadr./s arba kompaktiški 480p–720p<br/>• **Geriausias vaizdas (AV1 · VP9)** arba **Smart TV (MP4 · H.264)**<br/>• Pagal numatytuosius parametrus praleidžia YouTube **DI išdidintus** srautus<br/>• Suderinamas stereo, **erdvinis / Dolby** garsas ir kelių kalbų takeliai<br/>• **Tik garsas** (paliekamas toks, koks yra, arba MP3, M4A, Opus, WAV, FLAC) ir tik subtitrai",
  can_quality_1: "Iki **8K (4320p)**, per 4K UHD, 1440p, 1080p, 720p ir žemiau",
  can_quality_2: "**60 kadr./s ir HDR10** išsaugomi tokie, kokie yra, niekada nesupaprastinami",
  can_quality_3: "**AV1, VP9 ir H.264** – pasirinkite kodeką arba leiskite profiliui teikti pirmenybę vienam iš jų",
  can_quality_4: "**Erdvinio ir Dolby** garso takeliai ten, kur svetainė juos siūlo",
  can_quality_5: "**Kelios garso kalbos** viename vaizdo įraše, pasirenkamos kiekvienam atsisiuntimui",
  can_quality_6: "**Tik garsas**, paliekamas toks, koks yra, arba konvertuojamas į MP3, M4A, Opus, WAV ar FLAC",
  can_pick_h3: "Pasirinkimas, ką paimti",
  can_pick_summary: "• Pavieniai vaizdo įrašai, Mix, grojaraščiai, kanalai ir tiesioginės transliacijos<br/>• Pasirinkite intervalus (pvz., `1–10`), skyrius, tikslius kadrų pjūvius ar konkrečius takelius<br/>• **Priskirkite skirtingus profilius kiekvienam grojaraščio elementui**<br/>• **SponsorBlock** – pažymėkite kaip skyrius arba iškirpkite 7 segmentų kategorijas<br/>• Įterpkite skyrius, metaduomenis, viršelį ir `.m3u` grojaraščius",
  can_pick_1: "**Vaizdo įrašo dalis** – slinkite intervalą arba pasirinkite skyrius, su tiksliu pjūviu, kai reikia konkretaus kadro",
  can_pick_2: "**Grojaraščiai ir kanalai** – viskas, pirmieji N arba tik pažymėti",
  can_pick_3: "**Subtitrai** bet kuria svetainėje esančia kalba, įterpti arba šalia failo, su automatiniais subtitrais, kai nėra kitų",
  can_pick_4: "**SponsorBlock** segmentai, pažymėti kaip skyriai arba iškirpti",
  can_pick_5: "**Miniatiūros, skyriai ir metaduomenys**, įrašyti į failą",
  can_where_h3: "Kur viskas patenka",
  can_where_summary: "• Bendroji paskirtis arba atskiro profilio aplankų pakeitimai<br/>• Automatiniai profilio ir grojaraščio poaplankiai su `.m3u` sąrašais<br/>• **14 failo pavadinimo žymių** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• Naudokite `/` šablonuose, kad automatiškai rūšiuotumėte į įdėtus aplankus<br/>• Švelnus užklausų tempas ir greičio ribos, kad išvengtumėte ribojimų",
  can_where_1: "Aplankas kiekvienam profiliui arba vienas viskam",
  can_where_2: "Failų pavadinimai iš šablono – pavadinimas, įkėlėjas, data, skiriamoji geba, indeksas",
  can_where_3: "Grojaraščiai laikomi aplankuose su `.m3u` failu šalia jų",
  can_where_4: "Keli atsisiuntimai vienu metu, su greičio riba, jei jos norite",
  sites_h2: "Svetainės",
  sites_line: "Creelbox atsisiunčia iš **YouTube** ir **daugiau nei 2000 kitų vaizdo, garso bei transliacijų svetainių** – įskaitant Vimeo, Twitch, SoundCloud, Bandcamp, Reddit, Dailymotion ir PeerTube. Veikia naudodama vykdymo metu valdomus `yt-dlp` ir `FFmpeg` variklius, kurie atnaujinami automatiškai pačioje programoje be jokio komandinės eilutės derinimo.",
  dl_h2: "Diegimas",
  dl_requirements: "**Reikalavimai:** Windows 10/11 (x64) · macOS 13+ (Apple Silicon ir Intel) · Linux x86_64 (AppImage, Flatpak arba tar.gz) · Android 8.0+ (64 bitų APK) — nereikia Python, FFmpeg ar CLI įrankių.",
  dl_oneline_note: "Linux diegimo scenarijus įdiegia `x86_64` versiją į `~/.local/bin` ir įspėja, jei `~/.local/bin` dar nėra Jūsų PATH.",
  dl_platform_col: "Platforma",
  dl_format_col: "Atsisiųsti",
  dl_notes_col: "Pastabos",
  dl_win_package_note: "Standartinis NSIS diegiklis (`Setup.exe`), nešiojama versija (`.exe`, bendrina `%APPDATA%\\creelbox`) arba Scoop (`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`).",
  dl_mac_package_note: "Nuvilkite į `Applications` (Apple Silicon ir Intel) arba įdiekite per Homebrew cask.",
  dl_linux_package_note: "`x86_64` AppImage (`chmod +x`), Flatpak paketas arba nešiojamas `.tar.gz` archyvas.",
  dl_android_package_note: "Android 8.0+ 64 bitų APK (`arm64-v8a`, `x86_64` arba 64 bitų `universal`) su programėlės vidiniu atnaujinimu; 32 bitų Android nepalaikomas.",
  dl_cli_summary: "Homebrew ir vienos eilutės apvalkalo diegimo komandos",
  dl_grab: "Gauti naujausią laidą",
  dl_win_first_h3: "Windows: pirmasis paleidimas",
  dl_win_smartscreen_intro: "Creelbox dar nėra pasirašyta kodo parašu, todėl pirmą kartą Windows SmartScreen parodys įspėjimą. Pasirinkite **Daugiau informacijos**, tada **Vis tiek vykdyti**. Su kiekviena laida skelbiamos kontrolinės sumos leidžia patikrinti failą prieš jį paleidžiant.",
  dl_macos_first_h3: "macOS: pirmasis paleidimas",
  dl_macos_first: "Homebrew cask tuo pasirūpina už Jus. Jei atsisiuntėte `.dmg` tiesiogiai, macOS užblokuos pirmąjį paleidimą; atverkite **Sistemos parametrai → Privatumas ir sauga** ir pasirinkite **Vis tiek atidaryti**, arba pašalinkite karantino žymę:",
  dl_linux_first_h3: "Linux: pirmasis paleidimas",
  dl_linux_first: "AppImage reikia paleidimo leidimo (`chmod +x`). Flatpak ir tar.gz versijos veikia iškart. Wayland aplinkoje Creelbox naudoja portalą failų dialogams ir visuotiniams spartiesiems klavišams (jei reikia, patvirtinkite arba priskirkite spartųjį klavišą darbalaukio sparčiųjų klavišų parametruose); naršyklės slapukų iššifravimui naudojama darbalaukio Secret Service (`org.freedesktop.secrets`). Jei dėl GPU tvarkyklės problemos langas atsidaro tuščias, sukurkite `argv.json` savo naudotojo duomenų aplanke su `{\"disable-hardware-acceleration\": true}` ir paleiskite iš naujo.",
  shot_smartscreen_more_alt: "Windows SmartScreen langas su paryškinta nuoroda „Daugiau informacijos“",
  shot_smartscreen_run_alt: "Windows SmartScreen langas su paryškintu mygtuku „Vis tiek vykdyti“",
  privacy_h2: "Privatumas",
  privacy_tip_title: "Sukurta taip, kad viskas liktų jūsų kompiuteryje.",
  privacy_tip_body: "Creelbox neturi naudotojų paskyrų, reklamų ir sekimo. Jūsų atsisiuntimai, profiliai ir Naršymo sesijos lieka tik jūsų pačių kompiuteryje.",
  privacy_1: "**Niekas neišsiunčiama neatsiklausus.** Vienintelis srautas, kurį Creelbox siunčia pagal numatytuosius parametrus, yra į Jūsų nurodytas svetaines, į GitHub savo atnaujinimams ir vykdymo laiko `yt-dlp` / `FFmpeg` įrankiams, bei viena užklausa į YouTube paleidimo metu sesijos žetonams paruošti.",
  privacy_2: "**Pasirenkamas anoniminis veikimo signalas (pagal numatytuosius parametrus išjungtas):** jei įjungta skiltyje *Parametrai → Elgesys*, kartą per dieną išsiunčia signalą tik su programos versija, diegimo kanalu, OS, kalba, šalimi ir variklio sąrankos būsena – **jokių ID, URL, vaizdo įrašų pavadinimų ar failų pavadinimų**.",
  privacy_3: "**Prisijungimai lieka atskirti.** Sesijos skiltyje Naršymas saugomos izoliuotame naršyklės profilyje diske; kai atsisiunčiate iš svetainės, prie kurios esate prisijungę, slapukai nuskaitomi ir nukopijuojami šiame kompiuteryje, siunčiami tik į atsisiunčiamą svetainę ir niekada nesiunčiami į Creelbox.",
  privacy_4: "**Jūsų biblioteka yra paprasti failai.** Parametrai, eilės būsena, Naršymas prisijungimai ir atsisiųsti įrankiai saugomi Jūsų naudotojo duomenų aplanke (`%APPDATA%\\creelbox` Windows sistemoje įskaitant nešiojamą/Scoop, `~/Library/Application Support/creelbox` macOS, `${XDG_CONFIG_HOME:-~/.config}/creelbox` Linux ir `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox` Flatpak); pašalinus programą šis aplankas paliekamas, nebent pasirenkate jį ištrinti. *Įrašyti diagnostikos failą* prieš supakuodamas žurnalus pašalina Jūsų OS naudotojo vardą ir kelią.",
  privacy_warn_title: "Pranešimas apie paskyrą naudojant Slapukus / prisijungimą per Naršymą:",
  privacy_warn_body: "Tokios svetainės kaip YouTube gali pažymėti – o kartais ir apriboti – paskyras, kurių slapukus naudoja atsisiuntimo įrankiai. Jei prisijungiate Naršyme dėl privačių ar amžiaus ribojimų turinčių vaizdo įrašų, kai tik įmanoma, naudokite antrinę paskyrą.",
  faq_h2: "Klausimai",
  faq_q1: "Ar man reikia pačiam įdiegti yt-dlp arba FFmpeg?",
  faq_a1: "Ne. Creelbox pirmą kartą paleidus atsisiunčia abu ir pati rūpinasi, kad yt-dlp būtų naujausias. FFmpeg įdiegiamas vieną kartą ir išlieka per naujinimus.",
  faq_q2: "Kam naršyklė atsisiuntimo programoje?",
  faq_a2: "Nes kai kurie vaizdo įrašai prieinami tik juos matančiai paskyrai ir todėl, kad rasti vaizdo įrašą yra lengviau, nei kopijuoti jo adresą. Prisijungus Naršyme, Creelbox gali atsisiųsti jūsų privačius vaizdo įrašus, „Žiūrėti vėliau“ ir „Patikę vaizdo įrašai“ sąrašus be slapukų failo eksportavimo.",
  faq_q3: "Ar verta naudoti antrą paskyrą?",
  faq_a3: "Naudojant YouTube – taip. Intensyvus atsisiuntimas iš vienos paskyros gali atkreipti į ją dėmesį. Dėl to Creelbox pirmą kartą naudojant pasiūlo antrinę paskyrą, o sprendimas lieka jūsų.",
  faq_q4: "Ar programa nustos veikti svetainei kažką pakeitus?",
  faq_a4: "Kartais, trumpam. Būtent yt-dlp prisitaiko prie pokyčių, o Creelbox jį atnaujina automatiškai, todėl dauguma trikdžių išsisprendžia patys be programos naujinimo.",
  faq_q5: "Kodėl „Geriausias vaizdas“ (AV1 / VP9) kartais neveikia QuickTime ar senesniuose televizoriuose?",
  faq_a5: "AV1 ir VP9 užtikrina ryškiausią kokybę esant mažiausiam failo dydžiui ir sklandžiai veikia VLC, mpv bei šiuolaikinėse naršyklėse. Kad būtų garantuotas suderinamumas senesniuose televizoriuose, QuickTime ar vaizdo rengyklėse, pasirinkite bet kurį **Smart TV (MP4 · H.264)** profilį.",
  faq_q6: "Ar galiu paimti tik garsą arba išvengti užklausų ribojimo dideliuose grojaraščiuose?",
  faq_a6: "Taip – išgaukite garsą tokį, koks yra, arba konvertuokite į MP3, M4A, Opus, WAV ar FLAC su įterptu viršeliu ir žymėmis. Dideliems grojaraščiams nustatykite **Švelnūs atsisiuntimai** į *Subalansuota* arba *Atsargi* skiltyje *Parametrai → Tinklas* ir laikykite *Atsisiuntimų vienu metu* skaičių mažą (1–2).",
  faq_q7: "Keliomis kalbomis kalba programa?",
  faq_a7: "Sąsaja išversta į {{LANG_COUNT}} kalbų ir pagal numatytuosius parametrus seka jūsų sistemos kalbą.",
  faq_q8: "Ar tai legalu?",
  faq_a8: "Atsisiųsti tai, ką turite teisę turėti, yra legalu. Atsisiųsti tai, ko neturite teisės – ne, ir joks įrankis to nepakeičia. Žr. sąlygas žemiau.",
  trouble_h2: "Kai kažkas nepavyksta",
  trouble_intro: "1. **Patikrinkite eilutės žurnalą:** *Atsisiuntimai* ekrane pasirinkite nepavykusį elementą ir dešiniajame inspektoriuje atverkite skirtuką **Žurnalai**, kad pamatytumėte tikslų variklio pranešimą.\n2. **Įrašykite diagnostikos failą:** eikite į *Parametrai → Elgesys → Įrašyti diagnostikos failą*, kad supakuotumėte versijas ir naujausius žurnalus be jūsų naudotojo aplanko kelio.\n3. **Praneškite apie problemą:** prisekite tą failą [GitHub Issues](https://github.com/MFayizE/creelbox/issues), kad galėtume greitai atkartoti ir ištaisyti.",
  trouble_terminal_summary: "Paleiskite iš terminalo, kad matytumėte išsamius paleidimo žurnalus (<code>--enable-logging --v=1</code>)",
  trouble_logs_note: "Prisekite sugeneruotą failą arba terminalo išvestį prie savo pranešimo apie problemą.",
  tech_h2: "Po gaubtu",
  tech_content: TECH_CONTENT,
  contrib_h2: "Prisidėjimas",
  contrib_line: "Laukiami pranešimai apie klaidas, vertimai ({{LANG_COUNT}} kalbos), sąsajos patobulinimai ir pull request'ai. Perskaitykite [`CONTRIBUTING.md`](CONTRIBUTING.md) dėl įprastinių įsipareigojimų (conventional commits), pakeitimų žurnalo fragmentų, tik anglų kalbos PR taisyklių ir privalomų patikrų, o [`AGENTS.md`](AGENTS.md) – dėl kodo bazės architektūros.",
  tos_h2: "Naudojimo sąlygos ir licencija",
  tos_note: "Creelbox yra bendrosios paskirties darbalaukio įrankis asmeniniam naudojimui. Ką su juo atsisiunčiate ir ar turite teisę tai turėti, atsakote jūs patys – įskaitant svetainių sąlygas ir jūsų gyvenamojoje vietoje galiojančius autorių teisių įstatymus. Nenaudokite jo kūriniams, kurių neturite teisės kopijuoti ar platinti; autoriai neprisiima jokios atsakomybės už netinkamą naudojimą.",
  license_h2: "Licencija",
  license_note: "Išleista pagal [**GNU General Public License v3.0 or later (GPLv3)**](LICENSE) – nemokama, atvirojo kodo ir visada jūsų. Creelbox prasidėjo kaip [Antonio Orionus](https://github.com/antonio-orionus) sukurto projekto [Arroxy](https://github.com/Arroxy/Arroxy) atšaka, kurio autorių teisių pranešimai lieka failuose `LICENSE` ir `THIRD_PARTY_NOTICES.txt`, kaip reikalauja ši licencija; Creelbox nėra tas projektas, nenaudoja jokios jo prekės ženklo tapatybės ir nėra jo autoriaus nei patvirtinta, nei palaikoma. Šios programos klaidas praneškite [šioje saugykloje](https://github.com/MFayizE/creelbox/issues).",
  back_to_top: "↑ Grįžti į viršų",
  footer_credit: "GPLv3 · Sukūrė <a href=\"https://github.com/MFayizE\">@MFayizE</a>",
};
