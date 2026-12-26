const TECH_CONTENT = `<details>
<summary><strong>Tehnologije</strong></summary>

- **Electron** — višeplatformska ljuska za stolna računala
- **React 19** + **TypeScript** — korisničko sučelje
- **Tailwind CSS v4** — stiliziranje
- **Zustand** — upravljanje stanjem
- **yt-dlp** + **ffmpeg** — mehanizam za preuzimanje i multipleksiranje (dohvaćaju se tijekom rada: yt-dlp se održava ažurnim, ffmpeg/ffprobe se instaliraju jednom i zadržavaju nakon ažuriranja)
- **Vite** + **electron-vite** — alati za izgradnju
- **Vitest** + **Playwright** — jedinični i end-to-end testovi

</details>

<details>
<summary><strong>Preduvjeti i postavljanje platforme — Sve platforme, Windows, macOS i Linux</strong></summary>

### Sve platforme

| Alat | Verzija | Instalacija |
| --- | --- | --- |
| Git | bilo koja | [git-scm.com](https://git-scm.com) |
| Node.js | 24.21.0 | \`mise install\` ili \`.node-version\` |
| Bun | 1.4.2 | \`mise install\` ili \`package.json\` \`packageManager\` |

Preporučeno: instalirajte \`mise\`, a zatim u kloniranom repozitoriju pokrenite \`mise install\`. Bez alata mise ručno aktivirajte Node.js prema \`.node-version\` i Bun prema \`package.json\` prije \`bun run bootstrap\`.

### Windows

\`\`\`powershell
powershell -c "irm bun.sh/install.ps1 | iex"
\`\`\`

Za ponovnu izgradnju izvornih modula mogu biti potrebni Visual Studio Build Tools (razvoj za stolna računala s C++-om) i Python.

### macOS

\`\`\`bash
brew install mise
xcode-select --install
\`\`\`

Nakon kloniranja pokrenite \`mise trust && mise install\` u repozitoriju. Ako vaša ljuska već koristi \`fnm\`, \`nvm\` ili Bun iz Homebrewa, aktivirajte mise u \`~/.zshrc\` kako bi Creelbox dobio Node.js 24.21.0 i Bun 1.4.2:

\`\`\`bash
printf '\\n# mise\\nif command -v mise >/dev/null 2>&1; then\\n  eval "$(mise activate zsh)"\\nfi\\n' >> ~/.zshrc
exec zsh
\`\`\`

### Linux (Ubuntu / Debian)

\`\`\`bash
curl -fsSL https://bun.sh/install | bash

# Ovisnosti za izgradnju i izvršno okruženje Electrona
sudo apt install -y build-essential python3 tar libgtk-3-0 libnss3 libasound2t64

# Samo za E2E testove (Electronu je potreban zaslon)
sudo apt install -y xvfb
\`\`\`

</details>

### Kloniranje i pokretanje

\`\`\`bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
\`\`\`

### Izgradnja i pakiranje

\`\`\`bash
bun run build        # provjera tipova + kompilacija
bun run dist         # paket za trenutačni OS
bun run dist:win     # paketi za Windows kad se pokrene na podržanom računalu
\`\`\`

> \`bun run bootstrap\` instalira ovisnosti, ponovno gradi izvorne module Electrona, provjerava Electron, priprema ugrađene ffmpeg/ffprobe za razvoj i instalira Playwright Chromium. Izdanja uredno dohvaćaju yt-dlp, ffmpeg i ffprobe tijekom rada u vašoj mapi s podacima aplikacije — nijedan se ne isporučuje unutar instalacijskog programa.`;

export const hr = {
  icon_alt: "Ikona programa Creelbox",
  hero_image_alt: "Creelbox: zaslon za URL s poveznicom spremnom za preuzimanje, uz ugrađeni preglednik.",
  hero_banner_line1: "Zalijepite poveznicu,",
  hero_banner_line2: "ili pregledavajte web.",
  title: "**Univerzalni program za preuzimanje videozapisa** za YouTube i više od 2000 drugih web-mjesta — sa stvarnim ugrađenim preglednikom.<br />Besplatan, otvorenog koda i vaš zauvijek za **Windows, macOS, Linux i Android**.",
  tagline: "Bez oglasa. Bez korisničkih računa. Bez dodatne prodaje. Ništa ne napušta vaše računalo osim samog preuzimanja.",
  read_in_label: "Čitajte na jeziku:",
  read_in_summary: "Pročitajte ovaj README na {{LANG_COUNT}} jezika",
  badge_release_alt: "Izdanje",
  badge_build_alt: "Izgradnja",
  badge_website_alt: "Web stranica",
  badge_platforms_alt: "Platforme",
  badge_license_alt: "Licencija",
  badge_i18n_alt: "Jezici",
    cta_website: "Web stranica",
cta_latest: "↓ Instalirajte Creelbox",
  cta_screens: "Istražite zaslone",
  cta_source: "Izgradite iz izvornog koda",
  cta_issue: "Prijavite problem",
  last_updated: "Zadnje ažuriranje: {{LAST_UPDATED}}.",
  toc_heading: "Sadržaj",
  nav_start: "3 načina za preuzimanje",
  nav_screens: "4 zaslona",
  nav_can: "Što dohvaća",
  nav_sites: "2000+ web-mjesta",
  nav_install: "Instalacija",
  nav_privacy: "Privatnost",
  nav_faq: "Česta pitanja",
  nav_tech: "Izgradnja",
  start_h2: "Tri načina za pokretanje preuzimanja",
  start_paste_h3: "Zalijepite poveznicu",
  start_paste: "Kopirajte adresu bilo gdje i Creelbox će je već čekati kad se vratite u aplikaciju. Jedan klik šalje je izravno u red s vašim aktivnim profilom; još jedan otvara birač formata korak po korak.",
  start_browse_h3: "Pregledajte do nje",
  start_browse: "**Istraži** je pravi preglednik s više kartica ugrađen izravno u aplikaciju. Pronađite videozapis kao i inače, kliknite **Preuzmi**, kliknite desnom tipkom bilo koju poveznicu ili preuzmite više tokova putem detektora stranice.",
  start_hotkey_h3: "Upotrijebite tipkovni prečac",
  start_hotkey: "Pritisnite globalni prečac (`Ctrl+Shift+D` / `Cmd+Shift+D`) iz bilo koje aplikacije kako biste u red stavili poveznicu iz međuspremnika bez prebacivanja prozora, pa preuzimanja počinju dok nastavljate čitati.",
  screens_h2: "Četiri zaslona",
  screen_url_h3: "URL",
  screen_url_subtitle: "Pojedinačne poveznice i skupovi",
  screen_url: "Zalijepite jednu poveznicu i Creelbox prepoznaje što se ondje doista nalazi — pojedinačni videozapis, popis za reprodukciju, kanal ili prijenos uživo — te nudi odgovarajuće mogućnosti. Zalijepite više poveznica odjednom i duplikati se automatski uklanjaju.",
  screen_explore_h3: "Istraži",
  screen_explore_subtitle: "Ugrađeni aktivni preglednik",
  screen_explore: "Pravi preglednik s aktivnim karticama: napustite karticu i vratite se na nju točno ondje gdje je bila pomaknuta i dok se reproducira. Prijavite se ovdje jednom za preuzimanje privatnih videozapisa ili videozapisa za članove bez izvoza datoteke s kolačićima, uz detektor tokova za trenutačnu stranicu.",
  screen_downloads_h3: "Preuzimanja",
  screen_downloads_subtitle: "Red i inspektor",
  screen_downloads: "Sve što je u tijeku i dovršeno, u obliku tablice koja se može sortirati i pretraživati ili kao prostrane kartice. Filtrirajte po statusu, vrsti ili web-mjestu; skupno upravljajte označenim retcima; pregledajte zapisane datoteke, putanje i neobrađene zapisnike u bočnoj ploči.",
  screen_profiles_h3: "Profili",
  screen_profiles_subtitle: "Spremljeni predlošci preuzimanja",
  screen_profiles: "Profil je spremljeni odgovor na pitanje <em>„kako ovo treba preuzeti?”</em> — razlučivost, kodek, titlovi, SponsorBlock, mapa i naziv datoteke. Prikvačite do 5 profila na brzu traku URL-a ili ih dodijelite pojedinoj stavki popisa za reprodukciju.",
  more_screenshots_summary: "Više snimki zaslona — Skupni URL-ovi, Uređivač profila, Prijava u Istraži, 8K HDR, Rezanje i Teme",
  shot_bulk_cap: "Redci skupa za više URL-ova",
  shot_editor_cap: "Uređivač profila i tokeni naziva datoteka",
  shot_explore_cap: "Sigurnosne upute za prijavu u Istraži",
  shot_8k_cap: "Odabir 8K HDR-a i kodeka",
  shot_audio_cap: "Višejezični audio zapisi",
  shot_part_cap: "Klizač raspona i isječci poglavlja",
  shot_per_item_cap: "Zamjene profila po stavci popisa za reprodukciju",
  shot_themes_cap: "Tamna i svijetla tema",
  android_h2: "Creelbox za Android",
  android_intro: "Izvorno mobilno iskustvo za **Android 8.0+ (64-bitni: `arm64-v8a`, `x86_64`)** — izrađeno s pomoću Capacitora, s ugrađenim `yt-dlp` + QuickJS-ng, HD spajanjem bez gubitaka na uređaju preko `MediaMuxer`, preuzimanjem iz izbornika dijeljenja (`Share → Creelbox`), ugrađenim preglednikom Istraži bez oglasa s otkrivanjem poveznica na stranici uživo, alatom SAF za odabir mape za spremanje i preuzimanjima u pozadini putem usluge u prednjem planu. 32-bitni Android uređaji nisu podržani.",
  android_shot_pull: "Preuzimanje i brzi profili",
  android_shot_explore: "Istraži i otkrivanje uživo",
  android_shot_downloads: "Preuzimanja i napredak uživo",
  android_shot_profiles: "Prilagođeni profili",
  can_h2: "Što može dohvatiti",
  can_quality_h3: "Slika i zvuk",
  can_quality_summary: "• Do **8K (4320p) / 4K HDR10** pri 60 fps ili kompaktnih 480p–720p<br/>• **Najbolja slika (AV1 · VP9)** ili **Smart TV (MP4 · H.264)**<br/>• Prema zadanom preskače YouTube tokove **povećane pomoću AI-ja**<br/>• Kompatibilni stereo, **Surround / Dolby** zvuk i višejezični zapisi<br/>• **Samo audio** (izvorni ili MP3, M4A, Opus, WAV, FLAC) i samo titlovi",
  can_quality_1: "Do **8K (4320p)**, uključujući 4K UHD, 1440p, 1080p, 720p i niže",
  can_quality_2: "**60 fps i HDR10** zadržani kakvi jesu, bez izravnavanja",
  can_quality_3: "**AV1, VP9 i H.264** — odaberite kodek ili dopustite profilu da preferira jedan",
  can_quality_4: "**Surround i Dolby** audio zapisi ondje gdje ih web-mjesto nudi",
  can_quality_5: "**Više jezika zvuka** na jednom videozapisu, odabranih po preuzimanju",
  can_quality_6: "**Samo audio**, zadržan kakav jest ili pretvoren u MP3, M4A, Opus, WAV ili FLAC",
  can_pick_h3: "Odabir onoga što uzimate",
  can_pick_summary: "• Pojedinačni videozapisi, miksevi, popisi za reprodukciju, kanali i prijenosi uživo<br/>• Odaberite raspone (npr. `1–10`), poglavlja, rezove točne u kadar ili određene zapise<br/>• **Dodijelite različite profile po stavci popisa za reprodukciju**<br/>• **SponsorBlock** — označite kao poglavlja ili izrežite 7 kategorija segmenata<br/>• Ugradite poglavlja, metapodatke, naslovnice i `.m3u` popise za reprodukciju",
  can_pick_1: "**Dio videozapisa** — povucite raspon ili odaberite poglavlja, s točnim rezom kad vam treba točnost u kadar",
  can_pick_2: "**Popisi za reprodukciju i kanali** — sve, prvih N ili one koje označite",
  can_pick_3: "**Titlovi** na bilo kojem jeziku koji web-mjesto ima, ugrađeni ili pokraj datoteke, uz automatske titlove kad nema drugih",
  can_pick_4: "**SponsorBlock** segmenti označeni kao poglavlja ili izrezani",
  can_pick_5: "**Sličice, poglavlja i metapodaci** zapisani u datoteku",
  can_where_h3: "Kamo sve ide",
  can_where_summary: "• Globalno odredište ili zamjene mapa po profilu<br/>• Automatske podmape profila i popisa za reprodukciju s `.m3u` popisima<br/>• **14 tokena naziva datoteke** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• Upotrijebite `/` u predlošcima za automatsko razvrstavanje u ugniježđene mape<br/>• Nježan tempo zahtjeva i ograničenja brzine za sprječavanje ograničenja veze",
  can_where_1: "Mapa po profilu ili jedna mapa za sve",
  can_where_2: "Nazivi datoteka iz predloška — naslov, autor, datum, razlučivost, indeks",
  can_where_3: "Popisi za reprodukciju spremljeni kao mape, s datotekom `.m3u` pokraj njih",
  can_where_4: "Više preuzimanja odjednom, uz ograničenje brzine ako ga želite",
  sites_h2: "Web-mjesta",
  sites_line: "Creelbox preuzima s **YouTubea** i **više od 2000 drugih web-mjesta za video, zvuk i emitiranje** — uključujući Vimeo, Twitch, SoundCloud, Bandcamp, Reddit, Dailymotion i PeerTube. Pokreću ga mehanizmi `yt-dlp` i `FFmpeg` kojima se upravlja tijekom rada i koji se automatski ažuriraju unutar aplikacije bez ikakvog postavljanja putem naredbenog retka.",
  dl_h2: "Instalacija",
  dl_requirements: "**Zahtjevi:** Windows 10/11 (x64) · macOS 13+ (Apple Silicon i Intel) · Linux x86_64 (AppImage, Flatpak ili tar.gz) · Android 8.0+ (64-bitni APK) — nisu potrebni Python, FFmpeg ni alati naredbenog retka.",
  dl_oneline_note: "Skripta za instalaciju na Linuxu instalira `x86_64` izdanje u `~/.local/bin` i upozorava ako `~/.local/bin` još nije u Vašem PATH-u.",
  dl_platform_col: "Platforma",
  dl_format_col: "Preuzimanje",
  dl_notes_col: "Napomene",
  dl_win_package_note: "Standardni NSIS instalacijski program (`Setup.exe`), prijenosna verzija (`.exe`, dijeli `%APPDATA%\\creelbox`) ili Scoop (`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`).",
  dl_mac_package_note: "Povucite u `Applications` (Apple Silicon i Intel) ili instalirajte putem Homebrew caska.",
  dl_linux_package_note: "`x86_64` AppImage (`chmod +x`), Flatpak paket ili prijenosna `.tar.gz` arhiva.",
  dl_android_package_note: "64-bitni APK-ovi za Android 8.0+ (`arm64-v8a`, `x86_64` ili 64-bitni `universal`) s ugrađenim ažuriranjem u aplikaciji; 32-bitni Android nije podržan.",
  dl_cli_summary: "Naredbe za Homebrew i jednoredni instalacijski program u ljusci",
  dl_grab: "Preuzmite najnovije izdanje",
  dl_win_first_h3: "Windows: prvo pokretanje",
  dl_win_smartscreen_intro: "Creelbox još nema digitalni potpis koda pa će vas Windows SmartScreen prvi put upozoriti. Odaberite **Više informacija**, zatim **Svejedno pokreni**. Kontrolni zbrojevi objavljeni uz svako izdanje omogućuju vam provjeru datoteke prije pokretanja.",
  dl_macos_first_h3: "macOS: prvo pokretanje",
  dl_macos_first: "Homebrew cask to rješava umjesto Vas. Ako ste izravno preuzeli `.dmg`, macOS će blokirati prvo pokretanje; otvorite **Postavke sustava → Privatnost i sigurnost** i odaberite **Ipak otvori**, ili uklonite oznaku karantene:",
  dl_linux_first_h3: "Linux: prvo pokretanje",
  dl_linux_first: "AppImage zahtijeva dopuštenje za izvršavanje (`chmod +x`). Izdanja Flatpak i tar.gz pokreću se takva kakva jesu. Na Waylandu Creelbox koristi portal za dijaloške okvire datoteka i globalne prečace (po potrebi potvrdite ili povežite prečac u postavkama tipkovničkih prečaca radne površine); dešifriranje kolačića preglednika koristi Secret Service radne površine (`org.freedesktop.secrets`). Ako se prozor otvori prazan zbog problema s upravljačkim programom za GPU, u mapi korisničkih podataka izradite `argv.json` sa sadržajem `{\"disable-hardware-acceleration\": true}` i ponovno pokrenite aplikaciju.",
  shot_smartscreen_more_alt: "Windows SmartScreen s istaknutom opcijom Više informacija",
  shot_smartscreen_run_alt: "Windows SmartScreen s istaknutim gumbom Svejedno pokreni",
  privacy_h2: "Privatnost",
  privacy_tip_title: "Dizajniran za lokalni rad.",
  privacy_tip_body: "Creelbox nema korisničkih računa, oglasa ni praćenja. Vaša preuzimanja, profili i sesije preglednika Istraži ostaju isključivo na vašem računalu.",
  privacy_1: "**Ništa ne odlazi bez dopuštenja.** Jedini promet koji Creelbox zadano stvara jest prema web-mjestima na koja ga usmjerite, prema GitHubu za vlastita ažuriranja i alate `yt-dlp` / `FFmpeg` u vremenu izvođenja te jedan zahtjev prema YouTubeu pri pokretanju radi pripreme tokena sesije.",
  privacy_2: "**Neobavezni anonimni signal aktivnosti (isključen prema zadanom):** Ako je uključen pod *Postavke → Ponašanje*, šalje dnevni ping samo s verzijom aplikacije, kanalom instalacije, OS-om, jezikom, državom i stanjem postavljanja mehanizma — **nikad ID-ove, URL-ove, naslove videozapisa ili nazive datoteka**.",
  privacy_3: "**Prijave ostaju odvojene.** Sesije u pregledniku Istraži nalaze se u izoliranom profilu preglednika na disku; kad preuzimate s web-mjesta na kojem ste prijavljeni, kolačići se čitaju i kopiraju na ovom računalu, šalju se samo web-mjestu s kojeg se preuzima i nikad se ne šalju aplikaciji Creelbox.",
  privacy_4: "**Vaša su biblioteka obične datoteke.** Postavke, stanje reda, prijave u pregledniku Istraži i preuzeti alati nalaze se u mapi korisničkih podataka (`%APPDATA%\\creelbox` na sustavu Windows, uključujući prijenosnu verziju i Scoop, `~/Library/Application Support/creelbox` na sustavu macOS, `${XDG_CONFIG_HOME:-~/.config}/creelbox` na sustavu Linux i `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox` na sustavu Flatpak); deinstalacija ostavlja tu mapu netaknutom osim ako je ne odlučite izbrisati. *Spremi datoteku s dijagnostikom* uklanja Vaše korisničko ime i put operacijskog sustava prije pakiranja zapisa.",
  privacy_warn_title: "Napomena o računu pri korištenju kolačića / prijave u Istraži:",
  privacy_warn_body: "Web-mjesta poput YouTubea mogu označiti — a katkad i ograničiti — račune čije kolačiće koriste alati za preuzimanje. Ako se prijavljujete u kartici Istraži radi privatnih videozapisa ili videozapisa s dobnim ograničenjem, kad god je moguće koristite sporedni račun.",
  faq_h2: "Pitanja",
  faq_q1: "Moram li sam instalirati yt-dlp ili FFmpeg?",
  faq_a1: "Ne. Creelbox preuzima oba pri prvom pokretanju i sam održava yt-dlp ažurnim. FFmpeg se instalira jednom i zadržava nakon ažuriranja.",
  faq_q2: "Zašto preglednik unutar programa za preuzimanje?",
  faq_a2: "Zato što neki videozapisi postoje samo za račun koji ih može vidjeti, a i pronalaženje videozapisa lakše je od kopiranja njegove adrese. Prijava unutar kartice Istraži znači da Creelbox može dohvatiti vaše privatne videozapise te popise Gledaj poslije i Videozapisi koji su vam se svidjeli bez izvoza datoteke s kolačićima.",
  faq_q3: "Je li drugi račun dobra ideja?",
  faq_a3: "Za YouTube, jest. Intenzivno preuzimanje s jednog računa može privući pozornost na njega. Creelbox zbog toga pri prvoj upotrebi predlaže sporedni račun, a izbor je vaš.",
  faq_q4: "Hoće li prestati raditi kad se web-mjesto promijeni?",
  faq_a4: "Ponekad, nakratko. yt-dlp je taj koji se prilagođava, a Creelbox ga automatski održava ažurnim pa se većina kvarova riješi sama od sebe bez ažuriranja aplikacije.",
  faq_q5: "Zašto se „Najbolja slika” (AV1 / VP9) ponekad ne reproducira u QuickTimeu ili na starijim televizorima?",
  faq_a5: "AV1 i VP9 pružaju najoštriju kvalitetu pri najmanjoj veličini datoteke i besprijekorno se reproduciraju u VLC-u, mpv-u i modernim preglednicima. Za zajamčenu kompatibilnost na starijim televizorima, u QuickTimeu ili uređivačima videozapisa odaberite bilo koji profil **Smart TV (MP4 · H.264)**.",
  faq_q6: "Mogu li preuzeti samo zvuk ili izbjeći ograničenja brzine na velikim popisima za reprodukciju?",
  faq_a6: "Da — izdvojite zvuk kakav jest ili ga pretvorite u MP3, M4A, Opus, WAV ili FLAC s ugrađenom naslovnicom i oznakama. Za velike popise za reprodukciju držite **Nježna preuzimanja** na *Uravnoteženo* ili *Oprezno* pod *Postavke → Mreža* i zadržite *Istodobna preuzimanja* na niskoj vrijednosti (1–2).",
  faq_q7: "Koliko jezika aplikacija govori?",
  faq_a7: "Sučelje je prevedeno na {{LANG_COUNT}} jezika i prema zadanom prati jezik vašeg sustava.",
  faq_q8: "Je li ovo legalno?",
  faq_a8: "Preuzimanje nečega što imate pravo imati jest. Preuzimanje nečega što nemate pravo imati nije, i nijedan alat to ne mijenja. Pogledajte uvjete u nastavku.",
  trouble_h2: "Kad nešto pođe po zlu",
  trouble_intro: "1. **Pregledajte zapisnik retka:** Na zaslonu *Preuzimanja* odaberite neuspjelu stavku i otvorite karticu **Zapisnici** u desnom inspektoru da biste vidjeli točnu poruku mehanizma.\n2. **Spremite datoteku s dijagnostikom:** Idite na *Postavke → Ponašanje → Spremi datoteku s dijagnostikom* kako biste zapakirali verzije i nedavne zapisnike bez putanje vaše korisničke mape.\n3. **Otvorite prijavu problema:** Priložite taj paket na [GitHub Issues](https://github.com/MFayizE/creelbox/issues) kako bismo ga mogli brzo reproducirati i ispraviti.",
  trouble_terminal_summary: "Pokretanje iz terminala za detaljne zapisnike pokretanja (<code>--enable-logging --v=1</code>)",
  trouble_logs_note: "Priložite generiranu datoteku ili ispis iz terminala svojoj prijavi problema.",
  tech_h2: "Ispod haube",
  tech_content: TECH_CONTENT,
  contrib_h2: "Doprinos projektu",
  contrib_line: "Prijave grešaka, prijevodi ({{LANG_COUNT}} jezika), dorade sučelja i pull zahtjevi su dobrodošli. Pročitajte [`CONTRIBUTING.md`](CONTRIBUTING.md) za konvencionalne commitove, fragmente dnevnika promjena, pravila za PR-ove samo na engleskom i obavezne provjere, te [`AGENTS.md`](AGENTS.md) za arhitekturu koda.",
  tos_h2: "Uvjeti korištenja i licencija",
  tos_note: "Creelbox je višenamjenski alat za stolna računala za osobnu upotrebu. Što njime preuzimate i imate li na to pravo, pitanje je na koje sami odgovarate — uključujući uvjete web-mjesta i zakone o autorskim pravima ondje gdje živite. Nemojte ga koristiti za kopiranje ili distribuciju djela na koja nemate pravo; autori ne prihvaćaju nikakvu odgovornost za zlouporabu.",
  license_h2: "Licencija",
  license_note: "Objavljeno pod licencijom [**GNU General Public License v3.0 or later (GPLv3)**](LICENSE) — besplatno, otvorenog koda i vaše zauvijek. Creelbox je započeo kao fork projekta [Arroxy](https://github.com/Arroxy/Arroxy) autora [Antonija Orionusa](https://github.com/antonio-orionus), čije obavijesti o autorskim pravima ostaju u datotekama `LICENSE` i `THIRD_PARTY_NOTICES.txt` kako ta licencija zahtijeva; Creelbox nije taj projekt, ne nosi nijedno njegovo brendiranje te ga njegov autor niti podržava niti održava. Greške iz ovog projekta pripadaju u [ovaj repozitorij](https://github.com/MFayizE/creelbox/issues).",
  back_to_top: "↑ Natrag na vrh",
  footer_credit: "GPLv3 · Izradio <a href=\"https://github.com/MFayizE\">@MFayizE</a>",
};
