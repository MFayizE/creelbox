const TECH_CONTENT = `<details>
<summary><strong>Sklad</strong></summary>

- **Electron** — medplatformsko namizno ogrodje
- **React 19** + **TypeScript** — uporabniški vmesnik
- **Tailwind CSS v4** — slogi
- **Zustand** — upravljanje stanja
- **yt-dlp** + **ffmpeg** — mehanizem za prenos in multipleksiranje (pridobljeno med delovanjem: yt-dlp se redno posodablja, ffmpeg/ffprobe se namestita enkrat in ostaneta ohranjena med posodobitvami)
- **Vite** + **electron-vite** — orodja za gradnjo
- **Vitest** + **Playwright** — enotni in celoviti testi

</details>

<details>
<summary><strong>Predpogoji in nastavitev platforme — Vse platforme, Windows, macOS in Linux</strong></summary>

### Vse platforme

| Orodje | Različica | Namestitev |
| --- | --- | --- |
| Git | katera koli | [git-scm.com](https://git-scm.com) |
| Node.js | 24.21.0 | \`mise install\` ali \`.node-version\` |
| Bun | 1.4.2 | \`mise install\` ali \`packageManager\` v \`package.json\` |

Priporočeno: namestite \`mise\`, nato zaženite \`mise install\` v kopiji repozitorija. Brez mise ročno aktivirajte Node.js iz \`.node-version\` in Bun iz \`package.json\` pred \`bun run bootstrap\`.

### Windows

\`\`\`powershell
powershell -c "irm bun.sh/install.ps1 | iex"
\`\`\`

Za izvorne ponovne gradnje bosta morda potrebna Visual Studio Build Tools (namizni razvoj s C++) in Python.

### macOS

\`\`\`bash
brew install mise
xcode-select --install
\`\`\`

Po kloniranju zaženite \`mise trust && mise install\` v kopiji repozitorija. Če vaša lupina že uporablja \`fnm\`, \`nvm\` ali Bun iz Homebrew, aktivirajte mise v \`~/.zshrc\`, da Creelbox dobi Node.js 24.21.0 in Bun 1.4.2:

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

### Kloniranje in zagon

\`\`\`bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
\`\`\`

### Gradnja in pakiranje

\`\`\`bash
bun run build        # preverjanje tipov + prevajanje
bun run dist         # pakiranje za trenutni OS
bun run dist:win     # pakiranje ciljev za Windows ob zagonu na podprtem gostitelju
\`\`\`

> \`bun run bootstrap\` namesti odvisnosti, znova zgradi izvorne module Electron, preveri Electron, pripravi vdelana ffmpeg/ffprobe za razvoj in namesti Playwright Chromium. Izdajne gradnje yt-dlp, ffmpeg in ffprobe pridobijo čisto med delovanjem v mapi s podatki aplikacije — nobeden ni vsebovan v namestitvenem programu.`;

export const sl = {
  icon_alt: "Ikona Creelbox",
  hero_image_alt: "Creelbox: zaslon za URL s povezavo, pripravljeno za prenos, poleg vgrajenega brskalnika.",
  hero_banner_line1: "Prilepite povezavo,",
  hero_banner_line2: "ali preprosto brskajte.",
  title: "**Univerzalni program za prenos videoposnetkov** z YouTuba in več kot 2000 drugih spletnih mest — z vgrajenim pravim brskalnikom.<br />Brezplačen, odprtokoden in vaš za uporabo v sistemih **Windows, macOS, Linux in Android**.",
  tagline: "Brez oglasov. Brez računov. Brez vsiljene prodaje. Z vašega računalnika ne odide nič razen samega prenosa.",
  read_in_label: "Beri v jeziku:",
  read_in_summary: "Preberite ta README v {{LANG_COUNT}} jezikih",
  badge_release_alt: "Izdaja",
  badge_build_alt: "Gradnja",
  badge_website_alt: "Spletna stran",
  badge_platforms_alt: "Platforme",
  badge_license_alt: "Licenca",
  badge_i18n_alt: "Jeziki",
    cta_website: "Spletna stran",
cta_latest: "↓ Namestite Creelbox",
  cta_screens: "Raziščite zaslone",
  cta_source: "Gradnja iz izvorne kode",
  cta_issue: "Prijavite težavo",
  last_updated: "Zadnja posodobitev: {{LAST_UPDATED}}.",
  toc_heading: "Kazalo",
  nav_start: "3 načini za prenos",
  nav_screens: "4 zasloni",
  nav_can: "Kaj lahko prenese",
  nav_sites: "2000+ spletnih mest",
  nav_install: "Namestitev",
  nav_privacy: "Zasebnost",
  nav_faq: "Pogosta vprašanja",
  nav_tech: "Gradnja",
  start_h2: "Trije načini za začetek prenosa",
  start_paste_h3: "Prilepite povezavo",
  start_paste: "Kopirajte naslov kjer koli in Creelbox ga bo čakal, ko se vrnete. Z enim klikom ga pošljete naravnost v vrsto z vašim aktivnim profilom; z enim klikom več odprete izbirnik formatov po korakih.",
  start_browse_h3: "Brskajte do vsebine",
  start_browse: "**Razišči** je pravi brskalnik z več zavihki, vgrajen neposredno v program. Poiščite videoposnetek na običajen način, kliknite **Prenesi**, z desno tipko miške kliknite katero koli povezavo ali zajemite več tokov prek zaznavalnika strani.",
  start_hotkey_h3: "Uporabite bližnjico",
  start_hotkey: "Pritisnite globalno bližnjico (`Ctrl+Shift+D` / `Cmd+Shift+D`) iz katere koli aplikacije, da v vrsto dodate katero koli povezavo, ki je v vašem odložišču, ne da bi preklapljali med okni, tako da se prenosi začnejo, medtem ko vi še naprej berete.",
  screens_h2: "Štirje zasloni",
  screen_url_h3: "URL",
  screen_url_subtitle: "Posamezne povezave in serije",
  screen_url: "Prilepite eno povezavo in Creelbox prebere, kaj je dejansko tam — posamezen videoposnetek, seznam predvajanja, kanal ali prenos v živo — in ponudi ustrezne izbire. Prilepite več povezav hkrati in podvojene bodo samodejno očiščene.",
  screen_explore_h3: "Razišči",
  screen_explore_subtitle: "Vgrajen brskalnik v živo",
  screen_explore: "Pravi brskalnik z zavihki v živo: zapustite zavihek in se vrnite, da ga najdete še vedno pomaknjenega in predvajajočega. Tukaj se enkrat prijavite za dostop do zasebnih videoposnetkov ali videoposnetkov za člane brez izvažanja datoteke s piškotki, poleg tega pa je na voljo še zaznavalnik tokov za trenutno stran.",
  screen_downloads_h3: "Prenosi",
  screen_downloads_subtitle: "Vrsta in inšpektor",
  screen_downloads: "Vse, kar je v teku in končano, kot razpredelnica, ki jo je mogoče razvrščati/iskati, ali prostorne kartice. Filtrirajte po stanju, vrsti ali spletnem mestu; izvajajte skupinska dejanja na označenih vrsticah; preglejte zapisane datoteke, poti in surove dnevnike v stranski plošči.",
  screen_profiles_h3: "Profili",
  screen_profiles_subtitle: "Shranjeni recepti za prenos",
  screen_profiles: "Profil je shranjen odgovor na vprašanje <em>\"kako naj se to prenese?\"</em> — ločljivost, kodek, podnapisi, SponsorBlock, mapa in ime datoteke. Pripnite do 5 profilov v hitro vrstico URL ali jih dodelite posameznim vnosom na seznamu predvajanja.",
  more_screenshots_summary: "Več posnetkov zaslona — Množični URL-ji, urejevalnik profilov, prijava v Razišči, 8K HDR, obrezovanje in teme",
  shot_bulk_cap: "Vrstice za množične URL-je",
  shot_editor_cap: "Urejevalnik profilov in žetoni imen datotek",
  shot_explore_cap: "Varnostna navodila za prijavo v Razišči",
  shot_8k_cap: "8K HDR in izbira kodeka",
  shot_audio_cap: "Večjezične zvočne sledi",
  shot_part_cap: "Drsnik za obseg in izrezki poglavij",
  shot_per_item_cap: "Prepisi profilov za posamezne vnose na seznamu predvajanja",
  shot_themes_cap: "Temna in svetla tema",
  android_h2: "Creelbox za Android",
  android_intro: "Izvorna mobilna izkušnja za **Android 8.0+ (64-bitni: `arm64-v8a`, `x86_64`)** — zgrajena s Capacitorjem, vgrajenima `yt-dlp` + QuickJS-ng, brezizgubnim združevanjem HD na napravi z `MediaMuxer`, podporo za meni Skupna raba (`Share → Creelbox`), vgrajenim brskalnikom Razišči brez oglasov z zaznavanjem povezav na strani v živo, izbirnikom mape za shranjevanje SAF in prenosi v ozadju prek storitve v ospredju. 32-bitne naprave Android niso podprte.",
  android_shot_pull: "Prenos in hitri profili",
  android_shot_explore: "Razišči in sprotno zaznavanje",
  android_shot_downloads: "Prenosi in sprotni napredek",
  android_shot_profiles: "Profili po meri",
  can_h2: "Kaj lahko prenese",
  can_quality_h3: "Slika in zvok",
  can_quality_summary: "• Do **8K (4320p) / 4K HDR10** pri 60 sličicah na sekundo ali kompaktni 480p–720p<br/>• **Najboljša slika (AV1 · VP9)** ali **Smart TV (MP4 · H.264)**<br/>• Privzeto preskoči tokove, ki jih je **AI povečal** na YouTubu<br/>• Združljiv stereo, **prostorski / Dolby** zvok in večjezične sledi<br/>• **Samo zvok** (ohranjen tak, kot je, ali MP3, M4A, Opus, WAV, FLAC) in samo podnapisi",
  can_quality_1: "Do **8K (4320p)**, prek 4K UHD, 1440p, 1080p, 720p in nižje",
  can_quality_2: "**60 sličic na sekundo in HDR10** ohranjena takšna, kot sta, nikoli sploščena",
  can_quality_3: "**AV1, VP9 in H.264** — izberite kodek ali dovolite, da mu profil daje prednost",
  can_quality_4: "**Prostorski in Dolby** zvočni posnetki, kjer jih spletno mesto ponuja",
  can_quality_5: "**Več zvočnih jezikov** v enem videoposnetku, izbranih za vsak prenos posebej",
  can_quality_6: "**Samo zvok**, ohranjen tak, kot je, ali pretvorjen v MP3, M4A, Opus, WAV ali FLAC",
  can_pick_h3: "Izbira vsebine",
  can_pick_summary: "• Posamezni videoposnetki, miksi, seznami predvajanja, kanali in prenosi v živo<br/>• Izbira obsegov (npr. `1–10`), poglavij, natančnih izrezov sličic ali določenih sledi<br/>• **Dodelitev različnih profilov za vsak vnos na seznamu predvajanja**<br/>• **SponsorBlock** — označite kot poglavja ali izrežite 7 kategorij segmentov<br/>• Vdelajte poglavja, metapodatke, naslovno sliko in sezname predvajanja `.m3u`",
  can_pick_1: "**Del videoposnetka** — povlecite obseg ali izberite poglavja z natančnim rezom, ko potrebujete točno določeno sličico",
  can_pick_2: "**Seznami predvajanja in kanali** — vse, prvih N ali tisti, ki jih označite",
  can_pick_3: "**Podnapisi** v katerem koli jeziku, ki ga spletno mesto ima, vdelani ali poleg datoteke, s samodejnimi napisi, ko ni ničesar drugega",
  can_pick_4: "**SponsorBlock** segmenti, označeni kot poglavja ali izrezani",
  can_pick_5: "**Sličice, poglavja in metapodatki**, zapisani v datoteko",
  can_where_h3: "Kam se shrani",
  can_where_summary: "• Globalna ciljna mapa ali prepisi map za vsak profil posebej<br/>• Samodejne podmape za profile in sezname predvajanja s seznami `.m3u`<br/>• **14 žetonov za imena datotek** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• Uporabite `/` v predlogah za samodejno razvrščanje v ugnezdene mape<br/>• Nežno tempiranje zahtev in omejitve hitrosti za preprečevanje omejitev hitrosti (rate-limits)",
  can_where_1: "Mapa za vsak profil ali ena za vse",
  can_where_2: "Imena datotek iz predloge — naslov, nalagalec, datum, ločljivost, indeks",
  can_where_3: "Seznami predvajanja ohranjeni kot mape, s seznamom `.m3u` ob njih",
  can_where_4: "Več prenosov hkrati, z omejitvijo hitrosti, če jo želite",
  sites_h2: "Spletna mesta",
  sites_line: "Creelbox prenaša z **YouTuba** in **2000+ drugih spletnih mest za videoposnetke, zvok in oddajanje** — vključno z Vimeo, Twitch, SoundCloud, Bandcamp, Reddit, Dailymotion in PeerTube. Poganjajo ga mehanizem za prenos `yt-dlp` in `FFmpeg`, ki se samodejno posodabljata znotraj programa brez kakršne koli nastavitve v ukazni vrstici.",
  dl_h2: "Namestitev",
  dl_requirements: "**Zahteve:** Windows 10/11 (x64) · macOS 13+ (Apple Silicon in Intel) · Linux x86_64 (AppImage, Flatpak ali tar.gz) · Android 8.0+ (64-bitni APK) — brez potrebe po Pythonu, FFmpeg ali orodjih CLI.",
  dl_oneline_note: "Namestitveni skript za Linux namesti različico `x86_64` v `~/.local/bin` in vas opozori, če `~/.local/bin` še ni v vaši poti PATH.",
  dl_platform_col: "Platforma",
  dl_format_col: "Prenos",
  dl_notes_col: "Opombe",
  dl_win_package_note: "Standardni namestitveni program NSIS (`Setup.exe`), prenosna različica (`.exe`, uporablja `%APPDATA%\\creelbox`) ali Scoop (`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`).",
  dl_mac_package_note: "Povlecite v `Applications` (Apple Silicon & Intel) ali namestite prek Homebrew cask.",
  dl_linux_package_note: "`x86_64` AppImage (`chmod +x`), paket Flatpak ali prenosni arhiv `.tar.gz`.",
  dl_android_package_note: "64-bitni paketi APK za Android 8.0+ (`arm64-v8a`, `x86_64` ali 64-bitni `universal`) z vgrajenim posodobilnikom; 32-bitni Android ni podprt.",
  dl_cli_summary: "Homebrew in enovrstični ukazi za namestitev v lupini",
  dl_grab: "Pridobite najnovejšo izdajo",
  dl_win_first_h3: "Windows: prvi zagon",
  dl_win_smartscreen_intro: "Creelbox še ni digitalno podpisan, zato vas bo Windows SmartScreen prvič opozoril. Izberite **Več informacij**, nato **Vseeno zaženi**. Kontrolne vsote, objavljene ob vsaki izdaji, vam omogočajo, da datoteko preverite, preden jo zaženete.",
  dl_macos_first_h3: "macOS: prvi zagon",
  dl_macos_first: "Homebrew cask za to poskrbi namesto vas. Če ste `.dmg` prenesli neposredno, bo macOS blokiral prvi zagon; odprite **Nastavitve sistema → Zasebnost in varnost** in izberite **Vseeno odpri** ali počistite zastavico karantene:",
  dl_linux_first_h3: "Linux: prvi zagon",
  dl_linux_first: "AppImage potrebuje dovoljenje za izvajanje (`chmod +x`). Različici Flatpak in tar.gz delujeta takoj. V okolju Wayland Creelbox uporablja portal za pogovorna okna datotek in globalne bližnjice (po potrebi potrdite ali povežite bližnjico v nastavitvah tipkovnih bližnjic svojega namizja); dešifriranje piškotkov brskalnika uporablja namizno storitev Secret Service (`org.freedesktop.secrets`). Če se okno zaradi težave z gonilnikom GPU odpre prazno, v mapi uporabniških podatkov ustvarite `argv.json` z vsebino `{\"disable-hardware-acceleration\": true}` in znova zaženite.",
  shot_smartscreen_more_alt: "Windows SmartScreen, z označeno povezavo Več informacij",
  shot_smartscreen_run_alt: "Windows SmartScreen, z označenim gumbom Vseeno zaženi",
  privacy_h2: "Zasebnost",
  privacy_tip_title: "Zasnovano z mislijo na lokalno zasebnost.",
  privacy_tip_body: "Creelbox nima uporabniških računov, oglasov in sledenja. Vaši prenosi, profili in seje brskalnika Razišči ostanejo strogo na vašem računalniku.",
  privacy_1: "**Nič ne odide brez vprašanja.** Edini promet, ki ga Creelbox privzeto ustvari, je do spletnih mest, ki jih navedete, do GitHuba za lastne posodobitve in izvajalna orodja `yt-dlp` / `FFmpeg`, ter ena zahteva na YouTube ob zagonu za pripravo žetonov seje.",
  privacy_2: "**Izbirni anonimni srčni utrip (privzeto izklopljen):** Če je omogočen v *Nastavitve → Vedenje*, pošlje dnevni ping samo z različico aplikacije, kanalom namestitve, operacijskim sistemom, jezikom, državo in zdravjem nastavitve mehanizma — **nikoli ID-jev, URL-jev, naslovov videoposnetkov ali imen datotek**.",
  privacy_3: "**Prijave ostanejo ločene.** Seje v zavihku Razišči živijo v izoliranem profilu brskalnika na disku; ko prenašate s spletnega mesta, v katerega ste prijavljeni, se piškotki preberejo in kopirajo na tem računalniku, pošljejo samo na spletno mesto, s katerega prenašate, in nikoli v Creelbox.",
  privacy_4: "**Vaša knjižnica so navadne datoteke.** Nastavitve, stanje vrste, prijave v Razišči in prenesena orodja so v vaši mapi uporabniških podatkov (`%APPDATA%\\creelbox` v sistemu Windows vključno s Portable/Scoop, `~/Library/Application Support/creelbox` v macOS, `${XDG_CONFIG_HOME:-~/.config}/creelbox` v Linuxu in `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox` v Flatpak); odstranitev pusti to mapo pri miru, razen če se odločite, da jo izbrišete. *Shrani datoteko z diagnostiko* pred pakiranjem dnevnikov odstrani vaše uporabniško ime in pot operacijskega sistema.",
  privacy_warn_title: "Obvestilo o računu pri uporabi piškotkov / prijave v Razišči:",
  privacy_warn_body: "Spletna mesta, kot je YouTube, lahko označijo — in včasih omejijo — račune, katerih piškotke uporabljajo orodja za prenos. Če se v Razišči prijavite za zasebne ali starostno omejene videoposnetke, po možnosti uporabite sekundarni račun.",
  faq_h2: "Vprašanja",
  faq_q1: "Ali moram sam namestiti yt-dlp ali FFmpeg?",
  faq_a1: "Ne. Creelbox ob prvem zagonu pridobi oba in samodejno posodablja yt-dlp. FFmpeg se namesti enkrat in ostane ohranjen med posodobitvami.",
  faq_q2: "Zakaj brskalnik znotraj programa za prenos?",
  faq_a2: "Ker nekateri videoposnetki obstajajo samo za račun, ki jih lahko vidi, in ker je iskanje videoposnetka lažje kot kopiranje njegovega naslova. Prijava v Razišči pomeni, da lahko Creelbox pridobi vaše zasebne videoposnetke, sezname Ogled pozneje in Všečkano, ne da bi morali izvažati datoteko s piškotki.",
  faq_q3: "Ali je drugi račun dobra ideja?",
  faq_a3: "Za YouTube, da. Intenzivno prenašanje z enega računa lahko pritegne pozornost nanj. Creelbox iz tega razloga ob prvi uporabi predlaga sekundarni račun, izbira pa je vaša.",
  faq_q4: "Ali se bo pokvarilo, ko se spletno mesto spremeni?",
  faq_a4: "Včasih, na kratko. yt-dlp je tisti, ki se prilagaja, Creelbox pa ga samodejno posodablja, zato se večina napak odpravi sama brez posodobitve aplikacije.",
  faq_q5: "Zakaj se \"Najboljša slika\" (AV1 / VP9) včasih ne predvaja v QuickTime ali starejših televizorjih?",
  faq_a5: "AV1 in VP9 zagotavljata najostrejšo kakovost pri najmanjši velikosti datoteke in se čisto predvajata v VLC, mpv in sodobnih brskalnikih. Za zagotovljeno združljivost s starejšimi televizorji, QuickTime ali urejevalniki videoposnetkov izberite kateri koli profil **Smart TV (MP4 · H.264)**.",
  faq_q6: "Ali lahko vzamem samo zvok ali se izognem omejitvam hitrosti pri velikih seznamih predvajanja?",
  faq_a6: "Da — izvlecite zvok tak, kot je, ali ga pretvorite v MP3, M4A, Opus, WAV ali FLAC z vdelano naslovno sliko in oznakami. Za velike sezname predvajanja ohranite **Nežne prenose** na *Uravnoteženo* ali *Previdno* v *Nastavitve → Omrežje* in ohranite število *Prenosov hkrati* nizko (1–2).",
  faq_q7: "Koliko jezikov govori aplikacija?",
  faq_a7: "Vmesnik je preveden v {{LANG_COUNT}} jezikov in privzeto sledi vašemu sistemu.",
  faq_q8: "Ali je to zakonito?",
  faq_a8: "Prenašanje nečesa, do česar imate pravico, je zakonito. Prenašanje nečesa, do česar je nimate, ni, in nobeno orodje tega ne spremeni. Glejte pogoje spodaj.",
  trouble_h2: "Ko gre kaj narobe",
  trouble_intro: "1. **Preglejte dnevnik vrstice:** Na zaslonu *Prenosi* izberite neuspešen vnos in odprite zavihek **Dnevniki** v desnem inšpektorju, da vidite točno sporočilo mehanizma.\n2. **Shranite diagnostično datoteko:** Pojdite v *Nastavitve → Vedenje → Shrani diagnostiko*, da združite različice in nedavne dnevnike z odstranjeno potjo do vaše uporabniške mape.\n3. **Odprite težavo:** Priložite ta paket na [GitHub Issues](https://github.com/MFayizE/creelbox/issues), da ga lahko hitro reproduciramo in odpravimo.",
  trouble_terminal_summary: "Zaženite iz terminala za podrobne dnevnike zagona (<code>--enable-logging --v=1</code>)",
  trouble_logs_note: "Priložite ustvarjeno datoteko ali izpis terminala svojemu poročilu o težavi.",
  tech_h2: "Pod pokrovom",
  tech_content: TECH_CONTENT,
  contrib_h2: "Prispevanje",
  contrib_line: "Poročila o napakah, prevodi ({{LANG_COUNT}} jezikov), izboljšave vmesnika in zahteve za združitev (pull requests) so dobrodošli. Preberite [`CONTRIBUTING.md`](CONTRIBUTING.md) za konvencionalne objave, fragmente dnevnika sprememb, pravila za PR samo v angleščini in zahtevana preverjanja ter [`AGENTS.md`](AGENTS.md) za arhitekturo izvorne kode.",
  tos_h2: "Pogoji uporabe in licenca",
  tos_note: "Creelbox je namizno orodje za splošno uporabo za osebno rabo. Kaj z njim prenašate in ali imate do tega pravico, je vaša odgovornost — vključno s pogoji spletnega mesta in zakoni o avtorskih pravicah, kjer živite. Ne uporabljajte ga za kopiranje ali razširjanje del, do katerih nimate pravice; avtorji ne prevzemajo nobene odgovornosti za zlorabo.",
  license_h2: "Licenca",
  license_note: "Izdano pod licenco [**GNU General Public License v3.0 ali novejšo (GPLv3)**](LICENSE) — brezplačno, odprtokodno in vaše za uporabo. Creelbox se je začel kot fork projekta [Arroxy](https://github.com/Arroxy/Arroxy) avtorja [Antonia Orionusa](https://github.com/antonio-orionus), katerega obvestila o avtorskih pravicah ostajajo v `LICENSE` in `THIRD_PARTY_NOTICES.txt`, kot zahteva ta licenca; Creelbox ni ta projekt, ne nosi nobene njegove blagovne znamke in ga avtor ne podpira niti ne odobrava. Napake tukaj spadajo v [ta repozitorij](https://github.com/MFayizE/creelbox/issues).",
  back_to_top: "↑ Nazaj na vrh",
  footer_credit: "GPLv3 · Ustvaril <a href=\"https://github.com/MFayizE\">@MFayizE</a>",
};
