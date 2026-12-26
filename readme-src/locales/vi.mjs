const TECH_CONTENT = `<details>
<summary><strong>Stack</strong></summary>

- **Electron** — shell máy tính để bàn đa nền tảng
- **React 19** + **TypeScript** — UI
- **Tailwind CSS v4** — tạo kiểu
- **Zustand** — quản lý trạng thái
- **yt-dlp** + **ffmpeg** — bộ máy tải xuống và ghép luồng (được lấy lúc chạy: yt-dlp luôn được cập nhật, ffmpeg/ffprobe được cài một lần và giữ nguyên qua các bản cập nhật)
- **Vite** + **electron-vite** — công cụ build
- **Vitest** + **Playwright** — kiểm thử đơn vị và end-to-end

</details>

<details>
<summary><strong>Điều kiện tiên quyết &amp; thiết lập nền tảng — Tất cả nền tảng, Windows, macOS &amp; Linux</strong></summary>

### Tất cả nền tảng

| Công cụ | Phiên bản | Cài đặt |
| --- | --- | --- |
| Git | bất kỳ | [git-scm.com](https://git-scm.com) |
| Node.js | 24.21.0 | \`mise install\` hoặc \`.node-version\` |
| Bun | 1.4.2 | \`mise install\` hoặc \`package.json\` \`packageManager\` |

Khuyến nghị: cài \`mise\`, sau đó chạy \`mise install\` trong checkout. Nếu không có mise, hãy kích hoạt thủ công Node.js từ \`.node-version\` và Bun từ \`package.json\` trước khi chạy \`bun run bootstrap\`.

### Windows

\`\`\`powershell
powershell -c "irm bun.sh/install.ps1 | iex"
\`\`\`

Visual Studio Build Tools (Phát triển máy tính để bàn với C++) và Python có thể cần thiết cho các bản rebuild gốc.

### macOS

\`\`\`bash
brew install mise
xcode-select --install
\`\`\`

Sau khi clone, chạy \`mise trust && mise install\` từ checkout. Nếu shell của bạn đã sử dụng \`fnm\`, \`nvm\` hoặc Bun từ Homebrew, hãy kích hoạt mise trong \`~/.zshrc\` để Creelbox nhận được Node.js 24.21.0 và Bun 1.4.2:

\`\`\`bash
printf '\\n# mise\\nif command -v mise >/dev/null 2>&1; then\\n  eval "$(mise activate zsh)"\\nfi\\n' >> ~/.zshrc
exec zsh
\`\`\`

### Linux (Ubuntu / Debian)

\`\`\`bash
curl -fsSL https://bun.sh/install | bash

# Phụ thuộc build + runtime Electron
sudo apt install -y build-essential python3 tar libgtk-3-0 libnss3 libasound2t64

# Chỉ kiểm thử E2E (Electron cần màn hình)
sudo apt install -y xvfb
\`\`\`

</details>

### Clone &amp; chạy

\`\`\`bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
\`\`\`

### Build &amp; đóng gói

\`\`\`bash
bun run build        # kiểm tra kiểu + biên dịch
bun run dist         # đóng gói cho OS hiện tại
bun run dist:win     # đóng gói mục tiêu Windows khi chạy trên host được hỗ trợ
\`\`\`

> \`bun run bootstrap\` cài đặt các phụ thuộc, rebuild các module gốc của Electron, xác minh Electron, chuẩn bị ffmpeg/ffprobe nhúng cho phát triển và cài đặt Playwright Chromium. Các bản phát hành lấy yt-dlp, ffmpeg và ffprobe sạch sẽ lúc runtime trong thư mục dữ liệu ứng dụng của bạn — không có gì được đóng gói bên trong trình cài đặt.`;

export const vi = {
  icon_alt: "Biểu tượng Creelbox",
  hero_image_alt: "Creelbox: màn hình URL với một liên kết sẵn sàng để tải xuống, bên cạnh trình duyệt tích hợp.",
  hero_banner_line1: "Dán một liên kết,",
  hero_banner_line2: "hoặc chỉ cần duyệt web.",
  title: "**Trình tải xuống video đa năng** cho YouTube và hơn 2.000 trang web khác — với trình duyệt thực được tích hợp sẵn.<br />Miễn phí, mã nguồn mở và thuộc quyền sở hữu của bạn trên **Windows, macOS, Linux và Android**.",
  tagline: "Không quảng cáo. Không tài khoản. Không chào mời nâng cấp. Không có gì rời khỏi máy của bạn ngoại trừ chính tệp tải xuống.",
  read_in_label: "Đọc bằng:",
  read_in_summary: "Đọc tệp README này bằng {{LANG_COUNT}} ngôn ngữ",
  badge_release_alt: "Phiên bản",
  badge_build_alt: "Build",
  badge_website_alt: "Trang web",
  badge_platforms_alt: "Nền tảng",
  badge_license_alt: "Giấy phép",
  badge_i18n_alt: "Ngôn ngữ",
    cta_website: "Trang web",
cta_latest: "↓ Cài đặt Creelbox",
  cta_screens: "Khám phá các màn hình",
  cta_source: "Build từ mã nguồn",
  cta_issue: "Báo cáo sự cố",
  last_updated: "Cập nhật lần cuối: {{LAST_UPDATED}}.",
  toc_heading: "Mục lục",
  nav_start: "3 cách để tải xuống",
  nav_screens: "4 màn hình",
  nav_can: "Khả năng tải xuống",
  nav_sites: "Hơn 2.000 trang web",
  nav_install: "Cài đặt",
  nav_privacy: "Quyền riêng tư",
  nav_faq: "Câu hỏi thường gặp",
  nav_tech: "Build",
  start_h2: "Ba cách để bắt đầu tải xuống",
  start_paste_h3: "Dán liên kết",
  start_paste: "Sao chép địa chỉ ở bất kỳ đâu và Creelbox sẽ chờ sẵn khi bạn quay lại. Một cú nhấp chuột sẽ gửi thẳng liên kết đó vào hàng đợi với hồ sơ đang hoạt động của bạn; thêm một cú nhấp nữa sẽ mở trình chọn định dạng từng bước.",
  start_browse_h3: "Duyệt đến video",
  start_browse: "**Khám phá** là một trình duyệt đa tab thực sự được tích hợp ngay trong ứng dụng. Tìm video theo cách bạn vẫn thường làm, nhấp vào **Tải xuống**, nhấp chuột phải vào bất kỳ liên kết nào hoặc lấy nhiều luồng thông qua trình phát hiện trang.",
  start_hotkey_h3: "Sử dụng phím tắt",
  start_hotkey: "Nhấn phím tắt toàn cục (`Ctrl+Shift+D` / `Cmd+Shift+D`) từ bất kỳ ứng dụng nào để đưa liên kết trong khay nhớ tạm vào hàng đợi mà không cần chuyển đổi cửa sổ, nhờ đó quá trình tải xuống bắt đầu trong khi bạn vẫn tiếp tục đọc.",
  screens_h2: "Bốn màn hình",
  screen_url_h3: "URL",
  screen_url_subtitle: "Liên kết đơn lẻ & hàng loạt",
  screen_url: "Dán một liên kết và Creelbox sẽ đọc nội dung thực tế — một video đơn lẻ, danh sách phát, kênh hoặc luồng trực tiếp — và đưa ra các lựa chọn phù hợp. Dán nhiều liên kết cùng lúc và các bản sao sẽ được tự động làm sạch.",
  screen_explore_h3: "Khám phá",
  screen_explore_subtitle: "Trình duyệt trực tiếp tích hợp",
  screen_explore: "Một trình duyệt thực sự với các tab trực tiếp: rời khỏi một tab và quay lại để thấy nó vẫn giữ nguyên vị trí cuộn và đang phát. Đăng nhập một lần tại đây để lấy các video riêng tư hoặc video dành cho hội viên mà không cần xuất tệp cookie, cộng với trình phát hiện luồng cho trang hiện tại.",
  screen_downloads_h3: "Tải xuống",
  screen_downloads_subtitle: "Hàng đợi & trình kiểm tra",
  screen_downloads: "Mọi thứ đang tải và đã hoàn tất, dưới dạng bảng có thể sắp xếp/tìm kiếm hoặc các thẻ rộng rãi. Lọc theo trạng thái, loại hoặc trang web; thực hiện hàng loạt trên các hàng đã chọn; kiểm tra các tệp đã ghi, đường dẫn và nhật ký thô trong bảng điều khiển bên cạnh.",
  screen_profiles_h3: "Hồ sơ",
  screen_profiles_subtitle: "Công thức tải xuống đã lưu",
  screen_profiles: "Hồ sơ là câu trả lời đã lưu cho câu hỏi <em>\"video này nên được tải xuống như thế nào?\"</em> — độ phân giải, codec, phụ đề, SponsorBlock, thư mục và tên tệp. Ghim tối đa 5 hồ sơ vào Thanh nhanh URL hoặc gán cho từng mục trong danh sách phát.",
  more_screenshots_summary: "Xem thêm ảnh chụp màn hình — URL hàng loạt, Trình chỉnh sửa hồ sơ, Đăng nhập Khám phá, 8K HDR, Cắt video & Chủ đề",
  shot_bulk_cap: "Các hàng hàng loạt URL",
  shot_editor_cap: "Trình chỉnh sửa hồ sơ & các token tên tệp",
  shot_explore_cap: "Hướng dẫn an toàn khi đăng nhập Khám phá",
  shot_8k_cap: "Lựa chọn 8K HDR & codec",
  shot_audio_cap: "Các bản âm thanh đa ngôn ngữ",
  shot_part_cap: "Thanh trượt phạm vi & clip chương",
  shot_per_item_cap: "Ghi đè hồ sơ cho từng mục danh sách phát",
  shot_themes_cap: "Chủ đề Tối & Sáng",
  android_h2: "Creelbox cho Android",
  android_intro: "Trải nghiệm di động gốc cho **Android 8.0+ (64-bit: `arm64-v8a`, `x86_64`)** — xây dựng bằng Capacitor, tích hợp sẵn `yt-dlp` + QuickJS-ng, ghép HD không suy hao ngay trên thiết bị bằng `MediaMuxer`, tiếp nhận qua menu chia sẻ (`Chia sẻ → Creelbox`), trình duyệt Khám phá không quảng cáo tích hợp sẵn có khả năng phát hiện liên kết trực tiếp trên trang, trình chọn thư mục lưu SAF và tải xuống nền bằng dịch vụ tiền cảnh. Không hỗ trợ thiết bị Android 32-bit.",
  android_shot_pull: "Tải xuống & Hồ sơ nhanh",
  android_shot_explore: "Khám phá & Phát hiện trực tiếp",
  android_shot_downloads: "Tải xuống & Tiến trình trực tiếp",
  android_shot_profiles: "Hồ sơ tùy chỉnh",
  can_h2: "Những gì ứng dụng có thể lấy",
  can_quality_h3: "Hình ảnh và âm thanh",
  can_quality_summary: "• Lên đến **8K (4320p) / 4K HDR10** ở 60 fps hoặc 480p–720p nhỏ gọn<br/>• **Best picture (AV1 · VP9)** hoặc **Smart TV (MP4 · H.264)**<br/>• Mặc định bỏ qua các luồng **AI-upscaled** của YouTube<br/>• Âm thanh stereo, **Surround / Dolby** tương thích & các bản đa ngôn ngữ<br/>• **Audio only** (giữ nguyên hoặc MP3, M4A, Opus, WAV, FLAC) & chỉ phụ đề",
  can_quality_1: "Lên đến **8K (4320p)**, thông qua 4K UHD, 1440p, 1080p, 720p và thấp hơn",
  can_quality_2: "**60 fps và HDR10** được giữ nguyên, không bao giờ bị nén phẳng",
  can_quality_3: "**AV1, VP9 và H.264** — chọn codec hoặc để hồ sơ ưu tiên một loại",
  can_quality_4: "Các bản âm thanh **Surround và Dolby** nếu trang web cung cấp",
  can_quality_5: "**Nhiều ngôn ngữ âm thanh** trên một video, được chọn cho mỗi lần tải xuống",
  can_quality_6: "**Audio only**, giữ nguyên hoặc chuyển đổi sang MP3, M4A, Opus, WAV hoặc FLAC",
  can_pick_h3: "Chọn nội dung cần tải",
  can_pick_summary: "• Video đơn lẻ, Mix, danh sách phát, kênh & luồng trực tiếp<br/>• Chọn phạm vi (ví dụ: `1–10`), chương, cắt chính xác từng khung hình hoặc các bản nhạc cụ thể<br/>• **Gán các hồ sơ khác nhau cho từng mục danh sách phát**<br/>• **SponsorBlock** — đánh dấu thành chương hoặc cắt bỏ 7 danh mục phân đoạn<br/>• Nhúng chương, siêu dữ liệu, ảnh bìa & danh sách `.m3u`",
  can_pick_1: "**Một phần của video** — kéo phạm vi hoặc chọn chương, với đường cắt chính xác khi bạn cần đúng khung hình",
  can_pick_2: "**Danh sách phát và kênh** — tất cả, N mục đầu tiên hoặc những mục bạn chọn",
  can_pick_3: "**Phụ đề** bằng bất kỳ ngôn ngữ nào mà trang web có, nhúng hoặc để cạnh tệp, với phụ đề tự động khi không có gì khác",
  can_pick_4: "Các phân đoạn **SponsorBlock** được đánh dấu thành chương hoặc cắt bỏ",
  can_pick_5: "**Hình thu nhỏ, chương và siêu dữ liệu** được ghi vào tệp",
  can_where_h3: "Nơi lưu trữ",
  can_where_summary: "• Điểm đến chung hoặc ghi đè thư mục theo từng hồ sơ<br/>• Tự động tạo thư mục con cho hồ sơ & danh sách phát với danh sách `.m3u`<br/>• **14 token tên tệp** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• Sử dụng `/` trong mẫu để tự động sắp xếp vào các thư mục lồng nhau<br/>• Điều tiết tốc độ tải xuống để tránh giới hạn tốc độ",
  can_where_1: "Một thư mục cho mỗi hồ sơ hoặc một thư mục cho tất cả",
  can_where_2: "Tên tệp từ một mẫu — tiêu đề, người tải lên, ngày tháng, độ phân giải, chỉ mục",
  can_where_3: "Danh sách phát được giữ dưới dạng thư mục, với tệp `.m3u` bên cạnh",
  can_where_4: "Nhiều lượt tải xuống cùng lúc, với giới hạn tốc độ nếu bạn muốn",
  sites_h2: "Trang web",
  sites_line: "Creelbox tải xuống từ **YouTube** và **hơn 2.000 trang web video, âm thanh và phát sóng khác** — bao gồm Vimeo, Twitch, SoundCloud, Bandcamp, Reddit, Dailymotion và PeerTube. Được vận hành bởi bộ máy `yt-dlp` và `FFmpeg` do ứng dụng quản lý, tự động cập nhật bên trong ứng dụng mà không cần thiết lập dòng lệnh.",
  dl_h2: "Cài đặt",
  dl_requirements: "**Yêu cầu:** Windows 10/11 (x64) · macOS 13+ (Apple Silicon & Intel) · Linux x86_64 (AppImage, Flatpak hoặc tar.gz) · Android 8.0+ (APK 64-bit) — không cần Python, FFmpeg hay công cụ CLI.",
  dl_oneline_note: "Tập lệnh cài đặt Linux cài bản `x86_64` vào `~/.local/bin` và sẽ cảnh báo nếu `~/.local/bin` chưa có trong PATH của bạn.",
  dl_platform_col: "Nền tảng",
  dl_format_col: "Tải xuống",
  dl_notes_col: "Ghi chú",
  dl_win_package_note: "Trình cài đặt NSIS tiêu chuẩn (`Setup.exe`), bản di động Portable (`.exe`, dùng chung `%APPDATA%\\creelbox`), hoặc Scoop (`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`).",
  dl_mac_package_note: "Kéo vào `Applications` (Apple Silicon & Intel) hoặc cài đặt qua Homebrew cask.",
  dl_linux_package_note: "AppImage `x86_64` (`chmod +x`), gói Flatpak hoặc kho lưu trữ `.tar.gz` di động.",
  dl_android_package_note: "APK 64-bit cho Android 8.0+ (`arm64-v8a`, `x86_64` hoặc `universal` 64-bit) kèm trình cập nhật trong ứng dụng; không hỗ trợ Android 32-bit.",
  dl_cli_summary: "Lệnh Homebrew & trình cài đặt shell một dòng",
  dl_grab: "Tải phiên bản mới nhất",
  dl_win_first_h3: "Windows: khởi chạy lần đầu",
  dl_win_smartscreen_intro: "Creelbox chưa được ký mã, vì vậy Windows SmartScreen sẽ cảnh báo bạn trong lần đầu tiên. Chọn **Thông tin thêm**, sau đó chọn **Vẫn chạy**. Các mã kiểm tra được công bố cùng với mỗi bản phát hành cho phép bạn xác minh tệp trước khi chạy.",
  dl_macos_first_h3: "macOS: khởi chạy lần đầu",
  dl_macos_first: "Homebrew cask sẽ tự động xử lý việc này cho bạn. Nếu bạn tải trực tiếp tệp `.dmg`, macOS sẽ chặn lần mở đầu tiên; hãy mở **Cài đặt hệ thống → Quyền riêng tư & Bảo mật** rồi chọn **Vẫn mở**, hoặc xóa cờ kiểm dịch:",
  dl_linux_first_h3: "Linux: khởi chạy lần đầu",
  dl_linux_first: "AppImage cần quyền thực thi (`chmod +x`). Các bản Flatpak và tar.gz chạy trực tiếp được ngay. Trên Wayland, Creelbox dùng portal cho hộp thoại tệp và phím tắt toàn cục (xác nhận hoặc gán phím tắt trong cài đặt Phím tắt bàn phím của môi trường desktop nếu cần); việc giải mã cookie trình duyệt dùng Secret Service của desktop (`org.freedesktop.secrets`). Nếu cửa sổ mở lên bị trống do lỗi trình điều khiển GPU, hãy tạo `argv.json` trong thư mục dữ liệu người dùng với nội dung `{\"disable-hardware-acceleration\": true}` rồi khởi động lại.",
  shot_smartscreen_more_alt: "Windows SmartScreen, với Thông tin thêm được làm nổi bật",
  shot_smartscreen_run_alt: "Windows SmartScreen, với Vẫn chạy được làm nổi bật",
  privacy_h2: "Quyền riêng tư",
  privacy_tip_title: "Ưu tiên cục bộ theo thiết kế.",
  privacy_tip_body: "Creelbox không có tài khoản người dùng, không quảng cáo và không theo dõi. Các lượt tải xuống, hồ sơ và phiên trình duyệt Khám phá của bạn được giữ nghiêm ngặt trên máy của riêng bạn.",
  privacy_1: "**Không có gì rời khỏi máy khi chưa hỏi.** Theo mặc định, lưu lượng mạng duy nhất Creelbox tạo ra là tới các trang web bạn chỉ định, tới GitHub để cập nhật ứng dụng và các công cụ chạy `yt-dlp` / `FFmpeg`, cùng một yêu cầu tới YouTube khi khởi động để khởi tạo mã phiên.",
  privacy_2: "**Nhịp tim ẩn danh tùy chọn (mặc định tắt):** Nếu được bật trong *Cài đặt → Hành vi*, ứng dụng sẽ gửi một ping hàng ngày chỉ chứa phiên bản ứng dụng, kênh cài đặt, hệ điều hành, ngôn ngữ, quốc gia và tình trạng thiết lập bộ máy — **không bao giờ gửi ID, URL, tiêu đề video hoặc tên tệp**.",
  privacy_3: "**Phiên đăng nhập luôn được tách biệt.** Các phiên trong Khám phá nằm trong hồ sơ trình duyệt cô lập trên ổ đĩa; khi bạn tải xuống từ trang đã đăng nhập, cookie được đọc và sao chép ngay trên máy tính này, chỉ gửi tới đúng trang đang tải xuống và không bao giờ gửi về Creelbox.",
  privacy_4: "**Thư viện của bạn chỉ là các tệp thông thường.** Cài đặt, trạng thái hàng đợi, phiên đăng nhập Khám phá và công cụ đã tải đều nằm trong thư mục dữ liệu người dùng (`%APPDATA%\\creelbox` trên Windows bao gồm cả Portable/Scoop, `~/Library/Application Support/creelbox` trên macOS, `${XDG_CONFIG_HOME:-~/.config}/creelbox` trên Linux, và `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox` trên Flatpak); gỡ cài đặt sẽ giữ nguyên thư mục này trừ khi bạn chọn xóa nó. *Lưu tệp chẩn đoán* sẽ lược bỏ tên người dùng/đường dẫn hệ điều hành trước khi đóng gói nhật ký.",
  privacy_warn_title: "Thông báo tài khoản khi sử dụng Cookie / Đăng nhập Khám phá:",
  privacy_warn_body: "Các trang web như YouTube có thể gắn cờ — và đôi khi hạn chế — các tài khoản có cookie được sử dụng bởi các công cụ tải xuống. Nếu bạn đăng nhập trong Khám phá để xem các video riêng tư hoặc video giới hạn độ tuổi, hãy sử dụng tài khoản phụ nếu có thể.",
  faq_h2: "Câu hỏi",
  faq_q1: "Tôi có cần tự cài đặt yt-dlp hoặc FFmpeg không?",
  faq_a1: "Không. Creelbox sẽ tự lấy cả hai trong lần chạy đầu tiên và tự cập nhật yt-dlp. FFmpeg được cài đặt một lần và giữ nguyên qua các bản cập nhật.",
  faq_q2: "Tại sao lại có trình duyệt bên trong trình tải xuống?",
  faq_a2: "Vì một số video chỉ tồn tại cho tài khoản có thể xem chúng và vì việc tìm video dễ dàng hơn là sao chép địa chỉ của nó. Đăng nhập trong Khám phá có nghĩa là Creelbox có thể lấy các video riêng tư, danh sách Xem sau và Video đã thích của bạn mà bạn không cần xuất tệp cookie.",
  faq_q3: "Sử dụng tài khoản thứ hai có phải là ý hay không?",
  faq_a3: "Đối với YouTube, có. Việc tải xuống quá nhiều từ một tài khoản có thể gây chú ý. Creelbox đề xuất một tài khoản phụ trong lần sử dụng đầu tiên vì lý do đó, và quyền lựa chọn là của bạn.",
  faq_q4: "Ứng dụng có bị hỏng khi trang web thay đổi không?",
  faq_a4: "Đôi khi, trong thời gian ngắn. yt-dlp là công cụ thích ứng, và Creelbox tự động cập nhật nó, vì vậy hầu hết các lỗi sẽ tự khắc phục mà không cần cập nhật ứng dụng.",
  faq_q5: "Tại sao \"Best picture\" (AV1 / VP9) đôi khi không phát được trong QuickTime hoặc TV cũ?",
  faq_a5: "AV1 và VP9 mang lại chất lượng sắc nét nhất với kích thước tệp nhỏ nhất và phát sạch sẽ trong VLC, mpv và các trình duyệt hiện đại. Để đảm bảo khả năng tương thích trên các TV cũ, QuickTime hoặc trình chỉnh sửa video, hãy chọn bất kỳ hồ sơ **Smart TV (MP4 · H.264)** nào.",
  faq_q6: "Tôi có thể chỉ lấy âm thanh hoặc tránh giới hạn tốc độ trên các danh sách phát lớn không?",
  faq_a6: "Có — trích xuất âm thanh nguyên bản hoặc chuyển đổi sang MP3, M4A, Opus, WAV hoặc FLAC với ảnh bìa và thẻ được nhúng. Đối với danh sách phát lớn, hãy giữ **Tải xuống nhẹ nhàng** ở mức *Cân bằng* hoặc *Cẩn thận* trong *Cài đặt → Mạng* và giữ số lượng *Tải xuống cùng lúc* ở mức thấp (1–2).",
  faq_q7: "Ứng dụng hỗ trợ bao nhiêu ngôn ngữ?",
  faq_a7: "Giao diện được dịch sang {{LANG_COUNT}} ngôn ngữ và mặc định tuân theo hệ thống của bạn.",
  faq_q8: "Việc này có hợp pháp không?",
  faq_a8: "Tải xuống nội dung mà bạn có quyền sở hữu là hợp pháp. Tải xuống nội dung bạn không có quyền là không hợp pháp, và không có công cụ nào thay đổi điều đó. Xem các điều khoản bên dưới.",
  trouble_h2: "Khi có sự cố xảy ra",
  trouble_intro: "1. **Kiểm tra nhật ký hàng:** Trên màn hình *Tải xuống*, chọn mục bị lỗi và mở tab **Nhật ký** trong trình kiểm tra bên phải để xem thông báo chính xác của bộ máy.\n2. **Lưu tệp chẩn đoán:** Đi tới *Cài đặt → Hành vi → Lưu chẩn đoán* để đóng gói các phiên bản và nhật ký gần đây với đường dẫn thư mục người dùng của bạn đã được xóa.\n3. **Mở một vấn đề:** Đính kèm gói đó trên [GitHub Issues](https://github.com/MFayizE/creelbox/issues) để chúng tôi có thể tái tạo và khắc phục nhanh chóng.",
  trouble_terminal_summary: "Khởi chạy từ terminal để xem nhật ký khởi động chi tiết (<code>--enable-logging --v=1</code>)",
  trouble_logs_note: "Đính kèm tệp đã tạo hoặc đầu ra terminal vào báo cáo sự cố của bạn.",
  tech_h2: "Dưới nắp máy",
  tech_content: TECH_CONTENT,
  contrib_h2: "Đóng góp",
  contrib_line: "Báo cáo lỗi, bản dịch ({{LANG_COUNT}} ngôn ngữ), cải thiện UI và các pull request đều được hoan nghênh. Đọc [`CONTRIBUTING.md`](CONTRIBUTING.md) để biết các cam kết thông thường, các đoạn nhật ký thay đổi, quy tắc PR chỉ bằng tiếng Anh và các kiểm tra bắt buộc, và [`AGENTS.md`](AGENTS.md) để biết kiến trúc cơ sở mã.",
  tos_h2: "Điều khoản sử dụng &amp; Giấy phép",
  tos_note: "Creelbox là công cụ máy tính để bàn đa năng dành cho mục đích sử dụng cá nhân. Những gì bạn tải xuống bằng công cụ này và liệu bạn có quyền tải xuống hay không là trách nhiệm của bạn — bao gồm các điều khoản của trang web và luật bản quyền nơi bạn sinh sống. Không sử dụng nó để sao chép hoặc phân phối lại tác phẩm mà bạn không có quyền; các tác giả không chịu trách nhiệm về việc lạm dụng.",
  license_h2: "Giấy phép",
  license_note: "Được phát hành theo [**GNU General Public License v3.0 or later (GPLv3)**](LICENSE) — miễn phí, mã nguồn mở và thuộc quyền sở hữu của bạn. Creelbox bắt đầu như một bản fork của [Arroxy](https://github.com/Arroxy/Arroxy) của [Antonio Orionus](https://github.com/antonio-orionus), các thông báo bản quyền của dự án đó vẫn nằm trong `LICENSE` và `THIRD_PARTY_NOTICES.txt` theo yêu cầu của giấy phép đó; Creelbox không phải là dự án đó, không mang thương hiệu của dự án đó và không được xác nhận hay hỗ trợ bởi tác giả của dự án đó. Các lỗi ở đây thuộc về [kho lưu trữ này](https://github.com/MFayizE/creelbox/issues).",
  back_to_top: "↑ Quay lại đầu trang",
  footer_credit: "GPLv3 · Được xây dựng bởi <a href=\"https://github.com/MFayizE\">@MFayizE</a>",
};
