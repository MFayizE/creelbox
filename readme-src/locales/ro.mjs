const TECH_CONTENT = `<details>
<summary><strong>Tehnologii</strong></summary>

- **Electron** — shell desktop multiplatformă
- **React 19** + **TypeScript** — interfață
- **Tailwind CSS v4** — stilizare
- **Zustand** — gestionarea stării
- **yt-dlp** + **ffmpeg** — motor de descărcare și multiplexare (preluate la rulare: yt-dlp ținut la zi, ffmpeg/ffprobe instalate o singură dată și păstrate între actualizări)
- **Vite** + **electron-vite** — instrumente de compilare
- **Vitest** + **Playwright** — teste unitare și end-to-end

</details>

<details>
<summary><strong>Cerințe preliminare și configurare pe platforme — Toate platformele, Windows, macOS și Linux</strong></summary>

### Toate platformele

| Instrument | Versiune | Instalare |
| --- | --- | --- |
| Git | orice | [git-scm.com](https://git-scm.com) |
| Node.js | 24.21.0 | \`mise install\` sau \`.node-version\` |
| Bun | 1.4.2 | \`mise install\` sau \`packageManager\` din \`package.json\` |

Recomandat: instalați \`mise\`, apoi rulați \`mise install\` în directorul clonat. Fără mise, activați manual Node.js din \`.node-version\` și Bun din \`package.json\` înainte de \`bun run bootstrap\`.

### Windows

\`\`\`powershell
powershell -c "irm bun.sh/install.ps1 | iex"
\`\`\`

Pentru recompilările native pot fi necesare Visual Studio Build Tools (Dezvoltare desktop cu C++) și Python.

### macOS

\`\`\`bash
brew install mise
xcode-select --install
\`\`\`

După clonare, rulați \`mise trust && mise install\` din directorul clonat. Dacă shell-ul dvs. folosește deja \`fnm\`, \`nvm\` sau un Bun din Homebrew, activați mise în \`~/.zshrc\` ca Creelbox să primească Node.js 24.21.0 și Bun 1.4.2:

\`\`\`bash
printf '\\n# mise\\nif command -v mise >/dev/null 2>&1; then\\n  eval "$(mise activate zsh)"\\nfi\\n' >> ~/.zshrc
exec zsh
\`\`\`

### Linux (Ubuntu / Debian)

\`\`\`bash
curl -fsSL https://bun.sh/install | bash

# Dependențe de compilare + rulare Electron
sudo apt install -y build-essential python3 tar libgtk-3-0 libnss3 libasound2t64

# Doar pentru testele E2E (Electron necesită un afișaj)
sudo apt install -y xvfb
\`\`\`

</details>

### Clonare și rulare

\`\`\`bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
\`\`\`

### Compilare și împachetare

\`\`\`bash
bun run build        # verificare tipuri + compilare
bun run dist         # împachetare pentru sistemul de operare curent
bun run dist:win     # împachetare ținte Windows când rulează pe o gazdă acceptată
\`\`\`

> \`bun run bootstrap\` instalează dependențele, recompilează modulele native Electron, verifică Electron, pregătește ffmpeg/ffprobe încorporate pentru dezvoltare și instalează Playwright Chromium. Versiunile de lansare preiau yt-dlp, ffmpeg și ffprobe curat la rulare, în folderul de date al aplicației — niciunul nu este inclus în programul de instalare.`;

export const ro = {
  icon_alt: "Pictograma Creelbox",
  hero_image_alt: "Creelbox: ecranul URL cu un link gata de descărcat, alături de browserul încorporat.",
  hero_banner_line1: "Lipiți un link,",
  hero_banner_line2: "sau pur și simplu navigați.",
  title: "**Programul universal de descărcare video** pentru YouTube și peste 2.000 de alte site-uri — cu un browser real încorporat.<br />Gratuit, open-source și al dvs. pe **Windows, macOS, Linux și Android**.",
  tagline: "Fără reclame. Fără conturi. Fără vânzări suplimentare. Nimic nu părăsește calculatorul dvs. în afară de descărcarea propriu-zisă.",
  read_in_label: "Citiți în:",
  read_in_summary: "Citiți acest README în {{LANG_COUNT}} limbi",
  badge_release_alt: "Versiune",
  badge_build_alt: "Build",
  badge_website_alt: "Site web",
  badge_platforms_alt: "Platforme",
  badge_license_alt: "Licență",
  badge_i18n_alt: "Limbi",
    cta_website: "Site web",
cta_latest: "↓ Instalați Creelbox",
  cta_screens: "Explorați ecranele",
  cta_source: "Compilați din sursă",
  cta_issue: "Raportați o problemă",
  last_updated: "Ultima actualizare: {{LAST_UPDATED}}.",
  toc_heading: "Cuprins",
  nav_start: "3 moduri de descărcare",
  nav_screens: "Cele 4 ecrane",
  nav_can: "Ce poate prelua",
  nav_sites: "2.000+ site-uri",
  nav_install: "Instalare",
  nav_privacy: "Confidențialitate",
  nav_faq: "Întrebări",
  nav_tech: "Compilare",
  start_h2: "Trei moduri de a porni o descărcare",
  start_paste_h3: "Lipiți un link",
  start_paste: "Copiați o adresă de oriunde și Creelbox o are pregătită când reveniți. Un singur clic o trimite direct în coadă cu profilul activ; încă unul deschide selectorul de formate pas cu pas.",
  start_browse_h3: "Navigați până la el",
  start_browse: "**Explorare** este un browser real cu mai multe file, încorporat direct în aplicație. Găsiți un videoclip așa cum o faceți de obicei, faceți clic pe **Descarcă**, faceți clic dreapta pe orice link sau preluați mai multe fluxuri prin detectorul de pagină.",
  start_hotkey_h3: "Folosiți comanda rapidă",
  start_hotkey: "Apăsați comanda rapidă globală (`Ctrl+Shift+D` / `Cmd+Shift+D`) din orice aplicație pentru a pune în coadă linkul aflat în clipboard fără a schimba fereastra, astfel încât descărcările pornesc în timp ce continuați să citiți.",
  screens_h2: "Cele patru ecrane",
  screen_url_h3: "URL",
  screen_url_subtitle: "Linkuri individuale și loturi",
  screen_url: "Lipiți un link și Creelbox citește ce se află acolo cu adevărat — un videoclip, o listă de redare, un canal sau o transmisie live — și vă oferă opțiunile potrivite. Lipiți mai multe linkuri deodată, iar duplicatele sunt eliminate automat.",
  screen_explore_h3: "Explorare",
  screen_explore_subtitle: "Browser live încorporat",
  screen_explore: "Un browser real cu file active: părăsiți o filă și reveniți găsind-o în același loc și redând în continuare. Conectați-vă o singură dată aici pentru a prelua videoclipuri private sau pentru membri fără a exporta vreun fișier de cookie-uri, plus un detector de fluxuri pentru pagina curentă.",
  screen_downloads_h3: "Descărcări",
  screen_downloads_subtitle: "Coadă și inspector",
  screen_downloads: "Tot ce este în curs sau finalizat, sub formă de tabel sortabil și ușor de căutat ori carduri spațioase. Filtrați după stare, tip sau site; acționați în lot asupra rândurilor bifate; inspectați fișierele scrise, căile și jurnalele brute în panoul lateral.",
  screen_profiles_h3: "Profiluri",
  screen_profiles_subtitle: "Rețete de descărcare salvate",
  screen_profiles: "Un profil este un răspuns salvat la <em>„cum ar trebui descărcat acest fișier?”</em> — rezoluție, codec, subtitrări, SponsorBlock, folder și nume de fișier. Fixați până la 5 în bara rapidă URL sau atribuiți câte unul fiecărui element dintr-o listă de redare.",
  more_screenshots_summary: "Mai multe capturi de ecran — URL-uri în bloc, Editor de profil, Conectare Explorare, 8K HDR, Decupare și Teme",
  shot_bulk_cap: "Rânduri în lot pentru URL-uri multiple",
  shot_editor_cap: "Editor de profil și simboluri pentru numele de fișier",
  shot_explore_cap: "Recomandări de siguranță la conectarea în Explorare",
  shot_8k_cap: "Selecție 8K HDR și codec",
  shot_audio_cap: "Piste audio în mai multe limbi",
  shot_part_cap: "Cursor de interval și clipuri pe capitole",
  shot_per_item_cap: "Suprascrieri de profil pe element în lista de redare",
  shot_themes_cap: "Teme întunecată și luminoasă",
  android_h2: "Creelbox pentru Android",
  android_intro: "Experiență mobilă nativă pentru **Android 8.0+ (64 de biți: `arm64-v8a`, `x86_64`)** — construită cu Capacitor, `yt-dlp` + QuickJS-ng încorporate, îmbinare HD fără pierderi pe dispozitiv prin `MediaMuxer`, preluare din meniul Partajare (`Share → Creelbox`), browser Explorare integrat fără reclame cu detectare live a linkurilor, selector de folder de salvare SAF și descărcări în fundal cu serviciu în prim-plan. Dispozitivele Android pe 32 de biți nu sunt acceptate.",
  android_shot_pull: "Descărcare și profiluri rapide",
  android_shot_explore: "Explorare și detectare în timp real",
  android_shot_downloads: "Descărcări și progres în timp real",
  android_shot_profiles: "Profiluri personalizate",
  can_h2: "Ce poate prelua",
  can_quality_h3: "Imagine și sunet",
  can_quality_summary: "• Până la **8K (4320p) / 4K HDR10** la 60 fps sau compact 480p–720p<br/>• **Cea mai bună imagine (AV1 · VP9)** sau **Smart TV (MP4 · H.264)**<br/>• Omite implicit fluxurile YouTube **mărite cu IA**<br/>• Stereo compatibil, audio **Surround / Dolby** și piste în mai multe limbi<br/>• **Doar audio** (păstrat ca atare sau MP3, M4A, Opus, WAV, FLAC) și doar subtitrări",
  can_quality_1: "Până la **8K (4320p)**, trecând prin 4K UHD, 1440p, 1080p, 720p și mai jos",
  can_quality_2: "**60 fps și HDR10** păstrate ca atare, niciodată aplatizate",
  can_quality_3: "**AV1, VP9 și H.264** — alegeți codecul sau lăsați un profil să prefere unul",
  can_quality_4: "Piste audio **Surround și Dolby** acolo unde site-ul le oferă",
  can_quality_5: "**Mai multe limbi audio** într-un singur videoclip, alese la fiecare descărcare",
  can_quality_6: "**Doar audio**, păstrat ca atare sau convertit în MP3, M4A, Opus, WAV ori FLAC",
  can_pick_h3: "Alegerea a ceea ce preluați",
  can_pick_summary: "• Videoclipuri individuale, Mixuri, liste de redare, canale și transmisii live<br/>• Alegeți intervale (ex. `1–10`), capitole, decupări exacte la nivel de cadru sau piste specifice<br/>• **Atribuiți profiluri diferite fiecărui element din lista de redare**<br/>• **SponsorBlock** — marcați ca capitole sau tăiați 7 categorii de segmente<br/>• Încorporați capitole, metadate, copertă și liste de redare `.m3u`",
  can_pick_1: "**Parte dintr-un videoclip** — trageți un interval sau alegeți capitole, cu tăiere exactă când aveți nevoie de cadru",
  can_pick_2: "**Liste de redare și canale** — tot conținutul, primele N elemente sau cele bifate de dvs.",
  can_pick_3: "**Subtitrări** în orice limbă oferită de site, încorporate sau lângă fișier, cu subtitrări automate când nu există altceva",
  can_pick_4: "Segmente **SponsorBlock** marcate ca capitole sau decupate",
  can_pick_5: "**Miniaturi, capitole și metadate** scrise în interiorul fișierului",
  can_where_h3: "Unde ajunge",
  can_where_summary: "• Destinație globală sau suprascrieri de folder pe profil<br/>• Subfoldere automate pentru profiluri și liste de redare cu liste `.m3u`<br/>• **14 simboluri pentru numele de fișier** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• Folosiți `/` în șabloane pentru a sorta automat în subfoldere imbricate<br/>• Ritm blând al cererilor și limite de viteză pentru a preveni blocările de rată",
  can_where_1: "Un folder pentru fiecare profil sau unul pentru tot",
  can_where_2: "Nume de fișiere dintr-un șablon — titlu, autor, dată, rezoluție, index",
  can_where_3: "Liste de redare păstrate ca foldere, cu un `.m3u` lângă ele",
  can_where_4: "Mai multe descărcări deodată, cu o limită de viteză dacă doriți una",
  sites_h2: "Site-uri",
  sites_line: "Creelbox descarcă de pe **YouTube** și **peste 2.000 de alte site-uri video, audio și de transmisiuni** — inclusiv Vimeo, Twitch, SoundCloud, Bandcamp, Reddit, Dailymotion și PeerTube. Este alimentat de motoare `yt-dlp` și `FFmpeg` gestionate la rulare, care se actualizează automat în aplicație fără nicio configurare din linia de comandă.",
  dl_h2: "Instalare",
  dl_requirements: "**Cerințe:** Windows 10/11 (x64) · macOS 13+ (Apple Silicon și Intel) · Linux x86_64 (AppImage, Flatpak sau tar.gz) · Android 8.0+ (APK pe 64 de biți) — nu sunt necesare Python, FFmpeg sau instrumente CLI.",
  dl_oneline_note: "Scriptul de instalare pentru Linux instalează versiunea `x86_64` în `~/.local/bin` și vă avertizează dacă `~/.local/bin` nu se află încă în PATH.",
  dl_platform_col: "Platformă",
  dl_format_col: "Descărcare",
  dl_notes_col: "Note",
  dl_win_package_note: "Program de instalare NSIS standard (`Setup.exe`), Portabil (`.exe`, partajează `%APPDATA%\\creelbox`) sau Scoop (`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`).",
  dl_mac_package_note: "Trageți în `Applications` (Apple Silicon și Intel) sau instalați prin Homebrew cask.",
  dl_linux_package_note: "`x86_64` AppImage (`chmod +x`), pachet Flatpak sau arhivă portabilă `.tar.gz`.",
  dl_android_package_note: "Fișiere APK pe 64 de biți pentru Android 8.0+ (`arm64-v8a`, `x86_64` sau `universal` pe 64 de biți) cu actualizator integrat; Android pe 32 de biți nu este acceptat.",
  dl_cli_summary: "Comenzi de instalare cu Homebrew și script pe o singură linie",
  dl_grab: "Descărcați cea mai recentă versiune",
  dl_win_first_h3: "Windows: prima pornire",
  dl_win_smartscreen_intro: "Creelbox nu este încă semnat digital, așa că Windows SmartScreen vă va avertiza prima dată. Alegeți **Mai multe informații**, apoi **Rulează oricum**. Sumele de control publicate la fiecare versiune vă permit să verificați fișierul înainte de rulare.",
  dl_macos_first_h3: "macOS: prima pornire",
  dl_macos_first: "Cask-ul Homebrew se ocupă de acest lucru pentru dumneavoastră. Dacă ați descărcat direct `.dmg`, macOS va bloca prima lansare; deschideți **Configurări sistem → Intimitate și securitate** și alegeți **Deschideți oricum** sau eliminați indicatorul de carantină:",
  dl_linux_first_h3: "Linux: prima pornire",
  dl_linux_first: "AppImage are nevoie de bitul executabil (`chmod +x`). Versiunile Flatpak și tar.gz rulează ca atare. Pe Wayland, Creelbox folosește portalul pentru ferestrele de dialog pentru fișiere și comenzile rapide globale (confirmați sau asociați comanda rapidă în setările de Comenzi rapide de tastatură ale desktopului, dacă este necesar); decriptarea cookie-urilor browserului folosește serviciul desktop Secret Service (`org.freedesktop.secrets`). Dacă fereastra se deschide goală din cauza unei probleme cu driverul GPU, creați `argv.json` în folderul de date ale utilizatorului cu `{\"disable-hardware-acceleration\": true}` și reporniți.",
  shot_smartscreen_more_alt: "Windows SmartScreen, cu „Mai multe informații” evidențiat",
  shot_smartscreen_run_alt: "Windows SmartScreen, cu „Rulează oricum” evidențiat",
  privacy_h2: "Confidențialitate",
  privacy_tip_title: "Local în primul rând, prin design.",
  privacy_tip_body: "Creelbox nu are conturi de utilizator, reclame sau urmărire. Descărcările, profilurile și sesiunile dvs. din browserul Explorare rămân strict pe calculatorul dvs.",
  privacy_1: "**Nimic nu pleacă fără să vă întrebe.** Singurul trafic pe care Creelbox îl face implicit este către site-urile pe care le indicați, către GitHub pentru propriile actualizări și instrumentele de execuție `yt-dlp` / `FFmpeg`, precum și o solicitare către YouTube la pornire pentru pregătirea tokenurilor de sesiune.",
  privacy_2: "**Semnal anonim opțional (dezactivat implicit):** Dacă este activat în *Setări → Comportament*, trimite un ping zilnic doar cu versiunea aplicației, canalul de instalare, sistemul de operare, limba, țara și starea configurării motorului de descărcare — **niciodată ID-uri, URL-uri, titluri de videoclipuri sau nume de fișiere**.",
  privacy_3: "**Autentificările rămân separate.** Sesiunile din Explorare sunt stocate într-un profil de browser izolat pe disc; când descărcați de pe un site la care sunteți autentificat, cookie-urile sunt citite și copiate pe acest computer, trimise doar către site-ul descărcat și niciodată către Creelbox.",
  privacy_4: "**Biblioteca dumneavoastră constă în fișiere simple.** Setările, starea cozii, autentificările din Explorare și instrumentele descărcate se află în folderul dumneavoastră de date (`%APPDATA%\\creelbox` pe Windows inclusiv Portabil/Scoop, `~/Library/Application Support/creelbox` pe macOS, `${XDG_CONFIG_HOME:-~/.config}/creelbox` pe Linux și `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox` pe Flatpak); dezinstalarea lasă acest folder neatins, cu excepția cazului în care optați să îl ștergeți. *Salvează fișierul de diagnosticare* elimină numele de utilizator și calea sistemului de operare înainte de a împacheta jurnalele.",
  privacy_warn_title: "Notificare privind contul la utilizarea cookie-urilor / conectării în Explorare:",
  privacy_warn_body: "Site-uri precum YouTube pot semnala — și uneori pot restricționa — conturile ale căror cookie-uri sunt folosite de instrumente de descărcare. Dacă vă conectați în Explorare pentru videoclipuri private sau cu restricție de vârstă, folosiți un cont secundar când este posibil.",
  faq_h2: "Întrebări",
  faq_q1: "Trebuie să instalez singur yt-dlp sau FFmpeg?",
  faq_a1: "Nu. Creelbox le preia pe amândouă la prima rulare și menține yt-dlp actualizat automat. FFmpeg se instalează o singură dată și se păstrează între actualizări.",
  faq_q2: "De ce un browser în interiorul unui program de descărcare?",
  faq_a2: "Pentru că unele videoclipuri există doar pentru un cont care le poate vedea și pentru că este mai ușor să găsiți un videoclip decât să-i copiați adresa. Conectarea în Explorare îi permite lui Creelbox să preia propriile dvs. videoclipuri private, precum și listele Redă mai târziu și Videoclipuri apreciate, fără să exportați un fișier de cookie-uri.",
  faq_q3: "Este o idee bună un al doilea cont?",
  faq_a3: "Pentru YouTube, da. Descărcarea intensivă de pe un singur cont poate atrage atenția asupra acestuia. Creelbox sugerează un cont secundar la prima utilizare din acest motiv, iar alegerea vă aparține.",
  faq_q4: "Se va defecta când un site se schimbă?",
  faq_a4: "Uneori, pe scurt. yt-dlp este cel care se adaptează, iar Creelbox îl menține actualizat automat, astfel încât majoritatea problemelor se rezolvă de la sine fără o actualizare a aplicației.",
  faq_q5: "De ce „Cea mai bună imagine” (AV1 / VP9) nu se redă uneori în QuickTime sau pe televizoare mai vechi?",
  faq_a5: "AV1 și VP9 oferă cea mai clară calitate la cea mai mică dimensiune de fișier și se redau curat în VLC, mpv și browserele moderne. Pentru compatibilitate garantată pe televizoare mai vechi, în QuickTime sau în editoare video, alegeți orice profil **Smart TV (MP4 · H.264)**.",
  faq_q6: "Pot prelua doar sunetul sau să evit limitările de rată la listele de redare mari?",
  faq_a6: "Da — extrageți sunetul ca atare sau convertiți-l în MP3, M4A, Opus, WAV ori FLAC cu copertă și etichete încorporate. Pentru liste de redare mari, păstrați **Descărcări blânde** pe *Echilibrat* sau *Precaut* în *Setări → Rețea* și mențineți *Descărcări simultane* la un nivel scăzut (1–2).",
  faq_q7: "Câte limbi vorbește aplicația?",
  faq_a7: "Interfața este tradusă în {{LANG_COUNT}} limbi și urmează implicit limba sistemului dvs.",
  faq_q8: "Este legal?",
  faq_a8: "Să descărcați ceva ce aveți dreptul să aveți este legal. Să descărcați ceva ce nu aveți dreptul să aveți nu este, iar niciun instrument nu schimbă asta. Consultați termenii de mai jos.",
  trouble_h2: "Când ceva nu merge bine",
  trouble_intro: "1. **Inspectați jurnalul rândului:** Pe ecranul *Descărcări*, selectați elementul eșuat și deschideți fila **Jurnale** din inspectorul din dreapta pentru a vedea mesajul exact al motorului de descărcare.\n2. **Salvați un fișier de diagnosticare:** Accesați *Setări → Comportament → Salvează fișierul de diagnosticare* pentru a împacheta versiunile și jurnalele recente, cu calea folderului de utilizator eliminată.\n3. **Deschideți o problemă:** Atașați acel pachet pe [GitHub Issues](https://github.com/MFayizE/creelbox/issues) ca să îl putem reproduce și remedia rapid.",
  trouble_terminal_summary: "Lansați din terminal pentru jurnale detaliate la pornire (<code>--enable-logging --v=1</code>)",
  trouble_logs_note: "Atașați fișierul generat sau ieșirea din terminal la raportul de problemă.",
  tech_h2: "Sub capotă",
  tech_content: TECH_CONTENT,
  contrib_h2: "Contribuții",
  contrib_line: "Rapoartele de erori, traducerile ({{LANG_COUNT}} limbi), finisările de interfață și cererile pull sunt binevenite. Citiți [`CONTRIBUTING.md`](CONTRIBUTING.md) pentru commit-uri convenționale, fragmente de changelog, regulile de PR doar în engleză și verificările obligatorii, și [`AGENTS.md`](AGENTS.md) pentru arhitectura bazei de cod.",
  tos_h2: "Termeni de utilizare și licență",
  tos_note: "Creelbox este un instrument desktop cu scop general, pentru uz personal. Ceea ce descărcați cu el și dacă aveți dreptul să o faceți sunt aspecte de care răspundeți dvs. — inclusiv termenii site-urilor și legislația privind drepturile de autor din țara în care locuiți. Nu îl folosiți pentru a copia sau redistribui lucrări asupra cărora nu aveți drepturi; autorii nu își asumă nicio răspundere pentru utilizarea abuzivă.",
  license_h2: "Licență",
  license_note: "Lansat sub [**Licența Publică Generală GNU v3.0 sau ulterioară (GPLv3)**](LICENSE) — gratuit, open-source și al dvs. Creelbox a început ca o ramură a proiectului [Arroxy](https://github.com/Arroxy/Arroxy) al lui [Antonio Orionus](https://github.com/antonio-orionus), ale cărui mențiuni de copyright rămân în `LICENSE` și `THIRD_PARTY_NOTICES.txt` așa cum cere acea licență; Creelbox nu este acel proiect, nu poartă niciun element de brand al acestuia și nu este nici aprobat, nici susținut de autorul său. Erorile de aici aparțin [acestui depozit](https://github.com/MFayizE/creelbox/issues).",
  back_to_top: "↑ Înapoi sus",
  footer_credit: "GPLv3 · Creat de <a href=\"https://github.com/MFayizE\">@MFayizE</a>",
};
