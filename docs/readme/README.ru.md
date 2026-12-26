<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../brand/logo/wordmark-reversed.svg">
  <source media="(prefers-color-scheme: light)" srcset="../../brand/logo/wordmark-primary.svg">
  <img alt="Creelbox" src="../../brand/logo/wordmark-primary.svg" height="58">
</picture>

**Универсальный загрузчик видео** для YouTube и более 2000 других сайтов — с полноценным встроенным браузером.<br />Бесплатно, с открытым исходным кодом, для **Windows, macOS, Linux и Android**.

**Без рекламы. Без аккаунтов. Без навязывания услуг. Ничего не покидает ваш компьютер, кроме самой загрузки.**

[![Релиз](https://img.shields.io/github/v/release/MFayizE/creelbox?label=Release&color=A7FF00&labelColor=071B18)](https://github.com/MFayizE/creelbox/releases/latest) [![Сборка](https://img.shields.io/github/actions/workflow/status/MFayizE/creelbox/release.yml?label=Build&labelColor=071B18)](https://github.com/MFayizE/creelbox/actions/workflows/release.yml) [![Веб-сайт](https://img.shields.io/badge/Website-creelbox-A7FF00?labelColor=071B18)](https://mfayize.github.io/creelbox/) ![Платформы](https://img.shields.io/badge/platforms-Windows%20%7C%20macOS%20%7C%20Linux%20%7C%20Android-A7FF00?labelColor=071B18) [![Лицензия](https://img.shields.io/badge/licence-GPLv3-A7FF00?labelColor=071B18)](../../LICENSE) ![Языки](https://img.shields.io/badge/languages-50-A7FF00?labelColor=071B18)

[**Веб-сайт ↗**](https://mfayize.github.io/creelbox/) &nbsp;·&nbsp; [**↓ Установить Creelbox**](#install) &nbsp;·&nbsp; [Обзор экранов](#the-four-screens) &nbsp;·&nbsp; [Сборка из исходников](#under-the-hood) &nbsp;·&nbsp; [Сообщить о проблеме](https://github.com/MFayizE/creelbox/issues)

<img src="../../build/banners/ru-dabc103c43.jpg" alt="Creelbox: экран URL со ссылкой, готовой к загрузке, рядом со встроенным браузером." width="1200" />

[3 способа загрузки](#three-ways-to-start-a-download) · [4 экрана](#the-four-screens) · [Что он умеет](#what-it-can-fetch) · [2000+ сайтов](#sites) · [Установка](#install) · [Конфиденциальность](#privacy) · [FAQ](#questions) · [Сборка](#under-the-hood)

</div>

<details>
<summary>🌐 Читать этот README на 50 языках</summary>

<br/>

[Afaan Oromoo](README.om.md) · [Bahasa Indonesia](README.id.md) · [Català](README.ca.md) · [Čeština](README.cs.md) · [Dansk](README.da.md) · [Deutsch](README.de.md) · [Eesti](README.et.md) · [English](../../README.md) · [Español](README.es.md) · [Euskara](README.eu.md) · [Français](README.fr.md) · [Galego](README.gl.md) · [Hrvatski](README.hr.md) · [Italiano](README.it.md) · [Kiswahili](README.sw.md) · [Latviešu](README.lv.md) · [Lietuvių](README.lt.md) · [Magyar](README.hu.md) · [Nederlands](README.nl.md) · [Norsk bokmål](README.nb.md) · [O'zbekcha](README.uz.md) · [Polski](README.pl.md) · [Português](README.pt.md) · [Română](README.ro.md) · [Slovenčina](README.sk.md) · [Slovenščina](README.sl.md) · [Suomi](README.fi.md) · [Svenska](README.sv.md) · [Tiếng Việt](README.vi.md) · [Türkçe](README.tr.md) · [አማርኛ](README.am.md) · [עברית](README.he.md) · [العربية](README.ar.md) · [اردو](README.ur.md) · [پښتو](README.ps.md) · [فارسی](README.fa.md) · [বাংলা](README.bn.md) · [हिन्दी](README.hi.md) · [ไทย](README.th.md) · [မြန်မာဘာသာ](README.my.md) · [ខ្មែរ](README.km.md) · [Ελληνικά](README.el.md) · [Български](README.bg.md) · **Русский** · [Српски](README.sr.md) · [Українська](README.uk.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [繁體中文](README.zh-Hant.md)

</details>

---

## <a id="three-ways-to-start-a-download"></a>Три способа начать загрузку

| 📋 Вставить ссылку | 🧭 Найти через браузер | ⚡ Использовать горячие клавиши |
| :--- | :--- | :--- |
| Скопируйте адрес в любом месте, и Creelbox будет ждать его, когда вы вернетесь в приложение. Один клик отправит ссылку в очередь с активным профилем; еще один — откроет пошаговый выбор формата. | **Обзор** — это полноценный многовкладочный браузер, встроенный прямо в приложение. Находите видео привычным способом, нажимайте **Скачать**, щелкайте правой кнопкой мыши по любой ссылке или захватывайте несколько потоков через детектор страниц. | Нажмите глобальное сочетание клавиш (`Ctrl+Shift+D` / `Cmd+Shift+D`) из любого приложения, чтобы добавить ссылку из буфера обмена в очередь без переключения окон. Загрузка начнется, пока вы продолжаете чтение. |

## <a id="the-four-screens"></a>Четыре экрана

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>1. URL — Одиночные ссылки и пакеты</h3>
      <p>Вставьте ссылку, и Creelbox определит, что именно находится по ней — отдельное видео, плейлист, канал или прямая трансляция — и предложит подходящие варианты. Вставьте несколько ссылок сразу, и дубликаты будут удалены автоматически.</p>
      <img src="../../build/screenshots/ru/Main-screenshot.webp" alt="Creelbox — URL stream deck with link ready to download" />
    </td>
    <td width="50%" valign="top">
      <h3>2. Обзор — Встроенный браузер</h3>
      <p>Полноценный браузер с активными вкладками: вы можете уйти со страницы и вернуться к ней в том же состоянии прокрутки и воспроизведения. Войдите в аккаунт один раз, чтобы получать доступ к приватным или доступным только по подписке видео без необходимости экспорта файлов cookie. Также доступен детектор потоков для текущей страницы.</p>
      <img src="../../build/screenshots/ru/Explore-browsing-screenshot.webp" alt="Creelbox — Explore built-in browser" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>3. Загрузки — Очередь и инспектор</h3>
      <p>Все текущие и завершенные загрузки в виде таблицы с возможностью сортировки/поиска или в виде карточек. Фильтруйте по статусу, типу или сайту; управляйте группой отмеченных строк; просматривайте файлы, пути и необработанные логи в боковой панели.</p>
      <img src="../../build/screenshots/ru/Downloading-in-parallel-screenshot.webp" alt="Creelbox — Downloads queue and live inspector" />
    </td>
    <td width="50%" valign="top">
      <h3>4. Профили — Сохраненные рецепты загрузки</h3>
      <p>Профиль — это сохраненный ответ на вопрос <em>«как это должно быть загружено?»</em>: разрешение, кодек, субтитры, SponsorBlock, папка и имя файла. Закрепите до 5 профилей на панели быстрого доступа URL или назначьте их для отдельных элементов плейлиста.</p>
      <img src="../../build/screenshots/ru/Download-profiles-screenshot.webp" alt="Creelbox — Download Profiles studio" />
    </td>
  </tr>
</table>

<details>
<summary>📸 Другие скриншоты — Пакетная загрузка, Редактор профилей, Вход в Обзоре, 8K HDR, Обрезка и Темы</summary>

<br/>

<table>
  <tr>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/ru/Bulk-urls-mode-screenshot.webp" alt="Строки пакетной загрузки URL" /><br/>
      <sub>Строки пакетной загрузки URL</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/ru/Profile-editor-screenshot.webp" alt="Редактор профилей и токены имен файлов" /><br/>
      <sub>Редактор профилей и токены имен файлов</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/ru/Explore-screenshot.webp" alt="Руководство по безопасности входа в Обзоре" /><br/>
      <sub>Руководство по безопасности входа в Обзоре</sub>
    </td>
  </tr>
  <tr>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/ru/8K-HDR-video-screenshot.webp" alt="8K HDR и выбор кодека" /><br/>
      <sub>8K HDR и выбор кодека</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/ru/Multi-lang-audio-support-screenshot.webp" alt="Многоязычные аудиодорожки" /><br/>
      <sub>Многоязычные аудиодорожки</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/ru/Part-of-video-screenshot.webp" alt="Слайдер диапазона и клипы по главам" /><br/>
      <sub>Слайдер диапазона и клипы по главам</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="../../build/screenshots/ru/Per-item-playlist-profiles-screenshot.webp" alt="Переопределение профиля для отдельных элементов плейлиста" /><br/>
      <sub>Переопределение профиля для отдельных элементов плейлиста</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="../../build/screenshots/ru/Themes-screenshot.webp" alt="Темная и светлая темы" /><br/>
      <sub>Темная и светлая темы</sub>
    </td>
  </tr>
</table>

</details>

## <a id="android"></a>Creelbox для Android

Нативное мобильное приложение для **Android 8.0+ (64-бит: `arm64-v8a`, `x86_64`)** — создано на Capacitor, со встроенными `yt-dlp` + QuickJS-ng, слиянием HD без потерь прямо на устройстве через `MediaMuxer`, приёмом ссылок через меню «Поделиться» (`Share → Creelbox`), встроенным браузером Обзор без рекламы с распознаванием ссылок на странице в реальном времени, выбором папки сохранения SAF и фоновыми загрузками через службу переднего плана. 32-битные устройства Android не поддерживаются.

<table>
  <tr>
    <td width="25%" align="center" valign="top">
      <img src="../../build/screenshots/android/android-pull.png" alt="Загрузка и быстрые профили" /><br/>
      <sub><strong>Загрузка и быстрые профили</strong></sub>
    </td>
    <td width="25%" align="center" valign="top">
      <img src="../../build/screenshots/android/android-explore.png" alt="Обзор и обнаружение в реальном времени" /><br/>
      <sub><strong>Обзор и обнаружение в реальном времени</strong></sub>
    </td>
    <td width="25%" align="center" valign="top">
      <img src="../../build/screenshots/android/android-downloads.png" alt="Загрузки и прогресс в реальном времени" /><br/>
      <sub><strong>Загрузки и прогресс в реальном времени</strong></sub>
    </td>
    <td width="25%" align="center" valign="top">
      <img src="../../build/screenshots/android/android-profiles.png" alt="Свои профили" /><br/>
      <sub><strong>Свои профили</strong></sub>
    </td>
  </tr>
</table>

## <a id="what-it-can-fetch"></a>Что он умеет загружать

| 🎬 Изображение и звук | 🎯 Выбор контента | 📁 Куда сохранять |
| :--- | :--- | :--- |
| • До **8K (4320p) / 4K HDR10** при 60 кадрах/с или компактные 480p–720p<br/>• **Best picture (AV1 · VP9)** или **Smart TV (MP4 · H.264)**<br/>• Пропуск YouTube-потоков с **AI-апскейлингом** по умолчанию<br/>• Поддержка стерео, **объемного звука / Dolby** и многоязычных дорожек<br/>• **Audio only** (как есть или MP3, M4A, Opus, WAV, FLAC) и только субтитры | • Отдельные видео, миксы, плейлисты, каналы и прямые трансляции<br/>• Выбор диапазонов (например, `1–10`), глав, точная обрезка по кадрам или конкретных дорожек<br/>• **Назначение разных профилей для элементов плейлиста**<br/>• **SponsorBlock** — пометка как главы или вырезание 7 категорий сегментов<br/>• Внедрение глав, метаданных, обложек и `.m3u` плейлистов | • Глобальная папка назначения или переопределение папки для каждого профиля<br/>• Автоматические подпапки для профилей и плейлистов с `.m3u` списками<br/>• **14 токенов имен файлов** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• Использование `/` в шаблонах для автоматической сортировки по вложенным папкам<br/>• Плавное ограничение скорости и количества запросов для предотвращения лимитов |

## <a id="sites"></a>Сайты

Creelbox загружает видео с **YouTube** и **2000+ других видео-, аудио- и вещательных сайтов** — включая Vimeo, Twitch, SoundCloud, Bandcamp, Reddit, Dailymotion и PeerTube. Работает на базе управляемых движков `yt-dlp` и `FFmpeg`, которые обновляются автоматически внутри приложения без необходимости использования командной строки.

## <a id="install"></a>📥 Установка

**Требования:** Windows 10/11 (x64) · macOS 13+ (Apple Silicon и Intel) · Linux x86_64 (AppImage, Flatpak или tar.gz) · Android 8.0+ (64-бит APK) — Python, FFmpeg и инструменты CLI не требуются.

| Платформа | Загрузка | Примечания |
| :--- | :--- | :--- |
| **Windows** | [![Windows Setup](https://img.shields.io/badge/Windows-Setup-0078D4?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-win-x64-Setup.exe) [![Windows Portable](https://img.shields.io/badge/Windows-Portable-0078D4?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-win-x64-Portable.exe) | Стандартный установщик NSIS (`Setup.exe`), портативная версия (`.exe`, использует общий `%APPDATA%\creelbox`) или Scoop (`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`). |
| **macOS** | [![macOS Apple Silicon](https://img.shields.io/badge/macOS-Apple%20Silicon-000000?style=for-the-badge&logo=apple&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-mac-arm64.dmg) [![macOS Intel](https://img.shields.io/badge/macOS-Intel-000000?style=for-the-badge&logo=apple&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-mac-x64.dmg) | Перетащите в папку `Applications` (Apple Silicon и Intel) или установите через Homebrew cask. |
| **Linux** | [![Linux AppImage](https://img.shields.io/badge/Linux-AppImage-FCC624?style=for-the-badge&logo=linux&logoColor=black)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-linux-x64.AppImage) [![Linux Flatpak](https://img.shields.io/badge/Linux-Flatpak-4A90D9?style=for-the-badge&logo=flathub&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-linux-x64.flatpak) [![Linux tar.gz](https://img.shields.io/badge/Linux-tar.gz-6B7280?style=for-the-badge&logo=linux&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-linux-x64.tar.gz) | `x86_64` AppImage (`chmod +x`), пакет Flatpak или портативный архив `.tar.gz`. |
| **Android** | [![Android APK](https://img.shields.io/badge/Android-APK%20(arm64%20%2F%20universal)-3DDC84?style=for-the-badge&logo=android&logoColor=black)](https://github.com/MFayizE/creelbox/releases) | 64-битные APK для Android 8.0+ (`arm64-v8a`, `x86_64` или 64-битный `universal`) со встроенным обновлением; 32-битный Android не поддерживается. |
| **Verify** | [![SHA256 Checksums](https://img.shields.io/badge/SHA256-Checksums-4B5563?style=for-the-badge&logo=github&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/SHA256SUMS) | [**Скачать последний релиз**](https://github.com/MFayizE/creelbox/releases/latest) |

<details>
<summary><strong>Команды для Homebrew и однострочного установщика</strong></summary>

<br/>

```bash
# macOS (Homebrew)
brew install --cask MFayizE/creelbox/creelbox

# Linux — AppImage
curl -fsSL https://raw.githubusercontent.com/MFayizE/creelbox/main/scripts/install.sh | sh -s -- --appimage

# Linux — Flatpak
curl -fsSL https://raw.githubusercontent.com/MFayizE/creelbox/main/scripts/install.sh | sh -s -- --flatpak
```

Скрипт установки для Linux ставит сборку `x86_64` в `~/.local/bin` и предупреждает, если `~/.local/bin` ещё не добавлен в PATH.

</details>

<details>
<summary><strong><a id="windows-first-launch"></a>Windows: первый запуск</strong></summary>

<br/>

Creelbox пока не имеет цифровой подписи, поэтому Windows SmartScreen выдаст предупреждение при первом запуске. Выберите **Подробнее**, а затем **Выполнить в любом случае**. Контрольные суммы, публикуемые с каждым релизом, позволяют проверить файл перед запуском.

<div align="center">
  <img src="../../build/win-smartscreen-more-info.png" width="46%" alt="Windows SmartScreen с выделенной ссылкой «Подробнее»" />
  <img src="../../build/win-smartscreen-run-anyway.png" width="46%" alt="Windows SmartScreen после нажатия «Подробнее» с выделенной кнопкой «Выполнить в любом случае»" />
</div>

</details>

<details>
<summary><strong><a id="macos-first-launch"></a>macOS: первый запуск</strong></summary>

<br/>

Cask в Homebrew сделает это за тебя. Если ты скачал `.dmg` напрямую, macOS заблокирует первый запуск; открой **Системные настройки → Конфиденциальность и безопасность** и выбери **Открыть в любом случае**, либо сними флаг карантина:

```bash
xattr -dr com.apple.quarantine /Applications/Creelbox.app
```

</details>

<details>
<summary><strong><a id="linux-first-launch"></a>Linux: первый запуск</strong></summary>

<br/>

AppImage требует разрешения на выполнение (`chmod +x`). Сборки Flatpak и tar.gz запускаются сразу. В Wayland Creelbox использует портал для диалогов выбора файлов и глобальных сочетаний клавиш (при необходимости подтверди или назначь сочетание в настройках сочетаний клавиш рабочего стола); расшифровка cookie браузера использует системную службу Secret Service (`org.freedesktop.secrets`). Если окно открывается пустым из-за проблемы с драйвером GPU, создай `argv.json` в папке пользовательских данных с `{"disable-hardware-acceleration": true}` и перезапусти.

```bash
chmod +x Creelbox-linux-x64.AppImage
./Creelbox-linux-x64.AppImage
```

</details>

## <a id="privacy"></a>Конфиденциальность

> [!TIP]
> **Приоритет локальных данных.** В Creelbox нет пользовательских аккаунтов, рекламы и отслеживания. Ваши загрузки, профили и сессии браузера Обзора остаются строго на вашем компьютере.

- **Ничего не отправляется без спроса.** По умолчанию Creelbox обращается только к сайтам, которые ты указываешь, к GitHub для собственных обновлений и инструментов `yt-dlp` / `FFmpeg`, а также делает один запрос к YouTube при запуске, чтобы прогреть токены сессии.
- **Опциональный анонимный heartbeat (выключен по умолчанию):** Если включено в *Настройки → Поведение*, отправляет ежедневный пинг только с версией приложения, каналом установки, ОС, языком, страной и состоянием здоровья движка — **никогда не отправляются ID, URL, названия видео или имена файлов**.
- **Сессии остаются изолированными.** Входы в Обзор хранятся в отдельном профиле браузера на диске; при загрузке с сайта, на котором ты авторизован, cookie читаются и копируются на этом компьютере, отправляются только на скачиваемый сайт и никогда не передаются в Creelbox.
- **Твоя библиотека — обычные файлы.** Настройки, состояние очереди, входы в Обзор и загруженные инструменты находятся в папке данных пользователя (`%APPDATA%\creelbox` в Windows, включая Portable/Scoop, `~/Library/Application Support/creelbox` в macOS, `${XDG_CONFIG_HOME:-~/.config}/creelbox` в Linux и `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox` в Flatpak); при удалении эта папка не затрагивается, если ты сам не выберешь её удалить. *Сохранить файл диагностики* удаляет имя пользователя и пути ОС перед упаковкой журналов.

> [!WARNING]
> **Уведомление об аккаунте при использовании Cookies / входа в Обзоре:** Сайты вроде YouTube могут помечать — и иногда ограничивать — аккаунты, чьи cookies используются инструментами для загрузки. Если вы входите в Обзоре для доступа к приватным или возрастным видео, по возможности используйте второстепенный аккаунт.

## <a id="questions"></a>Вопросы

<details><summary><strong>Почему «Best picture» (AV1 / VP9) иногда не воспроизводится в QuickTime или на старых ТВ?</strong></summary>

<br/>AV1 и VP9 обеспечивают наилучшее качество при минимальном размере файла и отлично воспроизводятся в VLC, mpv и современных браузерах. Для гарантированной совместимости со старыми ТВ, QuickTime или видеоредакторами выбирайте профиль **Smart TV (MP4 · H.264)**.

</details>

<details><summary><strong>Можно ли скачать только аудио или избежать лимитов на больших плейлистах?</strong></summary>

<br/>Да — извлекайте аудио как есть или конвертируйте в MP3, M4A, Opus, WAV или FLAC с обложками и тегами. Для больших плейлистов оставьте **Плавные загрузки** в режиме *Сбалансированный* или *Осторожный* в *Настройках → Сеть* и ограничьте количество *Загрузок одновременно* (1–2).

</details>

<details><summary><strong>Зачем браузер внутри загрузчика?</strong></summary>

<br/>Потому что некоторые видео доступны только авторизованным пользователям, и потому что найти видео проще, чем копировать его адрес. Вход в Обзоре позволяет Creelbox получать доступ к вашим приватным видео, спискам «Смотреть позже» и «Понравившиеся» без необходимости экспорта файлов cookie.

</details>

<details><summary><strong>Нужно ли мне самому устанавливать yt-dlp или FFmpeg?</strong></summary>

<br/>Нет. Creelbox загружает оба инструмента при первом запуске и самостоятельно поддерживает актуальность yt-dlp. FFmpeg устанавливается один раз и сохраняется при обновлениях.

</details>

<details><summary><strong>Стоит ли использовать второй аккаунт?</strong></summary>

<br/>Для YouTube — да. Интенсивная загрузка с одного аккаунта может привлечь к нему внимание. По этой причине Creelbox при первом запуске предлагает использовать второстепенный аккаунт, выбор остается за вами.

</details>

<details><summary><strong>Перестанет ли он работать, если сайт что-то изменит?</strong></summary>

<br/>Иногда, ненадолго. yt-dlp адаптируется к изменениям, и Creelbox автоматически обновляет его, поэтому большинство проблем решаются сами без обновления приложения.

</details>

<details><summary><strong>Сколько языков поддерживает приложение?</strong></summary>

<br/>Интерфейс переведен на 50 языков и по умолчанию следует настройкам вашей системы.

</details>

<details><summary><strong>Это законно?</strong></summary>

<br/>Загрузка контента, на который у вас есть права, — законна. Загрузка того, на что прав нет, — нет, и никакой инструмент этого не изменит. См. условия ниже.

</details>

## <a id="when-something-goes-wrong"></a>Если что-то пошло не так

1. **Изучите лог строки:** На экране *Загрузки* выберите неудавшийся элемент и откройте вкладку **Логи** в инспекторе справа, чтобы увидеть точное сообщение движка.
2. **Сохраните файл диагностики:** Перейдите в *Настройки → Поведение → Сохранить диагностику*, чтобы собрать версии и последние логи с удалением путей к вашей папке пользователя.
3. **Откройте тикет:** Прикрепите этот архив в [GitHub Issues](https://github.com/MFayizE/creelbox/issues), чтобы мы могли быстро воспроизвести и исправить проблему.

<details>
<summary><strong>Запуск из терминала для подробных логов запуска (<code>--enable-logging --v=1</code>)</strong></summary>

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

Прикрепите созданный файл или вывод терминала к вашему отчету о проблеме.

</details>

## <a id="under-the-hood"></a>Под капотом

<details>
<summary><strong>Стек</strong></summary>

- **Electron** — кросс-платформенная десктопная оболочка
- **React 19** + **TypeScript** — UI
- **Tailwind CSS v4** — стили
- **Zustand** — управление состоянием
- **yt-dlp** + **ffmpeg** — движок загрузки и мультиплексирования (подтягиваются во время работы: yt-dlp поддерживается актуальным, ffmpeg/ffprobe устанавливаются один раз и сохраняются между обновлениями)
- **Vite** + **electron-vite** — инструменты сборки
- **Vitest** + **Playwright** — юнит- и end-to-end тесты

</details>

<details>
<summary><strong>Предварительные требования и настройка платформы — Windows, macOS и Linux</strong></summary>

### Все платформы

| Инструмент | Версия | Установка |
| --- | --- | --- |
| Git | любая | [git-scm.com](https://git-scm.com) |
| Node.js | 24.21.0 | `mise install` или `.node-version` |
| Bun | 1.4.2 | `mise install` или `package.json` `packageManager` |

Рекомендуется: установите `mise`, затем выполните `mise install` в папке проекта. Без mise вручную активируйте Node.js из `.node-version` и Bun из `package.json` перед `bun run bootstrap`.

### Windows

```powershell
powershell -c "irm bun.sh/install.ps1 | iex"
```

Для нативных пересборок могут потребоваться Visual Studio Build Tools (Desktop development with C++) и Python.

### macOS

```bash
brew install mise
xcode-select --install
```

После клонирования выполните `mise trust && mise install` в папке проекта. Если ваш shell уже использует `fnm`, `nvm` или Bun из Homebrew, активируйте mise в `~/.zshrc`, чтобы Creelbox получил Node.js 24.21.0 и Bun 1.4.2:

```bash
printf '\n# mise\nif command -v mise >/dev/null 2>&1; then\n  eval "$(mise activate zsh)"\nfi\n' >> ~/.zshrc
exec zsh
```

### Linux (Ubuntu / Debian)

```bash
curl -fsSL https://bun.sh/install | bash

# Зависимости сборки + рантайм Electron
sudo apt install -y build-essential python3 tar libgtk-3-0 libnss3 libasound2t64

# Только для E2E-тестов (Electron требует дисплей)
sudo apt install -y xvfb
```

</details>

### Клонирование и запуск

```bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
```

### Сборка и упаковка

```bash
bun run build        # проверка типов + компиляция
bun run dist         # упаковка для текущей ОС
bun run dist:win     # упаковка Windows-целей на поддерживаемом хосте
```

> `bun run bootstrap` устанавливает зависимости, пересобирает нативные модули Electron, проверяет Electron, подготавливает встроенный ffmpeg/ffprobe для разработки и устанавливает Playwright Chromium. Релизные сборки подтягивают yt-dlp, ffmpeg и ffprobe во время работы в папку данных приложения — они не входят в установщик.

## <a id="contributing"></a>Участие в разработке

Отчеты об ошибках, переводы (50 языков), улучшение UI и pull requests приветствуются. Прочитайте [`CONTRIBUTING.md`](../../CONTRIBUTING.md) для ознакомления с правилами коммитов, фрагментами ченджлога, правилами PR и обязательными проверками, а также [`AGENTS.md`](../../AGENTS.md) для понимания архитектуры кода.

## <a id="terms-of-use"></a><a id="licence"></a>Условия использования и лицензия

Creelbox — это десктопный инструмент общего назначения для личного использования. Вы сами отвечаете за то, что загружаете и имеете ли на это право, включая соблюдение условий сайтов и законов об авторском праве вашей страны. Не используйте его для копирования или распространения работ, на которые у вас нет прав; авторы не несут ответственности за злоупотребления.

Распространяется под лицензией [**GNU General Public License v3.0 or later (GPLv3)**](../../LICENSE) — бесплатно, с открытым исходным кодом. Creelbox начинался как форк [Arroxy](https://github.com/Arroxy/Arroxy) от [Antonio Orionus](https://github.com/antonio-orionus), чьи уведомления об авторских правах остаются в `LICENSE` и `THIRD_PARTY_NOTICES.txt` согласно требованиям лицензии; Creelbox не является тем проектом, не использует его брендинг и не поддерживается его автором. Ошибки следует сообщать в [этот репозиторий](https://github.com/MFayizE/creelbox/issues).

---

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../brand/logo/monogram-reversed.svg">
  <source media="(prefers-color-scheme: light)" srcset="../../brand/logo/monogram-primary.svg">
  <img alt="Creelbox" src="../../brand/logo/monogram-primary.svg" width="38" height="25">
</picture>

GPLv3 · Создано <a href="https://github.com/MFayizE">@MFayizE</a> · <a href="#top">↑ Наверх</a>

<sub>Последнее обновление: 2026-12-26.</sub>

</div>
