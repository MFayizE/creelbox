const TECH_CONTENT = `<details>
<summary><strong>Stack</strong></summary>

- **Electron** — programu ya mezani inayofanya kazi kwenye mifumo yote
- **React 19** + **TypeScript** — kiolesura cha mtumiaji
- **Tailwind CSS v4** — muundo wa kuonekana
- **Zustand** — usimamizi wa hali
- **yt-dlp** + **ffmpeg** — injini ya kupakua na kuchanganya (zote mbili hupakuliwa wakati wa runtime: yt-dlp hudumishwa kuwa ya kisasa, ffmpeg/ffprobe husakinishwa mara moja na kubaki baada ya masasisho)
- **Vite** + **electron-vite** — zana za ujenzi
- **Vitest** + **Playwright** — majaribio ya kitengo na ya mwisho-hadi-mwisho

</details>

<details>
<summary><strong>Mahitaji ya awali &amp; usanidi wa jukwaa — Mifumo yote, Windows, macOS &amp; Linux</strong></summary>

### Mifumo yote

| Zana | Toleo | Usanidi |
| --- | --- | --- |
| Git | yoyote | [git-scm.com](https://git-scm.com) |
| Node.js | 24.21.0 | \`mise install\` au \`.node-version\` |
| Bun | 1.4.2 | \`mise install\` au \`package.json\` \`packageManager\` |

Inapendekezwa: sakinisha \`mise\`, kisha endesha \`mise install\` ndani ya checkout. Bila mise, washa Node.js kutoka \`.node-version\` na Bun kutoka \`package.json\` kabla ya \`bun run bootstrap\`.

### Windows

\`\`\`powershell
powershell -c "irm bun.sh/install.ps1 | iex"
\`\`\`

Visual Studio Build Tools (Desktop development with C++) na Python zinaweza kuhitajika kwa rebuild za asili.

### macOS

\`\`\`bash
brew install mise
xcode-select --install
\`\`\`

Baada ya ku-clone, endesha \`mise trust && mise install\` ndani ya checkout. Ikiwa shell yako tayari inatumia \`fnm\`, \`nvm\`, au Bun ya Homebrew, wezesha mise katika \`~/.zshrc\` ili Creelbox itumie Node.js 24.21.0 na Bun 1.4.2:

\`\`\`bash
printf '\\n# mise\\nif command -v mise >/dev/null 2>&1; then\\n  eval "$(mise activate zsh)"\\nfi\\n' >> ~/.zshrc
exec zsh
\`\`\`

### Linux (Ubuntu / Debian)

\`\`\`bash
curl -fsSL https://bun.sh/install | bash

# Utegemezi wa build na wakati wa utekelezaji wa Electron
sudo apt install -y build-essential python3 tar libgtk-3-0 libnss3 libasound2t64

# Majaribio ya E2E tu (Electron inahitaji skrini)
sudo apt install -y xvfb
\`\`\`

</details>

### Clone &amp; endesha

\`\`\`bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
\`\`\`

### Jenga &amp; funga

\`\`\`bash
bun run build        # ukaguzi wa aina + mkusanyiko
bun run dist         # funga kwa OS ya sasa
bun run dist:win     # funga malengo ya Windows kwenye host inayotumika
\`\`\`

> \`bun run bootstrap\` husakinisha utegemezi, hujenga upya moduli za asili za Electron, huthibitisha Electron, huandaa ffmpeg/ffprobe zilizopachikwa kwa maendeleo, na husakinisha Playwright Chromium. Matoleo rasmi husimamia yt-dlp, ffmpeg, na ffprobe wakati wa runtime kwenye folda ya data ya programu — hakuna kati yake kinachokuja ndani ya kisakinishi.`;

export const sw = {
  icon_alt: "Nembo ya Creelbox",
  hero_image_alt: "Creelbox: skrini ya URL yenye kiungo kilicho tayari kupakuliwa, kando ya kivinjari kilichojengewa ndani.",
  hero_banner_line1: "Bandika kiungo,",
  hero_banner_line2: "au vinjari tu.",
  title: "**Kipakuzi cha video kwa wote** kwa YouTube na tovuti nyingine 2,000+ — chenye kivinjari halisi kilichojengewa ndani.<br />Cha bure, chanzo wazi, na chako milele kwenye **Windows, macOS, Linux, na Android**.",
  tagline: "Hakuna matangazo. Hakuna akaunti. Hakuna ushawishi wa kununua. Hakuna kinachoondoka kwenye mashine yako isipokuwa upakuaji wenyewe.",
  read_in_label: "Soma kwa:",
  read_in_summary: "Soma README hii katika lugha {{LANG_COUNT}}",
  badge_release_alt: "Toleo",
  badge_build_alt: "Ujenzi",
  badge_website_alt: "Tovuti",
  badge_platforms_alt: "Mifumo",
  badge_license_alt: "Leseni",
  badge_i18n_alt: "Lugha",
    cta_website: "Tovuti",
cta_latest: "↓ Sakinisha Creelbox",
  cta_screens: "Tazama skrini",
  cta_source: "Jenga kutoka chanzo",
  cta_issue: "Ripoti tatizo",
  last_updated: "Imesasishwa mara ya mwisho: {{LAST_UPDATED}}.",
  toc_heading: "Yaliyomo",
  nav_start: "Njia 3 za Kupakua",
  nav_screens: "Skrini 4",
  nav_can: "Kinachopakuliwa",
  nav_sites: "Tovuti 2,000+",
  nav_install: "Sakinisha",
  nav_privacy: "Faragha",
  nav_faq: "Maswali",
  nav_tech: "Jenga",
  start_h2: "Njia tatu za kuanza upakuaji",
  start_paste_h3: "Bandika kiungo",
  start_paste: "Nakili anwani popote na Creelbox itakuwa inakusubiri ukirudi. Mbofyo mmoja huipeleka moja kwa moja kwenye foleni kwa wasifu wako unaotumika; mwingine hufungua kichagua umbizo cha hatua kwa hatua.",
  start_browse_h3: "Vinjari kukifikia",
  start_browse: "**Gundua** ni kivinjari halisi chenye vichupo vingi kilichojengwa moja kwa moja ndani ya programu. Tafuta video kama kawaida, bofya **Pakua**, bofya kulia kiungo chochote, au chukua mitiririko mingi kupitia kigunduzi cha ukurasa.",
  start_hotkey_h3: "Tumia njia ya mkato",
  start_hotkey: "Bonyeza njia ya mkato ya kimataifa (`Ctrl+Shift+D` / `Cmd+Shift+D`) kutoka programu yoyote ili kuweka kwenye foleni kiungo chochote kilicho kwenye ubao wako wa kunakili bila kubadilisha madirisha, ili vipakuliwa vianze ukiendelea kusoma.",
  screens_h2: "Skrini nne",
  screen_url_h3: "URL",
  screen_url_subtitle: "Viungo kimoja na makundi",
  screen_url: "Bandika kiungo kimoja na Creelbox husoma kilichopo hasa — video moja, orodha ya kucheza, kituo, au mtiririko wa moja kwa moja — na kutoa chaguo zinazofaa. Bandika viungo kadhaa kwa wakati mmoja na nakala huondolewa kiotomatiki.",
  screen_explore_h3: "Gundua",
  screen_explore_subtitle: "Kivinjari hai kilichojengewa ndani",
  screen_explore: "Kivinjari halisi chenye vichupo hai: acha kichupo na urudi kukikuta bado kimepiga hatua ulipoacha na kinacheza. Ingia mara moja hapa ili kupakua video za faragha au za wanachama bila kuhamisha faili ya vidakuzi, pamoja na kigunduzi cha mitiririko kwa ukurasa wa sasa.",
  screen_downloads_h3: "Vipakuliwa",
  screen_downloads_subtitle: "Foleni na mkaguzi",
  screen_downloads: "Kila kitu kinachoendelea na kilichokamilika, kama jedwali linaloweza kupangwa/kutafutwa au kadi pana. Chuja kwa hali, aina, au tovuti; chukua hatua za pamoja kwenye safu mlalo zilizotiwa alama; kagua faili zilizoandikwa, njia, na kumbukumbu ghafi kwenye kidirisha cha pembeni.",
  screen_profiles_h3: "Wasifu",
  screen_profiles_subtitle: "Mipangilio ya upakuaji iliyohifadhiwa",
  screen_profiles: "Wasifu ni jibu lililohifadhiwa kwa swali la <em>\"hii ipakuliwe vipi?\"</em> — azimio, kodeki, manukuu, SponsorBlock, folda, na jina la faili. Bandika hadi 5 kwenye Upau wa Haraka wa URL au weka kwa kila kipengee cha orodha ya kucheza.",
  more_screenshots_summary: "Picha zaidi za skrini — URL nyingi, Kihariri cha wasifu, Kuingia kwa Gundua, 8K HDR, Kukata na Mandhari",
  shot_bulk_cap: "Safu za kundi la URL nyingi",
  shot_editor_cap: "Kihariri cha wasifu na tokeni za majina ya faili",
  shot_explore_cap: "Mwongozo wa usalama wa kuingia katika Gundua",
  shot_8k_cap: "Uchaguzi wa 8K HDR na kodeki",
  shot_audio_cap: "Nyimbo za sauti za lugha nyingi",
  shot_part_cap: "Kitelezi cha masafa na vipande vya sura",
  shot_per_item_cap: "Ubatilishaji wa wasifu kwa kila kipengee cha orodha ya kucheza",
  shot_themes_cap: "Mandhari ya Giza na Mwanga",
  android_h2: "Creelbox kwa Android",
  android_intro: "Uzoefu asili wa simu kwa **Android 8.0+ (64-bit: `arm64-v8a`, `x86_64`)** — umejengwa kwa Capacitor, `yt-dlp` iliyopachikwa + QuickJS-ng, uunganishaji wa HD wa `MediaMuxer` bila kupoteza ubora kwenye kifaa, upokeaji kupitia Share Sheet (`Shiriki → Creelbox`), kivinjari cha Gundua kilichojengwa ndani bila matangazo chenye utambuzi wa viungo vya ukurasa moja kwa moja, kichagua folda ya kuhifadhi cha SAF, na upakuaji wa chinichini kupitia huduma ya mbele. Vifaa vya Android vya 32-bit havitumiki.",
  android_shot_pull: "Kupakua na Wasifu wa Haraka",
  android_shot_explore: "Gundua na Utambuzi wa Papo Hapo",
  android_shot_downloads: "Vipakuliwa na Maendeleo ya Papo Hapo",
  android_shot_profiles: "Wasifu Maalum",
  can_h2: "Kinachoweza kupakua",
  can_quality_h3: "Picha na sauti",
  can_quality_summary: "• Hadi **8K (4320p) / 4K HDR10** kwa 60 fps au 480p–720p ndogo<br/>• **Picha bora (AV1 · VP9)** au **Runinga janja (MP4 · H.264)**<br/>• Huruka mitiririko ya YouTube **iliyokuzwa kwa AI** kwa chaguo-msingi<br/>• Stereo inayooana, sauti ya **Surround / Dolby** na nyimbo za lugha nyingi<br/>• **Sauti pekee** (kama ilivyo au MP3, M4A, Opus, WAV, FLAC) na manukuu pekee",
  can_quality_1: "Hadi **8K (4320p)**, kupitia 4K UHD, 1440p, 1080p, 720p na chini yake",
  can_quality_2: "**60 fps na HDR10** huhifadhiwa kama zilivyo, bila kusawazishwa",
  can_quality_3: "**AV1, VP9 na H.264** — chagua kodeki, au acha wasifu upendelee moja",
  can_quality_4: "Nyimbo za sauti za **Surround na Dolby** pale tovuti inapozitoa",
  can_quality_5: "**Lugha kadhaa za sauti** kwenye video moja, zinazochaguliwa kwa kila upakuaji",
  can_quality_6: "**Sauti pekee**, iliyohifadhiwa kama ilivyo au kubadilishwa kuwa MP3, M4A, Opus, WAV au FLAC",
  can_pick_h3: "Kuchagua cha kuchukua",
  can_pick_summary: "• Video moja, Mix, orodha za kucheza, vituo na mitiririko ya moja kwa moja<br/>• Chagua masafa (mf., `1–10`), sura, ukataji kamili wa fremu au nyimbo mahususi<br/>• **Weka wasifu tofauti kwa kila kipengee cha orodha ya kucheza**<br/>• **SponsorBlock** — weka alama kama sura au kata kategoria 7 za sehemu<br/>• Ingiza sura, metadata, picha ya jalada na orodha za kucheza za `.m3u`",
  can_pick_1: "**Sehemu ya video** — buruta masafa, au chagua sura, pamoja na ukataji kamili unapohitaji fremu halisi",
  can_pick_2: "**Orodha za kucheza na vituo** — zote, N za kwanza, au zile unazotia alama",
  can_pick_3: "**Manukuu** katika lugha yoyote ambayo tovuti inayo, yakiingizwa ndani au karibu na faili, pamoja na manukuu ya kiotomatiki kukiwa hakuna mengine",
  can_pick_4: "Sehemu za **SponsorBlock** zikiwa zimewekwa alama kama sura au kukatwa",
  can_pick_5: "**Picha ndogo, sura na metadata** zikiwa zimeandikwa ndani ya faili",
  can_where_h3: "Mahali inapoenda",
  can_where_summary: "• Mahali pa jumla au ubatilishaji wa folda kwa kila wasifu<br/>• Folda ndogo za kiotomatiki za wasifu na orodha za kucheza zenye orodha za `.m3u`<br/>• **Tokeni 14 za majina ya faili** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• Tumia `/` kwenye violezo kupanga kiotomatiki katika folda zilizo ndani ya nyingine<br/>• Kasi tulivu ya maombi na vikomo vya kasi ili kuzuia vikwazo vya tovuti",
  can_where_1: "Folda moja kwa kila wasifu, au moja kwa vyote",
  can_where_2: "Majina ya faili kutoka kwenye kiolezo — kichwa, mpakiaji, tarehe, azimio, faharasa",
  can_where_3: "Orodha za kucheza zikihifadhiwa kama folda, zikiwa na `.m3u` kando yake",
  can_where_4: "Vipakuliwa kadhaa kwa wakati mmoja, pamoja na kikomo cha kasi ukitaka",
  sites_h2: "Tovuti",
  sites_line: "Creelbox hupakua kutoka **YouTube** na **tovuti nyingine 2,000+ za video, sauti, na matangazo** — zikiwemo Vimeo, Twitch, SoundCloud, Bandcamp, Reddit, Dailymotion, na PeerTube. Inaendeshwa na injini za `yt-dlp` na `FFmpeg` zinazosimamiwa wakati wa runtime ambazo husasishwa kiotomatiki ndani ya programu bila usanidi wowote wa mstari wa amri.",
  dl_h2: "Sakinisha",
  dl_requirements: "**Mahitaji:** Windows 10/11 (x64) · macOS 13+ (Apple Silicon na Intel) · Linux x86_64 (AppImage, Flatpak au tar.gz) · Android 8.0+ (APK ya 64-bit) — huhitaji Python, FFmpeg, au zana za CLI.",
  dl_oneline_note: "Skripti ya usakinishaji ya Linux husakinisha toleo la `x86_64` kwenye `~/.local/bin` na huonya ikiwa `~/.local/bin` bado haipo kwenye PATH yako.",
  dl_platform_col: "Jukwaa",
  dl_format_col: "Pakua",
  dl_notes_col: "Maelezo",
  dl_win_package_note: "Kisakinishi cha kawaida cha NSIS (`Setup.exe`), Portable (`.exe`, inashiriki `%APPDATA%\\creelbox`), au Scoop (`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`).",
  dl_mac_package_note: "Buruta hadi `Applications` (Apple Silicon na Intel), au sakinisha kupitia Homebrew cask.",
  dl_linux_package_note: "AppImage ya `x86_64` (`chmod +x`), kifurushi cha Flatpak, au kumbukumbu ya `.tar.gz` inayobebeka.",
  dl_android_package_note: "APK za Android 8.0+ za 64-bit (`arm64-v8a`, `x86_64`, au `universal` ya 64-bit) zenye kisasishi ndani ya programu; Android ya 32-bit haitumiki.",
  dl_cli_summary: "Amri za Homebrew na kisakinishi cha shell cha mstari mmoja",
  dl_grab: "Pata toleo la hivi karibuni",
  dl_win_first_h3: "Windows: uzinduzi wa kwanza",
  dl_win_smartscreen_intro: "Creelbox bado haijasainiwa kwa cheti cha msimbo, kwa hivyo Windows SmartScreen itakuonya mara ya kwanza. Chagua **More info**, kisha **Run anyway**. Checksum zinazochapishwa na kila toleo hukuruhusu kuthibitisha faili kabla ya kuiendesha.",
  dl_macos_first_h3: "macOS: uzinduzi wa kwanza",
  dl_macos_first: "Kask ya Homebrew inakufanyia hili. Ikiwa ulipakua `.dmg` moja kwa moja, macOS itazuia ufunguzi wa kwanza; fungua **Mipangilio ya Mfumo → Faragha na Usalama** na uchague **Fungua Hata Hivyo**, au ondoa alama ya karantini:",
  dl_linux_first_h3: "Linux: uzinduzi wa kwanza",
  dl_linux_first: "AppImage inahitaji ruhusa ya kutekeleza (`chmod +x`). Matoleo ya Flatpak na tar.gz hufanya kazi kama yalivyo. Kwenye Wayland, Creelbox hutumia portal kwa vidirisha vya faili na njia za mkato za kimataifa (thibitisha au unganisha njia ya mkato katika mipangilio ya Njia za Mkato za Kibodi za eneo-kazi lako ikihitajika); usimbuaji wa vidakuzi vya kivinjari hutumia Huduma ya Siri ya eneo-kazi (`org.freedesktop.secrets`). Ikiwa dirisha litafunguka tupu kwa sababu ya tatizo la kiendeshi cha GPU, unda `argv.json` kwenye folda yako ya data ya mtumiaji yenye `{\"disable-hardware-acceleration\": true}` kisha uanzishe upya.",
  shot_smartscreen_more_alt: "Windows SmartScreen, More info ikiwa imeangaziwa",
  shot_smartscreen_run_alt: "Windows SmartScreen, Run anyway ikiwa imeangaziwa",
  privacy_h2: "Faragha",
  privacy_tip_title: "Imejengwa kwa msingi wa mahali hapo.",
  privacy_tip_body: "Creelbox haina akaunti za watumiaji, haina matangazo, na haina ufuatiliaji. Vipakuliwa vyako, wasifu wako, na vikao vya kivinjari cha Gundua hubaki kwenye mashine yako mwenyewe pekee.",
  privacy_1: "**Hakuna kinachotoka bila kuomba.** Trafiki pekee ambayo Creelbox hutuma kwa chaguo-msingi ni kwa tovuti unazoelekeza, kwa GitHub kwa masasisho yake na zana za wakati wa utekelezaji za `yt-dlp` / `FFmpeg`, na ombi moja kwa YouTube wakati wa kuanza ili kuandaa tokeni za kipindi.",
  privacy_2: "**Ishara ya hiari isiyo na jina (imezimwa kwa chaguo-msingi):** Ikiwashwa chini ya *Mipangilio → Tabia*, hutuma ishara ya kila siku yenye toleo la programu, njia ya usakinishaji, OS, lugha, nchi, na hali ya usanidi wa injini pekee — **kamwe haitumi vitambulisho, URL, majina ya video, wala majina ya faili**.",
  privacy_3: "**Kuingia kunabaki kutengwa.** Vipindi katika Gundua vinaishi kwenye wasifu wa kivinjari uliotengwa kwenye diski; unapopakua kutoka tovuti uliyoingia, vidakuzi husomwa na kunakiliwa kwenye kompyuta hii, vinatumwa tu kwa tovuti inayopakuliwa, na havitumwi kamwe kwa Creelbox.",
  privacy_4: "**Maktaba yako ni faili za kawaida.** Mipangilio, hali ya foleni, kuingia kwa Gundua, na zana zilizopakuliwa vinaishi kwenye folda yako ya data ya mtumiaji (`%APPDATA%\\creelbox` kwenye Windows ikijumuisha Portable/Scoop, `~/Library/Application Support/creelbox` kwenye macOS, `${XDG_CONFIG_HOME:-~/.config}/creelbox` kwenye Linux, na `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox` kwenye Flatpak); kuondoa programu hakugusi folda hii isipokuwa uchague kuifuta. *Hifadhi faili la uchunguzi* huondoa jina lako la mtumiaji/njia ya mfumo wa uendeshaji kabla ya kufunga kumbukumbu.",
  privacy_warn_title: "Taarifa ya akaunti unapotumia Vidakuzi / kuingia kwa Gundua:",
  privacy_warn_body: "Tovuti kama YouTube zinaweza kuweka alama — na wakati mwingine kuwekea vikwazo — akaunti ambazo vidakuzi vyake vinatumiwa na zana za kupakua. Ukiingia ndani ya Gundua kwa ajili ya video za faragha au zenye kikomo cha umri, tumia akaunti ya pili inapowezekana.",
  faq_h2: "Maswali",
  faq_q1: "Je, ninahitaji kusakinisha yt-dlp au FFmpeg mwenyewe?",
  faq_a1: "Hapana. Creelbox hupakua zote mbili inapoendeshwa mara ya kwanza na hudumisha yt-dlp ikiwa ya kisasa yenyewe. FFmpeg husakinishwa mara moja na huhifadhiwa katika masasisho yote.",
  faq_q2: "Kwa nini kivinjari ndani ya kipakuzi?",
  faq_a2: "Kwa sababu baadhi ya video zipo kwa akaunti inayoweza kuziona pekee, na kwa sababu kutafuta video ni rahisi kuliko kunakili anwani yake. Kuingia ndani ya Gundua kunamaanisha Creelbox inaweza kupakua video zako za faragha, orodha za Tazama baadaye na Video ulizopenda bila wewe kuhamisha faili ya vidakuzi.",
  faq_q3: "Je, akaunti ya pili ni wazo zuri?",
  faq_a3: "Kwa YouTube, ndiyo. Upakuaji mwingi kutoka kwa akaunti moja unaweza kuvutia umakini kwake. Creelbox inapendekeza akaunti ya pili katika matumizi ya kwanza kwa sababu hiyo, na chaguo ni lako.",
  faq_q4: "Je, itaharibika tovuti ikibadilika?",
  faq_a4: "Wakati mwingine, kwa muda mfupi. yt-dlp ndiyo hubadilika kuendana, na Creelbox huiweka ikiwa imesasishwa kiotomatiki, kwa hivyo hitilafu nyingi hujirekebisha zenyewe bila sasisho la programu.",
  faq_q5: "Kwa nini \"Picha bora\" (AV1 / VP9) wakati mwingine haichezi katika QuickTime au TV za zamani?",
  faq_a5: "AV1 na VP9 hutoa ubora mkali zaidi katika ukubwa mdogo zaidi wa faili na hucheza vizuri katika VLC, mpv, na vivinjari vya kisasa. Kwa upatanifu wa uhakika kwenye TV za zamani, QuickTime, au vihariri vya video, chagua wasifu wowote wa **Runinga janja (MP4 · H.264)**.",
  faq_q6: "Je, ninaweza kuchukua sauti pekee au kuepuka vikwazo vya kasi kwenye orodha kubwa za kucheza?",
  faq_a6: "Ndiyo — chomoa sauti kama ilivyo au ubadilishe kuwa MP3, M4A, Opus, WAV, au FLAC ikiwa na picha ya jalada na lebo zimeingizwa. Kwa orodha kubwa za kucheza, acha **Upakuaji wa taratibu** kwenye *Uwiano* au *Uangalifu* chini ya *Mipangilio → Mtandao* na weka *Upakuaji kwa wakati mmoja* chini (1–2).",
  faq_q7: "Programu inazungumza lugha ngapi?",
  faq_a7: "Kiolesura kimetafsiriwa katika lugha {{LANG_COUNT}} na hufuata mfumo wako kwa chaguo-msingi.",
  faq_q8: "Je, hili ni halali?",
  faq_a8: "Kupakua kitu ambacho una haki ya kuwa nacho ni halali. Kupakua kitu ambacho huna haki nacho si halali, na hakuna zana inayobadilisha hilo. Tazama masharti hapa chini.",
  trouble_h2: "Jambo linapoharibika",
  trouble_intro: "1. **Kagua kumbukumbu ya safu:** Kwenye skrini ya *Vipakuliwa*, chagua kipengee kilichoshindwa na ufungue kichupo cha **Kumbukumbu** kwenye mkaguzi wa kulia ili kuona ujumbe kamili wa injini.\n2. **Hifadhi faili la uchunguzi:** Nenda kwenye *Mipangilio → Tabia → Hifadhi faili la uchunguzi* ili kufunga matoleo na kumbukumbu za hivi karibuni huku njia ya folda yako ya mtumiaji ikiwa imeondolewa.\n3. **Fungua ripoti ya tatizo:** Ambatisha kifurushi hicho kwenye [GitHub Issues](https://github.com/MFayizE/creelbox/issues) ili tuweze kulirudia na kulirekebisha haraka.",
  trouble_terminal_summary: "Zindua kutoka kwa terminal ili kupata kumbukumbu za kina za uzinduzi (<code>--enable-logging --v=1</code>)",
  trouble_logs_note: "Ambatisha faili iliyozalishwa au matokeo ya terminal kwenye ripoti yako ya tatizo.",
  tech_h2: "Chini ya kifuniko",
  tech_content: TECH_CONTENT,
  contrib_h2: "Kuchangia",
  contrib_line: "Ripoti za hitilafu, tafsiri (lugha {{LANG_COUNT}}), maboresho ya kiolesura, na maombi ya kuvuta (PR) yanakaribishwa. Soma [`CONTRIBUTING.md`](CONTRIBUTING.md) kwa maelezo ya conventional commits, vipande vya changelog, kanuni za PR za Kiingereza pekee, na ukaguzi unaohitajika, na [`AGENTS.md`](AGENTS.md) kwa usanifu wa msimbo.",
  tos_h2: "Masharti ya matumizi &amp; Leseni",
  tos_note: "Creelbox ni zana ya mezani ya matumizi ya jumla kwa matumizi binafsi. Unachopakua kwayo, na kama una haki ya kufanya hivyo, ni jukumu lako kujibu — ikiwa ni pamoja na masharti ya tovuti na sheria ya hakimiliki mahali unapoishi. Usiitumie kunakili au kusambaza tena kazi ambazo huna haki nazo; waandishi hawakubali dhima yoyote kwa matumizi mabaya.",
  license_h2: "Leseni",
  license_note: "Imetolewa chini ya [**GNU General Public License v3.0 au baadaye (GPLv3)**](LICENSE) — bure, chanzo wazi, na yako milele. Creelbox ilianza kama tawi la [Arroxy](https://github.com/Arroxy/Arroxy) wa [Antonio Orionus](https://github.com/antonio-orionus), ambaye notisi zake za hakimiliki zinabaki katika `LICENSE` na `THIRD_PARTY_NOTICES.txt` kama leseni hiyo inavyohitaji; Creelbox si mradi huo, haibebi chapa yake yoyote, na haijaidhinishwa wala kuungwa mkono na mwandishi wake. Hitilafu hapa zinapaswa kuripotiwa katika [hazina hii](https://github.com/MFayizE/creelbox/issues).",
  back_to_top: "↑ Rudi juu",
  footer_credit: "GPLv3 · Imejengwa na <a href=\"https://github.com/MFayizE\">@MFayizE</a>",
};
