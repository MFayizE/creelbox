const TECH_CONTENT = `<details>
<summary><strong>Stack</strong></summary>

- **Electron** — plattformsoberoende skrivbordsskal
- **React 19** + **TypeScript** — UI
- **Tailwind CSS v4** — styling
- **Zustand** — tillståndshantering
- **yt-dlp** + **ffmpeg** — hämtnings- och mux-motor (hämtas vid körning: yt-dlp hålls uppdaterat, ffmpeg/ffprobe installeras en gång och behålls mellan uppdateringar)
- **Vite** + **electron-vite** — byggverktyg
- **Vitest** + **Playwright** — enhets- och end-to-end-tester

</details>

<details>
<summary><strong>Förutsättningar &amp; plattformsuppsättning — Alla plattformar, Windows, macOS &amp; Linux</strong></summary>

### Alla plattformar

| Verktyg | Version | Installera |
| --- | --- | --- |
| Git | valfri | [git-scm.com](https://git-scm.com) |
| Node.js | 24.21.0 | \`mise install\` eller \`.node-version\` |
| Bun | 1.4.2 | \`mise install\` eller \`package.json\` \`packageManager\` |

Rekommenderas: installera \`mise\`, kör sedan \`mise install\` i utcheckningen. Utan mise, aktivera Node.js manuellt från \`.node-version\` och Bun från \`package.json\` före \`bun run bootstrap\`.

### Windows

\`\`\`powershell
powershell -c "irm bun.sh/install.ps1 | iex"
\`\`\`

Visual Studio Build Tools (Desktop development with C++) och Python kan behövas för inbyggda ombyggnader.

### macOS

\`\`\`bash
brew install mise
xcode-select --install
\`\`\`

Efter kloning, kör \`mise trust && mise install\` från utcheckningen. Om ditt skal redan använder \`fnm\`, \`nvm\` eller en Homebrew Bun, aktivera mise i \`~/.zshrc\` så att Creelbox får Node.js 24.21.0 och Bun 1.4.2:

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

### Klona &amp; kör

\`\`\`bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
\`\`\`

### Bygg &amp; paketera

\`\`\`bash
bun run build        # typecheck + compile
bun run dist         # package for current OS
bun run dist:win     # package Windows targets when run on a supported host
\`\`\`

> \`bun run bootstrap\` installerar beroenden, bygger om Electron-moduler, verifierar Electron, förbereder inbäddad ffmpeg/ffprobe för utveckling och installerar Playwright Chromium. Release-byggen hämtar yt-dlp, ffmpeg och ffprobe rent vid körning i din appdatamapp — inget skickas med i installationsprogrammet.`;

export const sv = {
  icon_alt: "Creelbox-ikon",
  hero_image_alt: "Creelbox: URL-vyn med en länk redo att hämtas, bredvid den inbyggda webbläsaren.",
  hero_banner_line1: "Klistra in en länk,",
  hero_banner_line2: "eller surfa bara.",
  title: "**Den universella videohämtaren** för YouTube och över 2 000 andra webbplatser — med en riktig webbläsare inbyggd.<br />Gratis, öppen källkod och din att behålla på **Windows, macOS, Linux och Android**.",
  tagline: "Inga annonser. Inga konton. Inga merförsäljningar. Ingenting lämnar din maskin förutom själva hämtningen.",
  read_in_label: "Läs på:",
  read_in_summary: "Läs denna README på {{LANG_COUNT}} språk",
  badge_release_alt: "Version",
  badge_build_alt: "Bygge",
  badge_website_alt: "Webbplats",
  badge_platforms_alt: "Plattformar",
  badge_license_alt: "Licens",
  badge_i18n_alt: "Språk",
    cta_website: "Webbplats",
cta_latest: "↓ Installera Creelbox",
  cta_screens: "Utforska skärmarna",
  cta_source: "Bygg från källkod",
  cta_issue: "Rapportera ett problem",
  last_updated: "Senast uppdaterad: {{LAST_UPDATED}}.",
  toc_heading: "Innehåll",
  nav_start: "3 sätt att hämta",
  nav_screens: "De 4 skärmarna",
  nav_can: "Vad den hämtar",
  nav_sites: "2 000+ webbplatser",
  nav_install: "Installera",
  nav_privacy: "Integritet",
  nav_faq: "FAQ",
  nav_tech: "Bygg",
  start_h2: "Tre sätt att starta en hämtning",
  start_paste_h3: "Klistra in en länk",
  start_paste: "Kopiera en adress var som helst så har Creelbox den redo när du växlar tillbaka. Ett klick skickar den direkt till kön med din aktiva profil; ett klick till öppnar den stegvisa formatväljaren.",
  start_browse_h3: "Bläddra till den",
  start_browse: "**Utforska** är en riktig webbläsare med flera flikar inbyggd direkt i appen. Hitta en video på det sätt du brukar, klicka på **Hämta**, högerklicka på valfri länk eller hämta flera strömmar via sididentifieraren.",
  start_hotkey_h3: "Använd snabbkommandot",
  start_hotkey: "Tryck på det globala snabbkommandot (`Ctrl+Shift+D` / `Cmd+Shift+D`) från vilken app som helst för att köa länken som finns på ditt urklipp utan att byta fönster, så att hämtningar startar medan du fortsätter läsa.",
  screens_h2: "De fyra skärmarna",
  screen_url_h3: "URL",
  screen_url_subtitle: "Enstaka länkar och batchar",
  screen_url: "Klistra in en länk så läser Creelbox vad som faktiskt finns där — en enstaka video, spellista, kanal eller livestream — och erbjuder de val som passar. Klistra in flera länkar samtidigt så rensas dubbletter automatiskt.",
  screen_explore_h3: "Utforska",
  screen_explore_subtitle: "Inbyggd webbläsare",
  screen_explore: "En riktig webbläsare med aktiva flikar: lämna en flik och återvänd för att hitta den precis som du lämnade den. Logga in en gång här för att hämta privata videor eller medlemsvideor utan att behöva exportera någon cookie-fil, plus en strömidentifierare för den aktuella sidan.",
  screen_downloads_h3: "Hämtningar",
  screen_downloads_subtitle: "Kö och inspektör",
  screen_downloads: "Allt som pågår och är färdigt, som en sorterbar/sökbar tabell eller rymliga kort. Filtrera efter status, typ eller webbplats; utför batch-åtgärder på markerade rader; inspektera skrivna filer, sökvägar och råloggar i sidopanelen.",
  screen_profiles_h3: "Profiler",
  screen_profiles_subtitle: "Sparade hämtningsrecept",
  screen_profiles: "En profil är ett sparat svar på <em>\"hur ska detta hämtas?\"</em> — upplösning, codec, undertexter, SponsorBlock, mapp och filnamn. Nåla fast upp till 5 stycken i URL-snabbfältet eller tilldela per spellisteobjekt.",
  more_screenshots_summary: "Fler skärmdumpar — Batch-URL:er, Profilredigerare, Inloggning i Utforska, 8K HDR, Trimning och teman",
  shot_bulk_cap: "Batch-rader för URL:er",
  shot_editor_cap: "Profilredigerare och filnamnstokens",
  shot_explore_cap: "Säkerhetsvägledning för inloggning i Utforska",
  shot_8k_cap: "8K HDR och val av codec",
  shot_audio_cap: "Flerspråkiga ljudspår",
  shot_part_cap: "Intervallreglage och kapitelklipp",
  shot_per_item_cap: "Profilöverskrivningar per spellisteobjekt",
  shot_themes_cap: "Mörka och ljusa teman",
  android_h2: "Creelbox för Android",
  android_intro: "Inbyggd mobilupplevelse för **Android 8.0+ (64-bitars: `arm64-v8a`, `x86_64`)** — byggd med Capacitor, inbäddad `yt-dlp` + QuickJS-ng, förlustfri HD-sammanslagning på enheten via `MediaMuxer`, delningsark (`Share → Creelbox`), inbyggd annonsfri Utforska-webbläsare med länkdetektering i realtid, SAF-mappväljare och bakgrundshämtningar via förgrundstjänst. 32-bitars Android-enheter stöds inte.",
  android_shot_pull: "Hämtning och snabbprofiler",
  android_shot_explore: "Utforska och identifiering i realtid",
  android_shot_downloads: "Hämtningar och förlopp i realtid",
  android_shot_profiles: "Egna profiler",
  can_h2: "Vad den kan hämta",
  can_quality_h3: "Bild och ljud",
  can_quality_summary: "• Upp till **8K (4320p) / 4K HDR10** vid 60 fps eller kompakt 480p–720p<br/>• **Bästa bild (AV1 · VP9)** eller **Smart TV (MP4 · H.264)**<br/>• Hoppar över YouTubes **AI-uppskalade** strömmar som standard<br/>• Kompatibelt stereo, **Surround / Dolby**-ljud och flerspråkiga spår<br/>• **Endast ljud** (behålls som de är eller MP3, M4A, Opus, WAV, FLAC) och endast undertexter",
  can_quality_1: "Upp till **8K (4320p)**, via 4K UHD, 1440p, 1080p, 720p och lägre",
  can_quality_2: "**60 fps och HDR10** behålls som de är, aldrig plattade",
  can_quality_3: "**AV1, VP9 och H.264** — välj codec, eller låt en profil föredra en",
  can_quality_4: "**Surround- och Dolby**-ljudspår där en webbplats erbjuder dem",
  can_quality_5: "**Flera ljudspråk** på en video, valda per hämtning",
  can_quality_6: "**Endast ljud**, behålls som de är eller konverteras till MP3, M4A, Opus, WAV eller FLAC",
  can_pick_h3: "Välja vad som ska tas",
  can_pick_summary: "• Enstaka videor, Mixar, spellistor, kanaler och liveströmmar<br/>• Välj intervall (t.ex. `1–10`), kapitel, bildexakta klipp eller specifika spår<br/>• **Tilldela olika profiler per spellisteobjekt**<br/>• **SponsorBlock** — markera som kapitel eller klipp ut 7 segmentkategorier<br/>• Bädda in kapitel, metadata, omslagsbild och `.m3u`-spellistor",
  can_pick_1: "**Del av en video** — dra ett intervall, eller välj kapitel, med ett exakt klipp när du behöver bildrutan",
  can_pick_2: "**Spellistor och kanaler** — allt, de första N, eller de du markerar",
  can_pick_3: "**Undertexter** på vilket språk webbplatsen än har, inbäddade eller bredvid filen, med automatiska undertexter när inget annat finns",
  can_pick_4: "**SponsorBlock**-segment markerade som kapitel eller bortklippta",
  can_pick_5: "**Miniatyrbilder, kapitel och metadata** skrivna i filen",
  can_where_h3: "Vart det går",
  can_where_summary: "• Global destination eller mappöverskrivningar per profil<br/>• Automatiska undermappar för profil och spellista med `.m3u`-listor<br/>• **14 filnamnstokens** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• Använd `/` i mallar för att autosortera i kapslade mappar<br/>• Varsam hastighetsbegränsning för att förhindra hastighetsbegränsningar",
  can_where_1: "En mapp per profil, eller en för allt",
  can_where_2: "Filnamn från en mall — titel, uppladdare, datum, upplösning, index",
  can_where_3: "Spellistor som behålls som mappar, med en `.m3u` bredvid dem",
  can_where_4: "Flera hämtningar samtidigt, med en hastighetsbegränsning om du vill ha en",
  sites_h2: "Webbplatser",
  sites_line: "Creelbox hämtar från **YouTube** och **2 000+ andra video-, ljud- och sändningswebbplatser** — inklusive Vimeo, Twitch, SoundCloud, Bandcamp, Reddit, Dailymotion och PeerTube. Drivs av runtime-hanterade `yt-dlp`- och `FFmpeg`-hämtningsmotorer som uppdateras automatiskt inuti appen utan kommandoradskonfiguration.",
  dl_h2: "Installera",
  dl_requirements: "**Krav:** Windows 10/11 (x64) · macOS 13+ (Apple Silicon och Intel) · Linux x86_64 (AppImage, Flatpak eller tar.gz) · Android 8.0+ (64-bitars APK) — ingen Python, FFmpeg eller CLI-verktyg krävs.",
  dl_oneline_note: "Linux-installationsskriptet installerar `x86_64`-bygget i `~/.local/bin` och varnar om `~/.local/bin` ännu inte finns i din PATH.",
  dl_platform_col: "Plattform",
  dl_format_col: "Hämta",
  dl_notes_col: "Anteckningar",
  dl_win_package_note: "Standard NSIS-installerare (`Setup.exe`), bärbar (`.exe`, delar `%APPDATA%\\creelbox`) eller Scoop (`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`).",
  dl_mac_package_note: "Dra till `Program` (Apple Silicon & Intel), eller installera via Homebrew cask.",
  dl_linux_package_note: "`x86_64` AppImage (`chmod +x`), Flatpak-paket eller bärbart `.tar.gz`-arkiv.",
  dl_android_package_note: "64-bitars APK:er för Android 8.0+ (`arm64-v8a`, `x86_64` eller 64-bitars `universal`) med inbyggd uppdaterare; 32-bitars Android stöds inte.",
  dl_cli_summary: "Homebrew och enrads-installationskommandon",
  dl_grab: "Hämta den senaste versionen",
  dl_win_first_h3: "Windows: första start",
  dl_win_smartscreen_intro: "Creelbox är inte kodsignerat ännu, så Windows SmartScreen kommer att varna dig första gången. Välj **Mer information**, sedan **Kör ändå**. Kontrollsummorna som publiceras med varje version låter dig verifiera filen innan du kör den.",
  dl_macos_first_h3: "macOS: första start",
  dl_macos_first: "Homebrew-casken hanterar detta åt dig. Om du laddade ner `.dmg` direkt blockerar macOS första starten; öppna **Systeminställningar → Integritet och säkerhet** och välj **Öppna ändå**, eller rensa karantänflaggan:",
  dl_linux_first_h3: "Linux: första start",
  dl_linux_first: "AppImage behöver körbarhetsflaggan (`chmod +x`). Flatpak- och tar.gz-byggen körs som de är. På Wayland använder Creelbox portalen för fildialoger och globala genvägar (bekräfta eller bind genvägen i skrivbordets inställningar för kortkommandon vid behov); dekryptering av webbläsarcookies använder skrivbordets Secret Service (`org.freedesktop.secrets`). Om fönstret öppnas tomt på grund av ett problem med GPU-drivrutinen skapar du `argv.json` i din användardatamapp med `{\"disable-hardware-acceleration\": true}` och startar om.",
  shot_smartscreen_more_alt: "Windows SmartScreen, med Mer information markerat",
  shot_smartscreen_run_alt: "Windows SmartScreen, med Kör ändå markerat",
  privacy_h2: "Integritet",
  privacy_tip_title: "Lokal-först genom design.",
  privacy_tip_body: "Creelbox har inga användarkonton, inga annonser och ingen spårning. Dina hämtningar, profiler och webbläsarsessioner i Utforska stannar strikt på din egen maskin.",
  privacy_1: "**Ingenting lämnar utan att fråga.** Den enda trafik Creelbox gör som standard är till webbplatserna du anger, till GitHub för egna uppdateringar och körningsverktygen `yt-dlp` / `FFmpeg`, samt en förfrågan till YouTube vid start för att värma upp sessionstokens.",
  privacy_2: "**Valfritt anonymt hjärtslag (avstängt som standard):** Om det aktiveras under *Inställningar → Beteende*, skickas ett dagligt ping med endast appversion, installationskanal, OS, språk, land och hälsostatus för hämtningsmotorn — **aldrig ID:n, URL:er, videotitlar eller filnamn**.",
  privacy_3: "**Inloggningar hålls åtskilda.** Sessioner i Utforska finns i en isolerad webbläsarprofil på disk; när du hämtar från en webbplats du är inloggad på läses och kopieras cookies på den här datorn, skickas endast till webbplatsen som hämtas och aldrig till Creelbox.",
  privacy_4: "**Ditt bibliotek är vanliga filer.** Inställningar, köstatus, Utforska-inloggningar och hämtade verktyg finns i din användardatamapp (`%APPDATA%\\creelbox` på Windows inklusive bärbar/Scoop, `~/Library/Application Support/creelbox` på macOS, `${XDG_CONFIG_HOME:-~/.config}/creelbox` på Linux och `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox` på Flatpak); avinstallation lämnar mappen orörd om du inte väljer att ta bort den. *Spara diagnostikfil* tar bort ditt OS-användarnamn och sökvägar innan loggarna paketeras.",
  privacy_warn_title: "Kontomeddelande vid användning av cookies / inloggning i Utforska:",
  privacy_warn_body: "Webbplatser som YouTube kan flagga — och ibland begränsa — konton vars cookies används av hämtningsverktyg. Om du loggar in i Utforska för privata eller åldersbegränsade videor, använd ett sekundärt konto när det är möjligt.",
  faq_h2: "Frågor",
  faq_q1: "Behöver jag installera yt-dlp eller FFmpeg själv?",
  faq_a1: "Nej. Creelbox hämtar båda vid första körning och håller yt-dlp uppdaterat på egen hand. FFmpeg installeras en gång och behålls mellan uppdateringar.",
  faq_q2: "Varför en webbläsare inuti en hämtare?",
  faq_a2: "Eftersom vissa videor bara finns för ett konto som kan se dem, och eftersom det är lättare att hitta en video än att kopiera dess adress. Att logga in i Utforska innebär att Creelbox kan hämta dina egna privata videor, Titta senare- och Gillade-listor utan att du behöver exportera en cookie-fil.",
  faq_q3: "Är ett andra konto en bra idé?",
  faq_a3: "För YouTube, ja. Tung hämtning från ett konto kan dra uppmärksamhet till det. Creelbox föreslår ett sekundärt konto vid första användning av den anledningen, och valet är ditt.",
  faq_q4: "Kommer det att sluta fungera när en webbplats ändras?",
  faq_a4: "Ibland, kortvarigt. yt-dlp är det som anpassar sig, och Creelbox håller det uppdaterat automatiskt, så de flesta fel fixar sig själva utan en appuppdatering.",
  faq_q5: "Varför spelas \"Bästa bild\" (AV1 / VP9) ibland inte i QuickTime eller äldre TV-apparater?",
  faq_a5: "AV1 och VP9 levererar den skarpaste kvaliteten vid minsta filstorlek och spelas upp rent i VLC, mpv och moderna webbläsare. För garanterad kompatibilitet på äldre TV-apparater, QuickTime eller videoredigerare, välj valfri **Smart TV (MP4 · H.264)**-profil.",
  faq_q6: "Kan jag ta bara ljudet eller undvika hastighetsbegränsningar på stora spellistor?",
  faq_a6: "Ja — extrahera ljud som det är eller konvertera till MP3, M4A, Opus, WAV eller FLAC med inbäddad omslagsbild och taggar. För stora spellistor, behåll **Varsamma hämtningar** på *Balanserad* eller *Försiktig* under *Inställningar → Nätverk* och håll *Hämtningar samtidigt* lågt (1–2).",
  faq_q7: "Hur många språk talar appen?",
  faq_a7: "Gränssnittet är översatt till {{LANG_COUNT}} språk och följer ditt system som standard.",
  faq_q8: "Är detta lagligt?",
  faq_a8: "Att hämta något du har rätt att ha är det. Att hämta något du inte har rätt till är det inte, och inget verktyg ändrar på det. Se villkoren nedan.",
  trouble_h2: "När något går fel",
  trouble_intro: "1. **Inspektera radloggen:** På skärmen *Hämtningar*, välj det misslyckade objektet och öppna fliken **Loggar** i inspektören till höger för att se det exakta meddelandet från hämtningsmotorn.\n2. **Spara en diagnostikfil:** Gå till *Inställningar → Beteende → Spara diagnostik* för att paketera versioner och senaste loggar med din användarmappsökväg rensad.\n3. **Öppna ett ärende:** Bifoga det paketet på [GitHub Issues](https://github.com/MFayizE/creelbox/issues) så att vi kan återskapa och fixa det snabbt.",
  trouble_terminal_summary: "Starta från terminalen för utförliga startloggar (<code>--enable-logging --v=1</code>)",
  trouble_logs_note: "Bifoga den genererade filen eller terminalutdata till din felrapport.",
  tech_h2: "Under huven",
  tech_content: TECH_CONTENT,
  contrib_h2: "Bidra",
  contrib_line: "Felrapporter, översättningar ({{LANG_COUNT}} språk), UI-polering och pull requests är välkomna. Läs [`CONTRIBUTING.md`](CONTRIBUTING.md) för konventionella commits, changelog-fragment, regler för PR:er på engelska och obligatoriska kontroller, samt [`AGENTS.md`](AGENTS.md) för kodbasens arkitektur.",
  tos_h2: "Användarvillkor &amp; Licens",
  tos_note: "Creelbox är ett skrivbordsverktyg för allmänt bruk för personligt bruk. Vad du hämtar med det, och om du har rätt till det, är upp till dig att svara på — inklusive webbplatsvillkor och upphovsrättslagen där du bor. Använd det inte för att kopiera eller distribuera arbete du inte har rätt till; författarna tar inget ansvar för missbruk.",
  license_h2: "Licens",
  license_note: "Släppt under [**GNU General Public License v3.0 or later (GPLv3)**](LICENSE) — gratis, öppen källkod och din att behålla. Creelbox började som en fork av [Arroxy](https://github.com/Arroxy/Arroxy) av [Antonio Orionus](https://github.com/antonio-orionus), vars upphovsrättsmeddelanden finns kvar i `LICENSE` och `THIRD_PARTY_NOTICES.txt` som licensen kräver; Creelbox är inte det projektet, bär inget av dess varumärke och är varken godkänt eller stöttat av dess författare. Buggar här hör hemma i [detta arkiv](https://github.com/MFayizE/creelbox/issues).",
  back_to_top: "↑ Tillbaka till toppen",
  footer_credit: "GPLv3 · Byggd av <a href=\"https://github.com/MFayizE\">@MFayizE</a>",
};
