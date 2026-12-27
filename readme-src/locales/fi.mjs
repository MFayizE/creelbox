const TECH_CONTENT = `<details>
<summary><strong>Pino</strong></summary>

- **Electron** — alustariippumaton työpöytäkuori
- **React 19** + **TypeScript** — käyttöliittymä
- **Tailwind CSS v4** — tyylit
- **Zustand** — tilanhallinta
- **yt-dlp** + **ffmpeg** — lataus- ja yhdistysmoottori (haetaan ajon aikana: yt-dlp pidetään ajan tasalla, ffmpeg/ffprobe asennetaan kerran ja säilytetään päivitysten yli)
- **Vite** + **electron-vite** — koontityökalut
- **Vitest** + **Playwright** — yksikkö- ja päästä päähän -testit

</details>

<details>
<summary><strong>Edellytykset &amp; alustan asennus — Kaikki alustat, Windows, macOS &amp; Linux</strong></summary>

### Kaikki alustat

| Työkalu | Versio | Asennus |
| --- | --- | --- |
| Git | mikä tahansa | [git-scm.com](https://git-scm.com) |
| Node.js | 24.21.0 | \`mise install\` tai \`.node-version\` |
| Bun | 1.4.2 | \`mise install\` tai \`package.json\` \`packageManager\` |

Suositus: asenna \`mise\` ja suorita \`mise install\` checkoutissa. Ilman misea aktivoi Node.js tiedostosta \`.node-version\` ja Bun tiedostosta \`package.json\` ennen komentoa \`bun run bootstrap\`.

### Windows

\`\`\`powershell
powershell -c "irm bun.sh/install.ps1 | iex"
\`\`\`

Visual Studio Build Tools (Desktop development with C++) ja Python saattavat olla tarpeen natiivikäännöksille.

### macOS

\`\`\`bash
brew install mise
xcode-select --install
\`\`\`

Kloonauksen jälkeen suorita \`mise trust && mise install\` checkoutissa. Jos komentotulkkisi käyttää jo \`fnm\`-, \`nvm\`- tai Homebrew-Bunia, aktivoi mise tiedostossa \`~/.zshrc\`, jotta Creelbox saa Node.js 24.21.0:n ja Bun 1.4.2:n:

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

### Kloonaa &amp; suorita

\`\`\`bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
\`\`\`

### Käännä &amp; paketoi

\`\`\`bash
bun run build        # tyyppitarkistus + kääntäminen
bun run dist         # paketointi nykyiselle käyttöjärjestelmälle
bun run dist:win     # paketointi Windows-kohteille tuetulla isäntäkoneella
\`\`\`

> \`bun run bootstrap\` asentaa riippuvuudet, koostaa Electron-natiivimoduulit uudelleen, tarkistaa Electronin, valmistelee upotetun ffmpeg/ffprobe-työkalun kehitystä varten ja asentaa Playwright Chromiumin. Julkaisuversiot hakevat yt-dlp:n, ffmpegin ja ffproben puhtaasti ajon aikana sovelluksen tietokansiossa — mikään niistä ei sisälly asennusohjelmaan.`;

export const fi = {
  icon_alt: "Creelbox-kuvake",
  hero_image_alt: "Creelbox: URL-näkymä, jossa linkki on valmiina ladattavaksi, sisäänrakennetun selaimen vieressä.",
  hero_banner_line1: "Liitä linkki,",
  hero_banner_line2: "tai selaa vain.",
  title: "**Yleiskäyttöinen sovellus videoiden lataamiseen** YouTubesta ja yli 2000 muulta sivustolta — mukana aito sisäänrakennettu selain.<br />Ilmainen, avoimen lähdekoodin sovellus, joka on sinun käytettävissäsi **Windowsilla, macOS:llä, Linuxilla ja Androidilla**.",
  tagline: "Ei mainoksia. Ei tilejä. Ei lisämyyntiä. Mikään muu kuin itse lataus ei poistu koneeltasi.",
  read_in_label: "Lue kielellä:",
  read_in_summary: "Lue tämä README {{LANG_COUNT}} kielellä",
  badge_release_alt: "Julkaisu",
  badge_build_alt: "Koonti",
  badge_website_alt: "Verkkosivusto",
  badge_platforms_alt: "Alustat",
  badge_license_alt: "Lisenssi",
  badge_i18n_alt: "Kielet",
    cta_website: "Verkkosivusto",
cta_latest: "↓ Asenna Creelbox",
  cta_screens: "Tutustu näyttöihin",
  cta_source: "Käännä lähdekoodista",
  cta_issue: "Ilmoita ongelmasta",
  last_updated: "Päivitetty viimeksi: {{LAST_UPDATED}}.",
  toc_heading: "Sisältö",
  nav_start: "3 tapaa ladata",
  nav_screens: "4 näyttöä",
  nav_can: "Mitä se lataa",
  nav_sites: "Yli 2000 sivustoa",
  nav_install: "Asennus",
  nav_privacy: "Yksityisyys",
  nav_faq: "UKK",
  nav_tech: "Tekniikka",
  start_h2: "Kolme tapaa aloittaa lataus",
  start_paste_h3: "Liitä linkki",
  start_paste: "Kopioi osoite mistä tahansa, niin Creelbox odottaa sitä, kun palaat sovellukseen. Yhdellä napsautuksella lähetät sen suoraan jonoon aktiivisella profiilillasi; toisella napsautuksella avaat vaiheittaisen muodonvalitsimen.",
  start_browse_h3: "Selaa kohteeseen",
  start_browse: "**Tutki** on aito monivälilehtinen selain, joka on sisäänrakennettu sovellukseen. Etsi video tavalliseen tapaan, napsauta **Lataa**, napsauta mitä tahansa linkkiä hiiren kakkospainikkeella tai poimi useita striimejä sivun tunnistimen avulla.",
  start_hotkey_h3: "Käytä pikanäppäintä",
  start_hotkey: "Paina yleistä pikanäppäintä (`Ctrl+Shift+D` / `Cmd+Shift+D`) mistä tahansa sovelluksesta lisätäksesi leikepöydällä olevan linkin jonoon vaihtamatta ikkunaa, jolloin lataukset alkavat samalla kun jatkat lukemista.",
  screens_h2: "Neljä näyttöä",
  screen_url_h3: "URL",
  screen_url_subtitle: "Yksittäiset linkit ja erät",
  screen_url: "Liitä yksi linkki, niin Creelbox lukee, mitä siellä todella on — yksittäinen video, soittolista, kanava tai suora lähetys — ja tarjoaa sopivat vaihtoehdot. Liitä useita linkkejä kerralla, niin kaksoiskappaleet poistetaan automaattisesti.",
  screen_explore_h3: "Tutki",
  screen_explore_subtitle: "Sisäänrakennettu live-selain",
  screen_explore: "Aito selain live-välilehdillä: poistu välilehdeltä ja palaa löytääksesi sen edelleen vieritettynä ja toistettavana. Kirjaudu täällä kerran hakeaksesi yksityisiä tai jäsenille tarkoitettuja videoita ilman evästetiedoston vientiä, lisäksi sivun striimitunnistin.",
  screen_downloads_h3: "Lataukset",
  screen_downloads_subtitle: "Jono ja tarkastin",
  screen_downloads: "Kaikki käynnissä olevat ja valmiit lataukset lajiteltavana/haettavana taulukkona tai tilavina kortteina. Suodata tilan, tyypin tai sivuston mukaan; käsittele valittuja rivejä erissä; tarkasta kirjoitetut tiedostot, polut ja raakalokit sivupaneelista.",
  screen_profiles_h3: "Profiilit",
  screen_profiles_subtitle: "Tallennetut latausreseptit",
  screen_profiles: "Profiili on tallennettu vastaus kysymykseen <em>\"miten tämä tulisi ladata?\"</em> — tarkkuus, koodekki, tekstitykset, SponsorBlock, kansio ja tiedostonimi. Kiinnitä enintään 5 profiilia URL-pikapalkkiin tai määritä ne soittolistakohtaisesti.",
  more_screenshots_summary: "Lisää kuvakaappauksia — URL-erät, profiilieditori, Tutki-kirjautuminen, 8K HDR, leikkaus ja teemat",
  shot_bulk_cap: "URL-erien rivit",
  shot_editor_cap: "Profiilieditori ja tiedostonimen tunnisteet",
  shot_explore_cap: "Tutki-kirjautumisen turvallisuusohjeet",
  shot_8k_cap: "8K HDR ja koodekin valinta",
  shot_audio_cap: "Monikieliset ääniraidat",
  shot_part_cap: "Alueen liukusäädin ja lukukappaleet",
  shot_per_item_cap: "Soittolistakohtaiset profiilin ohitukset",
  shot_themes_cap: "Tummat ja vaaleat teemat",
  android_h2: "Creelbox Androidille",
  android_intro: "Natiivi mobiilikokemus **Android 8.0+:lle (64-bittinen: `arm64-v8a`, `x86_64`)** — rakennettu Capacitorilla, upotettu `yt-dlp` + QuickJS-ng, häviötön laitteessa tapahtuva `MediaMuxer` HD-yhdistäminen, jakovalikon vastaanotto (`Share → Creelbox`), sisäänrakennettu mainokseton Tutki-selain reaaliaikaisella sivulinkkien tunnistuksella, SAF-tallennuskansion valitsin ja taustalla toimivat etualan palvelun lataukset. 32-bittisiä Android-laitteita ei tueta.",
  android_shot_pull: "Lataus ja pikaprofiilit",
  android_shot_explore: "Tutki ja reaaliaikainen tunnistus",
  android_shot_downloads: "Lataukset ja reaaliaikainen edistyminen",
  android_shot_profiles: "Omat profiilit",
  can_h2: "Mitä se voi hakea",
  can_quality_h3: "Kuva ja ääni",
  can_quality_summary: "• Jopa **8K (4320p) / 4K HDR10** 60 fps tai kompakti 480p–720p<br/>• **Best picture (AV1 · VP9)** tai **Smart TV (MP4 · H.264)**<br/>• Ohittaa YouTuben **AI-skaalatut** striimit oletuksena<br/>• Yhteensopiva stereo-, **Surround / Dolby** -ääni ja monikieliset raidat<br/>• **Audio only** (säilytetään sellaisenaan tai MP3, M4A, Opus, WAV, FLAC) ja vain tekstitykset",
  can_quality_1: "Jopa **8K (4320p)**, 4K UHD, 1440p, 1080p, 720p ja alemmat",
  can_quality_2: "**60 fps ja HDR10** säilytetään sellaisenaan, ei koskaan litistetä",
  can_quality_3: "**AV1, VP9 ja H.264** — valitse koodekki tai anna profiilin suosia jotakin",
  can_quality_4: "**Surround- ja Dolby**-ääniraidat, jos sivusto tarjoaa niitä",
  can_quality_5: "**Useita äänikieliä** yhdessä videossa, valittavissa latauskohtaisesti",
  can_quality_6: "**Audio only**, säilytetään sellaisenaan tai muunnettuna MP3-, M4A-, Opus-, WAV- tai FLAC-muotoon",
  can_pick_h3: "Valitseminen",
  can_pick_summary: "• Yksittäiset videot, Mixit, soittolistat, kanavat ja suorat lähetykset<br/>• Valitse alueet (esim. `1–10`), luvut, kehyskohtaiset leikkaukset tai tietyt raidat<br/>• **Määritä eri profiilit soittolistakohtaisesti**<br/>• **SponsorBlock** — merkitse luvuiksi tai leikkaa 7 segmenttiluokkaa<br/>• Upota luvut, metatiedot, kansikuva ja `.m3u`-soittolistat",
  can_pick_1: "**Osa videosta** — vedä alue tai valitse luvut, tarkalla leikkauksella kun tarvitset tietyn kehyksen",
  can_pick_2: "**Soittolistat ja kanavat** — kaikki, ensimmäiset N tai valitsemasi kohteet",
  can_pick_3: "**Tekstitykset** millä tahansa sivuston kielellä, upotettuna tai tiedoston vieressä, automaattisilla tekstityksillä kun muuta ei ole",
  can_pick_4: "**SponsorBlock**-segmentit merkittynä luvuiksi tai leikattuna pois",
  can_pick_5: "**Pikkukuvat, luvut ja metatiedot** kirjoitettuna tiedostoon",
  can_where_h3: "Minne se menee",
  can_where_summary: "• Yleinen kohde tai profiilikohtaiset kansion ohitukset<br/>• Automaattiset profiili- ja soittolistakansiot `.m3u`-listoilla<br/>• **14 tiedostonimen tunnisteet** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• Käytä `/`-merkkiä malleissa automaattiseen lajitteluun sisäkkäisiin kansioihin<br/>• Hellävarainen pyyntöjen tahdistus ja nopeusrajoitukset nopeusrajoitusten estämiseksi",
  can_where_1: "Kansio profiilia kohden tai yksi kaikille",
  can_where_2: "Tiedostonimet mallista — otsikko, lataaja, päivämäärä, tarkkuus, indeksi",
  can_where_3: "Soittolistat kansioina, `.m3u`-tiedosto vieressä",
  can_where_4: "Useita latauksia kerralla, halutessasi nopeusrajoituksella",
  sites_h2: "Sivustot",
  sites_line: "Creelbox lataa **YouTubesta** ja **yli 2000 muulta video-, ääni- ja lähetyssivustolta** — mukaan lukien Vimeo, Twitch, SoundCloud, Bandcamp, Reddit, Dailymotion ja PeerTube. Käyttää ajonaikaisesti hallittuja `yt-dlp`- ja `FFmpeg`-moottoreita, jotka päivittyvät automaattisesti sovelluksen sisällä ilman komentoriviasennuksia.",
  dl_h2: "Asennus",
  dl_requirements: "**Vaatimukset:** Windows 10/11 (x64) · macOS 13+ (Apple Silicon & Intel) · Linux x86_64 (AppImage, Flatpak tai tar.gz) · Android 8.0+ (64-bittinen APK) — Pythonia, FFmpegiä tai komentorivityökaluja ei tarvita.",
  dl_oneline_note: "Linux-asennuskomentosarja asentaa `x86_64`-version kansioon `~/.local/bin` ja varoittaa, jos `~/.local/bin` ei vielä ole PATH-muuttujassasi.",
  dl_platform_col: "Alusta",
  dl_format_col: "Lataus",
  dl_notes_col: "Huomautukset",
  dl_win_package_note: "Tavallinen NSIS-asennusohjelma (`Setup.exe`), siirrettävä versio (`.exe`, jakaa kansion `%APPDATA%\\creelbox`) tai Scoop (`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`).",
  dl_mac_package_note: "Vedä `Applications`-kansioon (Apple Silicon & Intel) tai asenna Homebrew caskilla.",
  dl_linux_package_note: "`x86_64` AppImage (`chmod +x`), Flatpak-paketti tai siirrettävä `.tar.gz`-arkisto.",
  dl_android_package_note: "Android 8.0+ 64-bittiset APK:t (`arm64-v8a`, `x86_64` tai 64-bittinen `universal`) sovelluksen sisäisellä päivityksellä; 32-bittistä Androidia ei tueta.",
  dl_cli_summary: "Homebrew- ja yhden rivin komentoriviasennus",
  dl_grab: "Hae uusin julkaisu",
  dl_win_first_h3: "Windows: ensimmäinen käynnistys",
  dl_win_smartscreen_intro: "Creelboxia ei ole vielä allekirjoitettu, joten Windows SmartScreen varoittaa ensimmäisellä kerralla. Valitse **Lisätietoja** ja sitten **Suorita silti**. Jokaisen julkaisun mukana julkaistut tarkistussummat mahdollistavat tiedoston varmentamisen ennen suorittamista.",
  dl_macos_first_h3: "macOS: ensimmäinen käynnistys",
  dl_macos_first: "Homebrew-cask hoitaa tämän puolestasi. Jos latasit `.dmg`-tiedoston suoraan, macOS estää ensimmäisen käynnistyksen; avaa **Järjestelmäasetukset → Tietosuoja ja suojaus** ja valitse **Avaa kuitenkin**, tai poista karanteenilippu:",
  dl_linux_first_h3: "Linux: ensimmäinen käynnistys",
  dl_linux_first: "AppImage tarvitsee suoritusoikeuden (`chmod +x`). Flatpak- ja tar.gz-versiot toimivat sellaisenaan. Waylandissa Creelbox käyttää portaalia tiedostovalintaikkunoihin ja järjestelmänlaajuisiin pikanäppäimiin (vahvista tai sido pikanäppäin tarvittaessa työpöytäsi Pikanäppäimet-asetuksissa); selaimen evästeiden salauksen purku käyttää työpöydän Secret Service -palvelua (`org.freedesktop.secrets`). Jos ikkuna aukeaa tyhjänä GPU-ajuriongelman vuoksi, luo käyttäjätietokansioosi tiedosto `argv.json` sisällöllä `{\"disable-hardware-acceleration\": true}` ja käynnistä uudelleen.",
  shot_smartscreen_more_alt: "Windows SmartScreen, Lisätietoja korostettuna",
  shot_smartscreen_run_alt: "Windows SmartScreen, Suorita silti korostettuna",
  privacy_h2: "Tietosuoja",
  privacy_tip_title: "Paikallisuus edellä.",
  privacy_tip_body: "Creelboxilla ei ole käyttäjätilejä, mainoksia tai seurantaa. Latauksesi, profiilisi ja Tutki-selainistuntosi pysyvät tiukasti omalla koneellasi.",
  privacy_1: "**Mitään ei lähde kysymättä.** Ainoa liikenne, jonka Creelbox tekee oletusarvoisesti, suuntautuu antamiisi sivustoihin, GitHubiin omien päivitystensä ja ajonaikaisten `yt-dlp`- / `FFmpeg`-työkalujen hakemiseksi sekä käynnistyksessä yhteen YouTube-pyyntöön istuntotunnusten valmistelemiseksi.",
  privacy_2: "**Valinnainen anonyymi syke (oletuksena pois päältä):** Jos käytössä kohdassa *Asetukset → Käyttäytyminen*, lähettää päivittäisen pingin, joka sisältää vain sovellusversion, asennuskanavan, käyttöjärjestelmän, kielen, maan ja moottorin asennuksen tilan — **ei koskaan tunnisteita, URL-osoitteita, videoiden otsikoita tai tiedostonimiä**.",
  privacy_3: "**Kirjautumiset pysyvät erillään.** Tutki-istunnot tallennetaan levylle eristettyyn selainprofiiliin; kun lataat sivustolta, johon olet kirjautunut, evästeet luetaan ja kopioidaan tällä tietokoneella, lähetetään vain ladattavalle sivustolle eikä koskaan Creelboxille.",
  privacy_4: "**Kirjastosi on tavallisia tiedostoja.** Asetukset, jonon tila, Tutki-kirjautumiset ja ladatut työkalut ovat käyttäjätietokansiossasi (`%APPDATA%\\creelbox` Windowsissa, mukaan lukien siirrettävä versio ja Scoop, `~/Library/Application Support/creelbox` macOS:ssä, `${XDG_CONFIG_HOME:-~/.config}/creelbox` Linuxissa ja `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox` Flatpakissa); asennuksen poisto jättää tämän kansion rauhaan, ellet itse valitse sen poistamista. *Tallenna diagnostiikkatiedosto* poistaa käyttöjärjestelmän käyttäjänimesi ja polun ennen lokien pakkaamista.",
  privacy_warn_title: "Tilihuomautus evästeitä / Tutki-kirjautumista käytettäessä:",
  privacy_warn_body: "Sivustot, kuten YouTube, voivat merkitä — ja joskus rajoittaa — tilejä, joiden evästeitä lataustyökalut käyttävät. Jos kirjaudut sisään Tutki-osiossa yksityisiä tai ikärajoitettuja videoita varten, käytä mahdollisuuksien mukaan toissijaista tiliä.",
  faq_h2: "Kysymyksiä",
  faq_q1: "Pitääkö minun asentaa yt-dlp tai FFmpeg itse?",
  faq_a1: "Ei. Creelbox hakee molemmat ensimmäisellä käynnistyksellä ja pitää yt-dlp:n ajan tasalla itsestään. FFmpeg asennetaan kerran ja se säilyy päivitysten yli.",
  faq_q2: "Miksi latausohjelmassa on selain?",
  faq_a2: "Koska jotkin videot ovat nähtävissä vain kirjautuneena, ja koska videon löytäminen on helpompaa kuin sen osoitteen kopioiminen. Tutki-osiossa kirjautuminen tarkoittaa, että Creelbox voi hakea omat yksityiset videosi, Katso myöhemmin- ja Tykätyt-listasi ilman evästetiedoston vientiä.",
  faq_q3: "Onko toissijainen tili hyvä idea?",
  faq_a3: "YouTuben kohdalla kyllä. Raskas lataaminen yhdeltä tililtä voi herättää huomiota. Creelbox ehdottaa toissijaista tiliä ensimmäisellä käyttökerralla tästä syystä, ja valinta on sinun.",
  faq_q4: "Rikkoutuuko se, kun sivusto muuttuu?",
  faq_a4: "Joskus, hetkellisesti. yt-dlp on se, joka mukautuu, ja Creelbox pitää sen automaattisesti ajan tasalla, joten useimmat rikkoutumiset korjaantuvat itsestään ilman sovelluspäivitystä.",
  faq_q5: "Miksi \"Best picture\" (AV1 / VP9) ei joskus toistu QuickTimessa tai vanhemmissa televisioissa?",
  faq_a5: "AV1 ja VP9 tarjoavat terävimmän laadun pienimmällä tiedostokoolla ja toistuvat puhtaasti VLC:ssä, mpv:ssä ja nykyaikaisissa selaimissa. Taatun yhteensopivuuden varmistamiseksi vanhemmissa televisioissa, QuickTimessa tai videoeditoreissa valitse mikä tahansa **Smart TV (MP4 · H.264)** -profiili.",
  faq_q6: "Voinko poimia vain äänen tai välttää nopeusrajoituksia suurilla soittolistoilla?",
  faq_a6: "Kyllä — pura ääni sellaisenaan tai muunna MP3-, M4A-, Opus-, WAV- tai FLAC-muotoon kansikuvalla ja upotetuilla tunnisteilla. Suurille soittolistoille pidä **Hellävaraiset lataukset** asetuksessa *Tasapainoinen* tai *Varovainen* kohdassa *Asetukset → Verkko* ja pidä *Latauksia kerralla* pienenä (1–2).",
  faq_q7: "Kuinka monta kieltä sovellus puhuu?",
  faq_a7: "Käyttöliittymä on käännetty {{LANG_COUNT}} kielelle ja se seuraa järjestelmäsi asetuksia oletuksena.",
  faq_q8: "Onko tämä laillista?",
  faq_a8: "Sellaisen lataaminen, johon sinulla on oikeus, on laillista. Sellaisen lataaminen, johon sinulla ei ole oikeutta, ei ole, eikä mikään työkalu muuta sitä. Katso ehdot alta.",
  trouble_h2: "Kun jokin menee pieleen",
  trouble_intro: "1. **Tarkasta rivin loki:** Valitse *Lataukset*-näytöllä epäonnistunut kohde ja avaa oikeanpuoleisen tarkastimen **Lokit**-välilehti nähdäksesi tarkan moottorin viestin.\n2. **Tallenna diagnostiikkatiedosto:** Mene kohtaan *Asetukset → Käyttäytyminen → Tallenna diagnostiikka* niputtaaksesi versiot ja viimeaikaiset lokit ilman käyttäjäpolkuasi.\n3. **Avaa ongelmaraportti:** Liitä kyseinen paketti [GitHub Issues](https://github.com/MFayizE/creelbox/issues) -sivulle, jotta voimme toisintaa ja korjata sen nopeasti.",
  trouble_terminal_summary: "Käynnistä päätteestä nähdäksesi yksityiskohtaiset käynnistyslokit (<code>--enable-logging --v=1</code>)",
  trouble_logs_note: "Liitä luotu tiedosto tai päätteen tuloste ongelmaraporttiisi.",
  tech_h2: "Pellin alla",
  tech_content: TECH_CONTENT,
  contrib_h2: "Osallistuminen",
  contrib_line: "Virheraportit, käännökset ({{LANG_COUNT}} kieltä), käyttöliittymän viimeistely ja pull-pyynnöt ovat tervetulleita. Lue [`CONTRIBUTING.md`](CONTRIBUTING.md) koskien konventionaalisia committeja, muutoslokifragmentteja, vain englanninkielisiä PR-sääntöjä ja vaadittuja tarkistuksia, sekä [`AGENTS.md`](AGENTS.md) koskien koodikannan arkkitehtuuria.",
  tos_h2: "Käyttöehdot &amp; Lisenssi",
  tos_note: "Creelbox on yleiskäyttöinen työpöytätyökalu henkilökohtaiseen käyttöön. Se, mitä lataat sillä ja onko sinulla siihen oikeus, on sinun vastuullasi — mukaan lukien sivustojen ehdot ja asuinpaikkasi tekijänoikeuslainsäädäntö. Älä käytä sitä kopioimaan tai levittämään teoksia, joihin sinulla ei ole oikeutta; tekijät eivät ota vastuuta väärinkäytöstä.",
  license_h2: "Lisenssi",
  license_note: "Julkaistu [**GNU General Public License v3.0 tai uudempi (GPLv3)**](LICENSE) -lisenssillä — ilmainen, avoimen lähdekoodin sovellus, joka on sinun käytettävissäsi. Creelbox alkoi [Antonio Orionuksen](https://github.com/antonio-orionus) [Arroxy](https://github.com/Arroxy/Arroxy)-projektin haarana (fork), jonka tekijänoikeusilmoitukset säilyvät `LICENSE`- ja `THIRD_PARTY_NOTICES.txt`-tiedostoissa kyseisen lisenssin vaatimusten mukaisesti; Creelbox ei ole kyseinen projekti, se ei kanna sen brändäystä, eikä sen tekijä tue tai suosittele sitä. Tämän projektin virheet kuuluvat [tähän arkistoon](https://github.com/MFayizE/creelbox/issues).",
  back_to_top: "↑ Takaisin alkuun",
  footer_credit: "GPLv3 · Tekijä <a href=\"https://github.com/MFayizE\">@MFayizE</a>",
};
