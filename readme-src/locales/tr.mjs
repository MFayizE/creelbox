const TECH_CONTENT = `<details>
<summary><strong>Yığın</strong></summary>

- **Electron** — platformlar arası masaüstü kabuğu
- **React 19** + **TypeScript** — kullanıcı arayüzü
- **Tailwind CSS v4** — stillendirme
- **Zustand** — durum yönetimi
- **yt-dlp** + **ffmpeg** — indirme ve mux motoru (çalışma zamanında getirilir: yt-dlp güncel tutulur, ffmpeg/ffprobe bir kez kurulur ve güncellemeler boyunca korunur)
- **Vite** + **electron-vite** — derleme araçları
- **Vitest** + **Playwright** — birim ve uçtan uca testler

</details>

<details>
<summary><strong>Ön koşullar ve platform kurulumu — Tüm platformlar, Windows, macOS ve Linux</strong></summary>

### Tüm platformlar

| Araç | Sürüm | Kurulum |
| --- | --- | --- |
| Git | herhangi | [git-scm.com](https://git-scm.com) |
| Node.js | 24.21.0 | \`mise install\` veya \`.node-version\` |
| Bun | 1.4.2 | \`mise install\` veya \`package.json\` \`packageManager\` |

Önerilen: \`mise\` kurun, ardından checkout içinde \`mise install\` çalıştırın. Mise olmadan, \`bun run bootstrap\` öncesinde Node.js'i \`.node-version\` üzerinden ve Bun'ı \`package.json\` üzerinden manuel olarak etkinleştirin.

### Windows

\`\`\`powershell
powershell -c "irm bun.sh/install.ps1 | iex"
\`\`\`

Yerel yeniden derlemeler için Visual Studio Build Tools (C++ ile masaüstü geliştirme) ve Python gerekebilir.

### macOS

\`\`\`bash
brew install mise
xcode-select --install
\`\`\`

Klonladıktan sonra checkout içinde \`mise trust && mise install\` çalıştırın. Shell'iniz zaten \`fnm\`, \`nvm\` veya Homebrew Bun kullanıyorsa, Creelbox'ın Node.js 24.21.0 ve Bun 1.4.2 alması için \`~/.zshrc\` içinde mise'i etkinleştirin:

\`\`\`bash
printf '\\n# mise\\nif command -v mise >/dev/null 2>&1; then\\n  eval "$(mise activate zsh)"\\nfi\\n' >> ~/.zshrc
exec zsh
\`\`\`

### Linux (Ubuntu / Debian)

\`\`\`bash
curl -fsSL https://bun.sh/install | bash

# Derleme + Electron çalışma zamanı bağımlılıkları
sudo apt install -y build-essential python3 tar libgtk-3-0 libnss3 libasound2t64

# Yalnızca E2E testleri (Electron bir ekran gerektirir)
sudo apt install -y xvfb
\`\`\`

</details>

### Klonla ve çalıştır

\`\`\`bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
\`\`\`

### Derle ve paketle

\`\`\`bash
bun run build        # tip kontrolü + derleme
bun run dist         # mevcut işletim sistemi için paketle
bun run dist:win     # desteklenen bir ana bilgisayarda çalıştırıldığında Windows hedeflerini paketle
\`\`\`

> \`bun run bootstrap\` bağımlılıkları kurar, Electron yerel modüllerini yeniden derler, Electron'u doğrular, geliştirme için gömülü ffmpeg/ffprobe'u hazırlar ve Playwright Chromium'u kurar. Sürüm derlemeleri yt-dlp, ffmpeg ve ffprobe'u uygulama veri klasörünüzde çalışma zamanında temiz bir şekilde getirir — hiçbiri yükleyicinin içinde gelmez.`;

export const tr = {
  icon_alt: "Creelbox simgesi",
  hero_image_alt: "Creelbox: URL ekranı ve dahili tarayıcının yanında indirilmeye hazır bir bağlantı.",
  hero_banner_line1: "Bir bağlantı yapıştır,",
  hero_banner_line2: "ya da sadece göz at.",
  title: "**Evrensel video indiricisi**; YouTube ve 2.000'den fazla site için — gerçek bir tarayıcı dahili olarak gelir.<br />Ücretsiz, açık kaynaklı ve **Windows, macOS, Linux ve Android** üzerinde tamamen sizin.",
  tagline: "Reklam yok. Hesap yok. Satış zorlaması yok. İndirme işleminin kendisi dışında makinenizden hiçbir şey çıkmaz.",
  read_in_label: "Şu dilde oku:",
  read_in_summary: "Bu README dosyasını {{LANG_COUNT}} dilde okuyun",
  badge_release_alt: "Sürüm",
  badge_build_alt: "Derleme",
  badge_website_alt: "Web Sitesi",
  badge_platforms_alt: "Platformlar",
  badge_license_alt: "Lisans",
  badge_i18n_alt: "Diller",
    cta_website: "Web Sitesi",
cta_latest: "↓ Creelbox'yi kur",
  cta_screens: "Ekranları keşfedin",
  cta_source: "Kaynaktan derleyin",
  cta_issue: "Sorun bildirin",
  last_updated: "Son güncelleme: {{LAST_UPDATED}}.",
  toc_heading: "İçindekiler",
  nav_start: "İndirme İçin 3 Yol",
  nav_screens: "4 Ekran",
  nav_can: "Neler İndirir",
  nav_sites: "2.000+ Site",
  nav_install: "Kurulum",
  nav_privacy: "Gizlilik",
  nav_faq: "SSS",
  nav_tech: "Derleme",
  start_h2: "İndirmeye başlamanın üç yolu",
  start_paste_h3: "Bağlantı yapıştırın",
  start_paste: "Herhangi bir yerden bir adres kopyalayın, Creelbox siz geri döndüğünüzde onu hazır bekletiyor olacak. Tek tıkla aktif profilinizle doğrudan kuyruğa gönderin; bir tık daha ile adım adım biçim seçiciyi açın.",
  start_browse_h3: "Göz atarak bulun",
  start_browse: "**Keşfet**, uygulamanın içine yerleştirilmiş gerçek bir çok sekmeli tarayıcıdır. Bir videoyu normalde yaptığınız gibi bulun, **İndir** düğmesine tıklayın, herhangi bir bağlantıya sağ tıklayın veya sayfa algılayıcı aracılığıyla birden fazla akışı yakalayın.",
  start_hotkey_h3: "Kısayol tuşunu kullanın",
  start_hotkey: "Pencereler arasında geçiş yapmadan panonuzdaki bağlantıyı kuyruğa almak için herhangi bir uygulamadan genel kısayolu (`Ctrl+Shift+D` / `Cmd+Shift+D`) kullanın; böylece siz okumaya devam ederken indirmeler başlar.",
  screens_h2: "Dört ekran",
  screen_url_h3: "URL",
  screen_url_subtitle: "Tekil bağlantılar ve toplu işlemler",
  screen_url: "Bir bağlantı yapıştırın; Creelbox orada ne olduğunu (tek bir video, oynatma listesi, kanal veya canlı yayın) okur ve uygun seçenekleri sunar. Birden fazla bağlantıyı aynı anda yapıştırın, kopyalar otomatik olarak temizlenir.",
  screen_explore_h3: "Keşfet",
  screen_explore_subtitle: "Dahili canlı tarayıcı",
  screen_explore: "Canlı sekmelere sahip gerçek bir tarayıcı: bir sekmeden ayrılıp geri döndüğünüzde hala kaydırılmış ve oynatılıyor olduğunu göreceksiniz. Dışa aktarılacak çerez dosyası olmadan özel veya üyelere özel videoları almak için burada bir kez oturum açın; ayrıca mevcut sayfa için bir akış algılayıcı da mevcuttur.",
  screen_downloads_h3: "İndirmeler",
  screen_downloads_subtitle: "Kuyruk ve denetleyici",
  screen_downloads: "Sıralanabilir/aranabilir bir tablo veya geniş kartlar halinde, devam eden ve tamamlanan her şey. Duruma, türe veya siteye göre filtreleyin; işaretli satırlarda toplu işlem yapın; yan panelde yazılan dosyaları, yolları ve ham günlükleri inceleyin.",
  screen_profiles_h3: "Profiller",
  screen_profiles_subtitle: "Kayıtlı indirme tarifleri",
  screen_profiles: "Bir profil, <em>\"bu nasıl indirilmelidir?\"</em> sorusuna verilmiş kayıtlı bir cevaptır; çözünürlük, codec, altyazılar, SponsorBlock, klasör ve dosya adı. 5 taneye kadar profili URL Hızlı Çubuğuna sabitleyin veya oynatma listesi öğelerine atayın.",
  more_screenshots_summary: "Daha fazla ekran görüntüsü — Toplu URL'ler, Profil düzenleyici, Keşfet girişi, 8K HDR, Kırpma ve Temalar",
  shot_bulk_cap: "Toplu URL satırları",
  shot_editor_cap: "Profil düzenleyici ve dosya adı belirteçleri",
  shot_explore_cap: "Keşfet girişi güvenlik rehberi",
  shot_8k_cap: "8K HDR ve codec seçimi",
  shot_audio_cap: "Çok dilli ses parçaları",
  shot_part_cap: "Aralık kaydırıcısı ve bölüm klipleri",
  shot_per_item_cap: "Oynatma listesi öğesi başına profil geçersiz kılmaları",
  shot_themes_cap: "Koyu ve Açık temalar",
  android_h2: "Android için Creelbox",
  android_intro: "**Android 8.0+ (64 bit: `arm64-v8a`, `x86_64`)** için yerel mobil deneyim — Capacitor, yerleşik `yt-dlp` + QuickJS-ng, cihaz üzerinde kayıpsız `MediaMuxer` HD birleştirme, Paylaşım Sayfası üzerinden ekleme (`Paylaş → Creelbox`), canlı sayfa bağlantı algılamalı reklamsız yerleşik Keşfet tarayıcısı, SAF kayıt klasörü seçici ve ön plan hizmetiyle arka planda indirme. 32 bit Android cihazlar desteklenmez.",
  android_shot_pull: "İndirme ve Hızlı Profiller",
  android_shot_explore: "Keşfet ve Canlı Algılama",
  android_shot_downloads: "İndirmeler ve Canlı İlerleme",
  android_shot_profiles: "Özel Profiller",
  can_h2: "Neler indirebilir",
  can_quality_h3: "Görüntü ve ses",
  can_quality_summary: "• 60 fps'de **8K (4320p) / 4K HDR10**'a kadar veya kompakt 480p–720p<br/>• **Best picture (AV1 · VP9)** veya **Smart TV (MP4 · H.264)**<br/>• YouTube **yapay zeka ile ölçeklendirilmiş** akışları varsayılan olarak atlar<br/>• Uyumlu stereo, **Surround / Dolby** ses ve çok dilli parçalar<br/>• **Audio only** (olduğu gibi veya MP3, M4A, Opus, WAV, FLAC) ve sadece altyazılar",
  can_quality_1: "4K UHD, 1440p, 1080p, 720p ve altına kadar **8K (4320p)**",
  can_quality_2: "**60 fps ve HDR10** olduğu gibi korunur, asla düzleştirilmez",
  can_quality_3: "**AV1, VP9 ve H.264** — codec bileşenini seçin veya bir profilin tercih etmesine izin verin",
  can_quality_4: "Sitenin sunduğu durumlarda **Surround ve Dolby** ses parçaları",
  can_quality_5: "Tek bir videoda **birden fazla ses dili**, indirme başına seçilebilir",
  can_quality_6: "**Audio only**, olduğu gibi korunur veya MP3, M4A, Opus, WAV veya FLAC'a dönüştürülür",
  can_pick_h3: "Nelerin alınacağını seçme",
  can_pick_summary: "• Tekil videolar, Mix'ler, oynatma listeleri, kanallar ve canlı yayınlar<br/>• Aralıkları (örn. `1–10`), bölümleri, kare hassasiyetinde kırpmaları veya belirli parçaları seçin<br/>• **Oynatma listesi öğesi başına farklı profiller atayın**<br/>• **SponsorBlock** — bölüm olarak işaretleyin veya 7 segment kategorisini kesin<br/>• Bölümleri, meta verileri, kapak resmini ve `.m3u` oynatma listelerini gömün",
  can_pick_1: "**Videonun bir kısmı** — bir aralığı sürükleyin veya bölümleri seçin, kare hassasiyetinde kesim yapın",
  can_pick_2: "**Oynatma listeleri ve kanallar** — tamamı, ilk N tanesi veya işaretledikleriniz",
  can_pick_3: "Sitede bulunan herhangi bir dilde **altyazılar**, gömülü veya dosyanın yanında, başka bir şey olmadığında otomatik altyazılarla",
  can_pick_4: "**SponsorBlock** segmentleri bölüm olarak işaretlenir veya kesilir",
  can_pick_5: "Dosyanın içine yazılan **küçük resimler, bölümler ve meta veriler**",
  can_where_h3: "Nereye kaydedilir",
  can_where_summary: "• Genel hedef veya profil başına klasör geçersiz kılmaları<br/>• `.m3u` listeleriyle otomatik profil ve oynatma listesi alt klasörleri<br/>• **14 dosya adı belirteci** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• İç içe klasörlere otomatik sıralama için şablonlarda `/` kullanın<br/>• Hız sınırlarını önlemek için nazik istek hızlandırma ve hız sınırları",
  can_where_1: "Profil başına bir klasör veya her şey için tek bir klasör",
  can_where_2: "Bir şablondan dosya adları — başlık, yükleyici, tarih, çözünürlük, dizin",
  can_where_3: "Yanlarında bir `.m3u` dosyası ile klasör olarak tutulan oynatma listeleri",
  can_where_4: "İsterseniz hız sınırı ile aynı anda birkaç indirme",
  sites_h2: "Siteler",
  sites_line: "Creelbox, **YouTube** ve Vimeo, Twitch, SoundCloud, Bandcamp, Reddit, Dailymotion ve PeerTube dahil olmak üzere **2.000'den fazla video, ses ve yayın sitesinden** indirme yapar. Uygulama içinde otomatik olarak güncellenen ve komut satırı kurulumu gerektirmeyen, çalışma zamanında yönetilen `yt-dlp` ve `FFmpeg` indirme motorları tarafından desteklenir.",
  dl_h2: "Kurulum",
  dl_requirements: "**Gereksinimler:** Windows 10/11 (x64) · macOS 13+ (Apple Silicon ve Intel) · Linux x86_64 (AppImage, Flatpak veya tar.gz) · Android 8.0+ (64 bit APK) — Python, FFmpeg veya CLI aracı gerekmez.",
  dl_oneline_note: "Linux kurulum betiği `x86_64` sürümünü `~/.local/bin` dizinine kurar ve `~/.local/bin` henüz PATH içinde değilse uyarır.",
  dl_platform_col: "Platform",
  dl_format_col: "İndir",
  dl_notes_col: "Notlar",
  dl_win_package_note: "Standart NSIS yükleyicisi (`Setup.exe`), Taşınabilir (`.exe`, `%APPDATA%\\creelbox` klasörünü paylaşır) veya Scoop (`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`).",
  dl_mac_package_note: "`Applications` klasörüne sürükleyin (Apple Silicon ve Intel) veya Homebrew cask ile kurun.",
  dl_linux_package_note: "`x86_64` AppImage (`chmod +x`), Flatpak paketi veya taşınabilir `.tar.gz` arşivi.",
  dl_android_package_note: "Uygulama içi güncelleyicili Android 8.0+ 64 bit APK'lar (`arm64-v8a`, `x86_64` veya 64 bit `universal`); 32 bit Android desteklenmez.",
  dl_cli_summary: "Homebrew ve tek satırlık kabuk yükleyici komutları",
  dl_grab: "En son sürümü alın",
  dl_win_first_h3: "Windows: ilk başlatma",
  dl_win_smartscreen_intro: "Creelbox henüz kod imzalı değildir, bu nedenle Windows SmartScreen ilk seferinde sizi uyaracaktır. **Daha fazla bilgi** seçeneğini, ardından **Yine de çalıştır** düğmesini seçin. Her sürümle birlikte yayınlanan sağlama toplamları, dosyayı çalıştırmadan önce doğrulamanıza olanak tanır.",
  dl_macos_first_h3: "macOS: ilk başlatma",
  dl_macos_first: "Homebrew cask bunu senin yerine halleder. `.dmg` dosyasını doğrudan indirdiysen macOS ilk açılışı engeller; **Sistem Ayarları → Gizlilik ve Güvenlik** bölümünü açıp **Yine de Aç** seçeneğini seç veya karantina bayrağını temizle:",
  dl_linux_first_h3: "Linux: ilk başlatma",
  dl_linux_first: "AppImage çalıştırma izni gerektirir (`chmod +x`). Flatpak ve tar.gz sürümleri olduğu gibi çalışır. Wayland üzerinde Creelbox dosya iletişim kutuları ve genel kısayollar için portal kullanır (gerekirse masaüstünün Klavye Kısayolları ayarlarından kısayolu onayla veya ata); tarayıcı çerezi şifre çözme işlemi masaüstü Secret Service (`org.freedesktop.secrets`) kullanır. Bir GPU sürücü sorunu nedeniyle pencere boş açılırsa kullanıcı veri klasöründe `{\"disable-hardware-acceleration\": true}` içeren `argv.json` dosyasını oluşturup yeniden başlat.",
  shot_smartscreen_more_alt: "Windows SmartScreen, Daha fazla bilgi vurgulanmış halde",
  shot_smartscreen_run_alt: "Windows SmartScreen, Yine de çalıştır vurgulanmış halde",
  privacy_h2: "Gizlilik",
  privacy_tip_title: "Tasarım gereği yerel öncelikli.",
  privacy_tip_body: "Creelbox'ta kullanıcı hesabı, reklam veya takip yoktur. İndirmeleriniz, profilleriniz ve Keşfet tarayıcı oturumlarınız kesinlikle kendi makinenizde kalır.",
  privacy_1: "**İzinsiz hiçbir şey dışarı çıkmaz.** Creelbox'ın varsayılan olarak yaptığı tek ağ trafiği yönlendirdiğin sitelere, kendi güncellemeleri ve çalışma zamanı `yt-dlp` / `FFmpeg` araçları için GitHub'a ve oturum belirteçlerini ısıtmak amacıyla başlangıçta YouTube'a gönderdiği istektir.",
  privacy_2: "**İsteğe bağlı anonim kalp atışı (varsayılan olarak kapalı):** *Ayarlar → Davranış* altında etkinleştirilirse, yalnızca uygulama sürümü, kurulum kanalı, işletim sistemi, dil, ülke ve indirme motoru kurulum sağlığı ile günlük bir ping gönderir — **asla kimlikler, URL'ler, video başlıkları veya dosya adları gönderilmez.**",
  privacy_3: "**Oturumlar ayrı tutulur.** Keşfet içindeki oturumlar diskte yalıtılmış bir tarayıcı profilinde saklanır; oturum açtığın bir siteden indirme yaptığında çerezler bu bilgisayarda okunup kopyalanır, yalnızca indirilen siteye gönderilir ve asla Creelbox'a iletilmez.",
  privacy_4: "**Kitaplığın düz dosyalardan oluşur.** Ayarlar, kuyruk durumu, Keşfet oturumları ve indirilen araçlar kullanıcı veri klasöründe saklanır (Taşınabilir/Scoop dahil Windows'ta `%APPDATA%\\creelbox`, macOS'ta `~/Library/Application Support/creelbox`, Linux'ta `${XDG_CONFIG_HOME:-~/.config}/creelbox` ve Flatpak'ta `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox`); uygulamayı kaldırmak, silmeyi seçmediğin sürece bu klasöre dokunmaz. *Tanılama dosyasını kaydet*, günlükleri paketlemeden önce işletim sistemi kullanıcı adını/yolunu temizler.",
  privacy_warn_title: "Çerezler / Keşfet girişi kullanılırken hesap uyarısı:",
  privacy_warn_body: "YouTube gibi siteler, çerezleri indirme araçları tarafından kullanılan hesapları işaretleyebilir ve bazen kısıtlayabilir. Özel veya yaş kısıtlamalı videolar için Keşfet içinde oturum açarsanız, mümkün olduğunda ikincil bir hesap kullanın.",
  faq_h2: "Sorular",
  faq_q1: "yt-dlp veya FFmpeg'i kendim mi kurmalıyım?",
  faq_a1: "Hayır. Creelbox ilk çalıştırmada her ikisini de getirir ve yt-dlp'yi kendi kendine güncel tutar. FFmpeg bir kez kurulur ve güncellemeler boyunca korunur.",
  faq_q2: "Neden bir indiricinin içinde tarayıcı var?",
  faq_a2: "Çünkü bazı videolar yalnızca onları görebilen bir hesap için mevcuttur ve bir videoyu bulmak adresini kopyalamaktan daha kolaydır. Keşfet içinde oturum açmak, bir çerez dosyası dışa aktarmanıza gerek kalmadan Creelbox'ın kendi özel videolarınızı, Daha Sonra İzle ve Beğenilenler listelerinizi getirebileceği anlamına gelir.",
  faq_q3: "İkinci bir hesap iyi bir fikir mi?",
  faq_a3: "YouTube için evet. Bir hesaptan yoğun indirme yapmak dikkat çekebilir. Creelbox bu nedenle ilk kullanımda ikincil bir hesap önerir ve seçim sizindir.",
  faq_q4: "Bir site değiştiğinde bozulur mu?",
  faq_a4: "Bazen, kısa süreliğine. Uyum sağlayan şey yt-dlp'dir ve Creelbox onu otomatik olarak güncel tutar, bu nedenle çoğu bozulma uygulama güncellemesi olmadan kendi kendine düzelir.",
  faq_q5: "Neden \"Best picture\" (AV1 / VP9) bazen QuickTime veya eski TV'lerde oynatılmıyor?",
  faq_a5: "AV1 ve VP9, en küçük dosya boyutunda en keskin kaliteyi sunar ve VLC, mpv ve modern tarayıcılarda temiz bir şekilde oynatılır. Eski TV'lerde, QuickTime'da veya video düzenleyicilerde garantili uyumluluk için herhangi bir **Smart TV (MP4 · H.264)** profilini seçin.",
  faq_q6: "Sadece sesi alabilir miyim veya büyük oynatma listelerinde hız sınırlarını önleyebilir miyim?",
  faq_a6: "Evet — sesi olduğu gibi çıkarın veya kapak resmi ve gömülü etiketlerle MP3, M4A, Opus, WAV veya FLAC'a dönüştürün. Büyük oynatma listeleri için *Ayarlar → Ağ* altında **Nazik indirmeler** seçeneğini *Dengeli* veya *Dikkatli* olarak tutun ve *Aynı anda indirme* sayısını düşük (1–2) tutun.",
  faq_q7: "Uygulama kaç dil konuşuyor?",
  faq_a7: "Arayüz {{LANG_COUNT}} dile çevrilmiştir ve varsayılan olarak sisteminizi takip eder.",
  faq_q8: "Bu yasal mı?",
  faq_a8: "Sahip olma hakkınız olan bir şeyi indirmek yasaldır. Sahip olmadığınız bir şeyi indirmek değildir ve hiçbir araç bunu değiştirmez. Aşağıdaki şartlara bakın.",
  trouble_h2: "Bir şeyler ters gittiğinde",
  trouble_intro: "1. **Satır günlüğünü inceleyin:** *İndirmeler* ekranında, başarısız olan öğeyi seçin ve tam indirme motoru mesajını görmek için sağ taraftaki denetleyicideki **Günlükler** sekmesini açın.\n2. **Tanılama dosyası kaydedin:** Sürümleri ve son günlükleri kullanıcı klasörü yolunuz temizlenmiş şekilde paketlemek için *Ayarlar → Davranış → Tanılamaları kaydet* kısmına gidin.\n3. **Sorun açın:** Hızlıca yeniden oluşturup düzeltebilmemiz için bu paketi [GitHub Issues](https://github.com/MFayizE/creelbox/issues) kısmına ekleyin.",
  trouble_terminal_summary: "Ayrıntılı başlangıç günlükleri için terminalden başlatın (<code>--enable-logging --v=1</code>)",
  trouble_logs_note: "Oluşturulan dosyayı veya terminal çıktısını sorun raporunuza ekleyin.",
  tech_h2: "Teknik detaylar",
  tech_content: TECH_CONTENT,
  contrib_h2: "Katkıda bulunma",
  contrib_line: "Hata raporları, çeviriler ({{LANG_COUNT}} dil), arayüz iyileştirmeleri ve çekme istekleri (pull requests) kabul edilir. Geleneksel commit'ler, değişiklik günlüğü parçaları, sadece İngilizce PR kuralları ve gerekli kontroller için [`CONTRIBUTING.md`](CONTRIBUTING.md) dosyasını ve kod tabanı mimarisi için [`AGENTS.md`](AGENTS.md) dosyasını okuyun.",
  tos_h2: "Kullanım şartları ve Lisans",
  tos_note: "Creelbox, kişisel kullanım için genel amaçlı bir masaüstü aracıdır. Bununla ne indirdiğiniz ve indirme hakkınızın olup olmadığı, site şartları ve yaşadığınız yerdeki telif hakkı yasaları dahil olmak üzere sizin sorumluluğunuzdadır. Hakkınız olmayan bir çalışmayı kopyalamak veya yeniden dağıtmak için kullanmayın; yazarlar kötüye kullanım için hiçbir sorumluluk kabul etmez.",
  license_h2: "Lisans",
  license_note: " [**GNU General Public License v3.0 veya sonrası (GPLv3)**](LICENSE) altında yayınlanmıştır — ücretsiz, açık kaynaklı ve tamamen sizin. Creelbox, telif hakkı bildirimleri bu lisansın gerektirdiği şekilde `LICENSE` ve `THIRD_PARTY_NOTICES.txt` dosyalarında kalan [Antonio Orionus](https://github.com/antonio-orionus)'un [Arroxy](https://github.com/Arroxy/Arroxy) projesinin çatallanması (fork) olarak başlamıştır; Creelbox o proje değildir, markasını taşımaz ve yazarı tarafından desteklenmez veya onaylanmaz. Buradaki hatalar [bu depoya](https://github.com/MFayizE/creelbox/issues) bildirilmelidir.",
  back_to_top: "↑ Başa dön",
  footer_credit: "GPLv3 · <a href=\"https://github.com/MFayizE\">@MFayizE</a> tarafından geliştirilmiştir",
};
