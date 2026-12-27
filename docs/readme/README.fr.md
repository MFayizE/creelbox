<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../brand/logo/wordmark-reversed.svg">
  <source media="(prefers-color-scheme: light)" srcset="../../brand/logo/wordmark-primary.svg">
  <img alt="Creelbox" src="../../brand/logo/wordmark-primary.svg" height="58">
</picture>

**Le téléchargeur vidéo universel** pour YouTube et plus de 2 000 autres sites — avec un véritable navigateur intégré.<br />Gratuit, open source et à vous pour toujours sur **Windows, macOS, Linux et Android**.

**Sans publicité. Sans compte. Sans offre payante. Rien ne quitte votre machine, hormis le téléchargement lui-même.**

[![Version](https://img.shields.io/github/v/release/MFayizE/creelbox?label=Release&color=A7FF00&labelColor=071B18)](https://github.com/MFayizE/creelbox/releases/latest) [![Build](https://img.shields.io/github/actions/workflow/status/MFayizE/creelbox/release.yml?label=Build&labelColor=071B18)](https://github.com/MFayizE/creelbox/actions/workflows/release.yml) [![Site web](https://img.shields.io/badge/Website-creelbox-A7FF00?labelColor=071B18)](https://mfayize.github.io/creelbox/) ![Plateformes](https://img.shields.io/badge/platforms-Windows%20%7C%20macOS%20%7C%20Linux%20%7C%20Android-A7FF00?labelColor=071B18) [![Licence](https://img.shields.io/badge/licence-GPLv3-A7FF00?labelColor=071B18)](../../LICENSE) ![Langues](https://img.shields.io/badge/languages-50-A7FF00?labelColor=071B18)

[**Site web ↗**](https://mfayize.github.io/creelbox/) &nbsp;·&nbsp; [**↓ Installer Creelbox**](#install) &nbsp;·&nbsp; [Découvrir les écrans](#the-four-screens) &nbsp;·&nbsp; [Compiler depuis les sources](#under-the-hood) &nbsp;·&nbsp; [Signaler un problème](https://github.com/MFayizE/creelbox/issues)

<img src="../../build/banners/fr-ddd7bb726a.jpg" alt="Creelbox : l’écran URL avec un lien prêt à être téléchargé, à côté du navigateur intégré." width="1200" />

[3 façons de télécharger](#three-ways-to-start-a-download) · [Les 4 écrans](#the-four-screens) · [Ce qu’il récupère](#what-it-can-fetch) · [2 000+ sites](#sites) · [Installation](#install) · [Confidentialité](#privacy) · [FAQ](#questions) · [Compiler](#under-the-hood)

</div>

<details>
<summary>🌐 Lire ce README en 50 langues</summary>

<br/>

[Afaan Oromoo](README.om.md) · [Bahasa Indonesia](README.id.md) · [Català](README.ca.md) · [Čeština](README.cs.md) · [Dansk](README.da.md) · [Deutsch](README.de.md) · [Eesti](README.et.md) · [English](../../README.md) · [Español](README.es.md) · [Euskara](README.eu.md) · **Français** · [Galego](README.gl.md) · [Hrvatski](README.hr.md) · [Italiano](README.it.md) · [Kiswahili](README.sw.md) · [Latviešu](README.lv.md) · [Lietuvių](README.lt.md) · [Magyar](README.hu.md) · [Nederlands](README.nl.md) · [Norsk bokmål](README.nb.md) · [O'zbekcha](README.uz.md) · [Polski](README.pl.md) · [Português](README.pt.md) · [Română](README.ro.md) · [Slovenčina](README.sk.md) · [Slovenščina](README.sl.md) · [Suomi](README.fi.md) · [Svenska](README.sv.md) · [Tiếng Việt](README.vi.md) · [Türkçe](README.tr.md) · [አማርኛ](README.am.md) · [עברית](README.he.md) · [العربية](README.ar.md) · [اردو](README.ur.md) · [پښتو](README.ps.md) · [فارسی](README.fa.md) · [বাংলা](README.bn.md) · [हिन्दी](README.hi.md) · [ไทย](README.th.md) · [မြန်မာဘာသာ](README.my.md) · [ខ្មែរ](README.km.md) · [Ελληνικά](README.el.md) · [Български](README.bg.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Українська](README.uk.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [繁體中文](README.zh-Hant.md)

</details>

---

## <a id="three-ways-to-start-a-download"></a>Trois façons de lancer un téléchargement

| 📋 Coller un lien | 🧭 Naviguer jusqu’à la vidéo | ⚡ Utiliser le raccourci |
| :--- | :--- | :--- |
| Copiez une adresse n’importe où et Creelbox la tient prête lorsque vous revenez dans l’application. Un clic l’envoie directement dans la file d’attente avec votre profil actif ; un autre ouvre le sélecteur de format pas à pas. | **Explorer** est un véritable navigateur multi-onglets directement intégré à l’application. Trouvez une vidéo comme à votre habitude, cliquez sur **Télécharger**, faites un clic droit sur n’importe quel lien ou récupérez plusieurs flux grâce au détecteur de la page. | Appuyez sur le raccourci global (`Ctrl+Shift+D` / `Cmd+Shift+D`) depuis n’importe quelle application pour mettre en file d’attente le lien présent dans votre presse-papiers sans changer de fenêtre, afin que les téléchargements démarrent pendant que vous continuez votre lecture. |

## <a id="the-four-screens"></a>Les quatre écrans

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>1. URL — Liens uniques et lots</h3>
      <p>Collez un lien et Creelbox analyse ce qui s’y trouve — vidéo unique, playlist, chaîne ou direct — puis propose les options adaptées. Collez plusieurs liens à la fois et les doublons sont nettoyés automatiquement.</p>
      <img src="../../build/screenshots/fr/Main-screenshot.webp" alt="Creelbox — URL stream deck with link ready to download" />
    </td>
    <td width="50%" valign="top">
      <h3>2. Explorer — Navigateur intégré en direct</h3>
      <p>Un véritable navigateur avec des onglets actifs : quittez un onglet et retrouvez-le exactement là où vous l’aviez laissé, toujours en cours de lecture. Connectez-vous une fois ici pour récupérer des vidéos privées ou réservées aux membres sans exporter de fichier de cookies, avec en prime un détecteur de flux pour la page affichée.</p>
      <img src="../../build/screenshots/fr/Explore-browsing-screenshot.webp" alt="Creelbox — Explore built-in browser" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>3. Téléchargements — File d’attente et inspecteur</h3>
      <p>Tout ce qui est en cours ou terminé, présenté sous forme de tableau triable et filtrable ou de cartes aérées. Filtrez par état, type ou site ; agissez par lot sur les lignes cochées ; consultez les fichiers écrits, les chemins et les journaux bruts dans le panneau latéral.</p>
      <img src="../../build/screenshots/fr/Downloading-in-parallel-screenshot.webp" alt="Creelbox — Downloads queue and live inspector" />
    </td>
    <td width="50%" valign="top">
      <h3>4. Profils — Réglages de téléchargement enregistrés</h3>
      <p>Un profil est une réponse enregistrée à la question <em>« comment cela doit-il être téléchargé ? »</em> — résolution, codec, sous-titres, SponsorBlock, dossier et nom de fichier. Épinglez-en jusqu’à 5 dans la barre rapide de l’écran URL ou attribuez-les par élément de playlist.</p>
      <img src="../../build/screenshots/fr/Download-profiles-screenshot.webp" alt="Creelbox — Download Profiles studio" />
    </td>
  </tr>
</table>

<details>
<summary>📸 Plus de captures — URLs en lot, éditeur de profil, connexion Explorer, 8K HDR, découpage et thèmes</summary>

<br/>

<table>
  <tr>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/fr/Bulk-urls-mode-screenshot.webp" alt="Lignes du collage en lot d’URLs" /><br/>
      <sub>Lignes du collage en lot d’URLs</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/fr/Profile-editor-screenshot.webp" alt="Éditeur de profil et jetons de nom de fichier" /><br/>
      <sub>Éditeur de profil et jetons de nom de fichier</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/fr/Explore-screenshot.webp" alt="Conseils de sécurité pour la connexion dans Explorer" /><br/>
      <sub>Conseils de sécurité pour la connexion dans Explorer</sub>
    </td>
  </tr>
  <tr>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/fr/8K-HDR-video-screenshot.webp" alt="Sélection 8K HDR et de codec" /><br/>
      <sub>Sélection 8K HDR et de codec</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/fr/Multi-lang-audio-support-screenshot.webp" alt="Pistes audio multilingues" /><br/>
      <sub>Pistes audio multilingues</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/fr/Part-of-video-screenshot.webp" alt="Curseur de plage et extraits par chapitre" /><br/>
      <sub>Curseur de plage et extraits par chapitre</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="../../build/screenshots/fr/Per-item-playlist-profiles-screenshot.webp" alt="Profils personnalisés par élément de playlist" /><br/>
      <sub>Profils personnalisés par élément de playlist</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="../../build/screenshots/fr/Themes-screenshot.webp" alt="Thèmes sombre et clair" /><br/>
      <sub>Thèmes sombre et clair</sub>
    </td>
  </tr>
</table>

</details>

## <a id="android"></a>Creelbox pour Android

Expérience mobile native pour **Android 8.0+ (64 bits : `arm64-v8a`, `x86_64`)** — conçue avec Capacitor, `yt-dlp` + QuickJS-ng intégrés, fusion HD sans perte sur l'appareil via `MediaMuxer`, ajout depuis la feuille de partage (`Share → Creelbox`), navigateur Explorer intégré sans publicité avec détection en direct des liens de la page, sélecteur de dossier de sauvegarde SAF et téléchargements en arrière-plan via service de premier plan. Les appareils Android 32 bits ne sont pas pris en charge.

<table>
  <tr>
    <td width="25%" align="center" valign="top">
      <img src="../../build/screenshots/android/android-pull.png" alt="Téléchargement et profils rapides" /><br/>
      <sub><strong>Téléchargement et profils rapides</strong></sub>
    </td>
    <td width="25%" align="center" valign="top">
      <img src="../../build/screenshots/android/android-explore.png" alt="Explorer et détection en direct" /><br/>
      <sub><strong>Explorer et détection en direct</strong></sub>
    </td>
    <td width="25%" align="center" valign="top">
      <img src="../../build/screenshots/android/android-downloads.png" alt="Téléchargements et progression en direct" /><br/>
      <sub><strong>Téléchargements et progression en direct</strong></sub>
    </td>
    <td width="25%" align="center" valign="top">
      <img src="../../build/screenshots/android/android-profiles.png" alt="Profils personnalisés" /><br/>
      <sub><strong>Profils personnalisés</strong></sub>
    </td>
  </tr>
</table>

## <a id="what-it-can-fetch"></a>Ce qu’il peut récupérer

| 🎬 Image et son | 🎯 Choisir quoi récupérer | 📁 Où vont les fichiers |
| :--- | :--- | :--- |
| • Jusqu’en **8K (4320p) / 4K HDR10** à 60 fps ou en format compact 480p–720p<br/>• **Meilleure image (AV1 · VP9)** ou **TV connectée (MP4 · H.264)**<br/>• Ignore par défaut les flux YouTube **agrandis par IA**<br/>• Stéréo compatible, audio **Surround / Dolby** et pistes multilingues<br/>• **Audio uniquement** (tel quel ou en MP3, M4A, Opus, WAV, FLAC) et sous-titres uniquement | • Vidéos seules, Mixes, playlists, chaînes et directs<br/>• Choisissez des plages (ex. `1–10`), des chapitres, des découpes à l’image près ou des pistes précises<br/>• **Attribuez différents profils par élément de playlist**<br/>• **SponsorBlock** — marquez en chapitres ou coupez 7 catégories de segments<br/>• Intégrez chapitres, métadonnées, pochette et playlists `.m3u` | • Destination globale ou dérogation de dossier par profil<br/>• Sous-dossiers automatiques de profil et de playlist avec listes `.m3u`<br/>• **14 jetons de nom de fichier** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• Utilisez `/` dans les modèles pour trier automatiquement dans des sous-dossiers<br/>• Cadence de requêtes douce et limitation de vitesse pour éviter les blocages |

## <a id="sites"></a>Sites

Creelbox télécharge depuis **YouTube** et **plus de 2 000 autres sites vidéo, audio et de diffusion** — dont Vimeo, Twitch, SoundCloud, Bandcamp, Reddit, Dailymotion et PeerTube. Propulsé par les moteurs `yt-dlp` et `FFmpeg` gérés à l’exécution, qui se mettent à jour automatiquement dans l’application sans aucune configuration en ligne de commande.

## <a id="install"></a>📥 Installation

**Configuration requise :** Windows 10/11 (x64) · macOS 13+ (Apple Silicon et Intel) · Linux x86_64 (AppImage, Flatpak ou tar.gz) · Android 8.0+ (APK 64 bits) — aucun besoin de Python, FFmpeg ou d'outils en ligne de commande.

| Plateforme | Téléchargement | Notes |
| :--- | :--- | :--- |
| **Windows** | [![Windows Setup](https://img.shields.io/badge/Windows-Setup-0078D4?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-win-x64-Setup.exe) [![Windows Portable](https://img.shields.io/badge/Windows-Portable-0078D4?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-win-x64-Portable.exe) | Installateur NSIS standard (`Setup.exe`), version portable (`.exe`, partage `%APPDATA%\creelbox`) ou Scoop (`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`). |
| **macOS** | [![macOS Apple Silicon](https://img.shields.io/badge/macOS-Apple%20Silicon-000000?style=for-the-badge&logo=apple&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-mac-arm64.dmg) [![macOS Intel](https://img.shields.io/badge/macOS-Intel-000000?style=for-the-badge&logo=apple&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-mac-x64.dmg) | Glissez dans `Applications` (Apple Silicon et Intel), ou installez via le cask Homebrew. |
| **Linux** | [![Linux AppImage](https://img.shields.io/badge/Linux-AppImage-FCC624?style=for-the-badge&logo=linux&logoColor=black)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-linux-x64.AppImage) [![Linux Flatpak](https://img.shields.io/badge/Linux-Flatpak-4A90D9?style=for-the-badge&logo=flathub&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-linux-x64.flatpak) [![Linux tar.gz](https://img.shields.io/badge/Linux-tar.gz-6B7280?style=for-the-badge&logo=linux&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-linux-x64.tar.gz) | AppImage `x86_64` (`chmod +x`), paquet Flatpak ou archive `.tar.gz` portable. |
| **Android** | [![Android APK](https://img.shields.io/badge/Android-APK%20(arm64%20%2F%20universal)-3DDC84?style=for-the-badge&logo=android&logoColor=black)](https://github.com/MFayizE/creelbox/releases) | APK 64 bits Android 8.0+ (`arm64-v8a`, `x86_64` ou `universal` 64 bits) avec mise à jour intégrée ; Android 32 bits n'est pas pris en charge. |
| **Verify** | [![SHA256 Checksums](https://img.shields.io/badge/SHA256-Checksums-4B5563?style=for-the-badge&logo=github&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/SHA256SUMS) | [**Télécharger la dernière version**](https://github.com/MFayizE/creelbox/releases/latest) |

<details>
<summary><strong>Commandes Homebrew et d’installation en une ligne</strong></summary>

<br/>

```bash
# macOS (Homebrew)
brew install --cask MFayizE/creelbox/creelbox

# Linux — AppImage
curl -fsSL https://raw.githubusercontent.com/MFayizE/creelbox/main/scripts/install.sh | sh -s -- --appimage

# Linux — Flatpak
curl -fsSL https://raw.githubusercontent.com/MFayizE/creelbox/main/scripts/install.sh | sh -s -- --flatpak
```

Le script d'installation Linux installe la version `x86_64` dans `~/.local/bin` et vous avertit si `~/.local/bin` n'est pas encore dans votre PATH.

</details>

<details>
<summary><strong><a id="windows-first-launch"></a>Windows : premier lancement</strong></summary>

<br/>

Creelbox n’est pas encore signé numériquement, donc Windows SmartScreen affichera un avertissement au premier lancement. Choisissez **Informations complémentaires**, puis **Exécuter quand même**. Les sommes de contrôle publiées avec chaque version vous permettent de vérifier le fichier avant de l’exécuter.

<div align="center">
  <img src="../../build/win-smartscreen-more-info.png" width="46%" alt="Windows SmartScreen, avec « Informations complémentaires » mis en évidence" />
  <img src="../../build/win-smartscreen-run-anyway.png" width="46%" alt="Windows SmartScreen, avec « Exécuter quand même » mis en évidence" />
</div>

</details>

<details>
<summary><strong><a id="macos-first-launch"></a>macOS : premier lancement</strong></summary>

<br/>

Le cask Homebrew s'en charge pour vous. Si vous avez téléchargé le `.dmg` directement, macOS bloquera le premier lancement ; ouvrez **Réglages Système → Confidentialité et sécurité** et choisissez **Ouvrir quand même**, ou supprimez l'attribut de quarantaine :

```bash
xattr -dr com.apple.quarantine /Applications/Creelbox.app
```

</details>

<details>
<summary><strong><a id="linux-first-launch"></a>Linux : premier lancement</strong></summary>

<br/>

L'AppImage nécessite le droit d'exécution (`chmod +x`). Les versions Flatpak et tar.gz s'exécutent telles quelles. Sur Wayland, Creelbox utilise le portail pour les boîtes de dialogue de fichiers et les raccourcis globaux (confirmez ou associez le raccourci dans les paramètres Raccourcis clavier de votre bureau si nécessaire) ; le déchiffrement des cookies du navigateur utilise le Secret Service du bureau (`org.freedesktop.secrets`). Si la fenêtre s'ouvre vide à cause d'un problème de pilote GPU, créez `argv.json` dans votre dossier de données utilisateur avec `{"disable-hardware-acceleration": true}` et redémarrez.

```bash
chmod +x Creelbox-linux-x64.AppImage
./Creelbox-linux-x64.AppImage
```

</details>

## <a id="privacy"></a>Confidentialité

> [!TIP]
> **Conçu d’abord pour rester en local.** Creelbox n’a ni compte utilisateur, ni publicité, ni suivi. Vos téléchargements, vos profils et vos sessions du navigateur Explorer restent strictement sur votre propre machine.

- **Rien ne sort sans demander.** Le seul trafic généré par défaut par Creelbox est vers les sites que vous lui indiquez, vers GitHub pour ses propres mises à jour et les outils d'exécution `yt-dlp` / `FFmpeg`, et une requête vers YouTube au démarrage pour préparer les jetons de session.
- **Signal de présence anonyme facultatif (désactivé par défaut) :** s’il est activé dans *Réglages → Comportement*, envoie un signal quotidien contenant uniquement la version de l’application, le canal d’installation, le système d’exploitation, la langue, le pays et l’état de configuration du moteur — **jamais d’identifiants, d’URLs, de titres de vidéos ni de noms de fichiers**.
- **Les connexions restent cloisonnées.** Les sessions dans Explorer vivent dans un profil de navigateur isolé sur le disque ; lorsque vous téléchargez depuis un site auquel vous êtes connecté, les cookies sont lus et copiés sur cet ordinateur, envoyés uniquement au site téléchargé et jamais transmis à Creelbox.
- **Votre bibliothèque est composée de simples fichiers.** Les réglages, l'état de la file d'attente, les connexions Explorer et les outils téléchargés résident dans votre dossier de données utilisateur (`%APPDATA%\creelbox` sur Windows, y compris Portable/Scoop, `~/Library/Application Support/creelbox` sur macOS, `${XDG_CONFIG_HOME:-~/.config}/creelbox` sur Linux, et `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox` sur Flatpak) ; la désinstallation laisse ce dossier intact sauf si vous choisissez de le supprimer. *Enregistrer le fichier de diagnostic* retire votre nom d'utilisateur/chemin du système avant de regrouper les journaux.

> [!WARNING]
> **Avertissement concernant le compte lors de l’utilisation des cookies / de la connexion Explorer :** Des sites comme YouTube peuvent signaler — et parfois restreindre — les comptes dont les cookies sont utilisés par des outils de téléchargement. Si vous vous connectez dans Explorer pour des vidéos privées ou soumises à une limite d’âge, utilisez un compte secondaire autant que possible.

## <a id="questions"></a>Questions fréquentes

<details><summary><strong>Pourquoi « Meilleure image » (AV1 / VP9) ne se lit-il parfois pas dans QuickTime ou sur d’anciens téléviseurs ?</strong></summary>

<br/>AV1 et VP9 offrent la qualité la plus nette pour la plus petite taille de fichier et se lisent parfaitement dans VLC, mpv et les navigateurs modernes. Pour une compatibilité garantie sur les anciens téléviseurs, QuickTime ou les logiciels de montage vidéo, choisissez n’importe quel profil **TV connectée (MP4 · H.264)**.

</details>

<details><summary><strong>Puis-je récupérer uniquement l’audio ou éviter les limitations sur les grandes playlists ?</strong></summary>

<br/>Oui — extrayez l’audio tel quel ou convertissez-le en MP3, M4A, Opus, WAV ou FLAC avec pochette et métadonnées intégrées. Pour les grandes playlists, laissez **Téléchargements en douceur** sur *Équilibré* ou *Prudent* dans *Réglages → Réseau* et gardez *Téléchargements simultanés* bas (1–2).

</details>

<details><summary><strong>Pourquoi un navigateur dans un téléchargeur ?</strong></summary>

<br/>Parce que certaines vidéos ne sont accessibles qu’à un compte autorisé à les voir, et parce que trouver une vidéo est plus simple que copier son adresse. Vous connecter dans Explorer permet à Creelbox de récupérer vos vidéos privées ainsi que vos listes À regarder plus tard et Vidéos « J’aime » sans avoir à exporter de fichier de cookies.

</details>

<details><summary><strong>Dois-je installer yt-dlp ou FFmpeg moi-même ?</strong></summary>

<br/>Non. Creelbox récupère les deux au premier lancement et maintient yt-dlp à jour automatiquement. FFmpeg est installé une seule fois et conservé d’une mise à jour à l’autre.

</details>

<details><summary><strong>Un compte secondaire est-il une bonne idée ?</strong></summary>

<br/>Pour YouTube, oui. Un téléchargement intensif depuis un même compte peut attirer l’attention sur celui-ci. Creelbox suggère un compte secondaire dès la première utilisation pour cette raison, et le choix vous appartient.

</details>

<details><summary><strong>Cela cessera-t-il de fonctionner si un site change ?</strong></summary>

<br/>Parfois, brièvement. C’est yt-dlp qui s’adapte, et Creelbox le maintient automatiquement à jour, donc la plupart des pannes se résolvent d’elles-mêmes sans mise à jour de l’application.

</details>

<details><summary><strong>Combien de langues l’application parle-t-elle ?</strong></summary>

<br/>L’interface est traduite en 50 langues et suit la langue de votre système par défaut.

</details>

<details><summary><strong>Est-ce légal ?</strong></summary>

<br/>Télécharger un contenu que vous avez le droit de détenir l’est. Télécharger un contenu que vous n’avez pas le droit de détenir ne l’est pas, et aucun outil n’y change rien. Consultez les conditions ci-dessous.

</details>

## <a id="when-something-goes-wrong"></a>En cas de problème

1. **Consultez le journal de la ligne :** sur l’écran *Téléchargements*, sélectionnez l’élément en échec et ouvrez l’onglet **Journaux** dans l’inspecteur de droite pour voir le message exact du moteur.
2. **Enregistrez un fichier de diagnostic :** allez dans *Réglages → Comportement → Enregistrer le fichier de diagnostic* pour empaqueter les versions et journaux récents sans le chemin de votre dossier utilisateur.
3. **Ouvrez une issue :** joignez ce fichier sur [GitHub Issues](https://github.com/MFayizE/creelbox/issues) afin que nous puissions reproduire et corriger le problème rapidement.

<details>
<summary><strong>Lancer depuis le terminal pour obtenir les journaux détaillés de démarrage (<code>--enable-logging --v=1</code>)</strong></summary>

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

Joignez le fichier généré ou la sortie du terminal à votre signalement de problème.

</details>

## <a id="under-the-hood"></a>Sous le capot

<details>
<summary><strong>Stack</strong></summary>

- **Electron** — shell de bureau multiplateforme
- **React 19** + **TypeScript** — interface utilisateur
- **Tailwind CSS v4** — styles
- **Zustand** — gestion d’état
- **yt-dlp** + **ffmpeg** — moteur de téléchargement et de muxage (récupérés à l’exécution : yt-dlp est maintenu à jour, ffmpeg/ffprobe sont installés une seule fois et conservés d’une mise à jour à l’autre)
- **Vite** + **electron-vite** — outillage de build
- **Vitest** + **Playwright** — tests unitaires et end-to-end

</details>

<details>
<summary><strong>Prérequis et configuration par plateforme — Toutes plateformes, Windows, macOS et Linux</strong></summary>

### Toutes plateformes

| Outil | Version | Installation |
| --- | --- | --- |
| Git | quelconque | [git-scm.com](https://git-scm.com) |
| Node.js | 24.21.0 | `mise install` ou `.node-version` |
| Bun | 1.4.2 | `mise install` ou `package.json` `packageManager` |

Recommandé : installez `mise`, puis lancez `mise install` dans le dépôt cloné. Sans mise, activez manuellement Node.js depuis `.node-version` et Bun depuis `package.json` avant `bun run bootstrap`.

### Windows

```powershell
powershell -c "irm bun.sh/install.ps1 | iex"
```

Visual Studio Build Tools (Développement Desktop en C++) et Python peuvent être nécessaires pour les recompilations natives.

### macOS

```bash
brew install mise
xcode-select --install
```

Après le clonage, lancez `mise trust && mise install` depuis le dépôt cloné. Si votre shell utilise déjà `fnm`, `nvm` ou un Bun installé via Homebrew, activez mise dans `~/.zshrc` pour que Creelbox dispose de Node.js 24.21.0 et Bun 1.4.2 :

```bash
printf '\n# mise\nif command -v mise >/dev/null 2>&1; then\n  eval "$(mise activate zsh)"\nfi\n' >> ~/.zshrc
exec zsh
```

### Linux (Ubuntu / Debian)

```bash
curl -fsSL https://bun.sh/install | bash

# Dépendances de build et d’exécution Electron
sudo apt install -y build-essential python3 tar libgtk-3-0 libnss3 libasound2t64

# Tests E2E uniquement (Electron a besoin d’un affichage)
sudo apt install -y xvfb
```

</details>

### Cloner et lancer

```bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
```

### Compiler et empaqueter

```bash
bun run build        # vérification des types + compilation
bun run dist         # paquet pour l’OS actuel
bun run dist:win     # paquets Windows sur un hôte compatible
```

> `bun run bootstrap` installe les dépendances, recompile les modules natifs d’Electron, vérifie Electron, prépare ffmpeg/ffprobe intégrés pour le développement et installe Playwright Chromium. Les builds de release récupèrent proprement yt-dlp, ffmpeg et ffprobe à l’exécution dans votre dossier de données d’application — aucun n’est inclus dans l’installateur.

## <a id="contributing"></a>Contribuer

Les signalements de bugs, les traductions (50 langues), les améliorations d’interface et les pull requests sont les bienvenus. Consultez [`CONTRIBUTING.md`](../../CONTRIBUTING.md) pour les commits conventionnels, les fragments de changelog, les règles de PR en anglais uniquement et les vérifications requises, ainsi que [`AGENTS.md`](../../AGENTS.md) pour l’architecture du code.

## <a id="terms-of-use"></a><a id="licence"></a>Conditions d’utilisation et licence

Creelbox est un outil de bureau polyvalent destiné à un usage personnel. Ce que vous téléchargez avec lui, et le fait que vous en ayez le droit ou non, relève de votre responsabilité — y compris vis-à-vis des conditions des sites et de la législation sur le droit d’auteur en vigueur dans votre pays. Ne l’utilisez pas pour copier ou redistribuer des œuvres sur lesquelles vous n’avez aucun droit ; les auteurs déclinent toute responsabilité en cas d’usage abusif.

Publié sous licence [**GNU General Public License v3.0 ou ultérieure (GPLv3)**](../../LICENSE) — gratuit, open source et à vous pour toujours. Creelbox a commencé comme un fork d’[Arroxy](https://github.com/Arroxy/Arroxy), d’[Antonio Orionus](https://github.com/antonio-orionus), dont les mentions de droits d’auteur restent dans `LICENSE` et `THIRD_PARTY_NOTICES.txt` comme l’exige cette licence ; Creelbox n’est pas ce projet, n’en reprend aucun élément de marque et n’est ni approuvé ni pris en charge par son auteur. Les bugs concernant cette application doivent être signalés dans [ce dépôt](https://github.com/MFayizE/creelbox/issues).

---

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../brand/logo/monogram-reversed.svg">
  <source media="(prefers-color-scheme: light)" srcset="../../brand/logo/monogram-primary.svg">
  <img alt="Creelbox" src="../../brand/logo/monogram-primary.svg" width="38" height="25">
</picture>

GPLv3 · Conçu par <a href="https://github.com/MFayizE">@MFayizE</a> · <a href="#top">↑ Haut de page</a>

<sub>Dernière mise à jour : 2026-12-26.</sub>

</div>
