const TECH_CONTENT = `<details>
<summary><strong>Technologie</strong></summary>

- **Electron** — wieloplatformowa powłoka aplikacji desktopowej
- **React 19** + **TypeScript** — interfejs użytkownika
- **Tailwind CSS v4** — style
- **Zustand** — zarządzanie stanem
- **yt-dlp** + **ffmpeg** — silnik pobierania i multipleksowania (pobierane w czasie uruchomienia: yt-dlp utrzymywany w aktualnej wersji, ffmpeg/ffprobe instalowane jednorazowo i zachowywane między aktualizacjami)
- **Vite** + **electron-vite** — narzędzia budowania
- **Vitest** + **Playwright** — testy jednostkowe i end-to-end

</details>

<details>
<summary><strong>Wymagania wstępne i konfiguracja platform — wszystkie platformy, Windows, macOS i Linux</strong></summary>

### Wszystkie platformy

| Narzędzie | Wersja | Instalacja |
| --- | --- | --- |
| Git | dowolna | [git-scm.com](https://git-scm.com) |
| Node.js | 24.21.0 | \`mise install\` lub \`.node-version\` |
| Bun | 1.4.2 | \`mise install\` lub \`package.json\` \`packageManager\` |

Zalecane: zainstaluj \`mise\`, a następnie uruchom \`mise install\` w sklonowanym repozytorium. Bez mise ręcznie aktywuj Node.js zgodnie z \`.node-version\` i Bun zgodnie z \`package.json\` przed wykonaniem \`bun run bootstrap\`.

### Windows

\`\`\`powershell
powershell -c "irm bun.sh/install.ps1 | iex"
\`\`\`

Do przebudowania natywnych modułów mogą być potrzebne Visual Studio Build Tools (Desktop development with C++) oraz Python.

### macOS

\`\`\`bash
brew install mise
xcode-select --install
\`\`\`

Po sklonowaniu uruchom w katalogu repozytorium \`mise trust && mise install\`. Jeśli Twoja powłoka używa już \`fnm\`, \`nvm\` lub Bun z Homebrew, aktywuj mise w \`~/.zshrc\`, aby Creelbox otrzymał Node.js 24.21.0 i Bun 1.4.2:

\`\`\`bash
printf '\\n# mise\\nif command -v mise >/dev/null 2>&1; then\\n  eval "$(mise activate zsh)"\\nfi\\n' >> ~/.zshrc
exec zsh
\`\`\`

### Linux (Ubuntu / Debian)

\`\`\`bash
curl -fsSL https://bun.sh/install | bash

# Zależności budowania i środowiska uruchomieniowego Electron
sudo apt install -y build-essential python3 tar libgtk-3-0 libnss3 libasound2t64

# Tylko testy E2E (Electron wymaga wyświetlacza)
sudo apt install -y xvfb
\`\`\`

</details>

### Sklonuj i uruchom

\`\`\`bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
\`\`\`

### Zbuduj i spakuj

\`\`\`bash
bun run build        # kontrola typów + kompilacja
bun run dist         # pakiet dla bieżącego systemu
bun run dist:win     # pakiet dla Windows na obsługiwanym hoście
\`\`\`

> \`bun run bootstrap\` instaluje zależności, przebudowuje natywne moduły Electron, weryfikuje Electron, przygotowuje wbudowane ffmpeg/ffprobe do prac programistycznych i instaluje Playwright Chromium. Wydania produkcyjne pobierają yt-dlp, ffmpeg i ffprobe czysto podczas uruchomienia do folderu danych aplikacji — żadne z nich nie jest dołączane do instalatora.`;

export const pl = {
  icon_alt: "Ikona Creelbox",
  hero_image_alt: "Creelbox: ekran URL z linkiem gotowym do pobrania obok wbudowanej przeglądarki.",
  hero_banner_line1: "Wklej link,",
  hero_banner_line2: "lub po prostu przeglądaj.",
  title: "**Uniwersalny program do pobierania wideo** z YouTube i ponad 2000 innych witryn — z wbudowaną prawdziwą przeglądarką.<br />Darmowy, open source i na zawsze Twój na **Windows, macOS, Linux i Android**.",
  tagline: "Bez reklam. Bez kont. Bez płatnych planów. Nic nie opuszcza Twojego komputera poza samym pobieraniem.",
  read_in_label: "Przeczytaj w języku:",
  read_in_summary: "Przeczytaj ten plik README w {{LANG_COUNT}} językach",
  badge_release_alt: "Wydanie",
  badge_build_alt: "Kompilacja",
  badge_website_alt: "Strona WWW",
  badge_platforms_alt: "Platformy",
  badge_license_alt: "Licencja",
  badge_i18n_alt: "Języki",
    cta_website: "Strona WWW",
cta_latest: "↓ Zainstaluj Creelbox",
  cta_screens: "Poznaj ekrany",
  cta_source: "Zbuduj ze źródeł",
  cta_issue: "Zgłoś problem",
  last_updated: "Ostatnia aktualizacja: {{LAST_UPDATED}}.",
  toc_heading: "Spis treści",
  nav_start: "3 sposoby pobierania",
  nav_screens: "4 ekrany",
  nav_can: "Co pobiera",
  nav_sites: "Ponad 2000 witryn",
  nav_install: "Instalacja",
  nav_privacy: "Prywatność",
  nav_faq: "FAQ",
  nav_tech: "Budowanie",
  start_h2: "Trzy sposoby na rozpoczęcie pobierania",
  start_paste_h3: "Wklej link",
  start_paste: "Skopiuj adres w dowolnym miejscu, a Creelbox będzie miał go już gotowego, gdy przełączysz okno. Jedno kliknięcie wyśle go prosto do kolejki z Twoim aktywnym profilem; kolejne otworzy wybór formatu krok po kroku.",
  start_browse_h3: "Znajdź w przeglądarce",
  start_browse: "**Odkrywaj** to prawdziwa wielokartowa przeglądarka wbudowana bezpośrednio w aplikację. Znajdź film tak jak zwykle, kliknij **Pobierz**, kliknij prawym przyciskiem dowolny link albo pobierz wiele strumieni za pomocą wykrywacza na stronie.",
  start_hotkey_h3: "Użyj skrótu klawiszowego",
  start_hotkey: "Naciśnij globalny skrót (`Ctrl+Shift+D` / `Cmd+Shift+D`) w dowolnej aplikacji, aby dodać link ze schowka do kolejki bez przełączania okien — pobieranie rusza w tle, podczas gdy Ty dalej czytasz.",
  screens_h2: "Cztery ekrany",
  screen_url_h3: "URL",
  screen_url_subtitle: "Pojedyncze linki i partie",
  screen_url: "Wklej jeden link, a Creelbox rozpozna, co się pod nim kryje — pojedynczy film, playlistę, kanał czy transmisję na żywo — i podpowie pasujące opcje. Wklej kilka linków naraz, a duplikaty zostaną usunięte automatycznie.",
  screen_explore_h3: "Odkrywaj",
  screen_explore_subtitle: "Wbudowana przeglądarka",
  screen_explore: "Prawdziwa przeglądarka z aktywnymi kartami: przejdź na inną kartę i wróć, a strona nadal będzie przewinięta i będzie odtwarzać film. Zaloguj się tu raz, aby pobierać materiały prywatne lub dla wspierających bez eksportowania pliku cookie, i korzystaj z wykrywacza strumieni na bieżącej stronie.",
  screen_downloads_h3: "Pobieranie",
  screen_downloads_subtitle: "Kolejka i inspektor",
  screen_downloads: "Wszystko, co jest w trakcie lub zostało ukończone, w formie sortowanej i przeszukiwalnej tabeli albo przejrzystych kart. Filtruj po stanie, typie lub witrynie; wykonuj akcje zbiorcze na zaznaczonych wierszach; przeglądaj zapisane pliki, ścieżki i surowe dzienniki w panelu bocznym.",
  screen_profiles_h3: "Profile",
  screen_profiles_subtitle: "Zapisane przepisy pobierania",
  screen_profiles: "Profil to zapisana odpowiedź na pytanie <em>\"jak to powinno zostać pobrane?\"</em> — rozdzielczość, kodek, napisy, SponsorBlock, folder i nazwa pliku. Przypnij do 5 profili do paska szybkich profili URL lub przypisz je osobno do elementów playlisty.",
  more_screenshots_summary: "Więcej zrzutów ekranu — Wiele adresów URL, Edytor profili, Logowanie w Odkrywaj, 8K HDR, Przycinanie i Motywy",
  shot_bulk_cap: "Wiersze partii dla wielu adresów URL",
  shot_editor_cap: "Edytor profili i tokeny nazw plików",
  shot_explore_cap: "Wskazówki bezpieczeństwa logowania w Odkrywaj",
  shot_8k_cap: "8K HDR i wybór kodeka",
  shot_audio_cap: "Wielojęzyczne ścieżki dźwiękowe",
  shot_part_cap: "Suwak zakresu i wycinki rozdziałów",
  shot_per_item_cap: "Indywidualne profile dla elementów playlisty",
  shot_themes_cap: "Motyw ciemny i jasny",
  android_h2: "Creelbox na Androida",
  android_intro: "Natywna aplikacja mobilna dla **Android 8.0+ (64-bit: `arm64-v8a`, `x86_64`)** — zbudowana w Capacitor, z wbudowanym `yt-dlp` + QuickJS-ng, bezstratnym łączeniem HD na urządzeniu przez `MediaMuxer`, obsługą menu udostępniania (`Share → Creelbox`), wbudowaną przeglądarką Odkrywaj bez reklam z wykrywaniem linków na żywo, wyborem folderu zapisu SAF oraz pobieraniem w tle przez usługę pierwszoplanową. 32-bitowe urządzenia Android nie są obsługiwane.",
  android_shot_pull: "Pobieranie i szybkie profile",
  android_shot_explore: "Odkrywaj i wykrywanie na żywo",
  android_shot_downloads: "Pobieranie i postęp na żywo",
  android_shot_profiles: "Własne profile",
  can_h2: "Co potrafi pobrać",
  can_quality_h3: "Obraz i dźwięk",
  can_quality_summary: "• Do **8K (4320p) / 4K HDR10** przy 60 kl./s lub kompaktowe 480p–720p<br/>• **Najlepszy obraz (AV1 · VP9)** lub **Smart TV (MP4 · H.264)**<br/>• Domyślnie pomija strumienie YouTube **przeskalowane przez AI**<br/>• Zgodne stereo, dźwięk **przestrzenny / Dolby** i ścieżki w wielu językach<br/>• **Tylko dźwięk** (oryginalny lub MP3, M4A, Opus, WAV, FLAC) i tylko napisy",
  can_quality_1: "Do **8K (4320p)**, przez 4K UHD, 1440p, 1080p, 720p i niższe",
  can_quality_2: "**60 kl./s i HDR10** zachowane tak, jak są, bez spłaszczania",
  can_quality_3: "**AV1, VP9 i H.264** — wybierz kodek ręcznie albo pozwól profilowi preferować jeden z nich",
  can_quality_4: "Ścieżki dźwięku **przestrzennego i Dolby**, tam gdzie witryna je udostępnia",
  can_quality_5: "**Wiele języków dźwięku** w jednym filmie, wybieranych przy każdym pobraniu",
  can_quality_6: "**Tylko dźwięk**, zachowany bez zmian lub przekonwertowany do MP3, M4A, Opus, WAV lub FLAC",
  can_pick_h3: "Wybór tego, co pobrać",
  can_pick_summary: "• Pojedyncze filmy, Miksy, playlisty, kanały i transmisje na żywo<br/>• Wybieraj zakresy (np. `1–10`), rozdziały, przycinanie co do klatki lub konkretne ścieżki<br/>• **Przypisuj różne profile do każdego elementu playlisty**<br/>• **SponsorBlock** — oznaczaj jako rozdziały lub wycinaj 7 kategorii segmentów<br/>• Osadzaj rozdziały, metadane, okładki i playlisty `.m3u`",
  can_pick_1: "**Fragment filmu** — przeciągnij zakres albo wybierz rozdziały, z dokładnym cięciem do klatki, gdy tego potrzebujesz",
  can_pick_2: "**Playlisty i kanały** — całość, pierwsze N elementów lub tylko wybrane przez Ciebie",
  can_pick_3: "**Napisy** w dowolnym języku dostępnym w serwisie, osadzone lub obok pliku, z napisami automatycznymi, gdy brak innych",
  can_pick_4: "Segmenty **SponsorBlock** oznaczone jako rozdziały lub wycięte",
  can_pick_5: "**Miniatury, rozdziały i metadane** zapisane bezpośrednio w pliku",
  can_where_h3: "Gdzie to trafia",
  can_where_summary: "• Globalny folder docelowy lub zastąpienia folderu dla poszczególnych profili<br/>• Automatyczne podfoldery profili i playlist z listami `.m3u`<br/>• **14 tokenów nazw plików** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• Użyj `/` w szablonach, aby automatycznie sortować do zagnieżdżonych folderów<br/>• Łagodne tempo żądań i limity prędkości chroniące przed blokadami",
  can_where_1: "Osobny folder na profil albo jeden wspólny na wszystko",
  can_where_2: "Nazwy plików z szablonu — tytuł, autor, data, rozdzielczość, indeks",
  can_where_3: "Playlisty zapisywane w folderach z plikiem `.m3u` obok filmów",
  can_where_4: "Kilka pobierań naraz, z limitem prędkości, jeśli chcesz go ustawić",
  sites_h2: "Witryny",
  sites_line: "Creelbox pobiera z **YouTube** i **ponad 2000 innych serwisów wideo, audio i transmisji** — w tym Vimeo, Twitch, SoundCloud, Bandcamp, Reddit, Dailymotion i PeerTube. Działa dzięki zarządzanym w czasie uruchomienia silnikom `yt-dlp` i `FFmpeg`, które aktualizują się automatycznie w aplikacji bez żadnej konfiguracji w terminalu.",
  dl_h2: "Instalacja",
  dl_requirements: "**Wymagania:** Windows 10/11 (x64) · macOS 13+ (Apple Silicon i Intel) · Linux x86_64 (AppImage, Flatpak lub tar.gz) · Android 8.0+ (64-bitowy APK) — bez potrzeby instalowania Pythona, FFmpeg ani narzędzi CLI.",
  dl_oneline_note: "Skrypt instalacyjny dla systemu Linux instaluje kompilację `x86_64` w `~/.local/bin` i ostrzega, jeśli `~/.local/bin` nie znajduje się jeszcze w Twoim PATH.",
  dl_platform_col: "Platforma",
  dl_format_col: "Pobierz",
  dl_notes_col: "Uwagi",
  dl_win_package_note: "Standardowy instalator NSIS (`Setup.exe`), wersja przenośna (`.exe`, współdzieli `%APPDATA%\\creelbox`) lub Scoop (`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`).",
  dl_mac_package_note: "Przeciągnij do folderu `Applications` (Apple Silicon i Intel) albo zainstaluj przez Homebrew cask.",
  dl_linux_package_note: "`x86_64` AppImage (`chmod +x`), pakiet Flatpak lub przenośne archiwum `.tar.gz`.",
  dl_android_package_note: "64-bitowe pliki APK dla Android 8.0+ (`arm64-v8a`, `x86_64` lub 64-bitowy `universal`) z wbudowaną aktualizacją; 32-bitowy Android nie jest obsługiwany.",
  dl_cli_summary: "Polecenia instalacyjne Homebrew i jednolinijkowego instalatora powłoki",
  dl_grab: "Pobierz najnowsze wydanie",
  dl_win_first_h3: "Windows: pierwsze uruchomienie",
  dl_win_smartscreen_intro: "Creelbox nie ma jeszcze podpisu cyfrowego, dlatego filtr Windows SmartScreen wyświetli ostrzeżenie przy pierwszym uruchomieniu. Wybierz **Więcej informacji**, a następnie **Uruchom mimo to**. Sumy kontrolne publikowane przy każdym wydaniu pozwalają zweryfikować plik przed uruchomieniem.",
  dl_macos_first_h3: "macOS: pierwsze uruchomienie",
  dl_macos_first: "Cask Homebrew zajmuje się tym za Ciebie. Jeśli pobrałeś `.dmg` bezpośrednio, macOS zablokuje pierwsze uruchomienie; otwórz **Ustawienia systemowe → Prywatność i ochrona** i wybierz **Otwórz mimo to** albo usuń flagę kwarantanny:",
  dl_linux_first_h3: "Linux: pierwsze uruchomienie",
  dl_linux_first: "AppImage wymaga uprawnień do wykonywania (`chmod +x`). Kompilacje Flatpak i tar.gz działają od razu. W Wayland Creelbox korzysta z portalu do okien dialogowych plików i globalnych skrótów (w razie potrzeby potwierdź lub przypisz skrót w ustawieniach skrótów klawiaturowych pulpitu); odszyfrowywanie plików cookie przeglądarki używa systemowej usługi Secret Service (`org.freedesktop.secrets`). Jeśli okno otwiera się puste z powodu problemu ze sterownikiem GPU, utwórz plik `argv.json` w folderze danych użytkownika z zawartością `{\"disable-hardware-acceleration\": true}` i uruchom ponownie.",
  shot_smartscreen_more_alt: "Okno Windows SmartScreen z podświetloną opcją Więcej informacji",
  shot_smartscreen_run_alt: "Okno Windows SmartScreen z podświetlonym przyciskiem Uruchom mimo to",
  privacy_h2: "Prywatność",
  privacy_tip_title: "Lokalnie z założenia.",
  privacy_tip_body: "Creelbox nie ma kont użytkowników, reklam ani śledzenia. Twoje pobierania, profile i sesje przeglądarki Odkrywaj pozostają wyłącznie na Twoim komputerze.",
  privacy_1: "**Nic nie wychodzi bez pytania.** Jedyny domyślny ruch sieciowy Creelbox kieruje do witryn, które wskażesz, do GitHuba po własne aktualizacje i narzędzia uruchomieniowe `yt-dlp` / `FFmpeg` oraz jako żądanie do YouTube przy starcie w celu rozgrzania tokenów sesji.",
  privacy_2: "**Opcjonalny anonimowy sygnał aktywności (domyślnie wyłączony):** Jeśli włączysz go w *Ustawienia → Zachowanie*, wysyła raz dziennie ping zawierający wyłącznie wersję aplikacji, kanał instalacji, system operacyjny, język, kraj i stan konfiguracji silnika — **nigdy identyfikatorów, adresów URL, tytułów filmów ani nazw plików**.",
  privacy_3: "**Logowania pozostają oddzielone.** Sesje w Odkrywaj są przechowywane w odizolowanym profilu przeglądarki na dysku; gdy pobierasz z witryny, do której jesteś zalogowany, pliki cookie są odczytywane i kopiowane na tym komputerze, wysyłane wyłącznie do pobieranej witryny i nigdy do Creelbox.",
  privacy_4: "**Twoja biblioteka to zwykłe pliki.** Ustawienia, stan kolejki, logowania z Odkrywaj i pobrane narzędzia znajdują się w folderze danych użytkownika (`%APPDATA%\\creelbox` w Windows, w tym Portable/Scoop, `~/Library/Application Support/creelbox` w macOS, `${XDG_CONFIG_HOME:-~/.config}/creelbox` w Linux i `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox` w Flatpak); odinstalowanie pozostawia ten folder nietknięty, chyba że zdecydujesz się go usunąć. *Zapisz plik diagnostyczny* usuwa nazwę użytkownika i ścieżki systemowe przed spakowaniem logów.",
  privacy_warn_title: "Informacja o koncie przy korzystaniu z plików cookie / logowania w Odkrywaj:",
  privacy_warn_body: "Witryny takie jak YouTube mogą oznaczać — a czasem ograniczać — konta, których pliki cookie są używane przez narzędzia do pobierania. Jeśli logujesz się w karcie Odkrywaj do filmów prywatnych lub z ograniczeniem wiekowym, w miarę możliwości korzystaj z dodatkowego konta.",
  faq_h2: "Pytania",
  faq_q1: "Czy muszę samodzielnie instalować yt-dlp lub FFmpeg?",
  faq_a1: "Nie. Creelbox pobiera oba narzędzia przy pierwszym uruchomieniu i samodzielnie utrzymuje yt-dlp w aktualnej wersji. FFmpeg jest instalowany jednorazowo i zachowywany między aktualizacjami.",
  faq_q2: "Dlaczego przeglądarka wewnątrz programu do pobierania?",
  faq_a2: "Ponieważ niektóre filmy są dostępne tylko dla konta, które ma do nich dostęp, a znalezienie filmu bywa prostsze niż kopiowanie jego adresu. Logowanie w karcie Odkrywaj pozwala Creelbox pobierać Twoje prywatne filmy oraz listy Do obejrzenia i Polubione bez eksportowania pliku cookie.",
  faq_q3: "Czy drugie konto to dobry pomysł?",
  faq_a3: "W przypadku YouTube — tak. Intensywne pobieranie z jednego konta może zwrócić na nie uwagę. Z tego powodu Creelbox przy pierwszym użyciu sugeruje użycie konta dodatkowego, a wybór należy do Ciebie.",
  faq_q4: "Czy aplikacja przestanie działać po zmianach na stronie?",
  faq_a4: "Czasami na krótko. To yt-dlp dostosowuje się do zmian, a Creelbox aktualizuje go automatycznie, więc większość problemów naprawia się sama bez potrzeby aktualizacji całej aplikacji.",
  faq_q5: "Dlaczego „Najlepszy obraz” (AV1 / VP9) czasem nie odtwarza się w QuickTime lub na starszych telewizorach?",
  faq_a5: "AV1 i VP9 zapewniają najostrzejszy obraz przy najmniejszym rozmiarze pliku i działają bez problemu w VLC, mpv i nowoczesnych przeglądarkach. Aby mieć gwarantowaną zgodność na starszych telewizorach, w QuickTime lub edytorach wideo, wybierz dowolny profil **Smart TV (MP4 · H.264)**.",
  faq_q6: "Czy mogę pobrać sam dźwięk albo uniknąć limitów na dużych playlistach?",
  faq_a6: "Tak — wyodrębnij dźwięk w oryginalnej postaci lub przekonwertuj do MP3, M4A, Opus, WAV albo FLAC z osadzoną okładką i tagami. Przy dużych playlistach ustaw **Łagodne pobieranie** na *Zrównoważony* lub *Ostrożnie* w *Ustawienia → Sieć* i utrzymuj niską wartość *Równoczesnych pobierań* (1–2).",
  faq_q7: "W ilu językach dostępna jest aplikacja?",
  faq_a7: "Interfejs jest przetłumaczony na {{LANG_COUNT}} języków i domyślnie dopasowuje się do języka systemu.",
  faq_q8: "Czy to jest legalne?",
  faq_a8: "Pobieranie materiałów, do których masz prawo, jest legalne. Pobieranie tych, do których prawa nie masz — nie, i żadne narzędzie tego nie zmienia. Zobacz warunki poniżej.",
  trouble_h2: "Gdy coś pójdzie nie tak",
  trouble_intro: "1. **Sprawdź dziennik wiersza:** Na ekranie *Pobieranie* wybierz element z błędem i otwórz kartę **Dzienniki** w prawym panelu inspektora, aby zobaczyć dokładny komunikat silnika.\n2. **Zapisz plik diagnostyczny:** Przejdź do *Ustawienia → Zachowanie → Zapisz plik diagnostyczny*, aby spakować wersje i ostatnie dzienniki z usuniętą nazwą folderu użytkownika.\n3. **Otwórz zgłoszenie:** Dołącz tę paczkę na [GitHub Issues](https://github.com/MFayizE/creelbox/issues), abyśmy mogli szybko odtworzyć i naprawić problem.",
  trouble_terminal_summary: "Uruchom z terminala, aby uzyskać szczegółowe logi uruchamiania (<code>--enable-logging --v=1</code>)",
  trouble_logs_note: "Dołącz wygenerowany plik lub dane wyjściowe z terminala do zgłoszenia problemu.",
  tech_h2: "Pod maską",
  tech_content: TECH_CONTENT,
  contrib_h2: "Współtworzenie",
  contrib_line: "Zgłoszenia błędów, tłumaczenia ({{LANG_COUNT}} języków), szlify interfejsu i pull requesty są mile widziane. Przeczytaj [`CONTRIBUTING.md`](CONTRIBUTING.md), aby poznać zasady commitów konwencjonalnych, fragmenty changeloga, reguły PR-ów wyłącznie po angielsku i wymagane testy, oraz [`AGENTS.md`](AGENTS.md), aby poznać architekturę kodu.",
  tos_h2: "Warunki użytkowania i licencja",
  tos_note: "Creelbox to uniwersalne narzędzie desktopowe do użytku osobistego. To, co za jego pomocą pobierasz i czy masz do tego prawo, zależy wyłącznie od Ciebie — wliczając regulaminy witryn i prawo autorskie obowiązujące w miejscu Twojego zamieszkania. Nie używaj go do kopiowania ani rozpowszechniania treści, do których nie masz praw; autorzy nie ponoszą żadnej odpowiedzialności za niewłaściwe użycie.",
  license_h2: "Licencja",
  license_note: "Wydano na licencji [**GNU General Public License v3.0 lub nowszej (GPLv3)**](LICENSE) — darmowe, open source i na zawsze Twoje. Creelbox rozpoczął jako fork projektu [Arroxy](https://github.com/Arroxy/Arroxy) autorstwa [Antonia Orionusa](https://github.com/antonio-orionus), którego informacje o prawach autorskich pozostają w `LICENSE` i `THIRD_PARTY_NOTICES.txt` zgodnie z wymogami tej licencji; Creelbox nie jest tamtym projektem, nie używa jego marki i nie jest przez jego autora wspierany ani zatwierdzony. Błędy zgłaszaj w [tym repozytorium](https://github.com/MFayizE/creelbox/issues).",
  back_to_top: "↑ Wróć na górę",
  footer_credit: "GPLv3 · Stworzone przez <a href=\"https://github.com/MFayizE\">@MFayizE</a>",
};
