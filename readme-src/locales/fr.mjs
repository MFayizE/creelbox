const TECH_CONTENT = `<details>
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
| Node.js | 24.21.0 | \`mise install\` ou \`.node-version\` |
| Bun | 1.4.2 | \`mise install\` ou \`package.json\` \`packageManager\` |

Recommandé : installez \`mise\`, puis lancez \`mise install\` dans le dépôt cloné. Sans mise, activez manuellement Node.js depuis \`.node-version\` et Bun depuis \`package.json\` avant \`bun run bootstrap\`.

### Windows

\`\`\`powershell
powershell -c "irm bun.sh/install.ps1 | iex"
\`\`\`

Visual Studio Build Tools (Développement Desktop en C++) et Python peuvent être nécessaires pour les recompilations natives.

### macOS

\`\`\`bash
brew install mise
xcode-select --install
\`\`\`

Après le clonage, lancez \`mise trust && mise install\` depuis le dépôt cloné. Si votre shell utilise déjà \`fnm\`, \`nvm\` ou un Bun installé via Homebrew, activez mise dans \`~/.zshrc\` pour que Creelbox dispose de Node.js 24.21.0 et Bun 1.4.2 :

\`\`\`bash
printf '\\n# mise\\nif command -v mise >/dev/null 2>&1; then\\n  eval "$(mise activate zsh)"\\nfi\\n' >> ~/.zshrc
exec zsh
\`\`\`

### Linux (Ubuntu / Debian)

\`\`\`bash
curl -fsSL https://bun.sh/install | bash

# Dépendances de build et d’exécution Electron
sudo apt install -y build-essential python3 tar libgtk-3-0 libnss3 libasound2t64

# Tests E2E uniquement (Electron a besoin d’un affichage)
sudo apt install -y xvfb
\`\`\`

</details>

### Cloner et lancer

\`\`\`bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
\`\`\`

### Compiler et empaqueter

\`\`\`bash
bun run build        # vérification des types + compilation
bun run dist         # paquet pour l’OS actuel
bun run dist:win     # paquets Windows sur un hôte compatible
\`\`\`

> \`bun run bootstrap\` installe les dépendances, recompile les modules natifs d’Electron, vérifie Electron, prépare ffmpeg/ffprobe intégrés pour le développement et installe Playwright Chromium. Les builds de release récupèrent proprement yt-dlp, ffmpeg et ffprobe à l’exécution dans votre dossier de données d’application — aucun n’est inclus dans l’installateur.`;

export const fr = {
  icon_alt: "Icône de Creelbox",
  hero_image_alt: "Creelbox : l’écran URL avec un lien prêt à être téléchargé, à côté du navigateur intégré.",
  hero_banner_line1: "Collez un lien,",
  hero_banner_line2: "ou naviguez.",
  title: "**Le téléchargeur vidéo universel** pour YouTube et plus de 2 000 autres sites — avec un véritable navigateur intégré.<br />Gratuit, open source et à vous pour toujours sur **Windows, macOS, Linux et Android**.",
  tagline: "Sans publicité. Sans compte. Sans offre payante. Rien ne quitte votre machine, hormis le téléchargement lui-même.",
  read_in_label: "Lire en :",
  read_in_summary: "Lire ce README en {{LANG_COUNT}} langues",
  badge_release_alt: "Version",
  badge_build_alt: "Build",
  badge_website_alt: "Site web",
  badge_platforms_alt: "Plateformes",
  badge_license_alt: "Licence",
  badge_i18n_alt: "Langues",
    cta_website: "Site web",
cta_latest: "↓ Installer Creelbox",
  cta_screens: "Découvrir les écrans",
  cta_source: "Compiler depuis les sources",
  cta_issue: "Signaler un problème",
  last_updated: "Dernière mise à jour : {{LAST_UPDATED}}.",
  toc_heading: "Sommaire",
  nav_start: "3 façons de télécharger",
  nav_screens: "Les 4 écrans",
  nav_can: "Ce qu’il récupère",
  nav_sites: "2 000+ sites",
  nav_install: "Installation",
  nav_privacy: "Confidentialité",
  nav_faq: "FAQ",
  nav_tech: "Compiler",
  start_h2: "Trois façons de lancer un téléchargement",
  start_paste_h3: "Coller un lien",
  start_paste: "Copiez une adresse n’importe où et Creelbox la tient prête lorsque vous revenez dans l’application. Un clic l’envoie directement dans la file d’attente avec votre profil actif ; un autre ouvre le sélecteur de format pas à pas.",
  start_browse_h3: "Naviguer jusqu’à la vidéo",
  start_browse: "**Explorer** est un véritable navigateur multi-onglets directement intégré à l’application. Trouvez une vidéo comme à votre habitude, cliquez sur **Télécharger**, faites un clic droit sur n’importe quel lien ou récupérez plusieurs flux grâce au détecteur de la page.",
  start_hotkey_h3: "Utiliser le raccourci",
  start_hotkey: "Appuyez sur le raccourci global (`Ctrl+Shift+D` / `Cmd+Shift+D`) depuis n’importe quelle application pour mettre en file d’attente le lien présent dans votre presse-papiers sans changer de fenêtre, afin que les téléchargements démarrent pendant que vous continuez votre lecture.",
  screens_h2: "Les quatre écrans",
  screen_url_h3: "URL",
  screen_url_subtitle: "Liens uniques et lots",
  screen_url: "Collez un lien et Creelbox analyse ce qui s’y trouve — vidéo unique, playlist, chaîne ou direct — puis propose les options adaptées. Collez plusieurs liens à la fois et les doublons sont nettoyés automatiquement.",
  screen_explore_h3: "Explorer",
  screen_explore_subtitle: "Navigateur intégré en direct",
  screen_explore: "Un véritable navigateur avec des onglets actifs : quittez un onglet et retrouvez-le exactement là où vous l’aviez laissé, toujours en cours de lecture. Connectez-vous une fois ici pour récupérer des vidéos privées ou réservées aux membres sans exporter de fichier de cookies, avec en prime un détecteur de flux pour la page affichée.",
  screen_downloads_h3: "Téléchargements",
  screen_downloads_subtitle: "File d’attente et inspecteur",
  screen_downloads: "Tout ce qui est en cours ou terminé, présenté sous forme de tableau triable et filtrable ou de cartes aérées. Filtrez par état, type ou site ; agissez par lot sur les lignes cochées ; consultez les fichiers écrits, les chemins et les journaux bruts dans le panneau latéral.",
  screen_profiles_h3: "Profils",
  screen_profiles_subtitle: "Réglages de téléchargement enregistrés",
  screen_profiles: "Un profil est une réponse enregistrée à la question <em>« comment cela doit-il être téléchargé ? »</em> — résolution, codec, sous-titres, SponsorBlock, dossier et nom de fichier. Épinglez-en jusqu’à 5 dans la barre rapide de l’écran URL ou attribuez-les par élément de playlist.",
  more_screenshots_summary: "Plus de captures — URLs en lot, éditeur de profil, connexion Explorer, 8K HDR, découpage et thèmes",
  shot_bulk_cap: "Lignes du collage en lot d’URLs",
  shot_editor_cap: "Éditeur de profil et jetons de nom de fichier",
  shot_explore_cap: "Conseils de sécurité pour la connexion dans Explorer",
  shot_8k_cap: "Sélection 8K HDR et de codec",
  shot_audio_cap: "Pistes audio multilingues",
  shot_part_cap: "Curseur de plage et extraits par chapitre",
  shot_per_item_cap: "Profils personnalisés par élément de playlist",
  shot_themes_cap: "Thèmes sombre et clair",
  android_h2: "Creelbox pour Android",
  android_intro: "Expérience mobile native pour **Android 8.0+ (64 bits : `arm64-v8a`, `x86_64`)** — conçue avec Capacitor, `yt-dlp` + QuickJS-ng intégrés, fusion HD sans perte sur l'appareil via `MediaMuxer`, ajout depuis la feuille de partage (`Share → Creelbox`), navigateur Explorer intégré sans publicité avec détection en direct des liens de la page, sélecteur de dossier de sauvegarde SAF et téléchargements en arrière-plan via service de premier plan. Les appareils Android 32 bits ne sont pas pris en charge.",
  android_shot_pull: "Téléchargement et profils rapides",
  android_shot_explore: "Explorer et détection en direct",
  android_shot_downloads: "Téléchargements et progression en direct",
  android_shot_profiles: "Profils personnalisés",
  can_h2: "Ce qu’il peut récupérer",
  can_quality_h3: "Image et son",
  can_quality_summary: "• Jusqu’en **8K (4320p) / 4K HDR10** à 60 fps ou en format compact 480p–720p<br/>• **Meilleure image (AV1 · VP9)** ou **TV connectée (MP4 · H.264)**<br/>• Ignore par défaut les flux YouTube **agrandis par IA**<br/>• Stéréo compatible, audio **Surround / Dolby** et pistes multilingues<br/>• **Audio uniquement** (tel quel ou en MP3, M4A, Opus, WAV, FLAC) et sous-titres uniquement",
  can_quality_1: "Jusqu’en **8K (4320p)**, en passant par 4K UHD, 1440p, 1080p, 720p et en dessous",
  can_quality_2: "**60 fps et HDR10** conservés tels quels, sans jamais être dégradés",
  can_quality_3: "**AV1, VP9 et H.264** — choisissez le codec, ou laissez un profil en privilégier un",
  can_quality_4: "Pistes audio **Surround et Dolby** lorsque le site les propose",
  can_quality_5: "**Plusieurs langues audio** sur une même vidéo, choisies à chaque téléchargement",
  can_quality_6: "**Audio uniquement**, conservé tel quel ou converti en MP3, M4A, Opus, WAV ou FLAC",
  can_pick_h3: "Choisir quoi récupérer",
  can_pick_summary: "• Vidéos seules, Mixes, playlists, chaînes et directs<br/>• Choisissez des plages (ex. `1–10`), des chapitres, des découpes à l’image près ou des pistes précises<br/>• **Attribuez différents profils par élément de playlist**<br/>• **SponsorBlock** — marquez en chapitres ou coupez 7 catégories de segments<br/>• Intégrez chapitres, métadonnées, pochette et playlists `.m3u`",
  can_pick_1: "**Une partie d’une vidéo** — faites glisser une plage ou choisissez des chapitres, avec une coupe exacte à l’image près si besoin",
  can_pick_2: "**Playlists et chaînes** — tout, les N premiers éléments ou ceux que vous cochez",
  can_pick_3: "**Sous-titres** dans toutes les langues disponibles sur le site, intégrés ou à côté du fichier, avec les sous-titres automatiques à défaut",
  can_pick_4: "Segments **SponsorBlock** marqués comme chapitres ou supprimés",
  can_pick_5: "**Miniatures, chapitres et métadonnées** intégrés dans le fichier",
  can_where_h3: "Où vont les fichiers",
  can_where_summary: "• Destination globale ou dérogation de dossier par profil<br/>• Sous-dossiers automatiques de profil et de playlist avec listes `.m3u`<br/>• **14 jetons de nom de fichier** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• Utilisez `/` dans les modèles pour trier automatiquement dans des sous-dossiers<br/>• Cadence de requêtes douce et limitation de vitesse pour éviter les blocages",
  can_where_1: "Un dossier par profil, ou un seul pour tout",
  can_where_2: "Noms de fichiers selon un modèle — titre, auteur, date, résolution, index",
  can_where_3: "Playlists rangées dans des dossiers, accompagnées d’un fichier `.m3u`",
  can_where_4: "Plusieurs téléchargements simultanés, avec une limite de vitesse si vous le souhaitez",
  sites_h2: "Sites",
  sites_line: "Creelbox télécharge depuis **YouTube** et **plus de 2 000 autres sites vidéo, audio et de diffusion** — dont Vimeo, Twitch, SoundCloud, Bandcamp, Reddit, Dailymotion et PeerTube. Propulsé par les moteurs `yt-dlp` et `FFmpeg` gérés à l’exécution, qui se mettent à jour automatiquement dans l’application sans aucune configuration en ligne de commande.",
  dl_h2: "Installation",
  dl_requirements: "**Configuration requise :** Windows 10/11 (x64) · macOS 13+ (Apple Silicon et Intel) · Linux x86_64 (AppImage, Flatpak ou tar.gz) · Android 8.0+ (APK 64 bits) — aucun besoin de Python, FFmpeg ou d'outils en ligne de commande.",
  dl_oneline_note: "Le script d'installation Linux installe la version `x86_64` dans `~/.local/bin` et vous avertit si `~/.local/bin` n'est pas encore dans votre PATH.",
  dl_platform_col: "Plateforme",
  dl_format_col: "Téléchargement",
  dl_notes_col: "Notes",
  dl_win_package_note: "Installateur NSIS standard (`Setup.exe`), version portable (`.exe`, partage `%APPDATA%\\creelbox`) ou Scoop (`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`).",
  dl_mac_package_note: "Glissez dans `Applications` (Apple Silicon et Intel), ou installez via le cask Homebrew.",
  dl_linux_package_note: "AppImage `x86_64` (`chmod +x`), paquet Flatpak ou archive `.tar.gz` portable.",
  dl_android_package_note: "APK 64 bits Android 8.0+ (`arm64-v8a`, `x86_64` ou `universal` 64 bits) avec mise à jour intégrée ; Android 32 bits n'est pas pris en charge.",
  dl_cli_summary: "Commandes Homebrew et d’installation en une ligne",
  dl_grab: "Télécharger la dernière version",
  dl_win_first_h3: "Windows : premier lancement",
  dl_win_smartscreen_intro: "Creelbox n’est pas encore signé numériquement, donc Windows SmartScreen affichera un avertissement au premier lancement. Choisissez **Informations complémentaires**, puis **Exécuter quand même**. Les sommes de contrôle publiées avec chaque version vous permettent de vérifier le fichier avant de l’exécuter.",
  dl_macos_first_h3: "macOS : premier lancement",
  dl_macos_first: "Le cask Homebrew s'en charge pour vous. Si vous avez téléchargé le `.dmg` directement, macOS bloquera le premier lancement ; ouvrez **Réglages Système → Confidentialité et sécurité** et choisissez **Ouvrir quand même**, ou supprimez l'attribut de quarantaine :",
  dl_linux_first_h3: "Linux : premier lancement",
  dl_linux_first: "L'AppImage nécessite le droit d'exécution (`chmod +x`). Les versions Flatpak et tar.gz s'exécutent telles quelles. Sur Wayland, Creelbox utilise le portail pour les boîtes de dialogue de fichiers et les raccourcis globaux (confirmez ou associez le raccourci dans les paramètres Raccourcis clavier de votre bureau si nécessaire) ; le déchiffrement des cookies du navigateur utilise le Secret Service du bureau (`org.freedesktop.secrets`). Si la fenêtre s'ouvre vide à cause d'un problème de pilote GPU, créez `argv.json` dans votre dossier de données utilisateur avec `{\"disable-hardware-acceleration\": true}` et redémarrez.",
  shot_smartscreen_more_alt: "Windows SmartScreen, avec « Informations complémentaires » mis en évidence",
  shot_smartscreen_run_alt: "Windows SmartScreen, avec « Exécuter quand même » mis en évidence",
  privacy_h2: "Confidentialité",
  privacy_tip_title: "Conçu d’abord pour rester en local.",
  privacy_tip_body: "Creelbox n’a ni compte utilisateur, ni publicité, ni suivi. Vos téléchargements, vos profils et vos sessions du navigateur Explorer restent strictement sur votre propre machine.",
  privacy_1: "**Rien ne sort sans demander.** Le seul trafic généré par défaut par Creelbox est vers les sites que vous lui indiquez, vers GitHub pour ses propres mises à jour et les outils d'exécution `yt-dlp` / `FFmpeg`, et une requête vers YouTube au démarrage pour préparer les jetons de session.",
  privacy_2: "**Signal de présence anonyme facultatif (désactivé par défaut) :** s’il est activé dans *Réglages → Comportement*, envoie un signal quotidien contenant uniquement la version de l’application, le canal d’installation, le système d’exploitation, la langue, le pays et l’état de configuration du moteur — **jamais d’identifiants, d’URLs, de titres de vidéos ni de noms de fichiers**.",
  privacy_3: "**Les connexions restent cloisonnées.** Les sessions dans Explorer vivent dans un profil de navigateur isolé sur le disque ; lorsque vous téléchargez depuis un site auquel vous êtes connecté, les cookies sont lus et copiés sur cet ordinateur, envoyés uniquement au site téléchargé et jamais transmis à Creelbox.",
  privacy_4: "**Votre bibliothèque est composée de simples fichiers.** Les réglages, l'état de la file d'attente, les connexions Explorer et les outils téléchargés résident dans votre dossier de données utilisateur (`%APPDATA%\\creelbox` sur Windows, y compris Portable/Scoop, `~/Library/Application Support/creelbox` sur macOS, `${XDG_CONFIG_HOME:-~/.config}/creelbox` sur Linux, et `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox` sur Flatpak) ; la désinstallation laisse ce dossier intact sauf si vous choisissez de le supprimer. *Enregistrer le fichier de diagnostic* retire votre nom d'utilisateur/chemin du système avant de regrouper les journaux.",
  privacy_warn_title: "Avertissement concernant le compte lors de l’utilisation des cookies / de la connexion Explorer :",
  privacy_warn_body: "Des sites comme YouTube peuvent signaler — et parfois restreindre — les comptes dont les cookies sont utilisés par des outils de téléchargement. Si vous vous connectez dans Explorer pour des vidéos privées ou soumises à une limite d’âge, utilisez un compte secondaire autant que possible.",
  faq_h2: "Questions fréquentes",
  faq_q1: "Dois-je installer yt-dlp ou FFmpeg moi-même ?",
  faq_a1: "Non. Creelbox récupère les deux au premier lancement et maintient yt-dlp à jour automatiquement. FFmpeg est installé une seule fois et conservé d’une mise à jour à l’autre.",
  faq_q2: "Pourquoi un navigateur dans un téléchargeur ?",
  faq_a2: "Parce que certaines vidéos ne sont accessibles qu’à un compte autorisé à les voir, et parce que trouver une vidéo est plus simple que copier son adresse. Vous connecter dans Explorer permet à Creelbox de récupérer vos vidéos privées ainsi que vos listes À regarder plus tard et Vidéos « J’aime » sans avoir à exporter de fichier de cookies.",
  faq_q3: "Un compte secondaire est-il une bonne idée ?",
  faq_a3: "Pour YouTube, oui. Un téléchargement intensif depuis un même compte peut attirer l’attention sur celui-ci. Creelbox suggère un compte secondaire dès la première utilisation pour cette raison, et le choix vous appartient.",
  faq_q4: "Cela cessera-t-il de fonctionner si un site change ?",
  faq_a4: "Parfois, brièvement. C’est yt-dlp qui s’adapte, et Creelbox le maintient automatiquement à jour, donc la plupart des pannes se résolvent d’elles-mêmes sans mise à jour de l’application.",
  faq_q5: "Pourquoi « Meilleure image » (AV1 / VP9) ne se lit-il parfois pas dans QuickTime ou sur d’anciens téléviseurs ?",
  faq_a5: "AV1 et VP9 offrent la qualité la plus nette pour la plus petite taille de fichier et se lisent parfaitement dans VLC, mpv et les navigateurs modernes. Pour une compatibilité garantie sur les anciens téléviseurs, QuickTime ou les logiciels de montage vidéo, choisissez n’importe quel profil **TV connectée (MP4 · H.264)**.",
  faq_q6: "Puis-je récupérer uniquement l’audio ou éviter les limitations sur les grandes playlists ?",
  faq_a6: "Oui — extrayez l’audio tel quel ou convertissez-le en MP3, M4A, Opus, WAV ou FLAC avec pochette et métadonnées intégrées. Pour les grandes playlists, laissez **Téléchargements en douceur** sur *Équilibré* ou *Prudent* dans *Réglages → Réseau* et gardez *Téléchargements simultanés* bas (1–2).",
  faq_q7: "Combien de langues l’application parle-t-elle ?",
  faq_a7: "L’interface est traduite en {{LANG_COUNT}} langues et suit la langue de votre système par défaut.",
  faq_q8: "Est-ce légal ?",
  faq_a8: "Télécharger un contenu que vous avez le droit de détenir l’est. Télécharger un contenu que vous n’avez pas le droit de détenir ne l’est pas, et aucun outil n’y change rien. Consultez les conditions ci-dessous.",
  trouble_h2: "En cas de problème",
  trouble_intro: "1. **Consultez le journal de la ligne :** sur l’écran *Téléchargements*, sélectionnez l’élément en échec et ouvrez l’onglet **Journaux** dans l’inspecteur de droite pour voir le message exact du moteur.\n2. **Enregistrez un fichier de diagnostic :** allez dans *Réglages → Comportement → Enregistrer le fichier de diagnostic* pour empaqueter les versions et journaux récents sans le chemin de votre dossier utilisateur.\n3. **Ouvrez une issue :** joignez ce fichier sur [GitHub Issues](https://github.com/MFayizE/creelbox/issues) afin que nous puissions reproduire et corriger le problème rapidement.",
  trouble_terminal_summary: "Lancer depuis le terminal pour obtenir les journaux détaillés de démarrage (<code>--enable-logging --v=1</code>)",
  trouble_logs_note: "Joignez le fichier généré ou la sortie du terminal à votre signalement de problème.",
  tech_h2: "Sous le capot",
  tech_content: TECH_CONTENT,
  contrib_h2: "Contribuer",
  contrib_line: "Les signalements de bugs, les traductions ({{LANG_COUNT}} langues), les améliorations d’interface et les pull requests sont les bienvenus. Consultez [`CONTRIBUTING.md`](CONTRIBUTING.md) pour les commits conventionnels, les fragments de changelog, les règles de PR en anglais uniquement et les vérifications requises, ainsi que [`AGENTS.md`](AGENTS.md) pour l’architecture du code.",
  tos_h2: "Conditions d’utilisation et licence",
  tos_note: "Creelbox est un outil de bureau polyvalent destiné à un usage personnel. Ce que vous téléchargez avec lui, et le fait que vous en ayez le droit ou non, relève de votre responsabilité — y compris vis-à-vis des conditions des sites et de la législation sur le droit d’auteur en vigueur dans votre pays. Ne l’utilisez pas pour copier ou redistribuer des œuvres sur lesquelles vous n’avez aucun droit ; les auteurs déclinent toute responsabilité en cas d’usage abusif.",
  license_h2: "Licence",
  license_note: "Publié sous licence [**GNU General Public License v3.0 ou ultérieure (GPLv3)**](LICENSE) — gratuit, open source et à vous pour toujours. Creelbox a commencé comme un fork d’[Arroxy](https://github.com/Arroxy/Arroxy), d’[Antonio Orionus](https://github.com/antonio-orionus), dont les mentions de droits d’auteur restent dans `LICENSE` et `THIRD_PARTY_NOTICES.txt` comme l’exige cette licence ; Creelbox n’est pas ce projet, n’en reprend aucun élément de marque et n’est ni approuvé ni pris en charge par son auteur. Les bugs concernant cette application doivent être signalés dans [ce dépôt](https://github.com/MFayizE/creelbox/issues).",
  back_to_top: "↑ Haut de page",
  footer_credit: "GPLv3 · Conçu par <a href=\"https://github.com/MFayizE\">@MFayizE</a>",
};
