const TECH_CONTENT = `<details>
<summary><strong>스택</strong></summary>

- **Electron** — 크로스 플랫폼 데스크톱 셸
- **React 19** + **TypeScript** — UI
- **Tailwind CSS v4** — 스타일링
- **Zustand** — 상태 관리
- **yt-dlp** + **ffmpeg** — 다운로드 및 mux 엔진(런타임에 가져옴: yt-dlp는 최신 상태로 유지, ffmpeg/ffprobe는 한 번 설치되어 업데이트 후에도 유지)
- **Vite** + **electron-vite** — 빌드 도구
- **Vitest** + **Playwright** — 단위 및 E2E 테스트

</details>

<details>
<summary><strong>필수 조건 및 플랫폼 설정 — 모든 플랫폼, Windows, macOS 및 Linux</strong></summary>

### 모든 플랫폼

| 도구 | 버전 | 설치 |
| --- | --- | --- |
| Git | 무관 | [git-scm.com](https://git-scm.com) |
| Node.js | 24.21.0 | \`mise install\` 또는 \`.node-version\` |
| Bun | 1.4.2 | \`mise install\` 또는 \`package.json\` \`packageManager\` |

권장: \`mise\`를 설치한 다음 체크아웃 디렉토리에서 \`mise install\`을 실행하세요. mise가 없는 경우 \`bun run bootstrap\` 전에 \`.node-version\`에서 Node.js를, \`package.json\`에서 Bun을 수동으로 활성화하세요.

### Windows

\`\`\`powershell
powershell -c "irm bun.sh/install.ps1 | iex"
\`\`\`

네이티브 재빌드를 위해 Visual Studio Build Tools(C++를 사용한 데스크톱 개발) 및 Python이 필요할 수 있습니다.

### macOS

\`\`\`bash
brew install mise
xcode-select --install
\`\`\`

클론 후 체크아웃 디렉토리에서 \`mise trust && mise install\`을 실행하세요. 셸에서 이미 \`fnm\`, \`nvm\` 또는 Homebrew Bun을 사용하는 경우 Creelbox가 Node.js 24.21.0과 Bun 1.4.2를 사용할 수 있도록 \`~/.zshrc\`에 mise를 활성화하세요:

\`\`\`bash
printf '\\n# mise\\nif command -v mise >/dev/null 2>&1; then\\n  eval "$(mise activate zsh)"\\nfi\\n' >> ~/.zshrc
exec zsh
\`\`\`

### Linux (Ubuntu / Debian)

\`\`\`bash
curl -fsSL https://bun.sh/install | bash

# 빌드 + Electron 런타임 의존성
sudo apt install -y build-essential python3 tar libgtk-3-0 libnss3 libasound2t64

# E2E 테스트 전용(Electron에 디스플레이 필요)
sudo apt install -y xvfb
\`\`\`

</details>

### 클론 및 실행

\`\`\`bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
\`\`\`

### 빌드 및 패키지화

\`\`\`bash
bun run build        # 타입 검사 + 컴파일
bun run dist         # 현재 OS용 패키지화
bun run dist:win     # 지원되는 호스트에서 실행 시 Windows 대상 패키지화
\`\`\`

> \`bun run bootstrap\`은 의존성을 설치하고, Electron 네이티브 모듈을 재빌드하고, Electron을 확인하고, 개발용 내장 ffmpeg/ffprobe를 준비하고, Playwright Chromium을 설치합니다. 릴리스 빌드는 앱 데이터 폴더에서 런타임 시 yt-dlp, ffmpeg, ffprobe를 깔끔하게 가져오며, 설치 프로그램에 포함되지 않습니다.`;

export const ko = {
  icon_alt: "Creelbox 아이콘",
  hero_image_alt: "Creelbox: 링크를 바로 다운로드할 수 있는 URL 화면과 내장 브라우저",
  hero_banner_line1: "링크를 붙여넣거나,",
  hero_banner_line2: "자유롭게 둘러보세요.",
  title: "**YouTube 및 2,000개 이상의 사이트를 지원하는 범용 비디오 다운로더** (실제 브라우저 내장)<br />무료 및 오픈 소스이며 **Windows, macOS, Linux, Android**에서 자유롭게 사용할 수 있습니다.",
  tagline: "광고 없음. 계정 없음. 유도 판매 없음. 다운로드 파일 외에는 어떤 데이터도 컴퓨터 밖으로 유출되지 않습니다.",
  read_in_label: "다른 언어로 읽기:",
  read_in_summary: "{{LANG_COUNT}}개 언어로 이 README 읽기",
  badge_release_alt: "릴리스",
  badge_build_alt: "빌드",
  badge_website_alt: "웹사이트",
  badge_platforms_alt: "플랫폼",
  badge_license_alt: "라이선스",
  badge_i18n_alt: "언어",
    cta_website: "웹사이트",
cta_latest: "↓ Creelbox 설치",
  cta_screens: "화면 살펴보기",
  cta_source: "소스에서 빌드하기",
  cta_issue: "문제 신고하기",
  last_updated: "최종 업데이트: {{LAST_UPDATED}}.",
  toc_heading: "목차",
  nav_start: "다운로드 시작하는 3가지 방법",
  nav_screens: "4가지 화면",
  nav_can: "다운로드 가능한 항목",
  nav_sites: "2,000+ 사이트",
  nav_install: "설치",
  nav_privacy: "개인정보 보호",
  nav_faq: "FAQ",
  nav_tech: "빌드",
  start_h2: "다운로드를 시작하는 세 가지 방법",
  start_paste_h3: "링크 붙여넣기",
  start_paste: "어디서든 주소를 복사하면 전환했을 때 Creelbox가 바로 대기하고 있습니다. 클릭 한 번으로 활성 프로필과 함께 대기열로 바로 전송되며, 한 번 더 클릭하면 단계별 포맷 선택기가 열립니다.",
  start_browse_h3: "브라우저로 찾아보기",
  start_browse: "**탐색**은 앱에 내장된 실제 멀티탭 브라우저입니다. 평소처럼 동영상을 찾고 **다운로드**를 클릭하거나, 링크를 마우스 우클릭하거나, 페이지 감지기를 통해 여러 스트림을 가져오세요.",
  start_hotkey_h3: "단축키 사용",
  start_hotkey: "창을 전환하지 않고 어떤 앱에서나 전역 단축키(`Ctrl+Shift+D` / `Cmd+Shift+D`)를 눌러 클립보드에 있는 링크를 대기열에 추가하세요. 읽기를 계속하는 동안 다운로드가 시작됩니다.",
  screens_h2: "네 가지 화면",
  screen_url_h3: "URL",
  screen_url_subtitle: "단일 링크 및 일괄 처리",
  screen_url: "링크를 하나 붙여넣으면 Creelbox가 단일 비디오, 재생목록, 채널, 라이브 스트림 등 실제 콘텐츠를 인식하여 알맞은 옵션을 제공합니다. 여러 링크를 한 번에 붙여넣으면 중복이 자동으로 정리됩니다.",
  screen_explore_h3: "탐색",
  screen_explore_subtitle: "내장 라이브 브라우저",
  screen_explore: "라이브 탭을 지원하는 실제 브라우저: 탭을 떠났다가 돌아와도 스크롤 위치와 재생 상태가 유지됩니다. 쿠키 파일을 내보낼 필요 없이 여기서 한 번 로그인하여 비공개 또는 멤버십 동영상을 가져오고, 현재 페이지의 스트림 감지기를 사용할 수 있습니다.",
  screen_downloads_h3: "다운로드",
  screen_downloads_subtitle: "대기열 및 검사기",
  screen_downloads: "진행 중이거나 완료된 모든 항목을 정렬/검색 가능한 표나 넓은 카드 형태로 관리합니다. 상태, 유형 또는 사이트별로 필터링하고, 체크한 행을 일괄 처리하며, 사이드 Panel에서 기록된 파일, 경로, 원시 로그를 검사할 수 있습니다.",
  screen_profiles_h3: "프로필",
  screen_profiles_subtitle: "저장된 다운로드 레시피",
  screen_profiles: "프로필은 <em>\"어떻게 다운로드할 것인가?\"</em>(해상도, 코덱, 자막, SponsorBlock, 폴더 및 파일 이름)에 대한 저장된 설정값입니다. 최대 5개를 URL 빠른 바에 고정하거나 재생목록 항목별로 지정할 수 있습니다.",
  more_screenshots_summary: "스크린샷 더보기 — 일괄 URL, 프로필 편집기, 탐색 로그인, 8K HDR, 자르기 및 테마",
  shot_bulk_cap: "일괄 URL 배치 행",
  shot_editor_cap: "프로필 편집기 및 파일 이름 토큰",
  shot_explore_cap: "탐색 로그인 보안 안내",
  shot_8k_cap: "8K HDR 및 코덱 선택",
  shot_audio_cap: "다국어 오디오 트랙",
  shot_part_cap: "구간 슬라이더 및 챕터 클립",
  shot_per_item_cap: "항목별 재생목록 프로필 재정의",
  shot_themes_cap: "다크 및 라이트 테마",
  android_h2: "Android용 Creelbox",
  android_intro: "**Android 8.0+ (64비트: `arm64-v8a`, `x86_64`)**용 네이티브 모바일 환경 — Capacitor 기반으로 `yt-dlp` + QuickJS-ng 내장, 기기 내 무손실 `MediaMuxer` HD 병합, 공유 시트 연동(`Share → Creelbox`), 실시간 페이지 링크 감지 기능이 있는 광고 없는 내장 탐색 브라우저, SAF 저장 폴더 선택기, 포그라운드 서비스 백그라운드 다운로드를 제공합니다. 32비트 Android 기기는 지원하지 않습니다.",
  android_shot_pull: "다운로드 및 빠른 프로필",
  android_shot_explore: "탐색 및 실시간 감지",
  android_shot_downloads: "다운로드 및 실시간 진행률",
  android_shot_profiles: "사용자 지정 프로필",
  can_h2: "다운로드 가능한 항목",
  can_quality_h3: "화질 및 음질",
  can_quality_summary: "• 최대 **8K(4320p) / 4K HDR10**(60fps) 또는 가벼운 480p–720p<br/>• **Best picture(AV1 · VP9)** 또는 **Smart TV(MP4 · H.264)**<br/>• 기본적으로 YouTube **AI 업스케일링** 스트림 건너뛰기<br/>• 호환 가능한 스테레오, **서라운드 / 돌비** 오디오 및 다국어 트랙<br/>• **오디오 전용**(원본 유지 또는 MP3, M4A, Opus, WAV, FLAC) 및 자막 전용",
  can_quality_1: "최대 **8K(4320p)**, 4K UHD, 1440p, 1080p, 720p 이하 지원",
  can_quality_2: "**60 fps 및 HDR10** 원본 유지(화질 저하 없음)",
  can_quality_3: "**AV1, VP9 및 H.264** — 코덱을 직접 선택하거나 프로필이 선호 코덱을 선택하도록 설정",
  can_quality_4: "사이트에서 제공하는 **서라운드 및 돌비** 오디오 트랙",
  can_quality_5: "하나의 동영상에서 **여러 오디오 언어** 지원, 다운로드별로 선택 가능",
  can_quality_6: "**오디오 전용**, 원본 유지 또는 MP3, M4A, Opus, WAV, FLAC로 변환",
  can_pick_h3: "가져올 내용 선택",
  can_pick_summary: "• 단일 비디오, 믹스, 재생목록, 채널 및 라이브 스트림<br/>• 범위 선택(예: `1–10`), 챕터, 프레임 단위 정밀 자르기 또는 특정 트랙 선택<br/>• **재생목록 항목별로 다른 프로필 지정**<br/>• **SponsorBlock** — 챕터로 표시하거나 7개 세그먼트 카테고리 자르기<br/>• 챕터, 메타데이터, 커버 아트 및 `.m3u` 재생목록 포함",
  can_pick_1: "**동영상 일부** — 범위를 드래그하거나 챕터를 선택하여 필요한 프레임을 정확하게 자르기",
  can_pick_2: "**재생목록 및 채널** — 전체, 상위 N개, 또는 직접 체크한 항목",
  can_pick_3: "**자막** — 사이트에서 제공하는 모든 언어 지원(파일에 내장하거나 별도 저장, 대체 자막이 없을 경우 자동 캡션 제공)",
  can_pick_4: "**SponsorBlock** 세그먼트를 챕터로 표시하거나 잘라내기",
  can_pick_5: "파일에 기록되는 **썸네일, 챕터 및 메타데이터**",
  can_where_h3: "저장 위치",
  can_where_summary: "• 전역 저장 위치 또는 프로필별 폴더 재정의<br/>• `.m3u` 목록과 함께 프로필 및 재생목록 하위 폴더 자동 생성<br/>• **14가지 파일 이름 토큰** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• 템플릿에 `/`를 사용하여 중첩 폴더로 자동 분류<br/>• 속도 제한을 방지하기 위한 부드러운 요청 페이싱 및 속도 제한",
  can_where_1: "프로필별 폴더 또는 전체 통합 폴더",
  can_where_2: "템플릿 기반 파일 이름 지정 — 제목, 업로더, 날짜, 해상도, 색인",
  can_where_3: " `.m3u` 파일이 포함된 폴더 형식의 재생목록 유지",
  can_where_4: "여러 다운로드 동시 진행 및 원할 경우 속도 제한 설정",
  sites_h2: "사이트",
  sites_line: "Creelbox는 **YouTube** 및 Vimeo, Twitch, SoundCloud, Bandcamp, Reddit, Dailymotion, PeerTube를 포함한 **2,000개 이상의 비디오, 오디오 및 방송 사이트**에서 다운로드합니다. 앱 내에서 명령줄 설정 없이 자동으로 업데이트되는 런타임 관리형 `yt-dlp` 및 `FFmpeg` 엔진을 기반으로 작동합니다.",
  dl_h2: "설치",
  dl_requirements: "**요구 사항:** Windows 10/11 (x64) · macOS 13+ (Apple Silicon 및 Intel) · Linux x86_64 (AppImage, Flatpak 또는 tar.gz) · Android 8.0+ (64비트 APK) — Python, FFmpeg 또는 CLI 도구가 필요하지 않습니다.",
  dl_oneline_note: "Linux 설치 스크립트는 `x86_64` 빌드를 `~/.local/bin`에 설치하며, `~/.local/bin`이 아직 PATH에 없으면 경고합니다.",
  dl_platform_col: "플랫폼",
  dl_format_col: "다운로드",
  dl_notes_col: "참고사항",
  dl_win_package_note: "표준 NSIS 설치 프로그램(`Setup.exe`), 포터블(`.exe`, `%APPDATA%\\creelbox` 공유) 또는 Scoop(`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`).",
  dl_mac_package_note: "`Applications` 폴더로 드래그(Apple Silicon 및 Intel)하거나 Homebrew cask를 통해 설치.",
  dl_linux_package_note: "`x86_64` AppImage(`chmod +x`), Flatpak 번들 또는 포터블 `.tar.gz` 압축 파일.",
  dl_android_package_note: "앱 내 업데이터가 포함된 Android 8.0+ 64비트 APK(`arm64-v8a`, `x86_64` 또는 64비트 `universal`). 32비트 Android는 지원하지 않습니다.",
  dl_cli_summary: "Homebrew 및 한 줄 셸 설치 프로그램 명령어",
  dl_grab: "최신 릴리스 받기",
  dl_win_first_h3: "Windows: 최초 실행",
  dl_win_smartscreen_intro: "Creelbox는 아직 코드 서명되지 않았으므로 처음 실행 시 Windows SmartScreen 경고가 표시됩니다. **추가 정보**를 선택한 후 **실행**을 누르세요. 각 릴리스와 함께 제공되는 체크섬을 사용하여 실행 전에 파일을 확인할 수 있습니다.",
  dl_macos_first_h3: "macOS: 최초 실행",
  dl_macos_first: "Homebrew cask가 이를 자동으로 처리합니다. `.dmg`를 직접 다운로드한 경우 macOS가 첫 실행을 차단하므로 **시스템 설정 → 개인정보 보호 및 보안**을 열어 **확인 없이 열기**를 선택하거나 격리 플래그를 해제하세요:",
  dl_linux_first_h3: "Linux: 최초 실행",
  dl_linux_first: "AppImage에는 실행 권한(`chmod +x`)이 필요합니다. Flatpak 및 tar.gz 빌드는 그대로 실행됩니다. Wayland에서 Creelbox는 파일 대화상자와 전역 단축키에 포털을 사용합니다(필요한 경우 데스크톱의 키보드 단축키 설정에서 단축키를 확인하거나 지정하세요). 브라우저 쿠키 복호화는 데스크톱 Secret Service(`org.freedesktop.secrets`)를 사용합니다. GPU 드라이버 문제로 창이 빈 화면으로 열리면 사용자 데이터 폴더에 `{\"disable-hardware-acceleration\": true}` 내용으로 `argv.json`을 만들고 다시 시작하세요.",
  shot_smartscreen_more_alt: "추가 정보가 강조된 Windows SmartScreen",
  shot_smartscreen_run_alt: "실행이 강조된 Windows SmartScreen",
  privacy_h2: "개인정보 보호",
  privacy_tip_title: "기본 설계부터 로컬 우선.",
  privacy_tip_body: "Creelbox에는 사용자 계정, 광고, 추적 기능이 없습니다. 다운로드, 프로필, 탐색 브라우저 세션은 사용자의 컴퓨터에만 엄격하게 유지됩니다.",
  privacy_1: "**묻지 않고는 아무것도 나가지 않습니다.** Creelbox가 기본적으로 만드는 트래픽은 사용자가 지정한 사이트, 자체 업데이트 및 런타임 `yt-dlp` / `FFmpeg` 도구를 위한 GitHub, 그리고 시작 시 세션 토큰을 준비하기 위한 YouTube 요청뿐입니다.",
  privacy_2: "**선택적 익명 하트비트(기본적으로 꺼져 있음):** *설정 → 동작*에서 활성화하면 앱 버전, 설치 채널, OS, 언어, 국가 및 엔진 설정 상태만 포함된 일일 핑을 보냅니다. — **ID, URL, 동영상 제목 또는 파일 이름은 절대 전송되지 않습니다.**",
  privacy_3: "**로그인은 분리되어 유지됩니다.** 탐색의 세션은 디스크의 격리된 브라우저 프로필에 저장됩니다. 로그인한 사이트에서 다운로드할 때 쿠키는 이 컴퓨터에서 읽고 복사되어 다운로드 중인 사이트로만 전송되며 Creelbox로는 절대 전송되지 않습니다.",
  privacy_4: "**라이브러리는 일반 파일입니다.** 설정, 대기열 상태, 탐색 로그인 정보 및 다운로드된 도구는 사용자 데이터 폴더에 저장됩니다(Windows 포터블/Scoop 포함: `%APPDATA%\\creelbox`, macOS: `~/Library/Application Support/creelbox`, Linux: `${XDG_CONFIG_HOME:-~/.config}/creelbox`, Flatpak: `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox`). 제거 시 삭제를 선택하지 않는 한 이 폴더는 그대로 남습니다. *진단 파일 저장*은 로그를 묶기 전에 OS 사용자 이름과 경로를 제거합니다.",
  privacy_warn_title: "쿠키 / 탐색 로그인 사용 시 계정 주의사항:",
  privacy_warn_body: "YouTube와 같은 사이트는 다운로드 도구에서 쿠키를 사용하는 계정을 감지하고 경우에 따라 제한할 수 있습니다. 비공개 또는 연령 제한 동영상을 위해 탐색 내에서 로그인하는 경우 가급적 보조 계정을 사용하세요.",
  faq_h2: "자주 묻는 질문",
  faq_q1: "yt-dlp나 FFmpeg를 직접 설치해야 하나요?",
  faq_a1: "아니요. Creelbox는 첫 실행 시 둘 다 가져오며 yt-dlp는 자체적으로 최신 상태를 유지합니다. FFmpeg는 한 번 설치되며 업데이트 후에도 유지됩니다.",
  faq_q2: "다운로더 안에 브라우저가 있는 이유는 무엇인가요?",
  faq_a2: "일부 동영상은 해당 권한이 있는 계정으로만 접근할 수 있고, 주소를 복사하는 것보다 동영상을 찾는 것이 더 쉽기 때문입니다. 탐색 내에서 로그인하면 쿠키 파일을 내보내지 않고도 내 비공개 동영상, 나중에 볼 동영상 및 좋아요 표시한 동영상 목록을 Creelbox가 가져올 수 있습니다.",
  faq_q3: "보조 계정을 사용하는 것이 좋은가요?",
  faq_a3: "YouTube의 경우 그렇습니다. 한 계정에서 대량으로 다운로드하면 주의를 끌 수 있습니다. 이러한 이유로 Creelbox는 처음 사용할 때 보조 계정을 권장하며, 선택은 사용자에게 있습니다.",
  faq_q4: "사이트가 변경되면 작동이 중단되나요?",
  faq_a4: "때에 따라 잠시 그럴 수 있습니다. yt-dlp가 적응하고 Creelbox가 자동으로 최신 상태로 유지하므로 대부분의 문제는 앱 업데이트 없이 스스로 해결됩니다.",
  faq_q5: "\"Best picture\"(AV1 / VP9)가 QuickTime이나 구형 TV에서 재생되지 않는 이유는 무엇인가요?",
  faq_a5: "AV1과 VP9는 가장 작은 파일 크기로 가장 선명한 화질을 제공하며 VLC, mpv 및 최신 브라우저에서 깔끔하게 재생됩니다. 구형 TV, QuickTime 또는 동영상 편집기에서 호환성을 보장하려면 **Smart TV(MP4 · H.264)** 프로필을 선택하세요.",
  faq_q6: "오디오만 추출하거나 대형 재생목록의 속도 제한을 피할 수 있나요?",
  faq_a6: "네 — 오디오를 원본으로 추출하거나 커버 아트와 태그가 내장된 MP3, M4A, Opus, WAV 또는 FLAC로 변환할 수 있습니다. 대형 재생목록의 경우 *설정 → 네트워크*에서 **Gentle downloads**를 *Balanced* 또는 *Careful*로 설정하고 *Downloads at once*를 낮게(1–2) 유지하세요.",
  faq_q7: "앱이 지원하는 언어는 몇 개입인가요?",
  faq_a7: "인터페이스는 {{LANG_COUNT}}개 언어로 번역되어 있으며 기본적으로 시스템 설정을 따릅니다.",
  faq_q8: "이 프로그램은 합법인가요?",
  faq_a8: "권리가 있는 콘텐츠를 다운로드하는 것은 합법입니다. 권리가 없는 콘텐츠를 다운로드하는 것은 불법이며, 어떤 도구도 이를 바꾸지 못합니다. 아래의 약관을 참고하세요.",
  trouble_h2: "문제가 발생했을 때",
  trouble_intro: "1. **행 로그 검사:** *다운로드* 화면에서 실패한 항목을 선택하고 오른쪽 검사기의 **로그** 탭을 열어 정확한 엔진 메시지를 확인하세요.\n2. **진단 파일 저장:** *설정 → 동작 → 진단 저장*으로 이동하여 사용자 폴더 경로가 제거된 버전 및 최근 로그를 번들로 내보내세요.\n3. **문제 신고:** [GitHub Issues](https://github.com/MFayizE/creelbox/issues)에 해당 번들을 첨부해 주시면 빠르게 재현하고 수정할 수 있습니다.",
  trouble_terminal_summary: "자세한 시작 로그를 보려면 터미널에서 실행 (<code>--enable-logging --v=1</code>)",
  trouble_logs_note: "생성된 파일이나 터미널 출력을 문제 신고에 첨부해 주세요.",
  tech_h2: "기술 스택",
  tech_content: TECH_CONTENT,
  contrib_h2: "기여하기",
  contrib_line: "버그 신고, 번역({{LANG_COUNT}}개 언어), UI 다듬기, 풀 리퀘스트를 환영합니다. conventional commits, 변경 로그 조각, 영어 전용 PR 규칙 및 필수 검사에 대해서는 [`CONTRIBUTING.md`](CONTRIBUTING.md)를 참조하고, 코드베이스 아키텍처에 대해서는 [`AGENTS.md`](AGENTS.md)를 참조하세요.",
  tos_h2: "이용 약관 및 라이선스",
  tos_note: "Creelbox는 개인용 범용 데스크톱 도구입니다. 다운로드하는 콘텐츠와 다운로드 권한 여부는 사이트 약관 및 거주 지역의 저작권법을 포함하여 전적으로 사용자의 책임입니다. 권리가 없는 저작물을 복사하거나 배포하는 데 사용하지 마세요. 개발자는 오용에 대해 어떠한 책임도 지지 않습니다.",
  license_h2: "라이선스",
  license_note: "[**GNU General Public License v3.0 이상(GPLv3)**](LICENSE)에 따라 배포됩니다 — 무료 오픈 소스이며 자유롭게 사용할 수 있습니다. Creelbox는 [Antonio Orionus](https://github.com/antonio-orionus)의 [Arroxy](https://github.com/Arroxy/Arroxy) 포크로 시작되었으며, 해당 라이선스에 따라 저작권 고지는 `LICENSE` 및 `THIRD_PARTY_NOTICES.txt`에 유지됩니다. Creelbox는 해당 프로젝트가 아니며 브랜딩을 포함하지 않고, 원작자의 보증이나 지원을 받지 않습니다. 버그 신고는 [이 저장소](https://github.com/MFayizE/creelbox/issues)에 남겨주세요.",
  back_to_top: "↑ 맨 위로",
  footer_credit: "GPLv3 · 제작: <a href=\"https://github.com/MFayizE\">@MFayizE</a>",
};
