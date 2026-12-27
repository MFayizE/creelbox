const TECH_CONTENT = `<details>
<summary><strong>Kuusaa teeknoolojii</strong></summary>

- **Electron** — sheelii deeskitooppii pilaatfoormii-qaxxaamuraa
- **React 19** + **TypeScript** — UI
- **Tailwind CSS v4** — bifa kennuu
- **Zustand** — bulchiinsa haalaa
- **yt-dlp** + **ffmpeg** — injinii buusuu fi walitti makuu (yeroo hojiitti fudhatamu: yt-dlp haaraa ta'ee eegama, ffmpeg/ffprobe altokko fe'amee haaromsa keessa ni tura)
- **Vite** + **electron-vite** — meeshaalee ijaarsaa
- **Vitest** + **Playwright** — qormaata yuunitii fi xumuraa-hanga-xumuraa

</details>

<details>
<summary><strong>Ulaagaalee duraa &amp; qindaa'ina pilaatfoormii — Pilaatfoormota hunda, Windows, macOS &amp; Linux</strong></summary>

### Pilaatfoormota hunda

| Meeshaa | Vershinii | Fe'umsa |
| --- | --- | --- |
| Git | kamiyyuu | [git-scm.com](https://git-scm.com) |
| Node.js | 24.21.0 | \`mise install\` yookaan \`.node-version\` |
| Bun | 1.4.2 | \`mise install\` yookaan \`package.json\` \`packageManager\` |

Kan gorfamu: \`mise\` fe'i, sana booda cheekaawutii keessatti \`mise install\` hojjedhu. Mise malee, \`bun run bootstrap\` dura Node.js \`.node-version\` irraa fi Bun \`package.json\` irraa harkaan kakaasi.

### Windows

\`\`\`powershell
powershell -c "irm bun.sh/install.ps1 | iex"
\`\`\`

Ijaarsa deebii dhalootaaf Visual Studio Build Tools (Desktop development with C++) fi Python barbaachisuu danda'u.

### macOS

\`\`\`bash
brew install mise
xcode-select --install
\`\`\`

Erga clone gootee booda cheekaawutii irraa \`mise trust && mise install\` hojjedhu. Yoo sheeliin kee duraan \`fnm\`, \`nvm\`, yookaan Homebrew Bun fayyadama ta'e, Creelbox Node.js 24.21.0 fi Bun 1.4.2 akka argatuuf \`~/.zshrc\` keessatti mise kakaasi:

\`\`\`bash
printf '\\n# mise\\nif command -v mise >/dev/null 2>&1; then\\n  eval "$(mise activate zsh)"\\nfi\\n' >> ~/.zshrc
exec zsh
\`\`\`

### Linux (Ubuntu / Debian)

\`\`\`bash
curl -fsSL https://bun.sh/install | bash

# Hirkattummaa ijaarsaa + yeroo hojii Electron
sudo apt install -y build-essential python3 tar libgtk-3-0 libnss3 libasound2t64

# Qormaata E2E qofaaf (Electron agarsiiftuu barbaada)
sudo apt install -y xvfb
\`\`\`

</details>

### Clone godhii &amp; hojjechiisi

\`\`\`bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
\`\`\`

### Ijaarii &amp; paakeejii godhi

\`\`\`bash
bun run build        # typecheck + compile
bun run dist         # OS ammaa kanaaf paakeejii godhi
bun run dist:win     # host deeggaramu irratti yeroo hojjetamu Windows targets paakeejii godhi
\`\`\`

> \`bun run bootstrap\` hirkattummaa ni fe'a, moodiyuloota dhalootaa Electron irra deebi'ee ni ijaara, Electron ni mirkaneessa, guddinaaf ffmpeg/ffprobe keessaa ni qopheessa, akkasumas Playwright Chromium ni fe'a. Ijaarsonni gadhiisaa galee daataa appii kee keessatti yeroo hojii irratti yt-dlp, ffmpeg, fi ffprobe qulqullinaan fidu — tokkolleen fe'aa keessa hin ergamu.`;

export const om = {
  icon_alt: "Mallattoo Creelbox",
  hero_image_alt: "Creelbox: iskiriinii URL liinkii buusuuf qophaa'e waliin, biraawzara keessaa cinaatti.",
  hero_banner_line1: "Geessituu maxxansi,",
  hero_banner_line2: "yookaan salphaatti daawwadhu.",
  title: "**Buufataa viidiyoo waliigalaa** YouTube fi marsariitiiwwan 2,000+ biroof — biraawzara dhugaa keessatti ijaarame waliin.<br />Bilisa, madda banaa, fi kan kee ta'ee **Windows, macOS, Linux, fi Android** irratti hojjeta.",
  tagline: "Beeksisni hin jiru. Herregni hin jiru. Gurgurtaan hin jiru. Buufannaa mataa isaa malee homtuu meeshaa kee keessaa hin bahu.",
  read_in_label: "Afaan:",
  read_in_summary: "README kana afaanota {{LANG_COUNT}} keessatti dubbisi",
  badge_release_alt: "Baasii",
  badge_build_alt: "Ijaarsaa",
  badge_website_alt: "Weebsaayitii",
  badge_platforms_alt: "Pilaatfoormota",
  badge_license_alt: "Hayyama",
  badge_i18n_alt: "Afaanonni",
    cta_website: "Weebsaayitii",
cta_latest: "↓ Creelbox fe'i",
  cta_screens: "Iskiriinota qoradhu",
  cta_source: "Madda irraa ijaari",
  cta_issue: "Rakkoo gabaasi",
  last_updated: "Yeroo dhumaa haaromfame: {{LAST_UPDATED}}.",
  toc_heading: "Qabiyyee",
  nav_start: "Karaa 3 Buusuu",
  nav_screens: "Iskiriinota 4n",
  nav_can: "Maal Akka Fidu",
  nav_sites: "Saayitiiwwan 2,000+",
  nav_install: "Fe'i",
  nav_privacy: "Dhuunfummaa",
  nav_faq: "Gaaffilee",
  nav_tech: "Ijaarsa",
  start_h2: "Karaalee sadii ittiin buufannaa jalqabdu",
  start_paste_h3: "Liinkii maxxansi",
  start_paste: "Bakka kamiyyuu teessoo waraabi, yeroo deebitu Creelbox si eegee argita. Cuqaasi tokko piroofaayilii kee hojiirra jiruun kallattiin gara tarreetti erga; tokko dabaluun filataa foormaatii tarkaanfii-tarkaanfii bana.",
  start_browse_h3: "Itti daawwadhu",
  start_browse: "**Daawwannaa**n biraawzara dhugaa tab hedduu qabu kan kallattiin appii keessatti ijaarame dha. Viidiyoo akkuma yeroo kaanii barbaadi, **Buusi** cuqaasi, liinkii kamiyyuu irratti right-click godhi, yookaan karaa sakatta'aa fuulaatiin istiriimota hedduu fudhadhu.",
  start_hotkey_h3: "Furtuu gabaabaa fayyadami",
  start_hotkey: "Foddaa osoo hin jijjiirin liinkii kliipboordii kee irra jiru kam iyyuu tarree galchuuf appii kamiyyuu irraa furtuu gabaabaa addunyaa (`Ctrl+Shift+D` / `Cmd+Shift+D`) dhiibi, akka ati dubbisuu itti fuftutti buufanni jalqaba.",
  screens_h2: "Iskiriinota afuran",
  screen_url_h3: "URL",
  screen_url_subtitle: "Liinkii tokkichaa fi gareewwan",
  screen_url: "Liinkii tokko maxxansiitii Creelbox maal akka achi jiru — viidiyoo tokkicha, tarree taphachiisaa, chaanaalii, yookaan tamsaasa kallattii — dubbisee filannoowwan walsiman siif dhiyeessa. Liinkiiwwan hedduu yeroo tokkotti maxxansiitii irra-deddeebi'oonni ofumaan qulqullaa'u.",
  screen_explore_h3: "Daawwannaa",
  screen_explore_subtitle: "Biraawzara kallattii keessaa",
  screen_explore: "Biraawzara dhugaa tab kallattii qabu: tab tokko dhiistee yeroo deebitu akkuma maramuu fi taphachaa jirutti argita. Viidiyoowwan dhuunfaa yookaan miseensaa faayilii cookie erguu malee fiduuf asitti altokko seeni, dabalataanis fuula ammaatiif sakatta'aa istiriimii qaba.",
  screen_downloads_h3: "Buufata",
  screen_downloads_subtitle: "Tarree & sakatta'aa",
  screen_downloads: "Waan adeemaa jiruu fi xumurame hunda, akka gabatee tartiibeffamuu/barbaadamuu yookaan kaardii bal'aatti agarsiisa. Haala, gosa, yookaan saayitiidhaan calali; sararoota mallatteeffaman irratti gareewwaan hojjedhu; faayiloota barreeffaman, daandiiwwan, fi galmeewwan hin qulqullaa'in paanaalii cinaa keessatti qoradhu.",
  screen_profiles_h3: "Piroofaayiloota",
  screen_profiles_subtitle: "Qophiiwwan buufataa olkaa'aman",
  screen_profiles: "Piroofaayiliin deebii olkaa'ame gaaffii <em>\"kun akkamitti buufamuu qaba?\"</em> jedhuuf kennamu dha — ifa bal'ina, koodeekii, axxiinni, SponsorBlock, galee, fi maqaa faayilii. Hanga 5 gara Baarii Ariifataa URLtti qabsiisi yookaan wanta tarree taphachiisaa tokkoon tokkoof ramadi.",
  more_screenshots_summary: "Suuraalee iskiriinii dabalataa — URL hedduu, Gulaalaa piroofaayilii, Seensa Daawwannaa, 8K HDR, Muruu & Tiimota",
  shot_bulk_cap: "Sararoota garee URL hedduu",
  shot_editor_cap: "Gulaalaa piroofaayilii & mallattoolee maqaa faayilii",
  shot_explore_cap: "Qajeelfama nageenyaa seensa Daawwannaa",
  shot_8k_cap: "Filannoo 8K HDR & koodeekii",
  shot_audio_cap: "Tiraakota sagalee afaanota hedduu",
  shot_part_cap: "Shigiggoo daangaa & kiliippota boqonnaa",
  shot_per_item_cap: "Bakka bu'iinsa piroofaayilii wanta tarree taphachiisaa tokkoon tokkoo",
  shot_themes_cap: "Tiimota Gurraachaa fi Ifaa",
  android_h2: "Creelbox Android'f",
  android_intro: "Muuxannoo mobaayilaa uumamaa **Android 8.0+ (64-bit: `arm64-v8a`, `x86_64`)** tiif — Capacitor tiin kan ijaarame, keessatti `yt-dlp` + QuickJS-ng kan qabu, walitti makamuu HD qulqullina hin hir'isne `MediaMuxer` meeshaa irratti, fudhannaa Share Sheet (`Share → Creelbox`), biraawuzara Daawwannaa keessa jiru kan beeksisa hin qabne kan hidhaa fuulaa yeroodhaan adda baasu, filataa foldera olkaa'iinsaa SAF, fi buufata tajaajila duubaa. Meeshaaleen Android 32-bit hin deeggaraman.",
  android_shot_pull: "Buusuu fi Piroofaayilii Ariifataa",
  android_shot_explore: "Daawwannaa fi Adda Baasuu Kallattii",
  android_shot_downloads: "Buufata fi Adeemsa Kallattii",
  android_shot_profiles: "Piroofaayilii Dhuunfaa",
  can_h2: "Waan inni fiduu danda'u",
  can_quality_h3: "Suuraa fi sagalee",
  can_quality_summary: "• Hanga **8K (4320p) / 4K HDR10** 60 fps irratti yookaan 480p–720p walitti qabamaa<br/>• **Suuraa isa caalu (AV1 · VP9)** yookaan **TV smart (MP4 · H.264)**<br/>• Istiriimota YouTube **AI'n guddifaman** durtiidhaan darba<br/>• Isteeriyoo walsimu, sagalee **Surround / Dolby** & tiraakota afaanota hedduu<br/>• **Sagalee qofa** (akkuma jirutti eegame yookaan MP3, M4A, Opus, WAV, FLAC) & axxiinni qofa",
  can_quality_1: "Hanga **8K (4320p)**, 4K UHD, 1440p, 1080p, 720p fi isaa gadiin",
  can_quality_2: "**60 fps fi HDR10** akkuma jiranitti eegamu, gonkumaa hin diriirfaman",
  can_quality_3: "**AV1, VP9 fi H.264** — koodeekii filadhu, yookaan piroofaayiliin tokko haa filatu",
  can_quality_4: "Tiraakota sagalee **Surround fi Dolby** bakka saayitiin dhiyeessutti",
  can_quality_5: "Viidiyoo tokko irratti **afaanota sagalee hedduu**, buufannaa tokkoon tokkoof filatama",
  can_quality_6: "**Sagalee qofa**, akkuma jirutti eegame yookaan gara MP3, M4A, Opus, WAV yookaan FLACtti jijjiirame",
  can_pick_h3: "Waan fudhattu filachuu",
  can_pick_summary: "• Viidiyoowwan tokkichaa, Mix, tarreewwan taphachiisaa, chaanaalota & tamsaasa kallattii<br/>• Daangaawwan (fkn. `1–10`), boqonnaalee, muruu sirrii fireemii yookaan tiraakota addaa filadhu<br/>• **Wanta tarree taphachiisaa tokkoon tokkoof piroofaayiloota adda addaa ramadi**<br/>• **SponsorBlock** — akka boqonnaatti mallatteessi yookaan kutaalee ramaddii 7 muri<br/>• Boqonnaalee, metadata, suuraa haguugduu & tarreewwan `.m3u` maksi",
  can_pick_1: "**Kutaa viidiyoo** — daangaa harkisi, yookaan boqonnaalee filadhu, yeroo fireemii barbaadduutti muruu sirriin",
  can_pick_2: "**Tarreewwan taphachiisaa fi chaanaalota** — hunda isaa, N jalqabaa, yookaan kan ati mallatteessite",
  can_pick_3: "**Axxiinni** afaan saayitiin qabu kamiyyuu keessatti, faayilii keessatti makame yookaan cinaa isaa, yeroo wanti biraa hin jirretti barruu ofumaa waliin",
  can_pick_4: "Kutaalee **SponsorBlock** akka boqonnaatti mallatteeffaman yookaan muramanii bahan",
  can_pick_5: "**Suuraalee xixiqqaa, boqonnaalee fi metadata** faayilii keessatti barreeffaman",
  can_where_h3: "Eessa akka deemu",
  can_where_summary: "• Ga'umsa waliigalaa yookaan bakka bu'iinsa galee piroofaayilii tokkoon tokkoo<br/>• Saab-foldariiwwan piroofaayilii fi tarree taphachiisaa ofumaa tarreewwan `.m3u` waliin<br/>• **Mallattoolee maqaa faayilii 14** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• Gara galmeewwan wal-keessaatti ofumaan qooduuf bocquu keessatti `/` fayyadami<br/>• Daangaa saffisaa ittisuf turtii gaaffii laafaa & daangaa saffisaa",
  can_where_1: "Piroofaayilii tokkoon tokkoof galee tokko, yookaan waan hundaaf tokko",
  can_where_2: "Maqaawwan faayilii bocquu irraa — mata-duree, olkaa'aa, guyyaa, ifa bal'ina, tartiiba",
  can_where_3: "Tarreewwan taphachiisaa akka galeetti eegaman, `.m3u` cinaa isaanii waliin",
  can_where_4: "Buufannoowwan hedduu yeroo tokkotti, yoo barbaadde daangaa saffisaa waliin",
  sites_h2: "Saayitiiwwan",
  sites_line: "Creelbox **YouTube** fi **saayitiiwwan viidiyoo, sagalee fi tamsaasaa 2,000+ biroo** irraa buusa — Vimeo, Twitch, SoundCloud, Bandcamp, Reddit, Dailymotion fi PeerTube dabalatee. Injiniiwwan `yt-dlp` fi `FFmpeg` yeroo hojii bulfaman kan qindaa'ina sarara ajajaa homaa malee ofumaan appii keessatti haaromfamanin hojjeta.",
  dl_h2: "Fe'i",
  dl_requirements: "**Ulaagaalee:** Windows 10/11 (x64) · macOS 13+ (Apple Silicon & Intel) · Linux x86_64 (AppImage, Flatpak yookiin tar.gz) · Android 8.0+ (64-bit APK) — Python, FFmpeg, yookiin meeshaaleen CLI hin barbaachisan.",
  dl_oneline_note: "Iskiriiptiin fe'umsaa Linux ijaarsa `x86_64` gara `~/.local/bin`tti fe'a, yoo `~/.local/bin` amma PATH kee irra hin jirre immoo si akeekkachiisa.",
  dl_platform_col: "Platform",
  dl_format_col: "Buusi",
  dl_notes_col: "Yaadannoo",
  dl_win_package_note: "Fe'aa NSIS idilee (`Setup.exe`), Portable (`.exe`, `%APPDATA%\\creelbox` waliin qooddata), yookiin Scoop (`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`).",
  dl_mac_package_note: "Gara `Applications` harkisi (Apple Silicon & Intel), yookaan karaa Homebrew cask fe'i.",
  dl_linux_package_note: "`x86_64` AppImage (`chmod +x`), kuufama Flatpak, yookiin kuusa `.tar.gz` socho'aa.",
  dl_android_package_note: "APKs Android 8.0+ 64-bit (`arm64-v8a`, `x86_64`, yookiin `universal` 64-bit) kan haaromsaa appii keessaa qabu; Android 32-bit hin deeggaramu.",
  dl_cli_summary: "Ajajawwan Homebrew fi fe'aa sheelii sarara-tokkoo",
  dl_grab: "Gadhiisa haaraa argadhu",
  dl_win_first_h3: "Windows: jalqaba banuu",
  dl_win_smartscreen_intro: "Creelbox ammaaf mallattoo koodii hin qabu, kanaafuu Windows SmartScreen yeroo jalqabaaf si akeekkachiisa. **More info** filadhu, itti aansuun **Run anyway**. Cheeksamoonni gadhiisa tokkoon tokkoo waliin maxxanfaman osoo hin hojjechiisin dura faayilii mirkaneeffachuuf si dandeessisu.",
  dl_macos_first_h3: "macOS: jalqaba banuu",
  dl_macos_first: "Homebrew cask kana siif hojjeta. Yoo `.dmg` kallattiin buuste, macOS baninsa jalqabaa ni dhorka; **System Settings → Privacy & Security** banii **Open Anyway** fili, yookiin mallattoo karaantiinii qulqulleessi:",
  dl_linux_first_h3: "Linux: jalqaba banuu",
  dl_linux_first: "AppImage hayyama raawwachiisaa (`chmod +x`) barbaada. Ijaarsotni Flatpak fi tar.gz akkuma jiranitti hojjetu. Wayland irratti, Creelbox poortaalii fayyadama marii faayilii fi qaxxaamura addunyaaleef (barbaachisaa yoo ta'e qaxxaamura sana qindaa'ina Qaxxaamura Kiiboordii deeskitooppii kee keessatti mirkaneessi yookiin hidhi); kuukii biraawuzaraa hiikuun Tajaajila Icciitii deeskitooppii (`org.freedesktop.secrets`) fayyadama. Yoo foddaan sababa rakkoo diraayivara GPU tiin duwwaa ta'ee baname, foldera daataa fayyadamaa kee keessatti `argv.json` kan `{\"disable-hardware-acceleration\": true}` qabu uumii irra deebi'ii jalqabi.",
  shot_smartscreen_more_alt: "Windows SmartScreen, kan More info irratti calaqqifame",
  shot_smartscreen_run_alt: "Windows SmartScreen, kan Run anyway irratti calaqqifame",
  privacy_h2: "Icciitii",
  privacy_tip_title: "Uumamaan duraan dhuunfaa.",
  privacy_tip_body: "Creelbox herrega fayyadamaa, beeksisa, fi hordoffii hin qabu. Buufannoowwan, piroofaayiloonni, fi tajaajiloonni biraawzara Daawwannaa kee sirriitti meeshaa kee mataa keetii irratti hafu.",
  privacy_1: "**Osoo hin gaafatin wanti tokkollee hin bahu.** Tiraafikiin Creelbox durtiidhaan taasisu gara marsariitiiwwan ati itti agarsiistuu, gara GitHub haaromsa isaa fi meeshaalee yeroo hojii `yt-dlp` / `FFmpeg` tiif, fi jalqaba irratti gaaffii tokkoon gara YouTube tookanii walqunnamtii qopheessuuf qofa.",
  privacy_2: "**Dhahannaa maqaa-malee fedhii irratti hundaa'e (durtiidhaan cufaa):** Yoo *Qindaa'inoota → Amala* jalatti baname, guyyaatti ergaa vershinii appii, karaa fe'umsaa, OS, afaan, biyya, fi fayyaa qindaa'ina injinii qofa qabu erga — **gonkumaa ID, URL, mata-duree viidiyoo, yookaan maqaa faayilii hin ergu**.",
  privacy_3: "**Seensotni addaan qoqqoodamanii turu.** Turtiiwwan Daawwannaa keessaa piroofaayilii biraawuzaraa kophaatti bahe diskiirra jiru keessa jiraatu; yeroo marsariitii itti seente irraa buustu, kuukiiwwan kompiitara kana irratti dubbifamanii garagalchamu, marsariitii buufamaa jiru qofatti ergamu, gonkuma Creelboxitti hin ergaman.",
  privacy_4: "**Manni kitaabaa kee faayiloota salphaadha.** Qindaa'inootni, haalli tarree, seensotni Daawwannaa, fi meeshaaleen buufaman foldera daataa fayyadamaa kee keessa jiraatu (`%APPDATA%\\creelbox` Windows irratti Portable/Scoop dabalatee, `~/Library/Application Support/creelbox` macOS irratti, `${XDG_CONFIG_HOME:-~/.config}/creelbox` Linux irratti, fi `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox` Flatpak irratti); haquun foldera kana kophaatti dhiisa yoo ati haquu filatte malee. *Faayilii qorannoo olkaa'i* logiiwwan utuu hin qindeessin dura maqaa fayyadamaa/karaa OS kee irraa haqa.",
  privacy_warn_title: "Beeksisa herregaa yeroo Cookies / Seensa Daawwannaa fayyadamtu:",
  privacy_warn_body: "Saayitiiwwan akka YouTube herregota cookies isaanii meeshaalee buufataatiin fayyadaman mallatteessuu — fi yeroo tokko tokko daangessuu — danda'u. Viidiyoowwan dhuunfaa yookaan umuriin daangeffamaniif Daawwannaa keessatti yoo seente, yeroo danda'amutti herrega lammaffaa fayyadami.",
  faq_h2: "Gaaffilee",
  faq_q1: "yt-dlp yookaan FFmpeg ofuma kootiin fe'uun na barbaachisaa?",
  faq_a1: "Lakki. Creelbox yeroo jalqabaa irratti lamaanuu ni fida, akkasumas yt-dlp ofumaan haaraa ta'ee eega. FFmpeg altokko fe'amee haaromsa keessa ni tura.",
  faq_q2: "Maaliif biraawzarri buufataa keessa jira?",
  faq_a2: "Sababiin isaas viidiyoowwan tokko tokko herrega isaan arguu danda'uuf qofa waan jiraniif, akkasumas viidiyoo barbaaduun teessoo isaa waraabuu caalaa salphaa waan ta'eef. Daawwannaa keessatti seenuun Creelbox faayilii cookie osoo hin ergin viidiyoowwan dhuunfaa kee, tarreewwan Booda ilaali fi Jaallataman akka fidu dandeessisa.",
  faq_q3: "Herregni lammaffaan yaada gaarii dhaa?",
  faq_a3: "YouTube f, eeyyee. Herrega tokko irraa baay'inaan buusuun xiyyeeffannoo itti harkisuu danda'a. Creelbox sababa kanaaf fayyadama jalqabaa irratti herrega lammaffaa gorsa, filannoonis kan keeti.",
  faq_q4: "Yeroo saayitiin tokko jijjiiramu ni cabaa?",
  faq_a4: "Yeroo tokko tokko, yeroo gabaabaaf. Kan walsimsiisu yt-dlp dha, Creelboxis ofumaan haaraa ta'ee waan eeguuf, cabiinsi baay'een haaromsa appii malee ofumaan sirraa'u.",
  faq_q5: "Maaliif \"Suuraa isa caalu\" (AV1 / VP9) yeroo tokko tokko QuickTime yookaan TVwwan moofaa keessatti hin taphatu?",
  faq_a5: "AV1 fi VP9 hamma faayilii xiqqaan qulqullina qaraa dhiyeessu, akkasumas VLC, mpv fi biraawzaroota ammayyaa keessatti qulqullinaan taphatu. TVwwan moofaa, QuickTime, yookaan gulaaltota viidiyoo irratti walsimsiisa mirkanaa'eef piroofaayilii **TV smart (MP4 · H.264)** kamiyyuu filadhu.",
  faq_q6: "Tarreewwan taphachiisaa gurguddoo irratti sagalee qofa fudhachuu yookaan daangaa saffisaa hambisuu nan danda'aa?",
  faq_a6: "Eeyyee — sagalee akkuma jirutti baasi yookaan suuraa haguugduu fi taagota makaman waliin gara MP3, M4A, Opus, WAV, yookaan FLACtti jijjiiri. Tarreewwan taphachiisaa gurguddaaf, *Qindaa'inoota → Neetworkii* jalatti **Buufata laafaa** *Walsimu* yookaan *Of-eeggannaa* irra kaa'i, *Buufata yeroo tokkotti* ammoo gadi aanaa (1–2) eegi.",
  faq_q7: "Appiin kun afaanota meeqa dubbata?",
  faq_a7: "Fuulli isaa afaanota {{LANG_COUNT}} tti hiikameera, akkasumas durtiidhaan sirna kee hordofa.",
  faq_q8: "Kun seera qabeessaa?",
  faq_a8: "Waan mirga qabaachuu isaa qabdu buusuun seera qabeessa. Waan hin qabne buusuun miti, meeshaan tokkollees kana hin jijjiiru. Haalawwan gadii ilaali.",
  trouble_h2: "Yeroo wanti tokko dogoggoraa ta'u",
  trouble_intro: "1. **Galmee sararaa qoradhu:** Iskiriinii *Buufata* irratti, wanta kufe filadhuutii ergaa injinii sirrii ilaaluuf paanaalii sakatta'aa mirgaa keessatti tab **Galmeewwan** bani.\n2. **Faayilii qorannoo olkaa'i:** Vershinootaa fi galmeewwan dhiyoo daandii galee fayyadamaa kee irraa haqame waliin walitti qabuuf gara *Qindaa'inoota → Amala → Faayilii qorannoo olkaa'i* deemi.\n3. **Dhimma bani:** Dafnee akka irra deebinee mirkaneessinuu fi sirreessinuuf hidhaa sana [GitHub Issues](https://github.com/MFayizE/creelbox/issues) irratti maxxansi.",
  trouble_terminal_summary: "Galmee ka'umsaa bal'aaf terminal irraa jalqabi (<code>--enable-logging --v=1</code>)",
  trouble_logs_note: "Faayilii uumame yookaan bu'aa terminalii gabaasa rakkoo keetti maxxansi.",
  tech_h2: "Keessa isaa",
  tech_content: TECH_CONTENT,
  contrib_h2: "Gumaachuu",
  contrib_line: "Gabaasni dogoggoraa, hiikni (afaanota {{LANG_COUNT}}), miidhaginni UI, fi pull requestoonni simatamoo dha. Komitiiwwan baramaa, kutaalee changelog, seerota PR Afaan Ingilizii qofaa, fi sakatta'iinsota barbaachisan ilaaluuf [`CONTRIBUTING.md`](CONTRIBUTING.md), caasaa koodiif ammoo [`AGENTS.md`](AGENTS.md) dubbisi.",
  tos_h2: "Haalawwan fayyadamaa &amp; Hayyama",
  tos_note: "Creelbox meeshaa deeskitooppii kaayyoo waliigalaa fayyadama dhuunfaatiif oolu dha. Waan ittiin buuftuu fi mirga qabaachuu kee — haalawwan saayitii fi seera mirga waraabbii bakka jiraattuu dabalatee — deebisuun kan keeti. Hojii mirga hin qabne waraabuu yookaan raabsuuf itti hin fayyadamin; qopheessitoonni dogoggoraan fayyadamuuf itti gaafatamummaa hin fudhatan.",
  license_h2: "Hayyama",
  license_note: "[**GNU General Public License v3.0 or later (GPLv3)**](LICENSE) jalatti gadhiifame — bilisa, madda banaa, fi kan kee ta'ee tura. Creelbox akka damee [Arroxy](https://github.com/Arroxy/Arroxy) kan [Antonio Orionus](https://github.com/antonio-orionus) hojjetee jalqabe, beeksisawwan mirga waraabbii isaas akka hayyamni sun gaafatutti `LICENSE` fi `THIRD_PARTY_NOTICES.txt` keessa turu; Creelbox piroojektii sana miti, mallattoo isaa tokkollee hin baatu, abbaa isaatiinis hin deeggaramu yookaan hin tumsamu. Dogoggorri as jiran [kuusaa kana](https://github.com/MFayizE/creelbox/issues) keessatti ilaalamu.",
  back_to_top: "↑ Gara gubbaatti deebi'i",
  footer_credit: "GPLv3 · <a href=\"https://github.com/MFayizE\">@MFayizE</a> tiin hojjetame",
};
