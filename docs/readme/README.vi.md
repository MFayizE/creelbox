<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../brand/logo/wordmark-reversed.svg">
  <source media="(prefers-color-scheme: light)" srcset="../../brand/logo/wordmark-primary.svg">
  <img alt="Creelbox" src="../../brand/logo/wordmark-primary.svg" height="58">
</picture>

**Trình tải xuống video đa năng** cho YouTube và hơn 2.000 trang web khác — với trình duyệt thực được tích hợp sẵn.<br />Miễn phí, mã nguồn mở và thuộc quyền sở hữu của bạn trên **Windows, macOS, Linux và Android**.

**Không quảng cáo. Không tài khoản. Không chào mời nâng cấp. Không có gì rời khỏi máy của bạn ngoại trừ chính tệp tải xuống.**

[![Phiên bản](https://img.shields.io/github/v/release/MFayizE/creelbox?label=Release&color=A7FF00&labelColor=071B18)](https://github.com/MFayizE/creelbox/releases/latest) [![Build](https://img.shields.io/github/actions/workflow/status/MFayizE/creelbox/release.yml?label=Build&labelColor=071B18)](https://github.com/MFayizE/creelbox/actions/workflows/release.yml) [![Trang web](https://img.shields.io/badge/Website-creelbox-A7FF00?labelColor=071B18)](https://mfayize.github.io/creelbox/) ![Nền tảng](https://img.shields.io/badge/platforms-Windows%20%7C%20macOS%20%7C%20Linux%20%7C%20Android-A7FF00?labelColor=071B18) [![Giấy phép](https://img.shields.io/badge/licence-GPLv3-A7FF00?labelColor=071B18)](../../LICENSE) ![Ngôn ngữ](https://img.shields.io/badge/languages-50-A7FF00?labelColor=071B18)

[**Trang web ↗**](https://mfayize.github.io/creelbox/) &nbsp;·&nbsp; [**↓ Cài đặt Creelbox**](#install) &nbsp;·&nbsp; [Khám phá các màn hình](#the-four-screens) &nbsp;·&nbsp; [Build từ mã nguồn](#under-the-hood) &nbsp;·&nbsp; [Báo cáo sự cố](https://github.com/MFayizE/creelbox/issues)

<img src="../../build/banners/vi-681cc7fcb8.jpg" alt="Creelbox: màn hình URL với một liên kết sẵn sàng để tải xuống, bên cạnh trình duyệt tích hợp." width="1200" />

[3 cách để tải xuống](#three-ways-to-start-a-download) · [4 màn hình](#the-four-screens) · [Khả năng tải xuống](#what-it-can-fetch) · [Hơn 2.000 trang web](#sites) · [Cài đặt](#install) · [Quyền riêng tư](#privacy) · [Câu hỏi thường gặp](#questions) · [Build](#under-the-hood)

</div>

<details>
<summary>🌐 Đọc tệp README này bằng 50 ngôn ngữ</summary>

<br/>

[Afaan Oromoo](README.om.md) · [Bahasa Indonesia](README.id.md) · [Català](README.ca.md) · [Čeština](README.cs.md) · [Dansk](README.da.md) · [Deutsch](README.de.md) · [Eesti](README.et.md) · [English](../../README.md) · [Español](README.es.md) · [Euskara](README.eu.md) · [Français](README.fr.md) · [Galego](README.gl.md) · [Hrvatski](README.hr.md) · [Italiano](README.it.md) · [Kiswahili](README.sw.md) · [Latviešu](README.lv.md) · [Lietuvių](README.lt.md) · [Magyar](README.hu.md) · [Nederlands](README.nl.md) · [Norsk bokmål](README.nb.md) · [O'zbekcha](README.uz.md) · [Polski](README.pl.md) · [Português](README.pt.md) · [Română](README.ro.md) · [Slovenčina](README.sk.md) · [Slovenščina](README.sl.md) · [Suomi](README.fi.md) · [Svenska](README.sv.md) · **Tiếng Việt** · [Türkçe](README.tr.md) · [አማርኛ](README.am.md) · [עברית](README.he.md) · [العربية](README.ar.md) · [اردو](README.ur.md) · [پښتو](README.ps.md) · [فارسی](README.fa.md) · [বাংলা](README.bn.md) · [हिन्दी](README.hi.md) · [ไทย](README.th.md) · [မြန်မာဘာသာ](README.my.md) · [ខ្មែរ](README.km.md) · [Ελληνικά](README.el.md) · [Български](README.bg.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Українська](README.uk.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [繁體中文](README.zh-Hant.md)

</details>

---

## <a id="three-ways-to-start-a-download"></a>Ba cách để bắt đầu tải xuống

| 📋 Dán liên kết | 🧭 Duyệt đến video | ⚡ Sử dụng phím tắt |
| :--- | :--- | :--- |
| Sao chép địa chỉ ở bất kỳ đâu và Creelbox sẽ chờ sẵn khi bạn quay lại. Một cú nhấp chuột sẽ gửi thẳng liên kết đó vào hàng đợi với hồ sơ đang hoạt động của bạn; thêm một cú nhấp nữa sẽ mở trình chọn định dạng từng bước. | **Khám phá** là một trình duyệt đa tab thực sự được tích hợp ngay trong ứng dụng. Tìm video theo cách bạn vẫn thường làm, nhấp vào **Tải xuống**, nhấp chuột phải vào bất kỳ liên kết nào hoặc lấy nhiều luồng thông qua trình phát hiện trang. | Nhấn phím tắt toàn cục (`Ctrl+Shift+D` / `Cmd+Shift+D`) từ bất kỳ ứng dụng nào để đưa liên kết trong khay nhớ tạm vào hàng đợi mà không cần chuyển đổi cửa sổ, nhờ đó quá trình tải xuống bắt đầu trong khi bạn vẫn tiếp tục đọc. |

## <a id="the-four-screens"></a>Bốn màn hình

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>1. URL — Liên kết đơn lẻ & hàng loạt</h3>
      <p>Dán một liên kết và Creelbox sẽ đọc nội dung thực tế — một video đơn lẻ, danh sách phát, kênh hoặc luồng trực tiếp — và đưa ra các lựa chọn phù hợp. Dán nhiều liên kết cùng lúc và các bản sao sẽ được tự động làm sạch.</p>
      <img src="../../build/screenshots/vi/Main-screenshot.webp" alt="Creelbox — URL stream deck with link ready to download" />
    </td>
    <td width="50%" valign="top">
      <h3>2. Khám phá — Trình duyệt trực tiếp tích hợp</h3>
      <p>Một trình duyệt thực sự với các tab trực tiếp: rời khỏi một tab và quay lại để thấy nó vẫn giữ nguyên vị trí cuộn và đang phát. Đăng nhập một lần tại đây để lấy các video riêng tư hoặc video dành cho hội viên mà không cần xuất tệp cookie, cộng với trình phát hiện luồng cho trang hiện tại.</p>
      <img src="../../build/screenshots/vi/Explore-browsing-screenshot.webp" alt="Creelbox — Explore built-in browser" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>3. Tải xuống — Hàng đợi & trình kiểm tra</h3>
      <p>Mọi thứ đang tải và đã hoàn tất, dưới dạng bảng có thể sắp xếp/tìm kiếm hoặc các thẻ rộng rãi. Lọc theo trạng thái, loại hoặc trang web; thực hiện hàng loạt trên các hàng đã chọn; kiểm tra các tệp đã ghi, đường dẫn và nhật ký thô trong bảng điều khiển bên cạnh.</p>
      <img src="../../build/screenshots/vi/Downloading-in-parallel-screenshot.webp" alt="Creelbox — Downloads queue and live inspector" />
    </td>
    <td width="50%" valign="top">
      <h3>4. Hồ sơ — Công thức tải xuống đã lưu</h3>
      <p>Hồ sơ là câu trả lời đã lưu cho câu hỏi <em>"video này nên được tải xuống như thế nào?"</em> — độ phân giải, codec, phụ đề, SponsorBlock, thư mục và tên tệp. Ghim tối đa 5 hồ sơ vào Thanh nhanh URL hoặc gán cho từng mục trong danh sách phát.</p>
      <img src="../../build/screenshots/vi/Download-profiles-screenshot.webp" alt="Creelbox — Download Profiles studio" />
    </td>
  </tr>
</table>

<details>
<summary>📸 Xem thêm ảnh chụp màn hình — URL hàng loạt, Trình chỉnh sửa hồ sơ, Đăng nhập Khám phá, 8K HDR, Cắt video & Chủ đề</summary>

<br/>

<table>
  <tr>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/vi/Bulk-urls-mode-screenshot.webp" alt="Các hàng hàng loạt URL" /><br/>
      <sub>Các hàng hàng loạt URL</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/vi/Profile-editor-screenshot.webp" alt="Trình chỉnh sửa hồ sơ & các token tên tệp" /><br/>
      <sub>Trình chỉnh sửa hồ sơ & các token tên tệp</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/vi/Explore-screenshot.webp" alt="Hướng dẫn an toàn khi đăng nhập Khám phá" /><br/>
      <sub>Hướng dẫn an toàn khi đăng nhập Khám phá</sub>
    </td>
  </tr>
  <tr>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/vi/8K-HDR-video-screenshot.webp" alt="Lựa chọn 8K HDR & codec" /><br/>
      <sub>Lựa chọn 8K HDR & codec</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/vi/Multi-lang-audio-support-screenshot.webp" alt="Các bản âm thanh đa ngôn ngữ" /><br/>
      <sub>Các bản âm thanh đa ngôn ngữ</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/vi/Part-of-video-screenshot.webp" alt="Thanh trượt phạm vi & clip chương" /><br/>
      <sub>Thanh trượt phạm vi & clip chương</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="../../build/screenshots/vi/Per-item-playlist-profiles-screenshot.webp" alt="Ghi đè hồ sơ cho từng mục danh sách phát" /><br/>
      <sub>Ghi đè hồ sơ cho từng mục danh sách phát</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="../../build/screenshots/vi/Themes-screenshot.webp" alt="Chủ đề Tối & Sáng" /><br/>
      <sub>Chủ đề Tối & Sáng</sub>
    </td>
  </tr>
</table>

</details>

## <a id="android"></a>Creelbox cho Android

Trải nghiệm di động gốc cho **Android 8.0+ (64-bit: `arm64-v8a`, `x86_64`)** — xây dựng bằng Capacitor, tích hợp sẵn `yt-dlp` + QuickJS-ng, ghép HD không suy hao ngay trên thiết bị bằng `MediaMuxer`, tiếp nhận qua menu chia sẻ (`Chia sẻ → Creelbox`), trình duyệt Khám phá không quảng cáo tích hợp sẵn có khả năng phát hiện liên kết trực tiếp trên trang, trình chọn thư mục lưu SAF và tải xuống nền bằng dịch vụ tiền cảnh. Không hỗ trợ thiết bị Android 32-bit.

<table>
  <tr>
    <td width="25%" align="center" valign="top">
      <img src="../../build/screenshots/android/android-pull.png" alt="Tải xuống & Hồ sơ nhanh" /><br/>
      <sub><strong>Tải xuống & Hồ sơ nhanh</strong></sub>
    </td>
    <td width="25%" align="center" valign="top">
      <img src="../../build/screenshots/android/android-explore.png" alt="Khám phá & Phát hiện trực tiếp" /><br/>
      <sub><strong>Khám phá & Phát hiện trực tiếp</strong></sub>
    </td>
    <td width="25%" align="center" valign="top">
      <img src="../../build/screenshots/android/android-downloads.png" alt="Tải xuống & Tiến trình trực tiếp" /><br/>
      <sub><strong>Tải xuống & Tiến trình trực tiếp</strong></sub>
    </td>
    <td width="25%" align="center" valign="top">
      <img src="../../build/screenshots/android/android-profiles.png" alt="Hồ sơ tùy chỉnh" /><br/>
      <sub><strong>Hồ sơ tùy chỉnh</strong></sub>
    </td>
  </tr>
</table>

## <a id="what-it-can-fetch"></a>Những gì ứng dụng có thể lấy

| 🎬 Hình ảnh và âm thanh | 🎯 Chọn nội dung cần tải | 📁 Nơi lưu trữ |
| :--- | :--- | :--- |
| • Lên đến **8K (4320p) / 4K HDR10** ở 60 fps hoặc 480p–720p nhỏ gọn<br/>• **Best picture (AV1 · VP9)** hoặc **Smart TV (MP4 · H.264)**<br/>• Mặc định bỏ qua các luồng **AI-upscaled** của YouTube<br/>• Âm thanh stereo, **Surround / Dolby** tương thích & các bản đa ngôn ngữ<br/>• **Audio only** (giữ nguyên hoặc MP3, M4A, Opus, WAV, FLAC) & chỉ phụ đề | • Video đơn lẻ, Mix, danh sách phát, kênh & luồng trực tiếp<br/>• Chọn phạm vi (ví dụ: `1–10`), chương, cắt chính xác từng khung hình hoặc các bản nhạc cụ thể<br/>• **Gán các hồ sơ khác nhau cho từng mục danh sách phát**<br/>• **SponsorBlock** — đánh dấu thành chương hoặc cắt bỏ 7 danh mục phân đoạn<br/>• Nhúng chương, siêu dữ liệu, ảnh bìa & danh sách `.m3u` | • Điểm đến chung hoặc ghi đè thư mục theo từng hồ sơ<br/>• Tự động tạo thư mục con cho hồ sơ & danh sách phát với danh sách `.m3u`<br/>• **14 token tên tệp** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• Sử dụng `/` trong mẫu để tự động sắp xếp vào các thư mục lồng nhau<br/>• Điều tiết tốc độ tải xuống để tránh giới hạn tốc độ |

## <a id="sites"></a>Trang web

Creelbox tải xuống từ **YouTube** và **hơn 2.000 trang web video, âm thanh và phát sóng khác** — bao gồm Vimeo, Twitch, SoundCloud, Bandcamp, Reddit, Dailymotion và PeerTube. Được vận hành bởi bộ máy `yt-dlp` và `FFmpeg` do ứng dụng quản lý, tự động cập nhật bên trong ứng dụng mà không cần thiết lập dòng lệnh.

## <a id="install"></a>📥 Cài đặt

**Yêu cầu:** Windows 10/11 (x64) · macOS 13+ (Apple Silicon & Intel) · Linux x86_64 (AppImage, Flatpak hoặc tar.gz) · Android 8.0+ (APK 64-bit) — không cần Python, FFmpeg hay công cụ CLI.

| Nền tảng | Tải xuống | Ghi chú |
| :--- | :--- | :--- |
| **Windows** | [![Windows Setup](https://img.shields.io/badge/Windows-Setup-0078D4?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-win-x64-Setup.exe) [![Windows Portable](https://img.shields.io/badge/Windows-Portable-0078D4?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-win-x64-Portable.exe) | Trình cài đặt NSIS tiêu chuẩn (`Setup.exe`), bản di động Portable (`.exe`, dùng chung `%APPDATA%\creelbox`), hoặc Scoop (`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`). |
| **macOS** | [![macOS Apple Silicon](https://img.shields.io/badge/macOS-Apple%20Silicon-000000?style=for-the-badge&logo=apple&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-mac-arm64.dmg) [![macOS Intel](https://img.shields.io/badge/macOS-Intel-000000?style=for-the-badge&logo=apple&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-mac-x64.dmg) | Kéo vào `Applications` (Apple Silicon & Intel) hoặc cài đặt qua Homebrew cask. |
| **Linux** | [![Linux AppImage](https://img.shields.io/badge/Linux-AppImage-FCC624?style=for-the-badge&logo=linux&logoColor=black)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-linux-x64.AppImage) [![Linux Flatpak](https://img.shields.io/badge/Linux-Flatpak-4A90D9?style=for-the-badge&logo=flathub&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-linux-x64.flatpak) [![Linux tar.gz](https://img.shields.io/badge/Linux-tar.gz-6B7280?style=for-the-badge&logo=linux&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-linux-x64.tar.gz) | AppImage `x86_64` (`chmod +x`), gói Flatpak hoặc kho lưu trữ `.tar.gz` di động. |
| **Android** | [![Android APK](https://img.shields.io/badge/Android-APK%20(arm64%20%2F%20universal)-3DDC84?style=for-the-badge&logo=android&logoColor=black)](https://github.com/MFayizE/creelbox/releases) | APK 64-bit cho Android 8.0+ (`arm64-v8a`, `x86_64` hoặc `universal` 64-bit) kèm trình cập nhật trong ứng dụng; không hỗ trợ Android 32-bit. |
| **Verify** | [![SHA256 Checksums](https://img.shields.io/badge/SHA256-Checksums-4B5563?style=for-the-badge&logo=github&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/SHA256SUMS) | [**Tải phiên bản mới nhất**](https://github.com/MFayizE/creelbox/releases/latest) |

<details>
<summary><strong>Lệnh Homebrew & trình cài đặt shell một dòng</strong></summary>

<br/>

```bash
# macOS (Homebrew)
brew install --cask MFayizE/creelbox/creelbox

# Linux — AppImage
curl -fsSL https://raw.githubusercontent.com/MFayizE/creelbox/main/scripts/install.sh | sh -s -- --appimage

# Linux — Flatpak
curl -fsSL https://raw.githubusercontent.com/MFayizE/creelbox/main/scripts/install.sh | sh -s -- --flatpak
```

Tập lệnh cài đặt Linux cài bản `x86_64` vào `~/.local/bin` và sẽ cảnh báo nếu `~/.local/bin` chưa có trong PATH của bạn.

</details>

<details>
<summary><strong><a id="windows-first-launch"></a>Windows: khởi chạy lần đầu</strong></summary>

<br/>

Creelbox chưa được ký mã, vì vậy Windows SmartScreen sẽ cảnh báo bạn trong lần đầu tiên. Chọn **Thông tin thêm**, sau đó chọn **Vẫn chạy**. Các mã kiểm tra được công bố cùng với mỗi bản phát hành cho phép bạn xác minh tệp trước khi chạy.

<div align="center">
  <img src="../../build/win-smartscreen-more-info.png" width="46%" alt="Windows SmartScreen, với Thông tin thêm được làm nổi bật" />
  <img src="../../build/win-smartscreen-run-anyway.png" width="46%" alt="Windows SmartScreen, với Vẫn chạy được làm nổi bật" />
</div>

</details>

<details>
<summary><strong><a id="macos-first-launch"></a>macOS: khởi chạy lần đầu</strong></summary>

<br/>

Homebrew cask sẽ tự động xử lý việc này cho bạn. Nếu bạn tải trực tiếp tệp `.dmg`, macOS sẽ chặn lần mở đầu tiên; hãy mở **Cài đặt hệ thống → Quyền riêng tư & Bảo mật** rồi chọn **Vẫn mở**, hoặc xóa cờ kiểm dịch:

```bash
xattr -dr com.apple.quarantine /Applications/Creelbox.app
```

</details>

<details>
<summary><strong><a id="linux-first-launch"></a>Linux: khởi chạy lần đầu</strong></summary>

<br/>

AppImage cần quyền thực thi (`chmod +x`). Các bản Flatpak và tar.gz chạy trực tiếp được ngay. Trên Wayland, Creelbox dùng portal cho hộp thoại tệp và phím tắt toàn cục (xác nhận hoặc gán phím tắt trong cài đặt Phím tắt bàn phím của môi trường desktop nếu cần); việc giải mã cookie trình duyệt dùng Secret Service của desktop (`org.freedesktop.secrets`). Nếu cửa sổ mở lên bị trống do lỗi trình điều khiển GPU, hãy tạo `argv.json` trong thư mục dữ liệu người dùng với nội dung `{"disable-hardware-acceleration": true}` rồi khởi động lại.

```bash
chmod +x Creelbox-linux-x64.AppImage
./Creelbox-linux-x64.AppImage
```

</details>

## <a id="privacy"></a>Quyền riêng tư

> [!TIP]
> **Ưu tiên cục bộ theo thiết kế.** Creelbox không có tài khoản người dùng, không quảng cáo và không theo dõi. Các lượt tải xuống, hồ sơ và phiên trình duyệt Khám phá của bạn được giữ nghiêm ngặt trên máy của riêng bạn.

- **Không có gì rời khỏi máy khi chưa hỏi.** Theo mặc định, lưu lượng mạng duy nhất Creelbox tạo ra là tới các trang web bạn chỉ định, tới GitHub để cập nhật ứng dụng và các công cụ chạy `yt-dlp` / `FFmpeg`, cùng một yêu cầu tới YouTube khi khởi động để khởi tạo mã phiên.
- **Nhịp tim ẩn danh tùy chọn (mặc định tắt):** Nếu được bật trong *Cài đặt → Hành vi*, ứng dụng sẽ gửi một ping hàng ngày chỉ chứa phiên bản ứng dụng, kênh cài đặt, hệ điều hành, ngôn ngữ, quốc gia và tình trạng thiết lập bộ máy — **không bao giờ gửi ID, URL, tiêu đề video hoặc tên tệp**.
- **Phiên đăng nhập luôn được tách biệt.** Các phiên trong Khám phá nằm trong hồ sơ trình duyệt cô lập trên ổ đĩa; khi bạn tải xuống từ trang đã đăng nhập, cookie được đọc và sao chép ngay trên máy tính này, chỉ gửi tới đúng trang đang tải xuống và không bao giờ gửi về Creelbox.
- **Thư viện của bạn chỉ là các tệp thông thường.** Cài đặt, trạng thái hàng đợi, phiên đăng nhập Khám phá và công cụ đã tải đều nằm trong thư mục dữ liệu người dùng (`%APPDATA%\creelbox` trên Windows bao gồm cả Portable/Scoop, `~/Library/Application Support/creelbox` trên macOS, `${XDG_CONFIG_HOME:-~/.config}/creelbox` trên Linux, và `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox` trên Flatpak); gỡ cài đặt sẽ giữ nguyên thư mục này trừ khi bạn chọn xóa nó. *Lưu tệp chẩn đoán* sẽ lược bỏ tên người dùng/đường dẫn hệ điều hành trước khi đóng gói nhật ký.

> [!WARNING]
> **Thông báo tài khoản khi sử dụng Cookie / Đăng nhập Khám phá:** Các trang web như YouTube có thể gắn cờ — và đôi khi hạn chế — các tài khoản có cookie được sử dụng bởi các công cụ tải xuống. Nếu bạn đăng nhập trong Khám phá để xem các video riêng tư hoặc video giới hạn độ tuổi, hãy sử dụng tài khoản phụ nếu có thể.

## <a id="questions"></a>Câu hỏi

<details><summary><strong>Tại sao "Best picture" (AV1 / VP9) đôi khi không phát được trong QuickTime hoặc TV cũ?</strong></summary>

<br/>AV1 và VP9 mang lại chất lượng sắc nét nhất với kích thước tệp nhỏ nhất và phát sạch sẽ trong VLC, mpv và các trình duyệt hiện đại. Để đảm bảo khả năng tương thích trên các TV cũ, QuickTime hoặc trình chỉnh sửa video, hãy chọn bất kỳ hồ sơ **Smart TV (MP4 · H.264)** nào.

</details>

<details><summary><strong>Tôi có thể chỉ lấy âm thanh hoặc tránh giới hạn tốc độ trên các danh sách phát lớn không?</strong></summary>

<br/>Có — trích xuất âm thanh nguyên bản hoặc chuyển đổi sang MP3, M4A, Opus, WAV hoặc FLAC với ảnh bìa và thẻ được nhúng. Đối với danh sách phát lớn, hãy giữ **Tải xuống nhẹ nhàng** ở mức *Cân bằng* hoặc *Cẩn thận* trong *Cài đặt → Mạng* và giữ số lượng *Tải xuống cùng lúc* ở mức thấp (1–2).

</details>

<details><summary><strong>Tại sao lại có trình duyệt bên trong trình tải xuống?</strong></summary>

<br/>Vì một số video chỉ tồn tại cho tài khoản có thể xem chúng và vì việc tìm video dễ dàng hơn là sao chép địa chỉ của nó. Đăng nhập trong Khám phá có nghĩa là Creelbox có thể lấy các video riêng tư, danh sách Xem sau và Video đã thích của bạn mà bạn không cần xuất tệp cookie.

</details>

<details><summary><strong>Tôi có cần tự cài đặt yt-dlp hoặc FFmpeg không?</strong></summary>

<br/>Không. Creelbox sẽ tự lấy cả hai trong lần chạy đầu tiên và tự cập nhật yt-dlp. FFmpeg được cài đặt một lần và giữ nguyên qua các bản cập nhật.

</details>

<details><summary><strong>Sử dụng tài khoản thứ hai có phải là ý hay không?</strong></summary>

<br/>Đối với YouTube, có. Việc tải xuống quá nhiều từ một tài khoản có thể gây chú ý. Creelbox đề xuất một tài khoản phụ trong lần sử dụng đầu tiên vì lý do đó, và quyền lựa chọn là của bạn.

</details>

<details><summary><strong>Ứng dụng có bị hỏng khi trang web thay đổi không?</strong></summary>

<br/>Đôi khi, trong thời gian ngắn. yt-dlp là công cụ thích ứng, và Creelbox tự động cập nhật nó, vì vậy hầu hết các lỗi sẽ tự khắc phục mà không cần cập nhật ứng dụng.

</details>

<details><summary><strong>Ứng dụng hỗ trợ bao nhiêu ngôn ngữ?</strong></summary>

<br/>Giao diện được dịch sang 50 ngôn ngữ và mặc định tuân theo hệ thống của bạn.

</details>

<details><summary><strong>Việc này có hợp pháp không?</strong></summary>

<br/>Tải xuống nội dung mà bạn có quyền sở hữu là hợp pháp. Tải xuống nội dung bạn không có quyền là không hợp pháp, và không có công cụ nào thay đổi điều đó. Xem các điều khoản bên dưới.

</details>

## <a id="when-something-goes-wrong"></a>Khi có sự cố xảy ra

1. **Kiểm tra nhật ký hàng:** Trên màn hình *Tải xuống*, chọn mục bị lỗi và mở tab **Nhật ký** trong trình kiểm tra bên phải để xem thông báo chính xác của bộ máy.
2. **Lưu tệp chẩn đoán:** Đi tới *Cài đặt → Hành vi → Lưu chẩn đoán* để đóng gói các phiên bản và nhật ký gần đây với đường dẫn thư mục người dùng của bạn đã được xóa.
3. **Mở một vấn đề:** Đính kèm gói đó trên [GitHub Issues](https://github.com/MFayizE/creelbox/issues) để chúng tôi có thể tái tạo và khắc phục nhanh chóng.

<details>
<summary><strong>Khởi chạy từ terminal để xem nhật ký khởi động chi tiết (<code>--enable-logging --v=1</code>)</strong></summary>

<br/>

```powershell
# Windows (portable) — PowerShell, from the folder holding the exe
.\Creelbox-win-x64-Portable.exe --enable-logging --v=1
```

```bash
# macOS
/Applications/Creelbox.app/Contents/MacOS/Creelbox --enable-logging --v=1

# Linux (AppImage)
./Creelbox-linux-x64.AppImage --enable-logging --v=1
```

Đính kèm tệp đã tạo hoặc đầu ra terminal vào báo cáo sự cố của bạn.

</details>

## <a id="under-the-hood"></a>Dưới nắp máy

<details>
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
| Node.js | 24.21.0 | `mise install` hoặc `.node-version` |
| Bun | 1.4.2 | `mise install` hoặc `package.json` `packageManager` |

Khuyến nghị: cài `mise`, sau đó chạy `mise install` trong checkout. Nếu không có mise, hãy kích hoạt thủ công Node.js từ `.node-version` và Bun từ `package.json` trước khi chạy `bun run bootstrap`.

### Windows

```powershell
powershell -c "irm bun.sh/install.ps1 | iex"
```

Visual Studio Build Tools (Phát triển máy tính để bàn với C++) và Python có thể cần thiết cho các bản rebuild gốc.

### macOS

```bash
brew install mise
xcode-select --install
```

Sau khi clone, chạy `mise trust && mise install` từ checkout. Nếu shell của bạn đã sử dụng `fnm`, `nvm` hoặc Bun từ Homebrew, hãy kích hoạt mise trong `~/.zshrc` để Creelbox nhận được Node.js 24.21.0 và Bun 1.4.2:

```bash
printf '\n# mise\nif command -v mise >/dev/null 2>&1; then\n  eval "$(mise activate zsh)"\nfi\n' >> ~/.zshrc
exec zsh
```

### Linux (Ubuntu / Debian)

```bash
curl -fsSL https://bun.sh/install | bash

# Phụ thuộc build + runtime Electron
sudo apt install -y build-essential python3 tar libgtk-3-0 libnss3 libasound2t64

# Chỉ kiểm thử E2E (Electron cần màn hình)
sudo apt install -y xvfb
```

</details>

### Clone &amp; chạy

```bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
```

### Build &amp; đóng gói

```bash
bun run build        # kiểm tra kiểu + biên dịch
bun run dist         # đóng gói cho OS hiện tại
bun run dist:win     # đóng gói mục tiêu Windows khi chạy trên host được hỗ trợ
```

> `bun run bootstrap` cài đặt các phụ thuộc, rebuild các module gốc của Electron, xác minh Electron, chuẩn bị ffmpeg/ffprobe nhúng cho phát triển và cài đặt Playwright Chromium. Các bản phát hành lấy yt-dlp, ffmpeg và ffprobe sạch sẽ lúc runtime trong thư mục dữ liệu ứng dụng của bạn — không có gì được đóng gói bên trong trình cài đặt.

## <a id="contributing"></a>Đóng góp

Báo cáo lỗi, bản dịch (50 ngôn ngữ), cải thiện UI và các pull request đều được hoan nghênh. Đọc [`CONTRIBUTING.md`](../../CONTRIBUTING.md) để biết các cam kết thông thường, các đoạn nhật ký thay đổi, quy tắc PR chỉ bằng tiếng Anh và các kiểm tra bắt buộc, và [`AGENTS.md`](../../AGENTS.md) để biết kiến trúc cơ sở mã.

## <a id="terms-of-use"></a><a id="licence"></a>Điều khoản sử dụng &amp; Giấy phép

Creelbox là công cụ máy tính để bàn đa năng dành cho mục đích sử dụng cá nhân. Những gì bạn tải xuống bằng công cụ này và liệu bạn có quyền tải xuống hay không là trách nhiệm của bạn — bao gồm các điều khoản của trang web và luật bản quyền nơi bạn sinh sống. Không sử dụng nó để sao chép hoặc phân phối lại tác phẩm mà bạn không có quyền; các tác giả không chịu trách nhiệm về việc lạm dụng.

Được phát hành theo [**GNU General Public License v3.0 or later (GPLv3)**](../../LICENSE) — miễn phí, mã nguồn mở và thuộc quyền sở hữu của bạn. Creelbox bắt đầu như một bản fork của [Arroxy](https://github.com/Arroxy/Arroxy) của [Antonio Orionus](https://github.com/antonio-orionus), các thông báo bản quyền của dự án đó vẫn nằm trong `LICENSE` và `THIRD_PARTY_NOTICES.txt` theo yêu cầu của giấy phép đó; Creelbox không phải là dự án đó, không mang thương hiệu của dự án đó và không được xác nhận hay hỗ trợ bởi tác giả của dự án đó. Các lỗi ở đây thuộc về [kho lưu trữ này](https://github.com/MFayizE/creelbox/issues).

---

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../brand/logo/monogram-reversed.svg">
  <source media="(prefers-color-scheme: light)" srcset="../../brand/logo/monogram-primary.svg">
  <img alt="Creelbox" src="../../brand/logo/monogram-primary.svg" width="38" height="25">
</picture>

GPLv3 · Được xây dựng bởi <a href="https://github.com/MFayizE">@MFayizE</a> · <a href="#top">↑ Quay lại đầu trang</a>

<sub>Cập nhật lần cuối: 2026-12-26.</sub>

</div>
