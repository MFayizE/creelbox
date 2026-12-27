const TECH_CONTENT = `<details>
<summary><strong>Tehnoloģijas</strong></summary>

- **Electron** — starpplatformu darbvirsmas čaula
- **React 19** + **TypeScript** — lietotāja saskarne
- **Tailwind CSS v4** — stili
- **Zustand** — stāvokļa pārvaldība
- **yt-dlp** + **ffmpeg** — lejupielādes un apvienošanas dzinējs (tiek iegūti darbības laikā: yt-dlp tiek regulāri atjaunināts, savukārt ffmpeg/ffprobe tiek instalēti vienreiz un saglabāti pēc atjauninājumiem)
- **Vite** + **electron-vite** — būvēšanas rīki
- **Vitest** + **Playwright** — vienību un pilnās ķēdes testi

</details>

<details>
<summary><strong>Priekšnosacījumi un platformas iestatīšana — visas platformas, Windows, macOS un Linux</strong></summary>

### Visas platformas

| Rīks | Versija | Instalēšana |
| --- | --- | --- |
| Git | jebkura | [git-scm.com](https://git-scm.com) |
| Node.js | 24.21.0 | \`mise install\` vai \`.node-version\` |
| Bun | 1.4.2 | \`mise install\` vai \`package.json\` \`packageManager\` |

Ieteicams: instalējiet \`mise\`, pēc tam klonētajā repozitorijā izpildiet \`mise install\`. Bez mise pirms \`bun run bootstrap\` manuāli aktivizējiet Node.js no \`.node-version\` un Bun no \`package.json\`.

### Windows

\`\`\`powershell
powershell -c "irm bun.sh/install.ps1 | iex"
\`\`\`

Natīvajām pārbūvēm var būt nepieciešami Visual Studio Build Tools (Desktop development with C++) un Python.

### macOS

\`\`\`bash
brew install mise
xcode-select --install
\`\`\`

Pēc klonēšanas repozitorijā izpildiet \`mise trust && mise install\`. Ja jūsu čaula jau izmanto \`fnm\`, \`nvm\` vai Homebrew Bun, aktivizējiet mise failā \`~/.zshrc\`, lai Creelbox izmantotu Node.js 24.21.0 un Bun 1.4.2:

\`\`\`bash
printf '\\n# mise\\nif command -v mise >/dev/null 2>&1; then\\n  eval "$(mise activate zsh)"\\nfi\\n' >> ~/.zshrc
exec zsh
\`\`\`

### Linux (Ubuntu / Debian)

\`\`\`bash
curl -fsSL https://bun.sh/install | bash

# Būvēšanas un Electron izpildlaika atkarības
sudo apt install -y build-essential python3 tar libgtk-3-0 libnss3 libasound2t64

# Tikai E2E testiem (Electron nepieciešams displejs)
sudo apt install -y xvfb
\`\`\`

</details>

### Klonēt un palaist

\`\`\`bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
\`\`\`

### Būvēt un pakot

\`\`\`bash
bun run build        # tipu pārbaude + kompilēšana
bun run dist         # pakotne pašreizējai OS
bun run dist:win     # Windows mērķi, ja palaists atbalstītā resursdatorā
\`\`\`

> \`bun run bootstrap\` instalē atkarības, pārbūvē Electron natīvos moduļus, pārbauda Electron, sagatavo iegulto ffmpeg/ffprobe izstrādei un instalē Playwright Chromium. Izlaiduma būvējumi tīri lejupielādē yt-dlp, ffmpeg un ffprobe darbības laikā jūsu lietotnes datu mapē — neviens no tiem netiek iekļauts instalētājā.`;

export const lv = {
  icon_alt: "Creelbox ikona",
  hero_image_alt: "Creelbox: URL ekrāns ar lejupielādei gatavu saiti blakus iebūvētajam pārlūkam.",
  hero_banner_line1: "Ielīmējiet saiti,",
  hero_banner_line2: "vai vienkārši pārlūkojiet.",
  title: "**Universāls video lejupielādētājs** YouTube un vairāk nekā 2000 citām vietnēm — ar īstu iebūvētu pārlūku.<br />Bezmaksas, atvērtā koda un pilnībā jūsu operētājsistēmās **Windows, macOS, Linux un Android**.",
  tagline: "Bez reklāmām. Bez kontiem. Bez uzmācīgas pārdošanas. Nekas nepamet jūsu datoru, izņemot pašu lejupielādi.",
  read_in_label: "Lasīt valodā:",
  read_in_summary: "Lasīt šo README {{LANG_COUNT}} valodās",
  badge_release_alt: "Laidiens",
  badge_build_alt: "Būvējums",
  badge_website_alt: "Vietne",
  badge_platforms_alt: "Platformas",
  badge_license_alt: "Licence",
  badge_i18n_alt: "Valodas",
    cta_website: "Vietne",
cta_latest: "↓ Instalēt Creelbox",
  cta_screens: "Apskatīt ekrānus",
  cta_source: "Būvēt no pirmkoda",
  cta_issue: "Ziņot par problēmu",
  last_updated: "Pēdējo reizi atjaunināts: {{LAST_UPDATED}}.",
  toc_heading: "Saturs",
  nav_start: "3 veidi, kā lejupielādēt",
  nav_screens: "4 ekrāni",
  nav_can: "Ko tas lejupielādē",
  nav_sites: "2000+ vietņu",
  nav_install: "Instalēšana",
  nav_privacy: "Privātums",
  nav_faq: "BUJ",
  nav_tech: "Būvēšana",
  start_h2: "Trīs veidi, kā sākt lejupielādi",
  start_paste_h3: "Ielīmējiet saiti",
  start_paste: "Nokopējiet adresi jebkur, un Creelbox to jau gaidīs, kad pārslēgsities atpakaļ. Viens klikšķis nosūta to tieši uz rindu ar jūsu aktīvo profilu; vēl viens atver soli pa solim formāta izvēli.",
  start_browse_h3: "Atveriet pārlūkā",
  start_browse: "**Izpēte** ir īsts vairāku ciļņu pārlūks, kas iebūvēts pašā lietotnē. Atrodiet videoklipu tā, kā parasti, noklikšķiniet uz **Lejupielādēt**, ar peles labo pogu noklikšķiniet uz jebkuras saites vai paņemiet vairākas straumes ar lapas detektoru.",
  start_hotkey_h3: "Izmantojiet īsinājumtaustiņu",
  start_hotkey: "Nospiediet globālo īsinājumtaustiņu (`Ctrl+Shift+D` / `Cmd+Shift+D`) jebkurā lietotnē, lai pievienotu rindai starpliktuvē esošo saiti, nepārslēdzot logus, un lejupielāde sāksies, kamēr turpināt lasīt.",
  screens_h2: "Četri ekrāni",
  screen_url_h3: "URL",
  screen_url_subtitle: "Atsevišķas saites un pakotnes",
  screen_url: "Ielīmējiet vienu saiti, un Creelbox nolasa, kas tajā patiesībā ir — atsevišķs video, atskaņošanas saraksts, kanāls vai tiešraide — un piedāvā atbilstošās izvēles. Ielīmējiet vairākas saites vienlaikus, un dublikāti tiks notīrīti automātiski.",
  screen_explore_h3: "Izpēte",
  screen_explore_subtitle: "Iebūvēts dzīvais pārlūks",
  screen_explore: "Īsts pārlūks ar dzīvām cilnēm: atstājiet cilni un atgriezieties, atrodot to tieši turpat ritinātu un atskaņojamies. Pierakstieties šeit vienreiz, lai lejupielādētu privātus vai dalībnieku video bez sīkfailu faila eksportēšanas, kā arī izmantojiet pašreizējās lapas straumju detektoru.",
  screen_downloads_h3: "Lejupielādes",
  screen_downloads_subtitle: "Rinda un inspektors",
  screen_downloads: "Viss, kas pašlaik notiek un ir pabeigts, kārtojamā un meklējamā tabulā vai plašās kartītēs. Filtrējiet pēc statusa, veida vai vietnes; veiciet darbības ar atzīmētajām rindām vienlaikus; pārbaudiet izveidotos failus, ceļus un neapstrādātos žurnālus sānu panelī.",
  screen_profiles_h3: "Profili",
  screen_profiles_subtitle: "Saglabātās lejupielādes receptes",
  screen_profiles: "Profils ir saglabāta atbilde uz jautājumu <em>“kā šo vajadzētu lejupielādēt?”</em> — izšķirtspēja, kodeks, subtitri, SponsorBlock, mape un faila nosaukums. Piespraudiet līdz 5 profiliem URL ātrajā joslā vai piešķiriet katram atskaņošanas saraksta vienumam.",
  more_screenshots_summary: "Vairāk ekrānuzņēmumu — Vairāki URL, Profilu redaktors, Izpētes pierakstīšanās, 8K HDR, Apgriešana un Motīvi",
  shot_bulk_cap: "Vairāku URL pakotnes rindas",
  shot_editor_cap: "Profilu redaktors un faila nosaukuma marķieri",
  shot_explore_cap: "Izpētes pierakstīšanās drošības norādījumi",
  shot_8k_cap: "8K HDR un kodeka izvēle",
  shot_audio_cap: "Daudzvalodu audio celiņi",
  shot_part_cap: "Diapazona slīdnis un nodaļu klipi",
  shot_per_item_cap: "Atskaņošanas saraksta profilu nepārklājumi katram vienumam",
  shot_themes_cap: "Tumšais un gaišais motīvs",
  android_h2: "Creelbox operētājsistēmai Android",
  android_intro: "Sava mobilā pieredze operētājsistēmai **Android 8.0+ (64 bitu: `arm64-v8a`, `x86_64`)** — izveidota ar Capacitor, iebūvētu `yt-dlp` + QuickJS-ng, bezzudumu `MediaMuxer` HD apvienošanu ierīcē, koplietošanas izvēlnes uztveršanu (`Share → Creelbox`), iebūvētu Izpēte pārlūkprogrammu bez reklāmām ar reāllaika lapas saišu noteikšanu, SAF saglabāšanas mapes atlasītāju un fona lejupielādēm, izmantojot priekšplāna pakalpojumu. 32 bitu Android ierīces netiek atbalstītas.",
  android_shot_pull: "Lejupielāde un ātrie profili",
  android_shot_explore: "Izpēte un tiešā noteikšana",
  android_shot_downloads: "Lejupielādes un tiešā norise",
  android_shot_profiles: "Pielāgoti profili",
  can_h2: "Ko tas spēj lejupielādēt",
  can_quality_h3: "Attēls un skaņa",
  can_quality_summary: "• Līdz **8K (4320p) / 4K HDR10** pie 60 kadri/s vai kompakti 480p–720p<br/>• **Labākais attēls (AV1 · VP9)** vai **Smart TV (MP4 · H.264)**<br/>• Pēc noklusējuma izlaiž YouTube **ar MI uzlabotas** straumes<br/>• Saderīgs stereo, **Telpiskais / Dolby** audio un daudzvalodu celiņi<br/>• **Tikai audio** (saglabāts kā ir vai MP3, M4A, Opus, WAV, FLAC) un tikai subtitri",
  can_quality_1: "Līdz **8K (4320p)**, ieskaitot 4K UHD, 1440p, 1080p, 720p un zemākas",
  can_quality_2: "**60 kadri/s un HDR10** tiek saglabāti nemainīti, nekad netiek saplacināti",
  can_quality_3: "**AV1, VP9 un H.264** — izvēlieties kodeku paši vai ļaujiet profilam kādam dot priekšroku",
  can_quality_4: "**Telpiskā un Dolby** audio celiņi, kad vietne tos piedāvā",
  can_quality_5: "**Vairākas audio valodas** vienā videoklipā, izvēlamas katrai lejupielādei",
  can_quality_6: "**Tikai audio**, saglabāts kā ir vai pārvērsts uz MP3, M4A, Opus, WAV vai FLAC",
  can_pick_h3: "Izvēle, ko saglabāt",
  can_pick_summary: "• Atsevišķi video, Mix, atskaņošanas saraksti, kanāli un tiešraides<br/>• Izvēlieties diapazonus (piem., `1–10`), nodaļas, precīzus griezumus vai konkrētus celiņus<br/>• **Piešķiriet dažādus profilus katram atskaņošanas saraksta vienumam**<br/>• **SponsorBlock** — atzīmējiet kā nodaļas vai izgrieziet 7 segmentu kategorijas<br/>• Ieguliet nodaļas, metadatus, vāka attēlu un `.m3u` atskaņošanas sarakstus",
  can_pick_1: "**Videoklipa daļa** — velciet diapazonu vai izvēlieties nodaļas ar precīzu griezumu, kad vajadzīgs konkrēts kadrs",
  can_pick_2: "**Atskaņošanas saraksti un kanāli** — visi, pirmie N vai jūsu atzīmētie",
  can_pick_3: "**Subtitri** jebkurā vietnē pieejamajā valodā, iegulti vai līdzās failam, ar automātiskajiem parakstiem, kad nekā cita nav",
  can_pick_4: "**SponsorBlock** segmenti, atzīmēti kā nodaļas vai izgriezti",
  can_pick_5: "**Sīktēli, nodaļas un metadati**, ierakstīti failā",
  can_where_h3: "Kur tas nonāk",
  can_where_summary: "• Globālais galamērķis vai profila mapes nepārklājumi<br/>• Automātiskas profila un atskaņošanas sarakstu apakšmapes ar `.m3u` sarakstiem<br/>• **14 faila nosaukuma marķieri** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• Izmantojiet `/` veidnēs, lai automātiski šķirotu ligzdotās mapēs<br/>• Saudzīgs pieprasījumu temps un ātruma ierobežojumi, lai novērstu bloķēšanu",
  can_where_1: "Atsevišķa mape katram profilam vai viena visam",
  can_where_2: "Failu nosaukumi no veidnes — nosaukums, augšupielādētājs, datums, izšķirtspēja, kārtas numurs",
  can_where_3: "Atskaņošanas saraksti saglabāti kā mapes ar `.m3u` failu līdzās",
  can_where_4: "Vairākas lejupielādes vienlaikus ar ātruma ierobežojumu, ja tādu vēlaties",
  sites_h2: "Vietnes",
  sites_line: "Creelbox lejupielādē no **YouTube** un **2000+ citām video, audio un tiešraižu vietnēm** — tostarp Vimeo, Twitch, SoundCloud, Bandcamp, Reddit, Dailymotion un PeerTube. Darbojas uz darbības laikā pārvaldītiem `yt-dlp` un `FFmpeg` dzinējiem, kas automātiski atjauninās lietotnē bez jebkādas komandrindas iestatīšanas.",
  dl_h2: "Instalēšana",
  dl_requirements: "**Prasības:** Windows 10/11 (x64) · macOS 13+ (Apple Silicon un Intel) · Linux x86_64 (AppImage, Flatpak vai tar.gz) · Android 8.0+ (64 bitu APK) — nav nepieciešams Python, FFmpeg vai CLI rīki.",
  dl_oneline_note: "Linux instalēšanas skripts instalē `x86_64` būvējumu mapē `~/.local/bin` un brīdina, ja `~/.local/bin` vēl nav Jūsu PATH.",
  dl_platform_col: "Platforma",
  dl_format_col: "Lejupielāde",
  dl_notes_col: "Piezīmes",
  dl_win_package_note: "Standarta NSIS instalētājs (`Setup.exe`), pārnēsājamā versija (`.exe`, koplieto `%APPDATA%\\creelbox`) vai Scoop (`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`).",
  dl_mac_package_note: "Ievelciet mapē `Applications` (Apple Silicon un Intel) vai instalējiet ar Homebrew cask.",
  dl_linux_package_note: "`x86_64` AppImage (`chmod +x`), Flatpak pakotne vai pārnēsājams `.tar.gz` arhīvs.",
  dl_android_package_note: "Android 8.0+ 64 bitu APK (`arm64-v8a`, `x86_64` vai 64 bitu `universal`) ar iebūvētu lietotnes atjauninātāju; 32 bitu Android netiek atbalstīts.",
  dl_cli_summary: "Homebrew un vienas rindiņas čaulas instalētāja komandas",
  dl_grab: "Iegūt jaunāko laidienu",
  dl_win_first_h3: "Windows: pirmā palaišana",
  dl_win_smartscreen_intro: "Creelbox vēl nav parakstīts ar koda sertifikātu, tāpēc Windows SmartScreen pirmajā reizē parādīs brīdinājumu. Izvēlieties **Papildinformācija**, pēc tam **Tik un tā palaist**. Katram laidienam publicētās kontrolsummas ļauj pārbaudīt failu pirms tā palaišanas.",
  dl_macos_first_h3: "macOS: pirmā palaišana",
  dl_macos_first: "Homebrew cask to paveic Jūsu vietā. Ja lejupielādējāt `.dmg` tieši, macOS bloķēs pirmo palaišanu; atveriet **Sistēmas iestatījumi → Privātums un drošība** un izvēlieties **Atvērt jebkurā gadījumā** vai noņemiet karantīnas karodziņu:",
  dl_linux_first_h3: "Linux: pirmā palaišana",
  dl_linux_first: "AppImage failam nepieciešamas izpildes tiesības (`chmod +x`). Flatpak un tar.gz būvējumi darbojas uzreiz. Wayland vidē Creelbox izmanto portālu failu dialogiem un globālajām saīsnēm (ja nepieciešams, apstipriniet vai piešķiriet saīsni darbvirsmas tastatūras saīšņu iestatījumos); pārlūkprogrammas sīkfailu atšifrēšana izmanto darbvirsmas Secret Service (`org.freedesktop.secrets`). Ja GPU draivera problēmas dēļ logs atveras tukšs, izveidojiet `argv.json` savā lietotāja datu mapē ar saturu `{\"disable-hardware-acceleration\": true}` un restartējiet.",
  shot_smartscreen_more_alt: "Windows SmartScreen ar izceltu saiti Papildinformācija",
  shot_smartscreen_run_alt: "Windows SmartScreen ar izceltu pogu Tik un tā palaist",
  privacy_h2: "Privātums",
  privacy_tip_title: "Lokāla apstrāde jau pašā pamatā.",
  privacy_tip_body: "Creelbox nav lietotāju kontu, reklāmu un izsekošanas. Jūsu lejupielādes, profili un Izpētes pārlūka sesijas paliek tikai jūsu pašu datorā.",
  privacy_1: "**Nekas netiek nosūtīts bez atļaujas.** Vienīgā datplūsma, ko Creelbox veic pēc noklusējuma, ir uz vietnēm, kuras Jūs norādāt, uz GitHub saviem atjauninājumiem un izpildlaika `yt-dlp` / `FFmpeg` rīkiem, kā arī viens pieprasījums uz YouTube palaišanas brīdī sesijas marķieru sagatavošanai.",
  privacy_2: "**Neobligāts anonīms pulsa signāls (pēc noklusējuma izslēgts):** ja tas ir ieslēgts sadaļā *Iestatījumi → Darbība*, tas reizi dienā nosūta tikai lietotnes versiju, instalēšanas kanālu, OS, valodu, valsti un dzinēja iestatīšanas stāvokli — **nekad ID, URL, video nosaukumus vai failu nosaukumus**.",
  privacy_3: "**Pierakstīšanās paliek nodalītas.** Sesijas sadaļā Izpēte tiek glabātas izolētā pārlūkprogrammas profilā diskā; kad lejupielādējat no vietnes, kurā esat pierakstījušies, sīkfaili tiek nolasīti un nokopēti šajā datorā, nosūtīti tikai lejupielādējamai vietnei un nekad netiek sūtīti uz Creelbox.",
  privacy_4: "**Jūsu bibliotēka ir parasti faili.** Iestatījumi, rindas stāvoklis, Izpēte pierakstīšanās un lejupielādētie rīki atrodas Jūsu lietotāja datu mapē (`%APPDATA%\\creelbox` operētājsistēmā Windows, ieskaitot pārnēsājamo/Scoop, `~/Library/Application Support/creelbox` operētājsistēmā macOS, `${XDG_CONFIG_HOME:-~/.config}/creelbox` operētājsistēmā Linux un `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox` ar Flatpak); atinstalēšana atstāj šo mapi neskartu, ja vien neizvēlaties to dzēst. *Saglabāt diagnostikas failu* pirms žurnālu iesaiņošanas noņem Jūsu OS lietotājvārdu un ceļu.",
  privacy_warn_title: "Konta paziņojums, izmantojot sīkfailus vai pierakstīšanos sadaļā Izpēte:",
  privacy_warn_body: "Tādas vietnes kā YouTube var atzīmēt — un dažkārt ierobežot — kontus, kuru sīkfailus izmanto lejupielādes rīki. Ja pierakstāties sadaļā Izpēte, lai piekļūtu privātiem vai vecuma ierobežotiem videoklipiem, ja iespējams, izmantojiet papildu kontu.",
  faq_h2: "Jautājumi",
  faq_q1: "Vai man pašam jāinstalē yt-dlp vai FFmpeg?",
  faq_a1: "Nē. Creelbox lejupielādē abus pirmajā palaišanas reizē un pats uztur yt-dlp atjauninātu. FFmpeg tiek instalēts vienreiz un saglabāts pēc atjauninājumiem.",
  faq_q2: "Kāpēc lejupielādētājā ir iebūvēts pārlūks?",
  faq_a2: "Tāpēc, ka daži videoklipi ir pieejami tikai kontam, kas tos drīkst skatīties, un atrast videoklipu ir vienkāršāk nekā kopēt tā adresi. Pierakstīšanās sadaļā Izpēte ļauj Creelbox lejupielādēt jūsu privātos videoklipus, kā arī sarakstus “Skatīties vēlāk” un “Jums patikušie video” bez sīkfailu faila eksportēšanas.",
  faq_q3: "Vai papildu konts ir laba doma?",
  faq_a3: "YouTube gadījumā — jā. Intensīva lejupielāde no viena konta var piesaistīt tam uzmanību. Tieši tāpēc Creelbox pirmajā lietošanas reizē iesaka izmantot papildu kontu, un izvēle ir jūsu ziņā.",
  faq_q4: "Vai lietotne pārstās darboties, kad kāda vietne veiks izmaiņas?",
  faq_a4: "Dažkārt, īslaicīgi. Pielāgojas tieši yt-dlp, un Creelbox to automātiski atjaunina, tāpēc lielākā daļa problēmu novēršas pašas bez lietotnes atjaunināšanas.",
  faq_q5: "Kāpēc “Labākais attēls” (AV1 / VP9) dažkārt neatskaņojas QuickTime vai vecākos televizoros?",
  faq_a5: "AV1 un VP9 nodrošina visasāko kvalitāti pie mazākā faila izmēra un nevainojami atskaņojas VLC, mpv un mūsdienīgos pārlūkos. Garantētai saderībai vecākos televizoros, QuickTime vai video redaktoros izvēlieties jebkuru **Smart TV (MP4 · H.264)** profilu.",
  faq_q6: "Vai varu lejupielādēt tikai audio vai izvairīties no ierobežojumiem lielos atskaņošanas sarakstos?",
  faq_a6: "Jā — izvelciet audio tādu, kāds tas ir, vai pārvērtiet uz MP3, M4A, Opus, WAV vai FLAC ar iegultu vāka attēlu un tagiem. Lieliem atskaņošanas sarakstiem sadaļā *Iestatījumi → Tīkls* iestatiet **Saudzīgas lejupielādes** uz *Līdzsvarots* vai *Piesardzīgs* un uzturiet zemu *Vienlaicīgas lejupielādes* skaitu (1–2).",
  faq_q7: "Cik valodās lietotne ir pieejama?",
  faq_a7: "Saskarne ir tulkota {{LANG_COUNT}} valodās un pēc noklusējuma seko jūsu sistēmas valodai.",
  faq_q8: "Vai tas ir likumīgi?",
  faq_a8: "Lejupielādēt to, uz ko jums ir tiesības, ir likumīgi. Lejupielādēt to, uz ko jums tiesību nav, nav likumīgi, un neviens rīks to nemaina. Skatiet tālāk norādītos noteikumus.",
  trouble_h2: "Kad kaut kas noiet greizi",
  trouble_intro: "1. **Pārbaudiet rindas žurnālu:** ekrānā *Lejupielādes* atlasiet neizdevušos vienumu un labās puses inspektorā atveriet cilni **Žurnāli**, lai redzētu precīzu dzinēja ziņojumu.\n2. **Saglabājiet diagnostikas failu:** dodieties uz *Iestatījumi → Darbība → Saglabāt diagnostikas failu*, lai apkopotu versijas un nesenos žurnālus ar noņemtu lietotāja mapes ceļu.\n3. **Atveriet problēmas ziņojumu:** pievienojiet šo failu vietnē [GitHub Issues](https://github.com/MFayizE/creelbox/issues), lai mēs varētu problēmu ātri reproducēt un novērst.",
  trouble_terminal_summary: "Palaidiet no termināļa, lai iegūtu detalizētus startēšanas žurnālus (<code>--enable-logging --v=1</code>)",
  trouble_logs_note: "Pievienojiet izveidoto failu vai termināļa izvadi savam problēmas ziņojumam.",
  tech_h2: "Zem pārsega",
  tech_content: TECH_CONTENT,
  contrib_h2: "Ieguldījums",
  contrib_line: "Kļūdu ziņojumi, tulkojumi ({{LANG_COUNT}} valodas), lietotāja saskarnes pilnveidojumi un pieprasījumi (PR) ir laipni gaidīti. Izlasiet [`CONTRIBUTING.md`](CONTRIBUTING.md), lai iepazītos ar commit pieraksta standartiem, izmaiņu žurnāla fragmentiem, PR noteikumiem angļu valodā un obligātajām pārbaudēm, kā arī [`AGENTS.md`](AGENTS.md), lai iepazītos ar koda bāzes arhitektūru.",
  tos_h2: "Lietošanas noteikumi un licence",
  tos_note: "Creelbox ir vispārēja lietojuma darbvirsmas rīks personīgai lietošanai. Par to, ko ar to lejupielādējat un vai jums ir tiesības to darīt, esat atbildīgs jūs pats — tostarp par vietņu noteikumiem un autortiesību likumiem jūsu dzīvesvietā. Neizmantojiet to, lai kopētu vai izplatītu darbus, uz kuriem jums nav tiesību; autori neuzņemas nekādu atbildību par ļaunprātīgu izmantošanu.",
  license_h2: "Licence",
  license_note: "Izlaists ar [**GNU General Public License v3.0 vai jaunāku (GPLv3)**](LICENSE) — bezmaksas, atvērtā koda un pilnībā jūsu. Creelbox sākās kā [Antonio Orionus](https://github.com/antonio-orionus) projekta [Arroxy](https://github.com/Arroxy/Arroxy) atzars, kura autortiesību paziņojumi saglabājas failos `LICENSE` un `THIRD_PARTY_NOTICES.txt`, kā to pieprasa šī licence; Creelbox nav tas projekts, neizmanto tā zīmolu, un tā autors to neatbalsta un neapstiprina. Kļūdu ziņojumi jāiesniedz [šajā repozitorijā](https://github.com/MFayizE/creelbox/issues).",
  back_to_top: "↑ Uz augšu",
  footer_credit: "GPLv3 · Izveidoja <a href=\"https://github.com/MFayizE\">@MFayizE</a>",
};
