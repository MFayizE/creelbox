const TECH_CONTENT = `<details>
<summary><strong>Technologie</strong></summary>

- **Electron** — multiplatformní desktopový obal
- **React 19** + **TypeScript** — uživatelské rozhraní
- **Tailwind CSS v4** — stylování
- **Zustand** — správa stavu
- **yt-dlp** + **ffmpeg** — modul pro stahování a slučování (stahováno za běhu: yt-dlp se udržuje aktuální, ffmpeg/ffprobe se nainstalují jednou a zůstanou i po aktualizacích)
- **Vite** + **electron-vite** — nástroje pro sestavení
- **Vitest** + **Playwright** — jednotkové a end-to-end testy

</details>

<details>
<summary><strong>Předpoklady a příprava platformy — všechny platformy, Windows, macOS a Linux</strong></summary>

### Všechny platformy

| Nástroj | Verze | Instalace |
| --- | --- | --- |
| Git | libovolná | [git-scm.com](https://git-scm.com) |
| Node.js | 24.21.0 | \`mise install\` nebo \`.node-version\` |
| Bun | 1.4.2 | \`mise install\` nebo \`packageManager\` v \`package.json\` |

Doporučeno: nainstalujte \`mise\` a v repozitáři spusťte \`mise install\`. Bez mise ručně aktivujte Node.js podle \`.node-version\` a Bun podle \`package.json\` ještě před \`bun run bootstrap\`.

### Windows

\`\`\`powershell
powershell -c "irm bun.sh/install.ps1 | iex"
\`\`\`

Pro nativní sestavení mohou být potřeba Visual Studio Build Tools (Desktop development with C++) a Python.

### macOS

\`\`\`bash
brew install mise
xcode-select --install
\`\`\`

Po naklonování spusťte v repozitáři \`mise trust && mise install\`. Pokud váš shell už používá \`fnm\`, \`nvm\` nebo Bun z Homebrew, aktivujte mise v \`~/.zshrc\`, aby Creelbox dostalo Node.js 24.21.0 a Bun 1.4.2:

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

### Naklonování a spuštění

\`\`\`bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
\`\`\`

### Sestavení a balíčkování

\`\`\`bash
bun run build        # kontrola typů + kompilace
bun run dist         # balíček pro aktuální OS
bun run dist:win     # cíle pro Windows při spuštění na podporovaném hostiteli
\`\`\`

> \`bun run bootstrap\` nainstaluje závislosti, znovu sestaví nativní moduly Electronu, ověří Electron, připraví vestavěné ffmpeg/ffprobe pro vývoj a nainstaluje Playwright Chromium. Vydané sestavy stahují yt-dlp, ffmpeg a ffprobe čistě za běhu do složky s daty aplikace — žádný z nich není součástí instalátoru.`;

export const cs = {
  icon_alt: "Ikona Creelbox",
  hero_image_alt: "Creelbox: obrazovka URL s odkazem připraveným ke stažení vedle vestavěného prohlížeče.",
  hero_banner_line1: "Vložte odkaz,",
  hero_banner_line2: "nebo jen procházejte web.",
  title: "**Univerzální stahovač videí** pro YouTube a více než 2 000 dalších webů — se skutečným vestavěným prohlížečem.<br />Zdarma, s otevřeným zdrojovým kódem a navždy váš pro **Windows, macOS, Linux a Android**.",
  tagline: "Žádné reklamy. Žádné účty. Žádné vnucování placených funkcí. Vaše zařízení neopustí nic kromě samotného stahování.",
  read_in_label: "Číst v jazyce:",
  read_in_summary: "Přečíst toto README v {{LANG_COUNT}} jazycích",
  badge_release_alt: "Vydání",
  badge_build_alt: "Sestavení",
  badge_website_alt: "Web",
  badge_platforms_alt: "Platformy",
  badge_license_alt: "Licence",
  badge_i18n_alt: "Jazyky",
    cta_website: "Web",
cta_latest: "↓ Nainstalovat Creelbox",
  cta_screens: "Prozkoumat obrazovky",
  cta_source: "Sestavit ze zdrojového kódu",
  cta_issue: "Nahlásit problém",
  last_updated: "Poslední aktualizace: {{LAST_UPDATED}}.",
  toc_heading: "Obsah",
  nav_start: "3 způsoby stažení",
  nav_screens: "4 obrazovky",
  nav_can: "Co umí stáhnout",
  nav_sites: "2 000+ webů",
  nav_install: "Instalace",
  nav_privacy: "Soukromí",
  nav_faq: "Časté dotazy",
  nav_tech: "Sestavení",
  start_h2: "Tři způsoby, jak spustit stahování",
  start_paste_h3: "Vložte odkaz",
  start_paste: "Zkopírujte adresu kdekoli a Creelbox ji bude mít připravenou, jakmile se vrátíte. Jedním kliknutím ji pošlete přímo do fronty s vaším aktivním profilem; dalším otevřete výběr formátu krok za krokem.",
  start_browse_h3: "Procházejte web",
  start_browse: "**Procházení** je skutečný prohlížeč s více kartami zabudovaný přímo v aplikaci. Najděte video tak, jak jste zvyklí, klikněte na **Stáhnout**, klikněte pravým tlačítkem na libovolný odkaz nebo zachyťte více streamů pomocí detektoru stránky.",
  start_hotkey_h3: "Použijte klávesovou zkratku",
  start_hotkey: "Stiskněte globální zkratku (`Ctrl+Shift+D` / `Cmd+Shift+D`) z libovolné aplikace a zařaďte odkaz ze schránky do fronty bez přepínání oken, takže stahování začne, zatímco pokračujete ve čtení.",
  screens_h2: "Čtyři obrazovky",
  screen_url_h3: "URL",
  screen_url_subtitle: "Jednotlivé odkazy i dávky",
  screen_url: "Vložte jeden odkaz a Creelbox zjistí, co se za ním skutečně skrývá — jednotlivé video, playlist, kanál nebo živý přenos — a nabídne odpovídající možnosti. Vložte několik odkazů najednou a duplicity se automaticky odstraní.",
  screen_explore_h3: "Procházení",
  screen_explore_subtitle: "Vestavěný živý prohlížeč",
  screen_explore: "Skutečný prohlížeč s živými kartami: opusťte kartu a po návratu ji najdete stále odrolovanou a hrající. Přihlaste se zde jednou pro stahování soukromých či členských videí bez exportu souboru cookies, navíc s detektorem streamů pro aktuální stránku.",
  screen_downloads_h3: "Stahování",
  screen_downloads_subtitle: "Fronta a inspektor",
  screen_downloads: "Vše, co běží i co je hotové, jako řaditelná a prohledávatelná tabulka nebo přehledné karty. Filtrujte podle stavu, typu nebo webu; provádějte hromadné akce u zaškrtnutých řádků; kontrolujte uložené soubory, cesty a nezpracované protokoly v bočním panelu.",
  screen_profiles_h3: "Profily",
  screen_profiles_subtitle: "Uložené předvolby stahování",
  screen_profiles: "Profil je uložená odpověď na otázku <em>„jak se má toto stáhnout?“</em> — rozlišení, kodek, titulky, SponsorBlock, složka a název souboru. Připněte až 5 profilů na lištu rychlé volby URL nebo je přiřaďte jednotlivým položkám playlistu.",
  more_screenshots_summary: "Další snímky obrazovky — Hromadné URL, Editor profilu, Přihlášení v Procházení, 8K HDR, Střih a Motivy",
  shot_bulk_cap: "Řádky dávky pro hromadné URL",
  shot_editor_cap: "Editor profilu a tokeny názvu souboru",
  shot_explore_cap: "Bezpečnostní pokyny pro přihlášení v Procházení",
  shot_8k_cap: "Výběr 8K HDR a kodeku",
  shot_audio_cap: "Vícejazyčné zvukové stopy",
  shot_part_cap: "Posuvník rozsahu a klipy podle kapitol",
  shot_per_item_cap: "Přepsání profilů pro jednotlivé položky playlistu",
  shot_themes_cap: "Tmavý a světlý motiv",
  android_h2: "Creelbox pro Android",
  android_intro: "Nativní mobilní prostředí pro **Android 8.0+ (64bitový: `arm64-v8a`, `x86_64`)** — postavené na Capacitoru, s vestavěným `yt-dlp` + QuickJS-ng, bezztrátovým slučováním HD přímo v zařízení přes `MediaMuxer`, příjmem přes sdílení (`Share → Creelbox`), vestavěným prohlížečem Procházení bez reklam s živou detekcí odkazů na stránce, výběrem složky SAF a stahováním na pozadí pomocí služby na popředí. 32bitová zařízení Android nejsou podporována.",
  android_shot_pull: "Stahování a rychlé profily",
  android_shot_explore: "Procházení a živá detekce",
  android_shot_downloads: "Stahování a živý průběh",
  android_shot_profiles: "Vlastní profily",
  can_h2: "Co umí stáhnout",
  can_quality_h3: "Obraz a zvuk",
  can_quality_summary: "• Až **8K (4320p) / 4K HDR10** při 60 fps nebo úsporných 480p–720p<br/>• **Nejlepší obraz (AV1 · VP9)** nebo **Smart TV (MP4 · H.264)**<br/>• Ve výchozím nastavení přeskakuje streamy YouTube **zvětšené pomocí AI**<br/>• Kompatibilní stereo, **prostorový / Dolby** zvuk a vícejazyčné stopy<br/>• **Pouze zvuk** (beze změny nebo MP3, M4A, Opus, WAV, FLAC) a pouze titulky",
  can_quality_1: "Až **8K (4320p)**, přes 4K UHD, 1440p, 1080p, 720p a nižší",
  can_quality_2: "**60 fps a HDR10** zachovány beze změny, nikdy nezploštěny",
  can_quality_3: "**AV1, VP9 a H.264** — vyberte kodek, nebo nechte profil jeden upřednostnit",
  can_quality_4: "Zvukové stopy **Surround a Dolby**, pokud je web nabízí",
  can_quality_5: "**Několik jazyků zvuku** u jednoho videa, volitelně pro každé stahování",
  can_quality_6: "**Pouze zvuk**, ponechaný beze změny nebo převedený do MP3, M4A, Opus, WAV či FLAC",
  can_pick_h3: "Výběr toho, co stáhnout",
  can_pick_summary: "• Jednotlivá videa, Mixy, playlisty, kanály a živé přenosy<br/>• Výběr rozsahů (např. `1–10`), kapitol, přesných střihů na snímek nebo konkrétních stop<br/>• **Přiřazení různých profilů jednotlivým položkám playlistu**<br/>• **SponsorBlock** — označení jako kapitoly nebo vystřižení 7 kategorií segmentů<br/>• Vložení kapitol, metadat, obalu a playlistů `.m3u`",
  can_pick_1: "**Část videa** — přetáhněte rozsah nebo vyberte kapitoly, s přesným střihem, když potřebujete konkrétní snímek",
  can_pick_2: "**Playlisty a kanály** — vše, prvních N nebo jen ty, které zaškrtnete",
  can_pick_3: "**Titulky** v jakémkoli jazyce, který web má, vložené do videa nebo vedle souboru, včetně automatických titulků, když nejsou jiné",
  can_pick_4: "Segmenty **SponsorBlock** označené jako kapitoly nebo vystřižené",
  can_pick_5: "**Miniatury, kapitoly a metadata** zapsané přímo do souboru",
  can_where_h3: "Kam se vše ukládá",
  can_where_summary: "• Globální cílová složka nebo přepsání složky pro každý profil<br/>• Automatické podsložky profilů a playlistů se seznamy `.m3u`<br/>• **14 tokenů názvu souboru** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• Použijte `/` v šablonách pro automatické třídění do vnořených složek<br/>• Šetrné dávkování požadavků a omezení rychlosti proti limitům webů",
  can_where_1: "Složka pro každý profil, nebo jedna pro všechno",
  can_where_2: "Názvy souborů podle šablony — název, autor, datum, rozlišení, pořadí",
  can_where_3: "Playlisty ukládané do složek se souborem `.m3u` vedle nich",
  can_where_4: "Několik stahování najednou, s omezením rychlosti, pokud jej chcete",
  sites_h2: "Weby",
  sites_line: "Creelbox stahuje z **YouTube** a **více než 2 000 dalších webů s videem, zvukem a vysíláním** — včetně Vimeo, Twitch, SoundCloud, Bandcamp, Reddit, Dailymotion a PeerTube. Poháněno za běhu spravovanými nástroji `yt-dlp` a `FFmpeg`, které se v aplikaci aktualizují automaticky bez nastavování v příkazovém řádku.",
  dl_h2: "Instalace",
  dl_requirements: "**Požadavky:** Windows 10/11 (x64) · macOS 13+ (Apple Silicon a Intel) · Linux x86_64 (AppImage, Flatpak nebo tar.gz) · Android 8.0+ (64bitový APK) — není potřeba Python, FFmpeg ani nástroje příkazového řádku.",
  dl_oneline_note: "Instalační skript pro Linux nainstaluje sestavení `x86_64` do `~/.local/bin` a upozorní vás, pokud `~/.local/bin` ještě není v proměnné PATH.",
  dl_platform_col: "Platforma",
  dl_format_col: "Stažení",
  dl_notes_col: "Poznámky",
  dl_win_package_note: "Standardní instalátor NSIS (`Setup.exe`), přenosná verze (`.exe`, sdílí `%APPDATA%\\creelbox`) nebo Scoop (`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`).",
  dl_mac_package_note: "Přetáhněte do `Applications` (Apple Silicon a Intel), nebo nainstalujte přes Homebrew cask.",
  dl_linux_package_note: "`x86_64` AppImage (`chmod +x`), balíček Flatpak nebo přenosný archiv `.tar.gz`.",
  dl_android_package_note: "64bitové balíčky APK pro Android 8.0+ (`arm64-v8a`, `x86_64` nebo 64bitový `universal`) s aktualizátorem přímo v aplikaci; 32bitový Android není podporován.",
  dl_cli_summary: "Příkazy pro Homebrew a jednořádkový shellový instalátor",
  dl_grab: "Získat nejnovější vydání",
  dl_win_first_h3: "Windows: první spuštění",
  dl_win_smartscreen_intro: "Creelbox zatím není podepsáno kódem, takže vás Windows SmartScreen při prvním spuštění upozorní. Zvolte **Další informace** a poté **Přesto spustit**. Kontrolní součty zveřejněné u každého vydání vám umožní soubor před spuštěním ověřit.",
  dl_macos_first_h3: "macOS: první spuštění",
  dl_macos_first: "O toto se postará cask v Homebrew. Pokud jste stáhli `.dmg` přímo, macOS zablokuje první spuštění; otevřete **Nastavení systému → Soukromí a zabezpečení** a zvolte **Přesto otevřít**, nebo odeberte příznak karantény:",
  dl_linux_first_h3: "Linux: první spuštění",
  dl_linux_first: "AppImage vyžaduje spustitelný příznak (`chmod +x`). Sestavení Flatpak a tar.gz fungují rovnou. Na Waylandu používá Creelbox portál pro dialogy souborů a globální zkratky (v případě potřeby zkratku potvrďte nebo přiřaďte v nastavení klávesových zkratek pracovního prostředí); dešifrování cookies prohlížeče využívá systémovou službu Secret Service (`org.freedesktop.secrets`). Pokud se okno otevře prázdné kvůli problému s ovladačem GPU, vytvořte ve složce uživatelských dat soubor `argv.json` s obsahem `{\"disable-hardware-acceleration\": true}` a aplikaci restartujte.",
  shot_smartscreen_more_alt: "Dialog Windows SmartScreen se zvýrazněným odkazem Další informace",
  shot_smartscreen_run_alt: "Dialog Windows SmartScreen se zvýrazněným tlačítkem Přesto spustit",
  privacy_h2: "Soukromí",
  privacy_tip_title: "Od základu lokální.",
  privacy_tip_body: "Creelbox nemá žádné uživatelské účty, žádné reklamy a žádné sledování. Vaše stahování, profily a relace prohlížeče v Procházení zůstávají výhradně ve vašem počítači.",
  privacy_1: "**Nic neodchází bez zeptání.** Jediný provoz, který Creelbox ve výchozím nastavení vytváří, směřuje na weby, které mu zadáte, na GitHub pro vlastní aktualizace a běhové nástroje `yt-dlp` / `FFmpeg`, a jeden požadavek na YouTube při spuštění pro přípravu tokenů relace.",
  privacy_2: "**Volitelný anonymní signál o aktivitě (ve výchozím stavu vypnutý):** Pokud jej zapnete v *Nastavení → Chování*, odešle jednou denně pouze verzi aplikace, instalační kanál, OS, jazyk, zemi a stav nastavení stahovacího modulu — **nikdy ID, adresy URL, názvy videí ani názvy souborů**.",
  privacy_3: "**Přihlášení zůstávají oddělená.** Relace v Procházení jsou uloženy v izolovaném profilu prohlížeče na disku; když stahujete z webu, na kterém jste přihlášeni, cookies se přečtou a zkopírují na tomto počítači, odešlou se pouze stahovanému webu a nikdy se neodesílají do aplikace Creelbox.",
  privacy_4: "**Vaše knihovna jsou obyčejné soubory.** Nastavení, stav fronty, přihlášení v Procházení a stažené nástroje jsou uloženy ve složce uživatelských dat (`%APPDATA%\\creelbox` ve Windows včetně přenosné verze/Scoop, `~/Library/Application Support/creelbox` v macOS, `${XDG_CONFIG_HOME:-~/.config}/creelbox` v Linuxu a `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox` ve Flatpaku); odinstalace tuto složku ponechá beze změny, pokud ji sami nezvolíte smazat. Funkce *Uložit diagnostiku* před zabalením protokolů odstraní vaše uživatelské jméno a cestu OS.",
  privacy_warn_title: "Upozornění k účtům při používání Cookies / přihlášení v Procházení:",
  privacy_warn_body: "Weby jako YouTube mohou účty, jejichž cookies používají nástroje ke stahování, označit — a někdy i omezit. Pokud se v Procházení přihlašujete kvůli soukromým videím nebo videím s věkovým omezením, použijte pokud možno vedlejší účet.",
  faq_h2: "Časté dotazy",
  faq_q1: "Musím yt-dlp nebo FFmpeg instalovat ručně?",
  faq_a1: "Ne. Creelbox oba nástroje stáhne při prvním spuštění a yt-dlp samo udržuje aktuální. FFmpeg se nainstaluje jednou a zůstává zachováno i přes aktualizace.",
  faq_q2: "Proč je uvnitř stahovače prohlížeč?",
  faq_a2: "Protože některá videa existují jen pro účet, který je smí vidět, a protože najít video je snazší než kopírovat jeho adresu. Přihlášení uvnitř Procházení znamená, že Creelbox může stahovat vaše soukromá videa i seznamy „Přehrát později“ a „Oblíbená videa“, aniž byste museli exportovat soubor cookies.",
  faq_q3: "Je dobrý nápad použít druhý účet?",
  faq_a3: "U YouTube ano. Intenzivní stahování z jednoho účtu na něj může upozornit. Creelbox proto při prvním použití doporučuje vedlejší účet, ale volba je na vás.",
  faq_q4: "Přestane to fungovat, když se web změní?",
  faq_a4: "Občas krátce ano. Změnám se přizpůsobuje yt-dlp a Creelbox jej automaticky udržuje aktuální, takže většina výpadků se opraví sama bez aktualizace aplikace.",
  faq_q5: "Proč se „Nejlepší obraz“ (AV1 / VP9) někdy nepřehraje v QuickTime nebo na starších televizích?",
  faq_a5: "AV1 a VP9 poskytují nejostřejší kvalitu při nejmenší velikosti souboru a přehrají se bez potíží ve VLC, mpv i moderních prohlížečích. Pro zaručenou kompatibilitu na starších televizích, v QuickTime nebo ve video editorech vyberte libovolný profil **Smart TV (MP4 · H.264)**.",
  faq_q6: "Mohu stáhnout jen zvuk nebo předejít omezením u velkých playlistů?",
  faq_a6: "Ano — extrahujte zvuk beze změny nebo jej převeďte do MP3, M4A, Opus, WAV či FLAC s vloženým obalem a značkami. U velkých playlistů ponechte **Šetrné stahování** na *Vyvážené* nebo *Opatrné* v *Nastavení → Síť* a hodnotu *Současná stahování* udržujte nízkou (1–2).",
  faq_q7: "Kolika jazyky aplikace mluví?",
  faq_a7: "Rozhraní je přeloženo do {{LANG_COUNT}} jazyků a ve výchozím nastavení se řídí vaším systémem.",
  faq_q8: "Je to legální?",
  faq_a8: "Stahovat něco, k čemu máte právo, je legální. Stahovat něco, k čemu právo nemáte, není, a žádný nástroj to nemění. Viz podmínky níže.",
  trouble_h2: "Když se něco pokazí",
  trouble_intro: "1. **Zkontrolujte protokol řádku:** Na obrazovce *Stahování* vyberte neúspěšnou položku a v pravém inspektoru otevřete kartu **Protokoly**, kde uvidíte přesnou zprávu stahovacího modulu.\n2. **Uložte diagnostický soubor:** Přejděte do *Nastavení → Chování → Uložit diagnostický soubor* a zabalte verze i nedávné protokoly s odstraněnou cestou k vaší uživatelské složce.\n3. **Otevřete hlášení:** Přiložte tento balíček v [GitHub Issues](https://github.com/MFayizE/creelbox/issues), abychom chybu mohli rychle reprodukovat a opravit.",
  trouble_terminal_summary: "Spustit z terminálu pro podrobné protokoly spuštění (<code>--enable-logging --v=1</code>)",
  trouble_logs_note: "Přiložte vygenerovaný soubor nebo výstup z terminálu k vašemu hlášení problému.",
  tech_h2: "Pod kapotou",
  tech_content: TECH_CONTENT,
  contrib_h2: "Zapojení do vývoje",
  contrib_line: "Hlášení chyb, překlady ({{LANG_COUNT}} jazyků), vylepšení uživatelského rozhraní a pull requesty jsou vítány. Přečtěte si [`CONTRIBUTING.md`](CONTRIBUTING.md) pro konvenční commity, fragmenty seznamu změn, pravidla pro PR pouze v angličtině a povinné kontroly a [`AGENTS.md`](AGENTS.md) pro architekturu kódu.",
  tos_h2: "Podmínky použití a licence",
  tos_note: "Creelbox je univerzální desktopový nástroj pro osobní použití. Za to, co s ním stahujete a zda na to máte právo, odpovídáte vy — včetně podmínek jednotlivých webů a autorského zákona ve vaší zemi. Nepoužívejte jej ke kopírování ani šíření děl, k nimž nemáte oprávnění; autoři nenesou žádnou odpovědnost za zneužití.",
  license_h2: "Licence",
  license_note: "Vydáno pod licencí [**GNU General Public License v3.0 nebo novější (GPLv3)**](LICENSE) — zdarma, s otevřeným zdrojovým kódem a navždy vaše. Creelbox vznikl jako fork projektu [Arroxy](https://github.com/Arroxy/Arroxy) od [Antonia Orionuse](https://github.com/antonio-orionus), jehož autorská upozornění zůstávají v souborech `LICENSE` a `THIRD_PARTY_NOTICES.txt`, jak tato licence vyžaduje; Creelbox není tímto projektem, nenese žádnou jeho značku a není jeho autorem podporováno ani schváleno. Chyby zde patří do [tohoto repozitáře](https://github.com/MFayizE/creelbox/issues).",
  back_to_top: "↑ Zpět nahoru",
  footer_credit: "GPLv3 · Vytvořil <a href=\"https://github.com/MFayizE\">@MFayizE</a>",
};
