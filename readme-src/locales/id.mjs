const TECH_CONTENT = `<details>
<summary><strong>Stack</strong></summary>

- **Electron** — shell desktop lintas platform
- **React 19** + **TypeScript** — UI
- **Tailwind CSS v4** — styling
- **Zustand** — manajemen state
- **yt-dlp** + **ffmpeg** — mesin unduh dan mux (diambil saat runtime: yt-dlp dijaga tetap terbaru, ffmpeg/ffprobe dipasang sekali dan dipertahankan di seluruh pembaruan)
- **Vite** + **electron-vite** — perkakas build
- **Vitest** + **Playwright** — pengujian unit dan end-to-end

</details>

<details>
<summary><strong>Prasyarat &amp; penyiapan platform — Semua platform, Windows, macOS &amp; Linux</strong></summary>

### Semua platform

| Alat | Versi | Instal |
| --- | --- | --- |
| Git | apa saja | [git-scm.com](https://git-scm.com) |
| Node.js | 24.21.0 | \`mise install\` atau \`.node-version\` |
| Bun | 1.4.2 | \`mise install\` atau \`package.json\` \`packageManager\` |

Direkomendasikan: instal \`mise\`, lalu jalankan \`mise install\` di direktori checkout. Tanpa mise, aktifkan Node.js secara manual dari \`.node-version\` dan Bun dari \`package.json\` sebelum \`bun run bootstrap\`.

### Windows

\`\`\`powershell
powershell -c "irm bun.sh/install.ps1 | iex"
\`\`\`

Visual Studio Build Tools (Desktop development with C++) dan Python mungkin diperlukan untuk pembangunan ulang native.

### macOS

\`\`\`bash
brew install mise
xcode-select --install
\`\`\`

Setelah kloning, jalankan \`mise trust && mise install\` dari direktori checkout. Jika shell Anda sudah menggunakan \`fnm\`, \`nvm\`, atau Homebrew Bun, aktifkan mise di \`~/.zshrc\` agar Creelbox mendapatkan Node.js 24.21.0 dan Bun 1.4.2:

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

### Kloning &amp; jalankan

\`\`\`bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
\`\`\`

### Bangun &amp; kemas

\`\`\`bash
bun run build        # typecheck + compile
bun run dist         # package for current OS
bun run dist:win     # package Windows targets when run on a supported host
\`\`\`

> \`bun run bootstrap\` memasang dependensi, membangun ulang modul native Electron, memverifikasi Electron, menyiapkan ffmpeg/ffprobe tertanam untuk pengembangan, dan memasang Playwright Chromium. Build rilis mengambil yt-dlp, ffmpeg, dan ffprobe secara bersih saat runtime di folder data aplikasi Anda — tidak satu pun disertakan di dalam penginstal.`;

export const id = {
  icon_alt: "Ikon Creelbox",
  hero_image_alt: "Creelbox: layar URL dengan tautan yang siap diunduh, di samping peramban bawaan.",
  hero_banner_line1: "Tempel tautan,",
  hero_banner_line2: "atau jelajahi saja.",
  title: "**Pengunduh video universal** untuk YouTube dan 2.000+ situs lainnya — dengan peramban nyata bawaan.<br />Gratis, bersumber terbuka, dan sepenuhnya milik Anda di **Windows, macOS, Linux, dan Android**.",
  tagline: "Tanpa iklan. Tanpa akun. Tanpa penawaran berbayar. Tidak ada yang keluar dari komputer Anda selain unduhan itu sendiri.",
  read_in_label: "Baca di:",
  read_in_summary: "Baca README ini dalam {{LANG_COUNT}} bahasa",
  badge_release_alt: "Rilis",
  badge_build_alt: "Build",
  badge_website_alt: "Situs web",
  badge_platforms_alt: "Platform",
  badge_license_alt: "Lisensi",
  badge_i18n_alt: "Bahasa",
    cta_website: "Situs web",
cta_latest: "↓ Instal Creelbox",
  cta_screens: "Lihat layar aplikasi",
  cta_source: "Bangun dari sumber",
  cta_issue: "Laporkan masalah",
  last_updated: "Terakhir diperbarui: {{LAST_UPDATED}}.",
  toc_heading: "Isi",
  nav_start: "3 Cara Mengunduh",
  nav_screens: "4 Layar Utama",
  nav_can: "Yang Bisa Diambil",
  nav_sites: "2.000+ Situs",
  nav_install: "Instal",
  nav_privacy: "Privasi",
  nav_faq: "FAQ",
  nav_tech: "Bangun",
  start_h2: "Tiga cara memulai unduhan",
  start_paste_h3: "Tempel tautan",
  start_paste: "Salin alamat di mana saja dan Creelbox sudah menyiapkannya saat Anda beralih kembali. Satu klik langsung mengirimkannya ke antrean dengan profil aktif Anda; satu klik lagi membuka pemilih format langkah demi langkah.",
  start_browse_h3: "Jelajahi langsung",
  start_browse: "**Jelajahi** adalah peramban multi-tab nyata yang terpasang langsung di dalam aplikasi. Temukan video seperti biasa, klik **Unduh**, klik kanan tautan apa pun, atau ambil beberapa stream lewat pendeteksi halaman.",
  start_hotkey_h3: "Gunakan pintasan",
  start_hotkey: "Tekan pintasan global (`Ctrl+Shift+D` / `Cmd+Shift+D`) dari aplikasi mana pun untuk memasukkan tautan apa saja yang ada di papan klip Anda ke antrean tanpa berpindah jendela, sehingga unduhan dimulai selagi Anda terus membaca.",
  screens_h2: "Empat layar utama",
  screen_url_h3: "URL",
  screen_url_subtitle: "Tautan tunggal & batch",
  screen_url: "Tempel satu tautan dan Creelbox membaca apa yang sebenarnya ada di sana — video tunggal, daftar putar, saluran, atau siaran langsung — lalu menawarkan pilihan yang sesuai. Tempel beberapa tautan sekaligus dan duplikat dibersihkan secara otomatis.",
  screen_explore_h3: "Jelajahi",
  screen_explore_subtitle: "Peramban langsung bawaan",
  screen_explore: "Peramban nyata dengan tab aktif: tinggalkan tab dan kembali dengan posisi gulir dan pemutaran yang tetap sama. Masuk sekali di sini untuk mengambil video pribadi atau khusus anggota tanpa perlu mengekspor file cookie, ditambah pendeteksi stream untuk halaman yang sedang dibuka.",
  screen_downloads_h3: "Unduhan",
  screen_downloads_subtitle: "Antrean & inspektur",
  screen_downloads: "Semua unduhan yang sedang berjalan maupun selesai, dalam bentuk tabel yang dapat diurutkan/dicari atau kartu yang lega. Saring berdasarkan status, jenis, atau situs; lakukan tindakan massal pada baris yang dicentang; periksa file yang tersimpan, jalur lokasi, dan log mentah di panel samping.",
  screen_profiles_h3: "Profil",
  screen_profiles_subtitle: "Resep unduhan tersimpan",
  screen_profiles: "Profil adalah jawaban tersimpan untuk <em>\"bagaimana ini harus diunduh?\"</em> — resolusi, codec, subtitle, SponsorBlock, folder, dan nama file. Sematkan hingga 5 profil ke Bilah Cepat URL atau tetapkan per item daftar putar.",
  more_screenshots_summary: "Tangkapan layar lainnya — URL Massal, Editor profil, sesi masuk Jelajahi, 8K HDR, Pemotongan & Tema",
  shot_bulk_cap: "Baris batch URL massal",
  shot_editor_cap: "Editor profil & token nama file",
  shot_explore_cap: "Panduan keamanan sesi masuk Jelajahi",
  shot_8k_cap: "8K HDR & pemilihan codec",
  shot_audio_cap: "Trek audio multi-bahasa",
  shot_part_cap: "Penggeser rentang & klip bab",
  shot_per_item_cap: "Penggantian profil per item daftar putar",
  shot_themes_cap: "Tema Gelap & Terang",
  android_h2: "Creelbox untuk Android",
  android_intro: "Pengalaman seluler asli untuk **Android 8.0+ (64-bit: `arm64-v8a`, `x86_64`)** — dibangun dengan Capacitor, `yt-dlp` + QuickJS-ng tersemat, penggabungan HD `MediaMuxer` di perangkat tanpa kehilangan kualitas, penerimaan dari menu berbagi (`Share → Creelbox`), peramban bawaan Jelajahi bebas iklan dengan deteksi tautan halaman langsung, pemilih folder simpan SAF, dan unduhan layanan latar depan di latar belakang. Perangkat Android 32-bit tidak didukung.",
  android_shot_pull: "Unduh & Profil Cepat",
  android_shot_explore: "Jelajahi & Deteksi Langsung",
  android_shot_downloads: "Unduhan & Progres Langsung",
  android_shot_profiles: "Profil Kustom",
  can_h2: "Yang dapat diambil",
  can_quality_h3: "Gambar dan suara",
  can_quality_summary: "• Hingga **8K (4320p) / 4K HDR10** pada 60 fps atau 480p–720p yang ringkas<br/>• **Gambar terbaik (AV1 · VP9)** atau **TV Pintar (MP4 · H.264)**<br/>• Melewati stream **hasil upscale AI** YouTube secara bawaan<br/>• Stereo yang kompatibel, audio **Surround / Dolby** & trek multi-bahasa<br/>• **Hanya audio** (disimpan apa adanya atau MP3, M4A, Opus, WAV, FLAC) & hanya subtitle",
  can_quality_1: "Hingga **8K (4320p)**, mencakup 4K UHD, 1440p, 1080p, 720p, dan di bawahnya",
  can_quality_2: "**60 fps dan HDR10** dipertahankan apa adanya, tidak pernah diturunkan",
  can_quality_3: "**AV1, VP9, dan H.264** — pilih codec-nya, atau biarkan profil mengutamakan salah satunya",
  can_quality_4: "Trek audio **Surround dan Dolby** jika situs menyediakannya",
  can_quality_5: "**Beberapa bahasa audio** dalam satu video, dipilih per unduhan",
  can_quality_6: "**Hanya audio**, disimpan apa adanya atau dikonversi ke MP3, M4A, Opus, WAV, atau FLAC",
  can_pick_h3: "Memilih yang diambil",
  can_pick_summary: "• Video tunggal, Mix, daftar putar, saluran & siaran langsung<br/>• Pilih rentang (mis. `1–10`), bab, potongan tepat per frame, atau trek tertentu<br/>• **Tetapkan profil berbeda per item daftar putar**<br/>• **SponsorBlock** — tandai sebagai bab atau potong 7 kategori segmen<br/>• Sematkan bab, metadata, sampul & daftar putar `.m3u`",
  can_pick_1: "**Sebagian video** — seret rentang, atau pilih bab, dengan potongan tepat saat Anda membutuhkan akurasi frame",
  can_pick_2: "**Daftar putar dan saluran** — semuanya, N yang pertama, atau yang Anda centang",
  can_pick_3: "**Subtitle** dalam bahasa apa pun yang tersedia di situs, disematkan atau di sebelah file, dengan teks otomatis jika tidak ada pilihan lain",
  can_pick_4: "Segmen **SponsorBlock** ditandai sebagai bab atau dipotong",
  can_pick_5: "**Gambar mini, bab, dan metadata** ditulis langsung ke dalam file",
  can_where_h3: "Tempat penyimpanan",
  can_where_summary: "• Tujuan global atau penggantian folder per profil<br/>• Subfolder profil & daftar putar otomatis dengan daftar `.m3u`<br/>• **14 token nama file** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• Gunakan `/` dalam templat untuk mengurutkan otomatis ke folder bertingkat<br/>• Tempo permintaan lembut & batas kecepatan untuk mencegah pembatasan laju",
  can_where_1: "Satu folder per profil, atau satu folder untuk semuanya",
  can_where_2: "Nama file dari templat — judul, pengunggah, tanggal, resolusi, indeks",
  can_where_3: "Daftar putar disimpan sebagai folder, dengan file `.m3u` di sebelahnya",
  can_where_4: "Beberapa unduhan sekaligus, dengan batas kecepatan jika Anda menginginkannya",
  sites_h2: "Situs",
  sites_line: "Creelbox mengunduh dari **YouTube** dan **2.000+ situs video, audio, dan siaran lainnya** — termasuk Vimeo, Twitch, SoundCloud, Bandcamp, Reddit, Dailymotion, dan PeerTube. Ditenagai oleh mesin `yt-dlp` dan `FFmpeg` yang dikelola saat runtime dan diperbarui secara otomatis di dalam aplikasi tanpa perlu penyiapan baris perintah.",
  dl_h2: "Instal",
  dl_requirements: "**Persyaratan:** Windows 10/11 (x64) · macOS 13+ (Apple Silicon & Intel) · Linux x86_64 (AppImage, Flatpak, atau tar.gz) · Android 8.0+ (APK 64-bit) — tanpa perlu Python, FFmpeg, atau alat CLI.",
  dl_oneline_note: "Skrip pemasang Linux memasang versi `x86_64` ke `~/.local/bin` dan memperingatkan jika `~/.local/bin` belum ada di PATH Anda.",
  dl_platform_col: "Platform",
  dl_format_col: "Unduh",
  dl_notes_col: "Catatan",
  dl_win_package_note: "Pemasang NSIS standar (`Setup.exe`), Portabel (`.exe`, berbagi `%APPDATA%\\creelbox`), atau Scoop (`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`).",
  dl_mac_package_note: "Seret ke `Applications` (Apple Silicon & Intel), atau instal lewat Homebrew cask.",
  dl_linux_package_note: "AppImage `x86_64` (`chmod +x`), bundel Flatpak, atau arsip portabel `.tar.gz`.",
  dl_android_package_note: "APK 64-bit Android 8.0+ (`arm64-v8a`, `x86_64`, atau `universal` 64-bit) dengan pembaru bawaan aplikasi; Android 32-bit tidak didukung.",
  dl_cli_summary: "Perintah penginstal shell satu baris & Homebrew",
  dl_grab: "Dapatkan rilis terbaru",
  dl_win_first_h3: "Windows: peluncuran pertama",
  dl_win_smartscreen_intro: "Creelbox belum ditandatangani kode, sehingga Windows SmartScreen akan menampilkan peringatan pada peluncuran pertama. Pilih **Info lebih lanjut**, lalu **Tetap jalankan**. Checksum yang dipublikasikan di setiap rilis memungkinkan Anda memverifikasi file sebelum menjalankannya.",
  dl_macos_first_h3: "macOS: peluncuran pertama",
  dl_macos_first: "Cask Homebrew menangani hal ini untuk Anda. Jika Anda mengunduh `.dmg` secara langsung, macOS akan memblokir peluncuran pertama; buka **Pengaturan Sistem → Privasi & Keamanan** dan pilih **Tetap Buka**, atau hapus atribut karantina:",
  dl_linux_first_h3: "Linux: peluncuran pertama",
  dl_linux_first: "AppImage memerlukan izin eksekusi (`chmod +x`). Versi Flatpak dan tar.gz langsung berjalan apa adanya. Di Wayland, Creelbox menggunakan portal untuk dialog file dan pintasan global (konfirmasi atau tetapkan pintasan di pengaturan Pintasan Papan Ketik desktop Anda jika diperlukan); dekripsi cookie peramban menggunakan Secret Service desktop (`org.freedesktop.secrets`). Jika jendela terbuka kosong karena masalah driver GPU, buat `argv.json` di folder data pengguna Anda dengan isi `{\"disable-hardware-acceleration\": true}` lalu mulai ulang.",
  shot_smartscreen_more_alt: "Windows SmartScreen, dengan Info lebih lanjut disorot",
  shot_smartscreen_run_alt: "Windows SmartScreen, dengan Tetap jalankan disorot",
  privacy_h2: "Privasi",
  privacy_tip_title: "Utamakan lokal sejak awal.",
  privacy_tip_body: "Creelbox tidak memiliki akun pengguna, tanpa iklan, dan tanpa pelacakan. Unduhan, profil, dan sesi peramban Jelajahi Anda tetap berada sepenuhnya di perangkat Anda sendiri.",
  privacy_1: "**Tidak ada yang dikirim tanpa izin.** Satu-satunya lalu lintas yang dibuat Creelbox secara bawaan adalah ke situs yang Anda tuju, ke GitHub untuk pembaruan aplikasi dan alat runtime `yt-dlp` / `FFmpeg`, serta satu permintaan ke YouTube saat mulai untuk menyiapkan token sesi.",
  privacy_2: "**Sinyal anonim opsional (nonaktif secara bawaan):** Jika diaktifkan di *Pengaturan → Perilaku*, mengirimkan ping harian yang hanya berisi versi aplikasi, saluran instalasi, OS, bahasa, negara, dan kesehatan penyiapan mesin pengunduh — **tidak pernah ID, URL, judul video, atau nama file**.",
  privacy_3: "**Sesi masuk tetap terpisah.** Sesi di Jelajahi disimpan dalam profil peramban terisolasi di disk; saat Anda mengunduh dari situs tempat Anda masuk, cookie dibaca dan disalin di komputer ini, dikirim hanya ke situs yang diunduh, dan tidak pernah dikirim ke Creelbox.",
  privacy_4: "**Pustaka Anda berupa file biasa.** Pengaturan, status antrean, sesi masuk Jelajahi, dan alat yang diunduh disimpan di folder data pengguna Anda (`%APPDATA%\\creelbox` di Windows termasuk Portabel/Scoop, `~/Library/Application Support/creelbox` di macOS, `${XDG_CONFIG_HOME:-~/.config}/creelbox` di Linux, dan `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox` di Flatpak); mencopot pemasangan tidak menghapus folder ini kecuali Anda memilih untuk menghapusnya. *Simpan file diagnostik* menghapus nama pengguna/jalur OS Anda sebelum mengemas log.",
  privacy_warn_title: "Pemberitahuan akun saat menggunakan Cookie / sesi masuk Jelajahi:",
  privacy_warn_body: "Situs seperti YouTube dapat menandai — dan terkadang membatasi — akun yang cookie-nya dipakai oleh alat pengunduh. Jika Anda masuk di dalam Jelajahi untuk video pribadi atau yang dibatasi usia, gunakan akun sekunder bila memungkinkan.",
  faq_h2: "Pertanyaan",
  faq_q1: "Apakah saya perlu menginstal yt-dlp atau FFmpeg sendiri?",
  faq_a1: "Tidak. Creelbox mengunduh keduanya saat pertama kali dijalankan dan menjaga yt-dlp tetap terbaru dengan sendirinya. FFmpeg dipasang sekali dan dipertahankan di seluruh pembaruan.",
  faq_q2: "Mengapa ada peramban di dalam pengunduh?",
  faq_a2: "Karena sebagian video hanya tersedia bagi akun yang dapat melihatnya, dan karena menemukan video lebih mudah daripada menyalin alamatnya. Masuk di dalam Jelajahi memungkinkan Creelbox mengambil video pribadi Anda sendiri, daftar Tonton nanti, dan Video yang disukai tanpa Anda perlu mengekspor file cookie.",
  faq_q3: "Apakah akun kedua merupakan ide yang bagus?",
  faq_a3: "Untuk YouTube, ya. Mengunduh dalam jumlah besar dari satu akun dapat menarik perhatian terhadap akun tersebut. Creelbox menyarankan akun sekunder saat pertama kali digunakan karena alasan itu, dan pilihannya tetap ada di tangan Anda.",
  faq_q4: "Apakah aplikasi akan bermasalah ketika suatu situs berubah?",
  faq_a4: "Terkadang, sebentar saja. yt-dlp yang beradaptasi, dan Creelbox menjaganya tetap terbaru secara otomatis, sehingga sebagian besar gangguan teratasi sendiri tanpa pembaruan aplikasi.",
  faq_q5: "Mengapa \"Gambar terbaik\" (AV1 / VP9) terkadang tidak bisa diputar di QuickTime atau TV lama?",
  faq_a5: "AV1 dan VP9 memberikan kualitas paling tajam dengan ukuran file terkecil dan diputar dengan lancar di VLC, mpv, serta peramban modern. Untuk kompatibilitas terjamin di TV lama, QuickTime, atau editor video, pilih profil **TV Pintar (MP4 · H.264)** mana saja.",
  faq_q6: "Bisakah saya mengambil audionya saja atau menghindari batas kecepatan pada daftar putar besar?",
  faq_a6: "Ya — ekstrak audio apa adanya atau konversi ke MP3, M4A, Opus, WAV, atau FLAC lengkap dengan gambar sampul dan tag yang disematkan. Untuk daftar putar besar, atur **Unduhan yang lembut** ke *Seimbang* atau *Hati-hati* di *Pengaturan → Jaringan* dan atur *Unduhan sekaligus* tetap rendah (1–2).",
  faq_q7: "Berapa banyak bahasa yang didukung aplikasi ini?",
  faq_a7: "Antarmukanya diterjemahkan ke dalam {{LANG_COUNT}} bahasa dan mengikuti bahasa sistem Anda secara bawaan.",
  faq_q8: "Apakah ini legal?",
  faq_a8: "Mengunduh sesuatu yang memang berhak Anda miliki itu legal. Mengunduh sesuatu yang bukan hak Anda tidak legal, dan tidak ada alat yang mengubah hal itu. Lihat ketentuan di bawah.",
  trouble_h2: "Saat terjadi masalah",
  trouble_intro: "1. **Periksa log baris:** Di layar *Unduhan*, pilih item yang gagal lalu buka tab **Log** di inspektur sebelah kanan untuk melihat pesan pasti dari mesin pengunduh.\n2. **Simpan file diagnostik:** Buka *Pengaturan → Perilaku → Simpan file diagnostik* untuk menggabungkan versi dan log terbaru dengan jalur folder pengguna Anda yang telah dihapus.\n3. **Buka laporan masalah:** Lampirkan bundel tersebut di [GitHub Issues](https://github.com/MFayizE/creelbox/issues) agar kami dapat mereproduksi dan memperbaikinya dengan cepat.",
  trouble_terminal_summary: "Jalankan dari terminal untuk log permulaan yang rinci (<code>--enable-logging --v=1</code>)",
  trouble_logs_note: "Lampirkan file yang dihasilkan atau keluaran terminal ke laporan masalah Anda.",
  tech_h2: "Di balik layar",
  tech_content: TECH_CONTENT,
  contrib_h2: "Berkontribusi",
  contrib_line: "Laporan bug, terjemahan ({{LANG_COUNT}} bahasa), penyempurnaan UI, dan pull request sangat kami sambut. Baca [`CONTRIBUTING.md`](CONTRIBUTING.md) untuk aturan conventional commits, fragmen changelog, aturan PR khusus bahasa Inggris, dan pemeriksaan wajib, serta [`AGENTS.md`](AGENTS.md) untuk arsitektur basis kode.",
  tos_h2: "Ketentuan penggunaan &amp; Lisensi",
  tos_note: "Creelbox adalah alat desktop serbaguna untuk penggunaan pribadi. Apa yang Anda unduh dengannya, dan apakah Anda berhak melakukannya, merupakan tanggung jawab Anda — termasuk ketentuan situs dan hukum hak cipta di tempat tinggal Anda. Jangan gunakan untuk menyalin atau mendistribusikan ulang karya yang tidak menjadi hak Anda; penulis tidak bertanggung jawab atas penyalahgunaan apa pun.",
  license_h2: "Lisensi",
  license_note: "Dirilis di bawah [**GNU General Public License v3.0 atau yang lebih baru (GPLv3)**](LICENSE) — gratis, bersumber terbuka, dan sepenuhnya milik Anda. Creelbox berawal sebagai fork dari [Arroxy](https://github.com/Arroxy/Arroxy) oleh [Antonio Orionus](https://github.com/antonio-orionus), yang pemberitahuan hak ciptanya tetap berada di `LICENSE` dan `THIRD_PARTY_NOTICES.txt` sebagaimana diwajibkan lisensi tersebut; Creelbox bukanlah proyek itu, tidak membawa mereknya, dan tidak didukung maupun disponsori oleh pembuatnya. Bug di sini dilaporkan ke [repositori ini](https://github.com/MFayizE/creelbox/issues).",
  back_to_top: "↑ Kembali ke atas",
  footer_credit: "GPLv3 · Dibangun oleh <a href=\"https://github.com/MFayizE\">@MFayizE</a>",
};
