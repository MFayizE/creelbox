const TECH_CONTENT = `<details>
<summary><strong>Texnik stek</strong></summary>

- **Electron** — platformalararo desktop qobig'i
- **React 19** + **TypeScript** — UI
- **Tailwind CSS v4** — stilizatsiya
- **Zustand** — holat boshqaruvi
- **yt-dlp** + **ffmpeg** — yuklab olish va birlashtirish (mux) mexanizmi (runtime'da olinadi: yt-dlp yangilanib turadi, ffmpeg/ffprobe bir marta o'rnatiladi va yangilanishlar davomida saqlanadi)
- **Vite** + **electron-vite** — qurish vositalari
- **Vitest** + **Playwright** — birlik va end-to-end testlar

</details>

<details>
<summary><strong>Talablar va platformani sozlash — Barcha platformalar, Windows, macOS va Linux</strong></summary>

### Barcha platformalar

| Vosita | Versiya | O'rnatish |
| --- | --- | --- |
| Git | istalgan | [git-scm.com](https://git-scm.com) |
| Node.js | 24.21.0 | \`mise install\` yoki \`.node-version\` |
| Bun | 1.4.2 | \`mise install\` yoki \`package.json\` \`packageManager\` |

Tavsiya: \`mise\` ni o'rnating, so'ng checkout ichida \`mise install\` ni ishga tushiring. Mise bo'lmasa, \`bun run bootstrap\` dan oldin Node.js ni \`.node-version\` dan va Bun ni \`package.json\` dan qo'lda faollashtiring.

### Windows

\`\`\`powershell
powershell -c "irm bun.sh/install.ps1 | iex"
\`\`\`

Mahalliy qayta qurishlar (native rebuilds) uchun Visual Studio Build Tools (Desktop development with C++) va Python kerak bo'lishi mumkin.

### macOS

\`\`\`bash
brew install mise
xcode-select --install
\`\`\`

Klon qilgandan so'ng checkout ichida \`mise trust && mise install\` ni ishga tushiring. Agar shellingiz allaqachon \`fnm\`, \`nvm\` yoki Homebrew orqali o'rnatilgan Bun ishlatsa, Creelbox Node.js 24.21.0 va Bun 1.4.2 ni olishi uchun \`~/.zshrc\` da mise ni faollashtiring:

\`\`\`bash
printf '\\n# mise\\nif command -v mise >/dev/null 2>&1; then\\n  eval "$(mise activate zsh)"\\nfi\\n' >> ~/.zshrc
exec zsh
\`\`\`

### Linux (Ubuntu / Debian)

\`\`\`bash
curl -fsSL https://bun.sh/install | bash

# Build + Electron ish vaqti bog'liqliklari
sudo apt install -y build-essential python3 tar libgtk-3-0 libnss3 libasound2t64

# Faqat E2E testlar uchun (Electron displeyni talab qiladi)
sudo apt install -y xvfb
\`\`\`

</details>

### Klonlash va ishga tushirish

\`\`\`bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
\`\`\`

### Qurish va paketlash

\`\`\`bash
bun run build        # turni tekshirish + kompilyatsiya
bun run dist         # joriy OT uchun paketlash
bun run dist:win     # qo'llab-quvvatlanadigan xostda Windows nishonlarini paketlash
\`\`\`

> \`bun run bootstrap\` bog'liqliklarni o'rnatadi, Electron mahalliy modullarini qayta quradi, Electron'ni tekshiradi, ishlab chiqish uchun o'rnatilgan ffmpeg/ffprobe ni tayyorlaydi va Playwright Chromium'ni o'rnatadi. Reliz tuzilmalari yt-dlp, ffmpeg va ffprobe ni runtime'da ilova ma'lumotlari papkangizga toza tarzda yuklab oladi — ularning hech biri o'rnatuvchi ichida kelmaydi.`;

export const uz = {
  icon_alt: "Creelbox belgisi",
  hero_image_alt: "Creelbox: yuklab olishga tayyor havolali URL ekrani, ichki brauzer yonida.",
  hero_banner_line1: "Havolani joylashtiring,",
  hero_banner_line2: "yoki shunchaki ko'rib chiqing.",
  title: "YouTube va 2 000+ boshqa saytlar uchun **universal video yuklab oluvchi** — haqiqiy ichki brauzer bilan.<br />Bepul, ochiq manbali va **Windows, macOS, Linux hamda Android** tizimlarida sizniki.",
  tagline: "Reklamasiz. Hisoblarsiz. Pullik takliflarsiz. Qurilmangizdan yuklab olishning o'zidan boshqa hech narsa chiqmaydi.",
  read_in_label: "O'qing:",
  read_in_summary: "Ushbu README ni {{LANG_COUNT}} tilda o'qing",
  badge_release_alt: "Reliz",
  badge_build_alt: "Qurish",
  badge_website_alt: "Veb-sayt",
  badge_platforms_alt: "Platformalar",
  badge_license_alt: "Litsenziya",
  badge_i18n_alt: "Tillar",
    cta_website: "Veb-sayt",
cta_latest: "↓ Creelbox'ni o'rnating",
  cta_screens: "Ekranlar bilan tanishish",
  cta_source: "Manbadan qurish",
  cta_issue: "Muammo haqida xabar berish",
  last_updated: "Oxirgi yangilanish: {{LAST_UPDATED}}.",
  toc_heading: "Mundarija",
  nav_start: "3 xil boshlash usuli",
  nav_screens: "4 ta ekran",
  nav_can: "Nimalarni oladi",
  nav_sites: "2 000+ sayt",
  nav_install: "O'rnatish",
  nav_privacy: "Maxfiylik",
  nav_faq: "Savol-javob",
  nav_tech: "Qurish",
  start_h2: "Yuklab olishni boshlashning uch usuli",
  start_paste_h3: "Havolani joylang",
  start_paste: "Istalgan joyda manzilni nusxalang va Creelbox'ga qaytganingizda u sizni kutib turadi. Bir marta bosish uni faol profilingiz bilan to'g'ridan-to'g'ri navbatga yuboradi; yana bir marta bosish bosqichma-bosqich format tanlagichni ochadi.",
  start_browse_h3: "Brauzerda oching",
  start_browse: "**Kashfiyot** — ilovaning o'ziga o'rnatilgan haqiqiy ko'p varaqli brauzer. Videoni odatdagidek toping, **Yuklab olish** tugmasini bosing, istalgan havolani sichqonchaning o'ng tugmasi bilan bosing yoki sahifa aniqlagichi orqali bir nechta oqimni oling.",
  start_hotkey_h3: "Tez tugmadan foydalaning",
  start_hotkey: "Oynalarni almashtirmasdan buferdagi havolani navbatga qo'yish uchun istalgan ilovadan global tez tugmani (`Ctrl+Shift+D` / `Cmd+Shift+D`) bosing — siz o'qishda davom etayotganingizda yuklab olishlar boshlanadi.",
  screens_h2: "To'rtta ekran",
  screen_url_h3: "URL",
  screen_url_subtitle: "Yakka havolalar va to'plamlar",
  screen_url: "Bitta havolani joylang va Creelbox unda aslida nima borligini — yakka video, pleylist, kanal yoki jonli efir — o'qib, mos variantlarni taklif qiladi. Bir vaqtda bir nechta havolani joylasangiz, dublikatlar avtomatik tozalanadi.",
  screen_explore_h3: "Kashfiyot",
  screen_explore_subtitle: "O'rnatilgan jonli brauzer",
  screen_explore: "Jonli varaqlarga ega haqiqiy brauzer: varaqdan chiqib qaytsangiz ham, u o'sha joyida va ijro etishda davom etayotgan bo'ladi. Cookie faylini eksport qilmasdan yopiq yoki a'zolar uchun videolarni olish uchun shu yerda bir marta tizimga kiring, shuningdek joriy sahifa uchun oqim aniqlagichidan foydalaning.",
  screen_downloads_h3: "Yuklamalar",
  screen_downloads_subtitle: "Navbat va inspektor",
  screen_downloads: "Jarayondagi va tugallangan barcha yuklamalar saralanadigan/qidiriladigan jadval yoki keng kartalar ko'rinishida. Holat, tur yoki sayt bo'yicha filtrlang; belgilangan qatorlarda ommaviy amallar bajaring; yozilgan fayllar, yo'llar va xom jurnallarni yon panelda tekshiring.",
  screen_profiles_h3: "Profillar",
  screen_profiles_subtitle: "Saqlangan yuklab olish sozlamalari",
  screen_profiles: "Profil — <em>«bu qanday yuklab olinishi kerak?»</em> degan savolga saqlangan javob: ruxsat, kodek, subtitrlar, SponsorBlock, papka va fayl nomi. URL tezkor paneliga 5 tagacha qadang yoki pleylistning har bir elementi uchun alohida belgilang.",
  more_screenshots_summary: "Ko'proq skrinshotlar — Ommaviy URLlar, Profil muharriri, Kashfiyot orqali kirish, 8K HDR, Kesish va Mavzular",
  shot_bulk_cap: "Ommaviy URLlar to'plam qatorlari",
  shot_editor_cap: "Profil muharriri va fayl nomi tokenlari",
  shot_explore_cap: "Kashfiyot orqali kirish xavfsizligi bo'yicha yo'riqnoma",
  shot_8k_cap: "8K HDR va kodek tanlash",
  shot_audio_cap: "Ko'p tilli audio treklar",
  shot_part_cap: "Diapazon slayderi va bob kliplari",
  shot_per_item_cap: "Har bir pleylist elementi uchun profil almashtirishlari",
  shot_themes_cap: "Qorong'i va yorug' mavzular",
  android_h2: "Android uchun Creelbox",
  android_intro: "**Android 8.0+ (64-bit: `arm64-v8a`, `x86_64`)** uchun mahalliy mobil ilova — Capacitor, o‘rnatilgan `yt-dlp` + QuickJS-ng, qurilmada sifat yo‘qotishsiz `MediaMuxer` HD birlashtirish, Ulashish oynasi orqali qabul qilish (`Ulashish → Creelbox`), jonli havola aniqlashga ega reklamasiz ichki Kashfiyot brauzeri, SAF saqlash papkasi tanlagichi va old rejadagi xizmat orqali fonda yuklab olish. 32-bit Android qurilmalari qo‘llab-quvvatlanmaydi.",
  android_shot_pull: "Yuklash va tezkor profillar",
  android_shot_explore: "Kashfiyot va jonli aniqlash",
  android_shot_downloads: "Yuklamalar va jonli jarayon",
  android_shot_profiles: "Maxsus profillar",
  can_h2: "Nimalarni yuklab olishi mumkin",
  can_quality_h3: "Tasvir va ovoz",
  can_quality_summary: "• **8K (4320p) / 4K HDR10** 60 fps gacha yoki ixcham 480p–720p<br/>• **Eng yaxshi tasvir (AV1 · VP9)** yoki **Aqlli TV (MP4 · H.264)**<br/>• Standart bo'yicha YouTube'ning **SI kattalashtirgan** oqimlarini o'tkazib yuboradi<br/>• Mos stereo, **Surround / Dolby** audio va ko'p tilli treklar<br/>• **Faqat audio** (asl holicha yoki MP3, M4A, Opus, WAV, FLAC) va faqat subtitrlar",
  can_quality_1: "**8K (4320p)** gacha, 4K UHD, 1440p, 1080p, 720p va undan pastigacha",
  can_quality_2: "**60 fps va HDR10** asl holicha saqlanadi, soddalashtirilmaydi",
  can_quality_3: "**AV1, VP9 va H.264** — kodekni tanlang yoki profil o'zi afzal ko'rsin",
  can_quality_4: "Sayt taklif qilgan joylarda **Surround va Dolby** audio treklari",
  can_quality_5: "Bitta videoda **bir nechta audio tillar**, har bir yuklashda tanlanadi",
  can_quality_6: "**Faqat audio**, asl holicha saqlanadi yoki MP3, M4A, Opus, WAV yoxud FLAC ga aylantiriladi",
  can_pick_h3: "Nimani olishni tanlash",
  can_pick_summary: "• Yakka videolar, Mixlar, pleylistlar, kanallar va jonli efirlar<br/>• Diapazonlar (mas., `1–10`), boblar, kadrgacha aniq kesishlar yoki aniq treklarni tanlang<br/>• **Har bir pleylist elementiga turli profillarni belgilang**<br/>• **SponsorBlock** — boblar sifatida belgilash yoki 7 ta segment toifasini kesib tashlash<br/>• Boblar, metama'lumotlar, muqova rasmi va `.m3u` pleylistlarni joylash",
  can_pick_1: "**Videoning bir qismi** — diapazonni belgilang yoki boblarni tanlang, aniq kadr kerak bo'lganda aniq kesish bilan",
  can_pick_2: "**Pleylistlar va kanallar** — hammasi, birinchi N tasi yoki siz belgilaganlari",
  can_pick_3: "Saytda mavjud istalgan tildagi **subtitrlar** — fayl ichiga joylangan yoki yonida, boshqasi bo'lmaganda avtomatik taglavhalar bilan",
  can_pick_4: "**SponsorBlock** segmentlari boblar sifatida belgilanadi yoki kesib tashlanadi",
  can_pick_5: "**Muqovalar, boblar va metama'lumotlar** fayl ichiga yoziladi",
  can_where_h3: "Qayerga saqlanadi",
  can_where_summary: "• Umumiy manzil yoki har bir profil uchun alohida papka almashtirishlari<br/>• `.m3u` ro'yxatli avtomatik profil va pleylist pastki jildlari<br/>• **14 ta fayl nomi tokeni** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• Ichma-ich papkalarga avtomatik saralash uchun shablonlarda `/` dan foydalaning<br/>• Cheklovlarning oldini olish uchun yumshoq so'rov sur'ati va tezlik chegaralari",
  can_where_1: "Har bir profil uchun alohida papka yoki hammasi uchun bitta",
  can_where_2: "Shablondan fayl nomlari — sarlavha, muallif, sana, ruxsat, tartib raqami",
  can_where_3: "Pleylistlar papka sifatida, yonida `.m3u` bilan saqlanadi",
  can_where_4: "Bir vaqtda bir nechta yuklama, istasangiz tezlik chegarasi bilan",
  sites_h2: "Saytlar",
  sites_line: "Creelbox **YouTube** va **2 000+ boshqa video, audio va translyatsiya saytlaridan** — jumladan Vimeo, Twitch, SoundCloud, Bandcamp, Reddit, Dailymotion va PeerTube'dan yuklab oladi. Buyruqlar qatorida hech qanday sozlashsiz ilova ichida avtomatik yangilanadigan, runtime'da boshqariluvchi `yt-dlp` va `FFmpeg` mexanizmlari asosida ishlaydi.",
  dl_h2: "O'rnatish",
  dl_requirements: "**Talablar:** Windows 10/11 (x64) · macOS 13+ (Apple Silicon va Intel) · Linux x86_64 (AppImage, Flatpak yoki tar.gz) · Android 8.0+ (64-bit APK) — Python, FFmpeg yoki CLI vositalari talab qilinmaydi.",
  dl_oneline_note: "Linux o‘rnatish skripti `x86_64` versiyasini `~/.local/bin` ichiga o‘rnatadi va `~/.local/bin` hali PATH’ingizda bo‘lmasa ogohlantiradi.",
  dl_platform_col: "Platforma",
  dl_format_col: "Yuklab olish",
  dl_notes_col: "Eslatmalar",
  dl_win_package_note: "Standart NSIS o‘rnatuvchisi (`Setup.exe`), portativ versiya (`.exe`, `%APPDATA%\\creelbox` papkasidan birgalikda foydalanadi) yoki Scoop (`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`).",
  dl_mac_package_note: "`Applications` ga sudrab olib boring (Apple Silicon va Intel) yoki Homebrew cask orqali o'rnating.",
  dl_linux_package_note: "`x86_64` AppImage (`chmod +x`), Flatpak paketi yoki portativ `.tar.gz` arxivi.",
  dl_android_package_note: "Ilova ichidagi yangilovchiga ega Android 8.0+ 64-bit APK’lar (`arm64-v8a`, `x86_64` yoki 64-bit `universal`); 32-bit Android qo‘llab-quvvatlanmaydi.",
  dl_cli_summary: "Homebrew va bir qatorli shell o'rnatish buyruqlari",
  dl_grab: "Oxirgi relizni yuklab olish",
  dl_win_first_h3: "Windows: birinchi ishga tushirish",
  dl_win_smartscreen_intro: "Creelbox hali kod imzosi bilan imzolanmagan, shuning uchun birinchi marta Windows SmartScreen sizni ogohlantiradi. **More info**, so'ng **Run anyway** ni tanlang. Har bir reliz bilan chop etiladigan nazorat yig'indilari (checksum) faylni ishga tushirishdan oldin tekshirish imkonini beradi.",
  dl_macos_first_h3: "macOS: birinchi ishga tushirish",
  dl_macos_first: "Homebrew cask buni siz uchun bajaradi. Agar `.dmg` faylini bevosita yuklab olgan bo‘lsangiz, macOS birinchi ishga tushirishni bloklaydi; **Tizim sozlamalari → Maxfiylik va xavfsizlik** bo‘limini oching va **Baribir ochish** ni tanlang yoki karantin belgisini olib tashlang:",
  dl_linux_first_h3: "Linux: birinchi ishga tushirish",
  dl_linux_first: "AppImage bajarish ruxsatini talab qiladi (`chmod +x`). Flatpak va tar.gz versiyalari shundoq ishlaydi. Wayland’da Creelbox fayl oynalari va global tez tugmalar uchun portaldan foydalanadi (kerak bo‘lsa, tez tugmani ish stolingizning Klaviatura tez tugmalari sozlamalarida tasdiqlang yoki tayinlang); brauzer cookie shifrini ochish ish stolining Secret Service (`org.freedesktop.secrets`) xizmatidan foydalanadi. Agar GPU drayveri muammosi tufayli oyna bo‘sh ochilsa, foydalanuvchi ma’lumotlar papkangizda `{\"disable-hardware-acceleration\": true}` yozilgan `argv.json` faylini yarating va qayta ishga tushiring.",
  shot_smartscreen_more_alt: "Windows SmartScreen, More info ta'kidlangan holda",
  shot_smartscreen_run_alt: "Windows SmartScreen, Run anyway ta'kidlangan holda",
  privacy_h2: "Maxfiylik",
  privacy_tip_title: "Loyihalashdan mahalliy ustuvorlik.",
  privacy_tip_body: "Creelbox'da foydalanuvchi hisoblari, reklama va kuzatuv yo'q. Yuklamalaringiz, profillaringiz va Kashfiyot brauzeri sessiyalaringiz qat'iy ravishda o'z qurilmangizda qoladi.",
  privacy_1: "**So‘ramasdan hech narsa chiqmaydi.** Creelbox sukut bo‘yicha faqat siz ko‘rsatgan saytlarga, o‘z yangilanishlari va ish vaqti `yt-dlp` / `FFmpeg` vositalari uchun GitHub’ga hamda seans tokenlarini tayyorlash uchun ishga tushganda YouTube’ga so‘rov yuboradi.",
  privacy_2: "**Ixtiyoriy anonim signal (standart o'chiq):** *Sozlamalar → Xatti-harakat* ostida yoqilsa, kuniga bir marta faqat ilova versiyasi, o'rnatish kanali, OT, til, mamlakat va mexanizmni sozlash holatini yuboradi — **hech qachon ID, URL, video sarlavhalari yoki fayl nomlari yuborilmaydi**.",
  privacy_3: "**Kirishlar ajratilgan holda qoladi.** Kashfiyot’dagi seanslar diskdagi izolyatsiyalangan brauzer profilida saqlanadi; siz tizimga kirgan saytdan yuklab olganingizda cookie-fayllar shu kompyuterda o‘qiladi va nusxalanadi, faqat yuklanayotgan saytga yuboriladi va hech qachon Creelbox’ga yuborilmaydi.",
  privacy_4: "**Kutubxonangiz oddiy fayllardir.** Sozlamalar, navbat holati, Kashfiyot kirishlari va yuklangan vositalar foydalanuvchi ma’lumotlar papkangizda saqlanadi (Windows’da Portable/Scoop bilan `%APPDATA%\\creelbox`, macOS’da `~/Library/Application Support/creelbox`, Linux’da `${XDG_CONFIG_HOME:-~/.config}/creelbox` va Flatpak’da `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox`); dasturni o‘chirish bu papkaga tegmaydi, agar o‘chirishga o‘zingiz rozilik bermasangiz. *Diagnostika faylini saqlash* jurnallarni to‘plashdan oldin OS foydalanuvchi nomi/yo‘lini olib tashlaydi.",
  privacy_warn_title: "Cookies / Kashfiyot orqali kirishdan foydalanishda hisob haqida eslatma:",
  privacy_warn_body: "YouTube kabi saytlar cookieslari yuklab olish vositalari tomonidan ishlatiladigan hisoblarni belgilashi — va ba'zida cheklashi — mumkin. Agar yopiq yoki yosh cheklovli videolar uchun Kashfiyot ichida kirsangiz, iloji boricha qo'shimcha hisobdan foydalaning.",
  faq_h2: "Savollar",
  faq_q1: "yt-dlp yoki FFmpeg ni o'zim o'rnatishim kerakmi?",
  faq_a1: "Yo'q. Creelbox birinchi ishga tushirilishda ikkalasini ham yuklab oladi va yt-dlp ni o'zi yangilab boradi. FFmpeg esa bir marta o'rnatiladi va yangilanishlar davomida saqlanadi.",
  faq_q2: "Nega yuklab oluvchi ichida brauzer bor?",
  faq_a2: "Chunki ba'zi videolar faqat ularni ko'ra oladigan hisob uchun mavjud va videoni topish uning manzilini nusxalashdan osonroq. Kashfiyot ichida tizimga kirish Creelbox'ga cookie faylini eksport qilmasdan o'zingizning yopiq videolaringizni, «Keyinroq ko'rish» va Yoqtirgan videolar ro'yxatlaringizni yuklab olish imkonini beradi.",
  faq_q3: "Ikkinchi hisobdan foydalanish yaxshi fikrmi?",
  faq_a3: "YouTube uchun, ha. Bitta hisobdan ko'p yuklab olish unga e'tiborni tortishi mumkin. Creelbox shu sababli birinchi foydalanishda qo'shimcha hisobni tavsiya qiladi, tanlov esa o'zingizda.",
  faq_q4: "Sayt o'zgarganda u ishlamay qoladimi?",
  faq_a4: "Ba'zida, qisqa muddatga. Moslashadigan qism bu yt-dlp bo'lib, Creelbox uni avtomatik yangilab turadi, shuning uchun aksariyat nosozliklar ilovani yangilamasdan o'z-o'zidan tuzaladi.",
  faq_q5: "Nega «Eng yaxshi tasvir» (AV1 / VP9) ba'zan QuickTime yoki eski televizorlarda ijro etilmaydi?",
  faq_a5: "AV1 va VP9 eng kichik fayl hajmida eng tiniq sifatni beradi hamda VLC, mpv va zamonaviy brauzerlarda muammosiz ijro etiladi. Eski televizorlar, QuickTime yoki video muharrirlarida kafolatlangan moslik uchun istalgan **Aqlli TV (MP4 · H.264)** profilini tanlang.",
  faq_q6: "Faqat audioni olsam yoki katta pleylistlarda cheklovlardan qochsam bo'ladimi?",
  faq_a6: "Ha — audioni asl holicha ajratib oling yoki muqova rasmi va teglari joylangan holda MP3, M4A, Opus, WAV yoxud FLAC ga aylantiring. Katta pleylistlar uchun *Sozlamalar → Tarmoq* ostida **Yumshoq yuklamalar**ni *Muvozanatli* yoki *Ehtiyotkor* da saqlang va *Bir vaqtda yuklamalar*ni pastroq (1–2) qo'ying.",
  faq_q7: "Ilova nechta tilda ishlaydi?",
  faq_a7: "Interfeys {{LANG_COUNT}} ta tilga tarjima qilingan va standart bo'yicha tizimingiz tiliga amal qiladi.",
  faq_q8: "Bu qonuniymi?",
  faq_a8: "Olish huquqingiz bor narsani yuklab olish qonuniy. Huquqingiz bo'lmagan narsani yuklab olish esa yo'q, va hech bir vosita buni o'zgartirmaydi. Quyidagi shartlarga qarang.",
  trouble_h2: "Xatolik yuz berganda",
  trouble_intro: "1. **Qator jurnalini tekshiring:** *Yuklamalar* ekranida muvaffaqiyatsiz elementni tanlang va mexanizmning aniq xabarini ko'rish uchun o'ng tomondagi inspektorda **Jurnallar** varag'ini oching.\n2. **Diagnostika faylini saqlang:** Versiyalar va oxirgi jurnallarni foydalanuvchi papkasi yo'lisiz bitta faylga jamlash uchun *Sozlamalar → Xatti-harakat → Diagnostika faylini saqlash* ga o'ting.\n3. **Issue oching:** Muammoni tezroq takrorlab tuzatishimiz uchun o'sha faylni [GitHub Issues](https://github.com/MFayizE/creelbox/issues) ga biriktiring.",
  trouble_terminal_summary: "Batafsil ishga tushish jurnallari uchun terminaldan ishga tushiring (<code>--enable-logging --v=1</code>)",
  trouble_logs_note: "Yaratilgan fayl yoki terminal natijasini muammo haqidagi xabaringizga biriktiring.",
  tech_h2: "Texnik tafsilotlar",
  tech_content: TECH_CONTENT,
  contrib_h2: "Hissa qo'shish",
  contrib_line: "Xatoliklar haqidagi hisobotlar, tarjimalar ({{LANG_COUNT}} til), UI sayqallash va pull request'lar mamnuniyat bilan qabul qilinadi. Conventional commits, o'zgarishlar jurnali (changelog) qismlari, faqat inglizcha PR qoidalari va majburiy tekshiruvlar uchun [`CONTRIBUTING.md`](CONTRIBUTING.md) ni, kod bazasi arxitekturasi uchun esa [`AGENTS.md`](AGENTS.md) ni o'qing.",
  tos_h2: "Foydalanish shartlari va litsenziya",
  tos_note: "Creelbox — shaxsiy foydalanish uchun umumiy maqsadli desktop vosita. U bilan nima yuklab olishingiz va bunga huquqingiz bor-yo'qligi — jumladan sayt shartlari va yashash joyingizdagi mualliflik huquqi qonunlari bo'yicha javobgarlik o'z zimmangizda. Foydalanish huquqingiz bo'lmagan ishlarni nusxalash yoki tarqatish uchun undan foydalanmang; mualliflar noto'g'ri foydalanish uchun hech qanday javobgarlikni o'z zimmasiga olmaydi.",
  license_h2: "Litsenziya",
  license_note: "[**GNU General Public License v3.0 yoki undan keyingi (GPLv3)**](LICENSE) ostida chiqarilgan — bepul, ochiq manbali va sizniki. Creelbox [Antonio Orionus](https://github.com/antonio-orionus) yaratgan [Arroxy](https://github.com/Arroxy/Arroxy) loyihasining forki sifatida boshlangan bo'lib, ushbu litsenziya talabiga ko'ra uning mualliflik huquqi bildirishnomalari `LICENSE` va `THIRD_PARTY_NOTICES.txt` da saqlanadi; Creelbox o'sha loyiha emas, uning hech qanday brendingini olib yurmaydi hamda uning muallifi tomonidan ma'qullanmaydi va qo'llab-quvvatlanmaydi. Bu yerdagi xatoliklar [ushbu repozitoriyga](https://github.com/MFayizE/creelbox/issues) tegishli.",
  back_to_top: "↑ Yuqoriga qaytish",
  footer_credit: "GPLv3 · <a href=\"https://github.com/MFayizE\">@MFayizE</a> tomonidan yaratilgan",
};
