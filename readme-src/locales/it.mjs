const TECH_CONTENT = `<details>
<summary><strong>Stack</strong></summary>

- **Electron** — shell desktop multipiattaforma
- **React 19** + **TypeScript** — interfaccia utente
- **Tailwind CSS v4** — stile
- **Zustand** — gestione dello stato
- **yt-dlp** + **ffmpeg** — motore di download e mux (scaricati in fase di esecuzione: yt-dlp tenuto aggiornato, ffmpeg/ffprobe installati una sola volta e mantenuti tra gli aggiornamenti)
- **Vite** + **electron-vite** — strumenti di compilazione
- **Vitest** + **Playwright** — test unitari ed end-to-end

</details>

<details>
<summary><strong>Prerequisiti e configurazione per piattaforma — Tutte le piattaforme, Windows, macOS e Linux</strong></summary>

### Tutte le piattaforme

| Strumento | Versione | Installazione |
| --- | --- | --- |
| Git | qualsiasi | [git-scm.com](https://git-scm.com) |
| Node.js | 24.21.0 | \`mise install\` o \`.node-version\` |
| Bun | 1.4.2 | \`mise install\` o \`package.json\` \`packageManager\` |

Consigliato: installa \`mise\`, quindi esegui \`mise install\` nel checkout. Senza mise, attiva manualmente Node.js da \`.node-version\` e Bun da \`package.json\` prima di \`bun run bootstrap\`.

### Windows

\`\`\`powershell
powershell -c "irm bun.sh/install.ps1 | iex"
\`\`\`

Visual Studio Build Tools (Desktop development with C++) e Python potrebbero essere necessari per ricompilare i moduli nativi.

### macOS

\`\`\`bash
brew install mise
xcode-select --install
\`\`\`

Dopo la clonazione, esegui \`mise trust && mise install\` nel checkout. Se la shell usa già \`fnm\`, \`nvm\` o Bun tramite Homebrew, attiva mise in \`~/.zshrc\` affinché Creelbox usi Node.js 24.21.0 e Bun 1.4.2:

\`\`\`bash
printf '\\n# mise\\nif command -v mise >/dev/null 2>&1; then\\n  eval "$(mise activate zsh)"\\nfi\\n' >> ~/.zshrc
exec zsh
\`\`\`

### Linux (Ubuntu / Debian)

\`\`\`bash
curl -fsSL https://bun.sh/install | bash

# Dipendenze di compilazione e runtime di Electron
sudo apt install -y build-essential python3 tar libgtk-3-0 libnss3 libasound2t64

# Solo test E2E (Electron richiede un display)
sudo apt install -y xvfb
\`\`\`

</details>

### Clona ed esegui

\`\`\`bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
\`\`\`

### Compila e crea pacchetti

\`\`\`bash
bun run build        # controllo dei tipi + compilazione
bun run dist         # pacchetto per il sistema operativo corrente
bun run dist:win     # pacchetti Windows se eseguito su un host supportato
\`\`\`

> \`bun run bootstrap\` installa le dipendenze, ricompila i moduli nativi di Electron, verifica Electron, prepara ffmpeg/ffprobe integrati per lo sviluppo e installa Playwright Chromium. Le build di release scaricano yt-dlp, ffmpeg e ffprobe in modo pulito in fase di esecuzione nella cartella dati dell'app — nessuno è incluso nell'installer.`;

export const it = {
  icon_alt: "Icona di Creelbox",
  hero_image_alt: "Creelbox: la schermata URL con un link pronto per il download, accanto al browser integrato.",
  hero_banner_line1: "Incolla un link,",
  hero_banner_line2: "o naviga liberamente.",
  title: "**Il downloader video universale** per YouTube e oltre 2.000 altri siti — con un vero browser integrato.<br />Gratuito, open source e tuo per sempre su **Windows, macOS, Linux e Android**.",
  tagline: "Niente pubblicità. Nessun account. Nessuna funzione a pagamento. Nulla lascia il tuo computer, tranne il download stesso.",
  read_in_label: "Leggi in:",
  read_in_summary: "Leggi questo README in {{LANG_COUNT}} lingue",
  badge_release_alt: "Versione",
  badge_build_alt: "Build",
  badge_website_alt: "Sito web",
  badge_platforms_alt: "Piattaforme",
  badge_license_alt: "Licenza",
  badge_i18n_alt: "Lingue",
    cta_website: "Sito web",
cta_latest: "↓ Installa Creelbox",
  cta_screens: "Scopri le schermate",
  cta_source: "Compila dal sorgente",
  cta_issue: "Segnala un problema",
  last_updated: "Ultimo aggiornamento: {{LAST_UPDATED}}.",
  toc_heading: "Indice",
  nav_start: "3 modi per scaricare",
  nav_screens: "Le 4 schermate",
  nav_can: "Cosa scarica",
  nav_sites: "Oltre 2.000 siti",
  nav_install: "Installazione",
  nav_privacy: "Privacy",
  nav_faq: "FAQ",
  nav_tech: "Compilazione",
  start_h2: "Tre modi per avviare un download",
  start_paste_h3: "Incolla un link",
  start_paste: "Copia un indirizzo ovunque e Creelbox lo tiene pronto quando torni all'app. Un clic lo invia direttamente in coda con il tuo profilo attivo; un altro apre il selettore di formato passo dopo passo.",
  start_browse_h3: "Naviga per trovarlo",
  start_browse: "**Esplora** è un vero browser multi-scheda integrato nell'app. Trova un video come fai di solito, fai clic su **Scarica**, fai clic destro su qualsiasi link oppure cattura più flussi tramite il rilevatore della pagina.",
  start_hotkey_h3: "Usa la scorciatoia",
  start_hotkey: "Premi la scorciatoia globale (`Ctrl+Shift+D` / `Cmd+Shift+D`) da qualsiasi app per mettere in coda il link presente negli appunti senza cambiare finestra, così i download partono mentre continui a leggere.",
  screens_h2: "Le quattro schermate",
  screen_url_h3: "URL",
  screen_url_subtitle: "Link singoli e in blocco",
  screen_url: "Incolla un link e Creelbox legge cosa c'è davvero — un singolo video, una playlist, un canale o una diretta — e ti propone le scelte adatte. Incolla più link insieme e i duplicati vengono rimossi automaticamente.",
  screen_explore_h3: "Esplora",
  screen_explore_subtitle: "Browser integrato in tempo reale",
  screen_explore: "Un vero browser con schede attive: cambia scheda e al ritorno la ritrovi allo stesso punto e ancora in riproduzione. Accedi una sola volta qui per scaricare video privati o riservati ai membri senza esportare alcun file di cookie, con in più un rilevatore di flussi per la pagina corrente.",
  screen_downloads_h3: "Download",
  screen_downloads_subtitle: "Coda e ispettore",
  screen_downloads: "Tutto ciò che è in corso o completato, in una tabella ordinabile e ricercabile oppure in schede ampie. Filtra per stato, tipo o sito; agisci in blocco sulle righe selezionate; esamina file creati, percorsi e log grezzi nel pannello laterale.",
  screen_profiles_h3: "Profili",
  screen_profiles_subtitle: "Configurazioni di download salvate",
  screen_profiles: "Un profilo è la risposta salvata a <em>\"come va scaricato questo elemento?\"</em> — risoluzione, codec, sottotitoli, SponsorBlock, cartella e nome del file. Fissane fino a 5 nella barra rapida URL o assegnali per singolo elemento della playlist.",
  more_screenshots_summary: "Altre schermate — URL multipli, Editor profili, Accesso in Esplora, 8K HDR, Taglio e Temi",
  shot_bulk_cap: "Righe di URL multipli",
  shot_editor_cap: "Editor dei profili e token del nome file",
  shot_explore_cap: "Indicazioni di sicurezza per l'accesso in Esplora",
  shot_8k_cap: "8K HDR e selezione del codec",
  shot_audio_cap: "Tracce audio multilingua",
  shot_part_cap: "Selettore d'intervallo e clip dai capitoli",
  shot_per_item_cap: "Profili personalizzati per singolo elemento della playlist",
  shot_themes_cap: "Temi Scuro e Chiaro",
  android_h2: "Creelbox per Android",
  android_intro: "Esperienza mobile nativa per **Android 8.0+ (64 bit: `arm64-v8a`, `x86_64`)** — creata con Capacitor, `yt-dlp` + QuickJS-ng integrati, unione HD `MediaMuxer` senza perdita sul dispositivo, acquisizione dal foglio di condivisione (`Share → Creelbox`), browser integrato Esplora senza pubblicità con rilevamento in tempo reale dei link della pagina, selettore della cartella di salvataggio SAF e download in background tramite servizio in primo piano. I dispositivi Android a 32 bit non sono supportati.",
  android_shot_pull: "Download e profili rapidi",
  android_shot_explore: "Esplora e rilevamento in tempo reale",
  android_shot_downloads: "Download e avanzamento in tempo reale",
  android_shot_profiles: "Profili personalizzati",
  can_h2: "Cosa può scaricare",
  can_quality_h3: "Immagine e audio",
  can_quality_summary: "• Fino a **8K (4320p) / 4K HDR10** a 60 fps oppure compatto a 480p–720p<br/>• **Migliore immagine (AV1 · VP9)** o **Smart TV (MP4 · H.264)**<br/>• Salta per impostazione predefinita i flussi YouTube **ingranditi con IA**<br/>• Stereo compatibile, audio **Surround / Dolby** e tracce multilingua<br/>• **Solo audio** (mantenuto invariato o in MP3, M4A, Opus, WAV, FLAC) e solo sottotitoli",
  can_quality_1: "Fino a **8K (4320p)**, passando per 4K UHD, 1440p, 1080p, 720p e inferiori",
  can_quality_2: "**60 fps e HDR10** mantenuti invariati, mai compressi o appiattiti",
  can_quality_3: "**AV1, VP9 e H.264** — scegli il codec o lascia che lo preferisca un profilo",
  can_quality_4: "Tracce audio **Surround e Dolby** dove il sito le offre",
  can_quality_5: "**Più lingue audio** su un singolo video, scelte per ciascun download",
  can_quality_6: "**Solo audio**, mantenuto invariato o convertito in MP3, M4A, Opus, WAV o FLAC",
  can_pick_h3: "Scegliere cosa scaricare",
  can_pick_summary: "• Video singoli, Mix, playlist, canali e dirette<br/>• Scegli intervalli (es. `1–10`), capitoli, tagli precisi al fotogramma o tracce specifiche<br/>• **Assegna profili diversi per ogni elemento della playlist**<br/>• **SponsorBlock** — contrassegna come capitoli o taglia 7 categorie di segmenti<br/>• Incorpora capitoli, metadati, copertine e genera playlist `.m3u`",
  can_pick_1: "**Parte di un video** — trascina un intervallo o scegli i capitoli, con taglio preciso quando serve il singolo fotogramma",
  can_pick_2: "**Playlist e canali** — tutto, i primi N elementi o solo quelli che spunti",
  can_pick_3: "**Sottotitoli** in qualsiasi lingua disponibile sul sito, incorporati o accanto al file, con sottotitoli automatici quando non c'è altro",
  can_pick_4: "Segmenti **SponsorBlock** contrassegnati come capitoli o tagliati via",
  can_pick_5: "**Miniature, capitoli e metadati** scritti direttamente nel file",
  can_where_h3: "Dove viene salvato",
  can_where_summary: "• Destinazione globale o cartelle personalizzate per profilo<br/>• Sottocartelle automatiche per profilo e playlist con elenchi `.m3u`<br/>• **14 token per il nome file** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• Usa `/` nei modelli per ordinare automaticamente in cartelle annidate<br/>• Cadenza delicata delle richieste e limiti di velocità per evitare blocchi",
  can_where_1: "Una cartella per ogni profilo, o una sola per tutto",
  can_where_2: "Nomi file da un modello — titolo, autore, data, risoluzione, indice",
  can_where_3: "Playlist salvate in cartelle dedicate, con un file `.m3u` accanto",
  can_where_4: "Più download contemporanei, con un limite di velocità se lo desideri",
  sites_h2: "Siti",
  sites_line: "Creelbox scarica da **YouTube** e da **oltre 2.000 altri siti di video, audio e dirette** — inclusi Vimeo, Twitch, SoundCloud, Bandcamp, Reddit, Dailymotion e PeerTube. Basato su `yt-dlp` e `FFmpeg` gestiti in fase di esecuzione, che si aggiornano automaticamente dentro l'app senza alcuna configurazione da riga di comando.",
  dl_h2: "Installazione",
  dl_requirements: "**Requisiti:** Windows 10/11 (x64) · macOS 13+ (Apple Silicon e Intel) · Linux x86_64 (AppImage, Flatpak o tar.gz) · Android 8.0+ (APK 64 bit) — non richiede Python, FFmpeg o strumenti CLI.",
  dl_oneline_note: "Lo script di installazione per Linux installa la build `x86_64` in `~/.local/bin` e ti avvisa se `~/.local/bin` non è ancora nel tuo PATH.",
  dl_platform_col: "Piattaforma",
  dl_format_col: "Download",
  dl_notes_col: "Note",
  dl_win_package_note: "Programma di installazione NSIS standard (`Setup.exe`), Portatile (`.exe`, condivide `%APPDATA%\\creelbox`) o Scoop (`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`).",
  dl_mac_package_note: "Trascina in `Applicazioni` (Apple Silicon e Intel) oppure installa tramite cask Homebrew.",
  dl_linux_package_note: "AppImage `x86_64` (`chmod +x`), pacchetto Flatpak o archivio portatile `.tar.gz`.",
  dl_android_package_note: "APK 64 bit per Android 8.0+ (`arm64-v8a`, `x86_64` o `universal` 64 bit) con aggiornamento integrato nell'app; Android a 32 bit non è supportato.",
  dl_cli_summary: "Comandi di installazione Homebrew e da terminale su una riga",
  dl_grab: "Scarica l'ultima versione",
  dl_win_first_h3: "Windows: primo avvio",
  dl_win_smartscreen_intro: "Creelbox non è ancora firmato digitalmente, quindi Windows SmartScreen mostrerà un avviso al primo avvio. Scegli **Ulteriori informazioni**, poi **Esegui comunque**. I checksum pubblicati con ogni versione ti permettono di verificare il file prima di avviarlo.",
  dl_macos_first_h3: "macOS: primo avvio",
  dl_macos_first: "Il cask Homebrew gestisce tutto automaticamente. Se hai scaricato direttamente il file `.dmg`, macOS bloccherà il primo avvio: apri **Impostazioni di Sistema → Privacy e sicurezza** e scegli **Apri comunque**, oppure rimuovi il flag di quarantena:",
  dl_linux_first_h3: "Linux: primo avvio",
  dl_linux_first: "AppImage richiede il permesso di esecuzione (`chmod +x`). Le build Flatpak e tar.gz funzionano direttamente. Su Wayland, Creelbox usa il portale per le finestre di dialogo dei file e le scorciatoie globali (se necessario, conferma o assegna la scorciatoia nelle impostazioni Scorciatoie da tastiera del desktop); la decifratura dei cookie del browser utilizza il servizio Secret Service del desktop (`org.freedesktop.secrets`). Se la finestra si apre vuota per un problema del driver GPU, crea `argv.json` nella cartella dei dati utente con `{\"disable-hardware-acceleration\": true}` e riavvia.",
  shot_smartscreen_more_alt: "Windows SmartScreen, con Ulteriori informazioni evidenziato",
  shot_smartscreen_run_alt: "Windows SmartScreen, con Esegui comunque evidenziato",
  privacy_h2: "Privacy",
  privacy_tip_title: "Locale fin dalla progettazione.",
  privacy_tip_body: "Creelbox non ha account utente, né pubblicità, né tracciamento. I tuoi download, i profili e le sessioni del browser Esplora restano esclusivamente sul tuo computer.",
  privacy_1: "**Nulla esce senza permesso.** L'unico traffico generato da Creelbox per impostazione predefinita è verso i siti che gli indichi, verso GitHub per i propri aggiornamenti e gli strumenti runtime `yt-dlp` / `FFmpeg`, e una richiesta a YouTube all'avvio per preparare i token di sessione.",
  privacy_2: "**Segnale anonimo facoltativo (disattivato per impostazione predefinita):** se attivato in *Impostazioni → Comportamento*, invia una volta al giorno solo versione dell'app, canale di installazione, sistema operativo, lingua, paese e stato di configurazione del motore — **mai ID, URL, titoli dei video o nomi dei file**.",
  privacy_3: "**Gli accessi restano isolati.** Le sessioni in Esplora risiedono in un profilo del browser isolato su disco; quando scarichi da un sito a cui hai effettuato l'accesso, i cookie vengono letti e copiati su questo computer, inviati solo al sito da cui stai scaricando e mai a Creelbox.",
  privacy_4: "**La tua libreria è composta da semplici file.** Impostazioni, stato della coda, accessi in Esplora e strumenti scaricati risiedono nella cartella dei dati utente (`%APPDATA%\\creelbox` su Windows inclusi Portatile/Scoop, `~/Library/Application Support/creelbox` su macOS, `${XDG_CONFIG_HOME:-~/.config}/creelbox` su Linux e `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox` su Flatpak); la disinstallazione lascia intatta questa cartella a meno che tu non scelga di eliminarla. *Salva file di diagnostica* rimuove il nome utente e il percorso del sistema operativo prima di raccogliere i log.",
  privacy_warn_title: "Avviso sull'account quando usi Cookie / accesso di Esplora:",
  privacy_warn_body: "Siti come YouTube possono segnalare — e talvolta limitare — gli account i cui cookie vengono usati da strumenti di download. Se accedi dentro Esplora per video privati o con limiti di età, usa un account secondario quando possibile.",
  faq_h2: "Domande frequenti",
  faq_q1: "Devo installare yt-dlp o FFmpeg manualmente?",
  faq_a1: "No. Creelbox scarica entrambi al primo avvio e mantiene yt-dlp aggiornato automaticamente. FFmpeg viene installato una sola volta e conservato tra gli aggiornamenti.",
  faq_q2: "Perché un browser dentro un downloader?",
  faq_a2: "Perché alcuni video esistono solo per un account autorizzato a vederli, e perché trovare un video navigando è più semplice che copiarne l'indirizzo. Accedendo in Esplora, Creelbox può scaricare i tuoi video privati e le tue liste Guarda più tardi e Video piaciuti senza che tu debba esportare alcun file di cookie.",
  faq_q3: "È una buona idea usare un secondo account?",
  faq_a3: "Per YouTube, sì. Scaricare molto da un solo account può attirare l'attenzione su di esso. Per questo motivo Creelbox consiglia un account secondario al primo utilizzo, e la scelta resta tua.",
  faq_q4: "Smetterà di funzionare quando un sito cambia?",
  faq_a4: "A volte, per poco tempo. È yt-dlp ad adattarsi e Creelbox lo mantiene aggiornato automaticamente, quindi la maggior parte dei problemi si risolve da sola senza aggiornare l'app.",
  faq_q5: "Perché \"Migliore immagine\" (AV1 / VP9) a volte non si riproduce in QuickTime o sulle TV meno recenti?",
  faq_a5: "AV1 e VP9 offrono la qualità più nitida con file più piccoli e si riproducono senza problemi in VLC, mpv e nei browser moderni. Per la massima compatibilità su TV meno recenti, QuickTime o editor video, scegli qualsiasi profilo **Smart TV (MP4 · H.264)**.",
  faq_q6: "Posso estrarre solo l'audio o evitare limiti di frequenza sulle playlist lunghe?",
  faq_a6: "Sì — estrai l'audio così com'è oppure convertilo in MP3, M4A, Opus, WAV o FLAC con copertina e tag incorporati. Per le playlist grandi, lascia **Download delicati** su *Bilanciato* o *Prudente* in *Impostazioni → Rete* e mantieni basso il numero di *Download simultanei* (1–2).",
  faq_q7: "Quante lingue parla l'app?",
  faq_a7: "L'interfaccia è tradotta in {{LANG_COUNT}} lingue e segue la lingua di sistema per impostazione predefinita.",
  faq_q8: "È legale?",
  faq_a8: "Scaricare ciò che hai il diritto di avere lo è. Scaricare ciò che non hai il diritto di avere non lo è, e nessuno strumento cambia questo fatto. Vedi le condizioni qui sotto.",
  trouble_h2: "Quando qualcosa va storto",
  trouble_intro: "1. **Esamina il log della riga:** nella schermata *Download*, seleziona l'elemento non riuscito e apri la scheda **Log** nell'ispettore a destra per vedere il messaggio esatto del motore.\n2. **Salva un file di diagnostica:** vai su *Impostazioni → Comportamento → Salva file di diagnostica* per raccogliere versioni e log recenti senza il percorso della cartella utente.\n3. **Apri una segnalazione:** allega quel file su [GitHub Issues](https://github.com/MFayizE/creelbox/issues) così possiamo riprodurre e risolvere il problema rapidamente.",
  trouble_terminal_summary: "Avvia da terminale per ottenere i log dettagliati di avvio (<code>--enable-logging --v=1</code>)",
  trouble_logs_note: "Allega il file generato o l'output del terminale alla segnalazione del problema.",
  tech_h2: "Sotto il cofano",
  tech_content: TECH_CONTENT,
  contrib_h2: "Contribuire",
  contrib_line: "Segnalazioni di bug, traduzioni ({{LANG_COUNT}} lingue), miglioramenti all'interfaccia e pull request sono i benvenuti. Leggi [`CONTRIBUTING.md`](CONTRIBUTING.md) per i commit convenzionali, i frammenti di changelog, le regole sulle PR solo in inglese e i controlli richiesti, e [`AGENTS.md`](AGENTS.md) per l'architettura del codice.",
  tos_h2: "Condizioni d'uso e licenza",
  tos_note: "Creelbox è uno strumento desktop generico per uso personale. Ciò che scarichi con esso, e se hai il diritto di farlo, è tua responsabilità — inclusi i termini dei siti e le leggi sul diritto d'autore del paese in cui vivi. Non usarlo per copiare o ridistribuire opere per cui non hai autorizzazione; gli autori non si assumono alcuna responsabilità per usi impropri.",
  license_h2: "Licenza",
  license_note: "Rilasciato sotto la [**GNU General Public License v3.0 o successiva (GPLv3)**](LICENSE) — gratuito, open source e tuo per sempre. Creelbox è nato come fork di [Arroxy](https://github.com/Arroxy/Arroxy) di [Antonio Orionus](https://github.com/antonio-orionus), le cui note di copyright restano in `LICENSE` e `THIRD_PARTY_NOTICES.txt` come richiesto da tale licenza; Creelbox non è quel progetto, non ne usa alcun marchio e non è né approvato né supportato dal suo autore. Le segnalazioni di bug vanno aperte in [questo repository](https://github.com/MFayizE/creelbox/issues).",
  back_to_top: "↑ Torna su",
  footer_credit: "GPLv3 · Sviluppato da <a href=\"https://github.com/MFayizE\">@MFayizE</a>",
};
