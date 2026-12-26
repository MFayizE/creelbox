<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../brand/logo/wordmark-reversed.svg">
  <source media="(prefers-color-scheme: light)" srcset="../../brand/logo/wordmark-primary.svg">
  <img alt="Creelbox" src="../../brand/logo/wordmark-primary.svg" height="58">
</picture>

**O descargador de vídeo universal** para YouTube e máis de 2000 sitios — cun navegador real integrado.<br />Gratuíto, de código aberto e teu para sempre en **Windows, macOS, Linux e Android**.

**Sen anuncios. Sen contas. Sen pagos ocultos. Nada sae do teu equipo agás a propia descarga.**

[![Versión](https://img.shields.io/github/v/release/MFayizE/creelbox?label=Release&color=A7FF00&labelColor=071B18)](https://github.com/MFayizE/creelbox/releases/latest) [![Compilación](https://img.shields.io/github/actions/workflow/status/MFayizE/creelbox/release.yml?label=Build&labelColor=071B18)](https://github.com/MFayizE/creelbox/actions/workflows/release.yml) [![Sitio web](https://img.shields.io/badge/Website-creelbox-A7FF00?labelColor=071B18)](https://mfayize.github.io/creelbox/) ![Plataformas](https://img.shields.io/badge/platforms-Windows%20%7C%20macOS%20%7C%20Linux%20%7C%20Android-A7FF00?labelColor=071B18) [![Licenza](https://img.shields.io/badge/licence-GPLv3-A7FF00?labelColor=071B18)](../../LICENSE) ![Idiomas](https://img.shields.io/badge/languages-50-A7FF00?labelColor=071B18)

[**Sitio web ↗**](https://mfayize.github.io/creelbox/) &nbsp;·&nbsp; [**↓ Instalar Creelbox**](#install) &nbsp;·&nbsp; [Ver as pantallas](#the-four-screens) &nbsp;·&nbsp; [Compilar desde o código fonte](#under-the-hood) &nbsp;·&nbsp; [Informar dun problema](https://github.com/MFayizE/creelbox/issues)

<img src="../../build/banners/gl-bdede50fdc.jpg" alt="Creelbox: a pantalla de URL cunha ligazón lista para descargar, xunto ao navegador integrado." width="1200" />

[3 xeitos de descargar](#three-ways-to-start-a-download) · [As 4 pantallas](#the-four-screens) · [Que descarga](#what-it-can-fetch) · [Máis de 2000 sitios](#sites) · [Instalar](#install) · [Privacidade](#privacy) · [Preguntas](#questions) · [Compilación](#under-the-hood)

</div>

<details>
<summary>🌐 Ler este README en 50 idiomas</summary>

<br/>

[Afaan Oromoo](README.om.md) · [Bahasa Indonesia](README.id.md) · [Català](README.ca.md) · [Čeština](README.cs.md) · [Dansk](README.da.md) · [Deutsch](README.de.md) · [Eesti](README.et.md) · [English](../../README.md) · [Español](README.es.md) · [Euskara](README.eu.md) · [Français](README.fr.md) · **Galego** · [Hrvatski](README.hr.md) · [Italiano](README.it.md) · [Kiswahili](README.sw.md) · [Latviešu](README.lv.md) · [Lietuvių](README.lt.md) · [Magyar](README.hu.md) · [Nederlands](README.nl.md) · [Norsk bokmål](README.nb.md) · [O'zbekcha](README.uz.md) · [Polski](README.pl.md) · [Português](README.pt.md) · [Română](README.ro.md) · [Slovenčina](README.sk.md) · [Slovenščina](README.sl.md) · [Suomi](README.fi.md) · [Svenska](README.sv.md) · [Tiếng Việt](README.vi.md) · [Türkçe](README.tr.md) · [አማርኛ](README.am.md) · [עברית](README.he.md) · [العربية](README.ar.md) · [اردو](README.ur.md) · [پښتو](README.ps.md) · [فارسی](README.fa.md) · [বাংলা](README.bn.md) · [हिन्दी](README.hi.md) · [ไทย](README.th.md) · [မြန်မာဘာသာ](README.my.md) · [ខ្មែរ](README.km.md) · [Ελληνικά](README.el.md) · [Български](README.bg.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Українська](README.uk.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [繁體中文](README.zh-Hant.md)

</details>

---

## <a id="three-ways-to-start-a-download"></a>Tres xeitos de iniciar unha descarga

| 📋 Pega unha ligazón | 🧭 Navega ata ela | ⚡ Usa o atallo |
| :--- | :--- | :--- |
| Copia un enderezo en calquera lugar e Creelbox térao agardando cando volvas. Cun clic envíase directamente á cola co teu perfil activo; con outro ábrese o selector de formato paso a paso. | **Explorar** é un navegador real con varias lapelas integrado na propia aplicación. Atopa un vídeo como fas normalmente, preme en **Descargar**, fai clic co botón dereito en calquera ligazón ou colle varios fluxos co detector da páxina. | Preme o atallo global (`Ctrl+Shift+D` / `Cmd+Shift+D`) desde calquera aplicación para poñer na cola a ligazón que teñas no portapapeis sen cambiar de xanela, para que as descargas comecen mentres segues lendo. |

## <a id="the-four-screens"></a>As catro pantallas

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>1. URL — Ligazóns soltas e lotes</h3>
      <p>Pega unha ligazón e Creelbox le o que hai realmente —un vídeo individual, unha lista de reprodución, unha canle ou unha emisión en directo— e ofréceche as opcións axeitadas. Pega varias ligazóns á vez e os duplicados límpanse automaticamente.</p>
      <img src="../../build/screenshots/gl/Main-screenshot.webp" alt="Creelbox — URL stream deck with link ready to download" />
    </td>
    <td width="50%" valign="top">
      <h3>2. Explorar — Navegador integrado en vivo</h3>
      <p>Un navegador real con lapelas activas: deixa unha lapela e volve atopala tal cal a deixaches e reproducíndose. Inicia sesión aquí unha vez para descargar vídeos privados ou para membros sen exportar ningún ficheiro de cookies, ademais dun detector de fluxos para a páxina actual.</p>
      <img src="../../build/screenshots/gl/Explore-browsing-screenshot.webp" alt="Creelbox — Explore built-in browser" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>3. Descargas — Cola e inspector</h3>
      <p>Todo o que está en curso e rematado, nunha táboa ordenable e con busca ou en tarxetas amplas. Filtra por estado, tipo ou sitio; actúa en lote sobre as filas marcadas; inspecciona os ficheiros creados, as rutas e os rexistros sen procesar no panel lateral.</p>
      <img src="../../build/screenshots/gl/Downloading-in-parallel-screenshot.webp" alt="Creelbox — Downloads queue and live inspector" />
    </td>
    <td width="50%" valign="top">
      <h3>4. Perfís — Receitas de descarga gardadas</h3>
      <p>Un perfil é unha resposta gardada a <em>«como se debe descargar isto?»</em> — resolución, códec, subtítulos, SponsorBlock, cartafol e nome de ficheiro. Fixa ata 5 na barra rápida de URL ou asígnaos por elemento da lista.</p>
      <img src="../../build/screenshots/gl/Download-profiles-screenshot.webp" alt="Creelbox — Download Profiles studio" />
    </td>
  </tr>
</table>

<details>
<summary>📸 Máis capturas — URLs en lote, editor de perfís, inicio de sesión en Explorar, 8K HDR, recorte e temas</summary>

<br/>

<table>
  <tr>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/gl/Bulk-urls-mode-screenshot.webp" alt="Filas de URLs en lote" /><br/>
      <sub>Filas de URLs en lote</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/gl/Profile-editor-screenshot.webp" alt="Editor de perfís e tokens de nome de ficheiro" /><br/>
      <sub>Editor de perfís e tokens de nome de ficheiro</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/gl/Explore-screenshot.webp" alt="Guía de seguridade para o inicio de sesión en Explorar" /><br/>
      <sub>Guía de seguridade para o inicio de sesión en Explorar</sub>
    </td>
  </tr>
  <tr>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/gl/8K-HDR-video-screenshot.webp" alt="Selección de 8K HDR e códec" /><br/>
      <sub>Selección de 8K HDR e códec</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/gl/Multi-lang-audio-support-screenshot.webp" alt="Pistas de audio en varios idiomas" /><br/>
      <sub>Pistas de audio en varios idiomas</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/gl/Part-of-video-screenshot.webp" alt="Control deslizante de treito e clips por capítulos" /><br/>
      <sub>Control deslizante de treito e clips por capítulos</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="../../build/screenshots/gl/Per-item-playlist-profiles-screenshot.webp" alt="Sobrescritura de perfil por elemento na lista" /><br/>
      <sub>Sobrescritura de perfil por elemento na lista</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="../../build/screenshots/gl/Themes-screenshot.webp" alt="Temas escuro e claro" /><br/>
      <sub>Temas escuro e claro</sub>
    </td>
  </tr>
</table>

</details>

## <a id="android"></a>Creelbox para Android

Experiencia móbil nativa para **Android 8.0+ (64 bits: `arm64-v8a`, `x86_64`)** — construída con Capacitor, `yt-dlp` + QuickJS-ng integrados, fusión HD sen perdas no dispositivo mediante `MediaMuxer`, entrada desde a folla de compartir (`Share → Creelbox`), navegador Explorar integrado sen anuncios con detección de ligazóns da páxina en directo, selector de cartafol de gardado SAF e descargas en segundo plano mediante servizo en primeiro plano. Os dispositivos Android de 32 bits non son compatibles.

<table>
  <tr>
    <td width="25%" align="center" valign="top">
      <img src="../../build/screenshots/android/android-pull.png" alt="Descarga e perfís rápidos" /><br/>
      <sub><strong>Descarga e perfís rápidos</strong></sub>
    </td>
    <td width="25%" align="center" valign="top">
      <img src="../../build/screenshots/android/android-explore.png" alt="Explorar e detector en directo" /><br/>
      <sub><strong>Explorar e detector en directo</strong></sub>
    </td>
    <td width="25%" align="center" valign="top">
      <img src="../../build/screenshots/android/android-downloads.png" alt="Descargas e progreso en directo" /><br/>
      <sub><strong>Descargas e progreso en directo</strong></sub>
    </td>
    <td width="25%" align="center" valign="top">
      <img src="../../build/screenshots/android/android-profiles.png" alt="Perfís personalizados" /><br/>
      <sub><strong>Perfís personalizados</strong></sub>
    </td>
  </tr>
</table>

## <a id="what-it-can-fetch"></a>O que pode descargar

| 🎬 Imaxe e son | 🎯 Escoller que coller | 📁 Onde vai |
| :--- | :--- | :--- |
| • Ata **8K (4320p) / 4K HDR10** a 60 fps ou 480p–720p compacto<br/>• **Mellor imaxe (AV1 · VP9)** ou **Smart TV (MP4 · H.264)**<br/>• Omite os fluxos **escalados con IA** de YouTube de xeito predeterminado<br/>• Estéreo compatible, audio **envolvente / Dolby** e pistas en varios idiomas<br/>• **Só audio** (tal cal ou en MP3, M4A, Opus, WAV, FLAC) e só subtítulos | • Vídeos individuais, Mixes, listas de reprodución, canles e emisións en directo<br/>• Escolle intervalos (p. ex., `1–10`), capítulos, recortes exactos por fotograma ou pistas concretas<br/>• **Asigna perfís distintos a cada elemento da lista**<br/>• **SponsorBlock** — marca como capítulos ou corta 7 categorías de segmentos<br/>• Incorpora capítulos, metadatos, portadas e listas `.m3u` | • Destino global ou sobrescritura de cartafol por perfil<br/>• Subcartafoles automáticos por perfil e por lista con listas `.m3u`<br/>• **14 tokens de nome de ficheiro** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• Usa `/` nos modelos para ordenar automaticamente en cartafoles aniñados<br/>• Ritmo moderado de solicitudes e límites de velocidade para evitar bloqueos |

## <a id="sites"></a>Sitios

Creelbox descarga de **YouTube** e de **máis de 2000 outros sitios de vídeo, audio e emisións** — incluídos Vimeo, Twitch, SoundCloud, Bandcamp, Reddit, Dailymotion e PeerTube. Impulsado polos motores `yt-dlp` e `FFmpeg` xestionados en execución que se actualizan automaticamente dentro da aplicación sen ningunha configuración por liña de comandos.

## <a id="install"></a>📥 Instalación

**Requisitos:** Windows 10/11 (x64) · macOS 13+ (Apple Silicon e Intel) · Linux x86_64 (AppImage, Flatpak ou tar.gz) · Android 8.0+ (APK de 64 bits) — non fai falta Python, FFmpeg nin ferramentas de liña de ordes.

| Plataforma | Descarga | Notas |
| :--- | :--- | :--- |
| **Windows** | [![Windows Setup](https://img.shields.io/badge/Windows-Setup-0078D4?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-win-x64-Setup.exe) [![Windows Portable](https://img.shields.io/badge/Windows-Portable-0078D4?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-win-x64-Portable.exe) | Instalador NSIS estándar (`Setup.exe`), portátil (`.exe`, comparte `%APPDATA%\creelbox`) ou Scoop (`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`). |
| **macOS** | [![macOS Apple Silicon](https://img.shields.io/badge/macOS-Apple%20Silicon-000000?style=for-the-badge&logo=apple&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-mac-arm64.dmg) [![macOS Intel](https://img.shields.io/badge/macOS-Intel-000000?style=for-the-badge&logo=apple&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-mac-x64.dmg) | Arrastra a `Applications` (Apple Silicon e Intel), ou instala mediante o cask de Homebrew. |
| **Linux** | [![Linux AppImage](https://img.shields.io/badge/Linux-AppImage-FCC624?style=for-the-badge&logo=linux&logoColor=black)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-linux-x64.AppImage) [![Linux Flatpak](https://img.shields.io/badge/Linux-Flatpak-4A90D9?style=for-the-badge&logo=flathub&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-linux-x64.flatpak) [![Linux tar.gz](https://img.shields.io/badge/Linux-tar.gz-6B7280?style=for-the-badge&logo=linux&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-linux-x64.tar.gz) | AppImage `x86_64` (`chmod +x`), paquete Flatpak ou arquivo portátil `.tar.gz`. |
| **Android** | [![Android APK](https://img.shields.io/badge/Android-APK%20(arm64%20%2F%20universal)-3DDC84?style=for-the-badge&logo=android&logoColor=black)](https://github.com/MFayizE/creelbox/releases) | APK de 64 bits para Android 8.0+ (`arm64-v8a`, `x86_64` ou `universal` de 64 bits) con actualizador integrado na aplicación; Android de 32 bits non é compatible. |
| **Verify** | [![SHA256 Checksums](https://img.shields.io/badge/SHA256-Checksums-4B5563?style=for-the-badge&logo=github&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/SHA256SUMS) | [**Obter a última versión**](https://github.com/MFayizE/creelbox/releases/latest) |

<details>
<summary><strong>Comandos de Homebrew e instalador nunha liña</strong></summary>

<br/>

```bash
# macOS (Homebrew)
brew install --cask MFayizE/creelbox/creelbox

# Linux — AppImage
curl -fsSL https://raw.githubusercontent.com/MFayizE/creelbox/main/scripts/install.sh | sh -s -- --appimage

# Linux — Flatpak
curl -fsSL https://raw.githubusercontent.com/MFayizE/creelbox/main/scripts/install.sh | sh -s -- --flatpak
```

O script de instalación de Linux instala a compilación `x86_64` en `~/.local/bin` e avisa se `~/.local/bin` aínda non está no teu PATH.

</details>

<details>
<summary><strong><a id="windows-first-launch"></a>Primeiro inicio en Windows</strong></summary>

<br/>

Creelbox aínda non ten sinatura de código, polo que Windows SmartScreen avisarate a primeira vez. Escolle **Máis información** e despois **Executar de todos os xeitos**. As sumas de verificación publicadas en cada versión permítenche comprobar o ficheiro antes de executalo.

<div align="center">
  <img src="../../build/win-smartscreen-more-info.png" width="46%" alt="Windows SmartScreen con «Máis información» resaltado" />
  <img src="../../build/win-smartscreen-run-anyway.png" width="46%" alt="Windows SmartScreen con «Executar de todos os xeitos» resaltado" />
</div>

</details>

<details>
<summary><strong><a id="macos-first-launch"></a>Primeiro inicio en macOS</strong></summary>

<br/>

O cask de Homebrew encárgase diso por ti. Se descargaches o `.dmg` directamente, macOS bloqueará o primeiro inicio; abre **Configuración do sistema → Privacidade e seguridade** e escolle **Abrir igualmente**, ou elimina a marca de corentena:

```bash
xattr -dr com.apple.quarantine /Applications/Creelbox.app
```

</details>

<details>
<summary><strong><a id="linux-first-launch"></a>Primeiro inicio en Linux</strong></summary>

<br/>

O AppImage precisa do permiso de execución (`chmod +x`). As compilacións Flatpak e tar.gz execútanse tal como veñen. En Wayland, Creelbox usa o portal para os diálogos de ficheiros e os atallos globais (confirma ou asigna o atallo na configuración de Atallos de teclado do teu escritorio se é necesario); o descifrado das cookies do navegador usa o Secret Service do escritorio (`org.freedesktop.secrets`). Se a xanela se abre en branco por un problema co controlador GPU, crea `argv.json` no teu cartafol de datos de usuario con `{"disable-hardware-acceleration": true}` e reinicia.

```bash
chmod +x Creelbox-linux-x64.AppImage
./Creelbox-linux-x64.AppImage
```

</details>

## <a id="privacy"></a>Privacidade

> [!TIP]
> **Deseñado primeiro para o teu equipo.** Creelbox non ten contas de usuario, nin anuncios, nin seguimento. As túas descargas, perfís e sesións do navegador Explorar quedan estritamente no teu propio equipo.

- **Nada sae sen preguntar.** O único tráfico que Creelbox fai por defecto é aos sitios aos que o dirixes, a GitHub para as súas propias actualizacións e as ferramentas en tempo de execución `yt-dlp` / `FFmpeg`, e unha solicitude a YouTube ao iniciar para preparar os tokens de sesión.
- **Sinal anónimo de actividade opcional (desactivado por defecto):** Se o activas en *Configuración → Comportamento*, envía un aviso diario só coa versión da aplicación, canle de instalación, SO, idioma, país e estado da configuración do motor — **nunca IDs, URLs, títulos de vídeos nin nomes de ficheiros**.
- **Os inicios de sesión permanecen separados.** As sesións en Explorar viven nun perfil de navegador illado no disco; cando descargas dun sitio no que tes sesión iniciada, as cookies lense e cópianse neste ordenador, envíanse unicamente ao sitio que se está descargando e nunca a Creelbox.
- **A túa biblioteca son ficheiros normais.** A configuración, o estado da cola, os inicios de sesión de Explorar e as ferramentas descargadas residen no teu cartafol de datos de usuario (`%APPDATA%\creelbox` en Windows, incluíndo portátil/Scoop, `~/Library/Application Support/creelbox` en macOS, `${XDG_CONFIG_HOME:-~/.config}/creelbox` en Linux e `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox` en Flatpak); desinstalar deixa este cartafol intacto salvo que elixas eliminalo. *Gardar ficheiro de diagnóstico* elimina o teu nome de usuario/ruta do sistema antes de empaquetar os rexistros.

> [!WARNING]
> **Aviso sobre a conta ao usar Cookies / inicio de sesión en Explorar:** Sitios como YouTube poden marcar —e ás veces restrinxir— as contas cuxas cookies usan ferramentas de descarga. Se inicias sesión en Explorar para vídeos privados ou con restrición de idade, usa unha conta secundaria sempre que sexa posible.

## <a id="questions"></a>Preguntas frecuentes

<details><summary><strong>Por que «Mellor imaxe» (AV1 / VP9) ás veces non se reproduce en QuickTime ou en televisores antigos?</strong></summary>

<br/>AV1 e VP9 ofrecen a imaxe máis nítida co menor tamaño de ficheiro e reprodúcense sen problemas en VLC, mpv e navegadores modernos. Para garantir a compatibilidade en televisores antigos, QuickTime ou editores de vídeo, escolle calquera perfil **Smart TV (MP4 · H.264)**.

</details>

<details><summary><strong>Podo coller só o audio ou evitar límites de solicitudes en listas grandes?</strong></summary>

<br/>Si — extrae o audio tal cal ou convérteo a MP3, M4A, Opus, WAV ou FLAC coa portada e as etiquetas incorporadas. Para listas grandes, mantén **Descargas amables** en *Equilibrado* ou *Prudente* en *Configuración → Rede* e mantén baixo o valor de *Descargas simultáneas* (1–2).

</details>

<details><summary><strong>Por que un navegador dentro dun descargador?</strong></summary>

<br/>Porque algúns vídeos só existen para unha conta que os poida ver, e porque atopar un vídeo é máis doado que copiar o seu enderezo. Iniciar sesión en Explorar fai que Creelbox poida descargar os teus vídeos privados e as túas listas Ver máis tarde e Vídeos que che gustan sen teres que exportar un ficheiro de cookies.

</details>

<details><summary><strong>Teño que instalar yt-dlp ou FFmpeg pola miña conta?</strong></summary>

<br/>Non. Creelbox obtén ambos no primeiro inicio e mantén yt-dlp ao día pola súa conta. FFmpeg instálase unha vez e consérvase entre actualizacións.

</details>

<details><summary><strong>É boa idea usar unha conta secundaria?</strong></summary>

<br/>Para YouTube, si. Descargar moito desde unha mesma conta pode chamar a atención sobre ela. Creelbox suxire unha conta secundaria no primeiro uso por ese motivo, e a decisión é túa.

</details>

<details><summary><strong>Deixará de funcionar cando cambie un sitio?</strong></summary>

<br/>Ás veces, brevemente. yt-dlp é o que se adapta, e Creelbox manteno actualizado automaticamente, polo que a maioría dos fallos arránxanse sós sen precisar unha actualización da aplicación.

</details>

<details><summary><strong>Cantos idiomas fala a aplicación?</strong></summary>

<br/>A interface está traducida a 50 idiomas e segue o teu sistema de xeito predeterminado.

</details>

<details><summary><strong>É legal isto?</strong></summary>

<br/>Descargar algo ao que tes dereito si o é. Descargar algo ao que non tes dereito non o é, e ningunha ferramenta cambia iso. Consulta os termos a continuación.

</details>

## <a id="when-something-goes-wrong"></a>Cando algo sae mal

1. **Inspecciona o rexistro da fila:** Na pantalla *Descargas*, selecciona o elemento fallado e abre a lapela **Rexistros** no inspector da dereita para ver a mensaxe exacta do motor.
2. **Garda un ficheiro de diagnóstico:** Vai a *Configuración → Comportamento → Gardar ficheiro de diagnóstico* para empaquetar as versións e os rexistros recentes sen a ruta do teu cartafol de usuario.
3. **Abre unha incidencia:** Anexa ese paquete en [GitHub Issues](https://github.com/MFayizE/creelbox/issues) para que poidamos reproducilo e arranxalo rápido.

<details>
<summary><strong>Iniciar desde a terminal para ver rexistros detallados de inicio (<code>--enable-logging --v=1</code>)</strong></summary>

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

Anexa o ficheiro xerado ou a saída da terminal ao teu informe de incidencia.

</details>

## <a id="under-the-hood"></a>Baixo o capó

<details>
<summary><strong>Tecnoloxía</strong></summary>

- **Electron** — contedor de escritorio multiplataforma
- **React 19** + **TypeScript** — interface de usuario
- **Tailwind CSS v4** — estilos
- **Zustand** — xestión do estado
- **yt-dlp** + **ffmpeg** — motor de descarga e multiplexado (obtidos en execución: yt-dlp mantense actualizado; ffmpeg/ffprobe instálanse unha vez e consérvanse entre actualizacións)
- **Vite** + **electron-vite** — ferramentas de compilación
- **Vitest** + **Playwright** — probas unitarias e de extremo a extremo

</details>

<details>
<summary><strong>Requisitos previos e configuración — Todas as plataformas, Windows, macOS e Linux</strong></summary>

### Todas as plataformas

| Ferramenta | Versión | Instalación |
| --- | --- | --- |
| Git | calquera | [git-scm.com](https://git-scm.com) |
| Node.js | 24.21.0 | `mise install` ou `.node-version` |
| Bun | 1.4.2 | `mise install` ou `package.json` `packageManager` |

Recomendado: instala `mise` e despois executa `mise install` no repositorio clonado. Sen mise, activa manualmente Node.js desde `.node-version` e Bun desde `package.json` antes de `bun run bootstrap`.

### Windows

```powershell
powershell -c "irm bun.sh/install.ps1 | iex"
```

Pode que fagan falta Visual Studio Build Tools (Desenvolvemento de escritorio con C++) e Python para as recompilacións nativas.

### macOS

```bash
brew install mise
xcode-select --install
```

Despois de clonar, executa `mise trust && mise install` desde o directorio do proxecto. Se o teu shell xa usa `fnm`, `nvm` ou un Bun de Homebrew, activa mise en `~/.zshrc` para que Creelbox use Node.js 24.21.0 e Bun 1.4.2:

```bash
printf '\n# mise\nif command -v mise >/dev/null 2>&1; then\n  eval "$(mise activate zsh)"\nfi\n' >> ~/.zshrc
exec zsh
```

### Linux (Ubuntu / Debian)

```bash
curl -fsSL https://bun.sh/install | bash

# Dependencias de compilación e de execución de Electron
sudo apt install -y build-essential python3 tar libgtk-3-0 libnss3 libasound2t64

# Só para probas E2E (Electron precisa unha pantalla)
sudo apt install -y xvfb
```

</details>

### Clonar e executar

```bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
```

### Compilar e empaquetar

```bash
bun run build        # typecheck + compile
bun run dist         # empaqueta para o SO actual
bun run dist:win     # empaqueta os destinos de Windows nun host compatible
```

> `bun run bootstrap` instala as dependencias, recompila os módulos nativos de Electron, verifica Electron, prepara ffmpeg/ffprobe integrados para o desenvolvemento e instala Playwright Chromium. As compilacións de publicación obteñen yt-dlp, ffmpeg e ffprobe en execución no cartafol de datos da túa aplicación; ningunha delas vai dentro do instalador.

## <a id="contributing"></a>Contribuír

Os informes de erros, traducións (50 idiomas), melloras da interface e pull requests son benvidos. Le [`CONTRIBUTING.md`](../../CONTRIBUTING.md) para ver os commits convencionais, os fragmentos do rexistro de cambios, as regras de PR só en inglés e as comprobacións obrigatorias, e [`AGENTS.md`](../../AGENTS.md) para a arquitectura do código.

## <a id="terms-of-use"></a><a id="licence"></a>Termos de uso e licenza

Creelbox é unha ferramenta de escritorio de propósito xeral para uso persoal. O que descargas con ela, e se tes dereito a facelo, é responsabilidade túa — incluídos os termos de cada sitio e a lexislación sobre dereitos de autor do lugar onde vives. Non a uses para copiar ou redistribuír obras sobre as que non teñas dereito; os autores non asumen ningunha responsabilidade por un mal uso.

Publicado baixo a [**Licenza Pública Xeral de GNU v3.0 ou posterior (GPLv3)**](../../LICENSE) — gratuíto, de código aberto e teu para sempre. Creelbox comezou como unha bifurcación de [Arroxy](https://github.com/Arroxy/Arroxy), de [Antonio Orionus](https://github.com/antonio-orionus), cuxos avisos de dereitos de autor permanecen en `LICENSE` e `THIRD_PARTY_NOTICES.txt` tal e como esixe esa licenza; Creelbox non é ese proxecto, non leva ningunha da súa imaxe de marca e non está avalado nin soportado polo seu autor. Os erros de aquí corresponden a [este repositorio](https://github.com/MFayizE/creelbox/issues).

---

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../brand/logo/monogram-reversed.svg">
  <source media="(prefers-color-scheme: light)" srcset="../../brand/logo/monogram-primary.svg">
  <img alt="Creelbox" src="../../brand/logo/monogram-primary.svg" width="38" height="25">
</picture>

GPLv3 · Desenvolvido por <a href="https://github.com/MFayizE">@MFayizE</a> · <a href="#top">↑ Volver arriba</a>

<sub>Última actualización: 2026-12-26.</sub>

</div>
