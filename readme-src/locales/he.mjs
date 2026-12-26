const TECH_CONTENT = `<details>
<summary><strong>מחסנית טכנולוגית</strong></summary>

- **Electron** — מעטפת שולחן עבודה חוצת פלטפורמות
- **React 19** + **TypeScript** — ממשק המשתמש
- **Tailwind CSS v4** — עיצוב
- **Zustand** — ניהול מצב
- **yt-dlp** + **ffmpeg** — מנוע ההורדה והמיזוג (נמשך בזמן ריצה: yt-dlp נשמר מעודכן, ffmpeg/ffprobe מותקנים פעם אחת ונשמרים בין עדכונים)
- **Vite** + **electron-vite** — כלי בנייה
- **Vitest** + **Playwright** — בדיקות יחידה ובדיקות מקצה לקצה

</details>

<details>
<summary><strong>דרישות קדם והגדרת פלטפורמה — כל הפלטפורמות, Windows, macOS ו-Linux</strong></summary>

### כל הפלטפורמות

| כלי | גרסה | התקנה |
| --- | --- | --- |
| Git | כל גרסה | [git-scm.com](https://git-scm.com) |
| Node.js | 24.21.0 | \`mise install\` או \`.node-version\` |
| Bun | 1.4.2 | \`mise install\` או \`package.json\` \`packageManager\` |

מומלץ: התקינו את \`mise\`, ואז הריצו \`mise install\` בתוך ה-checkout. ללא mise, הפעילו ידנית את Node.js מהקובץ \`.node-version\` ואת Bun מהקובץ \`package.json\` לפני \`bun run bootstrap\`.

### Windows

\`\`\`powershell
powershell -c "irm bun.sh/install.ps1 | iex"
\`\`\`

ייתכן שיידרשו Visual Studio Build Tools (פיתוח שולחן עבודה עם C++) ו-Python עבור בנייה מחדש של רכיבים מקוריים.

### macOS

\`\`\`bash
brew install mise
xcode-select --install
\`\`\`

לאחר השכפול, הריצו \`mise trust && mise install\` מתוך ה-checkout. אם ה-shell שלכם כבר משתמש ב-\`fnm\`, \`nvm\` או Bun של Homebrew, הפעילו את mise ב-\`~/.zshrc\` כדי ש-Creelbox יקבל Node.js 24.21.0 ו-Bun 1.4.2:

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

### שכפול והרצה

\`\`\`bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
\`\`\`

### בנייה ואריזה

\`\`\`bash
bun run build        # בדיקת טיפוסים + הידור
bun run dist         # אריזה עבור מערכת ההפעלה הנוכחית
bun run dist:win     # אריזה עבור יעדי Windows בעת הרצה על מארח נתמך
\`\`\`

> \`bun run bootstrap\` מתקין תלויות, בונה מחדש מודולים מקוריים של Electron, מאמת את Electron, מכין ffmpeg/ffprobe מוטמעים לפיתוח ומתקין את Chromium של Playwright. בנייות הפצה מושכות את yt-dlp, ffmpeg ו-ffprobe בצורה נקייה בזמן ריצה בתיקיית נתוני האפליקציה שלכם — אף אחד מהם לא נשלח בתוך המתקין.`;

export const he = {
  icon_alt: "הסמל של Creelbox",
  hero_image_alt: "Creelbox: מסך כתובת ה-URL עם קישור מוכן להורדה, לצד הדפדפן המובנה.",
  hero_banner_line1: "הדביקו קישור,",
  hero_banner_line2: "או פשוט גלשו.",
  title: "**כלי הורדת הווידאו האוניברסלי** עבור YouTube ומעל 2,000 אתרים נוספים — עם דפדפן אמיתי מובנה.<br />חינמי, בקוד פתוח, ושלכם לשימוש על **Windows, macOS, Linux ו-Android**.",
  tagline: "ללא פרסומות. ללא חשבונות. ללא ניסיונות מכירה. שום דבר לא עוזב את המחשב שלכם מלבד ההורדה עצמה.",
  read_in_label: "קריאה ב:",
  read_in_summary: "קראו את ה-README הזה ב-{{LANG_COUNT}} שפות",
  badge_release_alt: "גרסה",
  badge_build_alt: "בנייה",
  badge_website_alt: "אתר",
  badge_platforms_alt: "פלטפורמות",
  badge_license_alt: "רישיון",
  badge_i18n_alt: "שפות",
    cta_website: "אתר",
cta_latest: "↓ התקנת Creelbox",
  cta_screens: "סיירו במסכים",
  cta_source: "בנייה מקוד המקור",
  cta_issue: "דיווח על תקלה",
  last_updated: "עודכן לאחרונה: {{LAST_UPDATED}}.",
  toc_heading: "תוכן עניינים",
  nav_start: "3 דרכים להוריד",
  nav_screens: "4 המסכים",
  nav_can: "מה ניתן להוריד",
  nav_sites: "מעל 2,000 אתרים",
  nav_install: "התקנה",
  nav_privacy: "פרטיות",
  nav_faq: "שאלות נפוצות",
  nav_tech: "בנייה",
  start_h2: "שלוש דרכים להתחיל הורדה",
  start_paste_h3: "הדבקת קישור",
  start_paste: "העתיקו כתובת מכל מקום ו-Creelbox ימתין לכם כשתחזרו אליו. לחיצה אחת שולחת את הקישור ישירות לתור עם הפרופיל הפעיל שלכם; לחיצה נוספת פותחת את בורר הפורמטים המפורט.",
  start_browse_h3: "גלישה אל הסרטון",
  start_browse: "**גילוי** הוא דפדפן אמיתי מרובה כרטיסיות המובנה בתוך האפליקציה. מצאו סרטון בדרך הרגילה, לחצו על **הורדה**, לחצו קליק ימני על כל קישור, או אספו זרמים מרובים באמצעות מזהה הדפים.",
  start_hotkey_h3: "שימוש במקש הקיצור",
  start_hotkey: "לחצו על קיצור הדרך הגלובלי (`Ctrl+Shift+D` / `Cmd+Shift+D`) מכל אפליקציה כדי להוסיף לתור כל קישור שנמצא בלוח שלכם מבלי להחליף חלונות, כך שההורדות יתחילו בזמן שאתם ממשיכים לקרוא.",
  screens_h2: "ארבעת המסכים",
  screen_url_h3: "URL",
  screen_url_subtitle: "קישורים בודדים ואצוות",
  screen_url: "הדביקו קישור ו-Creelbox יקרא מה באמת נמצא שם — סרטון בודד, רשימת השמעה, ערוץ או שידור חי — ויציע את האפשרויות המתאימות. הדביקו מספר קישורים בבת אחת וכפילויות ינוקו אוטומטית.",
  screen_explore_h3: "גילוי",
  screen_explore_subtitle: "דפדפן חי מובנה",
  screen_explore: "דפדפן אמיתי עם כרטיסיות חיות: עזבו כרטיסייה וחזרו אליה כשהיא עדיין גלולה ומנגנת. התחברו פעם אחת כאן כדי למשוך סרטונים פרטיים או סרטוני מנויים ללא צורך בייצוא קובץ Cookie, בתוספת מזהה זרמים עבור הדף הנוכחי.",
  screen_downloads_h3: "הורדות",
  screen_downloads_subtitle: "תור ומפקח",
  screen_downloads: "כל מה שנמצא בתהליך או שהסתיים, כטבלה הניתנת למיון/חיפוש או ככרטיסיות מרווחות. סננו לפי סטטוס, סוג או אתר; בצעו פעולות אצווה על שורות מסומנות; בדקו קבצים שנכתבו, נתיבים ויומנים גולמיים בלוח הצדדי.",
  screen_profiles_h3: "פרופילים",
  screen_profiles_subtitle: "מתכוני הורדה שמורים",
  screen_profiles: "פרופיל הוא תשובה שמורה לשאלה <em>\"איך זה צריך להיות מורד?\"</em> — רזולוציה, מקודד, כתוביות, SponsorBlock, תיקייה ושם קובץ. הצמידו עד 5 פרופילים לסרגל ה-URL המהיר או הקצו אותם לכל פריט ברשימת השמעה.",
  more_screenshots_summary: "צילומי מסך נוספים — אצוות URL, עורך פרופילים, התחברות ב'גילוי', 8K HDR, חיתוך וערכות נושא",
  shot_bulk_cap: "שורות אצוות URL",
  shot_editor_cap: "עורך פרופילים ואסימוני שמות קבצים",
  shot_explore_cap: "הנחיות בטיחות להתחברות ב'גילוי'",
  shot_8k_cap: "בחירת 8K HDR ומקודד",
  shot_audio_cap: "רצועות שמע מרובות שפות",
  shot_part_cap: "סרגל טווח וקליפים של פרקים",
  shot_per_item_cap: "עקיפת פרופיל לכל פריט ברשימת השמעה",
  shot_themes_cap: "ערכות נושא כהות ובהירות",
  android_h2: "Creelbox ל-Android",
  android_intro: "חוויית מובייל טבעית עבור **Android 8.0+ (64 סיביות: `arm64-v8a`, `x86_64`)** — בנויה עם Capacitor, עם `yt-dlp` + QuickJS-ng מוטמעים, מיזוג HD ללא איבוד איכות על המכשיר עם `MediaMuxer`, קליטה מתפריט השיתוף (`Share → Creelbox`), דפדפן גילוי מובנה ללא פרסומות עם זיהוי קישורים חי בדף, בוחר תיקיית שמירה SAF והורדות ברקע באמצעות שירות חזית. מכשירי Android של 32 סיביות אינם נתמכים.",
  android_shot_pull: "הורדה ופרופילים מהירים",
  android_shot_explore: "גילוי וזיהוי חי",
  android_shot_downloads: "הורדות והתקדמות חיה",
  android_shot_profiles: "פרופילים מותאמים אישית",
  can_h2: "מה ניתן להוריד",
  can_quality_h3: "תמונה וצליל",
  can_quality_summary: "• עד **8K (4320p) / 4K HDR10** ב-60 פריימים לשנייה או 480p–720p קומפקטי<br/>• **Best picture (AV1 · VP9)** או **Smart TV (MP4 · H.264)**<br/>• מדלג על זרמי **AI-upscaled** של YouTube כברירת מחדל<br/>• תמיכה בסטריאו, שמע **Surround / Dolby** ורצועות מרובות שפות<br/>• **Audio only** (נשמר כפי שהוא או כ-MP3, M4A, Opus, WAV, FLAC) ורק כתוביות",
  can_quality_1: "עד **8K (4320p)**, דרך 4K UHD, 1440p, 1080p, 720p ומטה",
  can_quality_2: "**60 פריימים לשנייה ו-HDR10** נשמרים כפי שהם, לעולם לא משוטחים",
  can_quality_3: "**AV1, VP9 ו-H.264** — בחרו את המקודד, או תנו לפרופיל להעדיף אחד",
  can_quality_4: "רצועות שמע **Surround ו-Dolby** היכן שהאתר מציע אותן",
  can_quality_5: "**מספר שפות שמע** בסרטון אחד, נבחרות לכל הורדה",
  can_quality_6: "**Audio only**, נשמר כפי שהוא או מומר ל-MP3, M4A, Opus, WAV או FLAC",
  can_pick_h3: "בחירת התוכן",
  can_pick_summary: "• סרטונים בודדים, Mixes, רשימות השמעה, ערוצים ושידורים חיים<br/>• בחירת טווחים (למשל `1–10`), פרקים, חיתוכים מדויקים לפי פריים או רצועות ספציפיות<br/>• **הקצאת פרופילים שונים לכל פריט ברשימת השמעה**<br/>• **SponsorBlock** — סימון כפרקים או חיתוך של 7 קטגוריות מקטעים<br/>• הטמעת פרקים, מטא-נתונים, עטיפת אלבום ורשימות `.m3u`",
  can_pick_1: "**חלק מסרטון** — גררו טווח, או בחרו פרקים, עם חיתוך מדויק כשאתם צריכים את הפריים",
  can_pick_2: "**רשימות השמעה וערוצים** — הכל, ה-N הראשונים, או אלו שתסמנו",
  can_pick_3: "**כתוביות** בכל שפה שהאתר מציע, מוטמעות או לצד הקובץ, עם כתוביות אוטומטיות כשאין שום דבר אחר",
  can_pick_4: "מקטעי **SponsorBlock** מסומנים כפרקים או חתוכים החוצה",
  can_pick_5: "**תמונות ממוזערות, פרקים ומטא-נתונים** נכתבים לתוך הקובץ",
  can_where_h3: "לאן זה הולך",
  can_where_summary: "• יעד גלובלי או עקיפת תיקייה לכל פרופיל<br/>• תיקיות משנה אוטומטיות לפרופיל ורשימת השמעה עם רשימות `.m3u`<br/>• **14 אסימוני שמות קבצים** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• השתמשו ב-`/` בתבניות כדי למיין אוטומטית לתיקיות מקוננות<br/>• קצב בקשות עדין ומגבלות מהירות למניעת חסימות",
  can_where_1: "תיקייה לכל פרופיל, או אחת להכל",
  can_where_2: "שמות קבצים מתבנית — כותרת, מעלה, תאריך, רזולוציה, אינדקס",
  can_where_3: "רשימות השמעה נשמרות כתיקיות, עם קובץ `.m3u` לצדן",
  can_where_4: "מספר הורדות בו-זמנית, עם מגבלת מהירות אם תרצו",
  sites_h2: "אתרים",
  sites_line: "Creelbox מוריד מ-**YouTube** וממעל **2,000 אתרי וידאו, שמע ושידור אחרים** — כולל Vimeo, Twitch, SoundCloud, Bandcamp, Reddit, Dailymotion ו-PeerTube. מופעל על ידי מנועי `yt-dlp` ו-`FFmpeg` המנוהלים בזמן ריצה ומתעדכנים אוטומטית בתוך האפליקציה ללא צורך בהגדרות שורת פקודה.",
  dl_h2: "התקנה",
  dl_requirements: "**דרישות:** Windows 10/11 (x64) · macOS 13+ (Apple Silicon ו-Intel) · Linux x86_64 (AppImage, Flatpak או tar.gz) · Android 8.0+ (APK של 64 סיביות) — אין צורך ב-Python, ב-FFmpeg או בכלי שורת פקודה.",
  dl_oneline_note: "סקריפט ההתקנה ללינוקס מתקין את גרסת `x86_64` בתיקייה `~/.local/bin` ומזהיר אם `~/.local/bin` עדיין לא נמצאת ב-PATH.",
  dl_platform_col: "פלטפורמה",
  dl_format_col: "הורדה",
  dl_notes_col: "הערות",
  dl_win_package_note: "מתקין NSIS רגיל (`Setup.exe`), גרסה ניידת (`.exe`, משתפת את `%APPDATA%\\creelbox`), או Scoop (`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`).",
  dl_mac_package_note: "גררו ל-`Applications` (Apple Silicon ו-Intel), או התקינו דרך Homebrew cask.",
  dl_linux_package_note: "`x86_64` AppImage (`chmod +x`), חבילת Flatpak, או ארכיון `.tar.gz` נייד.",
  dl_android_package_note: "קובצי APK של 64 סיביות ל-Android 8.0+ (`arm64-v8a`, `x86_64`, או `universal` של 64 סיביות) עם מעדכן מובנה; Android של 32 סיביות אינו נתמך.",
  dl_cli_summary: "פקודות Homebrew וסקריפט התקנה בשורה אחת",
  dl_grab: "קבלו את הגרסה האחרונה",
  dl_win_first_h3: "Windows: הפעלה ראשונה",
  dl_win_smartscreen_intro: "Creelbox עדיין לא חתום דיגיטלית, לכן Windows SmartScreen יזהיר אתכם בפעם הראשונה. בחרו **מידע נוסף**, ולאחר מכן **הפעל בכל זאת**. סכומי הביקורת (checksums) המפורסמים עם כל גרסה מאפשרים לכם לאמת את הקובץ לפני ההרצה.",
  dl_macos_first_h3: "macOS: הפעלה ראשונה",
  dl_macos_first: "ה-cask של Homebrew מטפל בכך עבורכם. אם הורדתם את קובץ ה-`.dmg` ישירות, macOS תחסום את ההפעלה הראשונה; פתחו את **הגדרות המערכת ← פרטיות ואבטחה** ובחרו **פתח בכל זאת**, או נקו את דגל ההסגר:",
  dl_linux_first_h3: "Linux: הפעלה ראשונה",
  dl_linux_first: "ה-AppImage דורש הרשאת הרצה (`chmod +x`). גרסאות Flatpak ו-tar.gz רצות כפי שהן. ב-Wayland, Creelbox משתמשת בפורטל עבור חלונות בחירת קבצים וקיצורים גלובליים (אשרו או קשרו את הקיצור בהגדרות קיצורי המקלדת של שולחן העבודה במידת הצורך); פענוח קובצי ה-Cookie של הדפדפן משתמש ב-Secret Service של שולחן העבודה (`org.freedesktop.secrets`). אם החלון נפתח ריק בגלל תקלת מנהל התקן GPU, צרו קובץ `argv.json` בתיקיית נתוני המשתמש עם `{\"disable-hardware-acceleration\": true}` והפעילו מחדש.",
  shot_smartscreen_more_alt: "Windows SmartScreen, עם 'מידע נוסף' מודגש",
  shot_smartscreen_run_alt: "Windows SmartScreen, עם 'הפעל בכל זאת' מודגש",
  privacy_h2: "פרטיות",
  privacy_tip_title: "מתוכנן עם עדיפות לפרטיות מקומית.",
  privacy_tip_body: "ל-Creelbox אין חשבונות משתמש, אין פרסומות ואין מעקב. ההורדות, הפרופילים וכרטיסיות הדפדפן של 'גילוי' נשארים אך ורק על המחשב שלכם.",
  privacy_1: "**שום דבר לא יוצא בלי לשאול.** התעבורה היחידה ש-Creelbox מבצעת כברירת מחדל היא לאתרים שאליהם אתם מכוונים אותה, ל-GitHub עבור עדכונים שלה עצמה וכלי זמן ריצה של `yt-dlp` / `FFmpeg`, ובקשה ל-YouTube בהפעלה כדי להכין אסימוני סשן.",
  privacy_2: "**דופק אנונימי אופציונלי (כבוי כברירת מחדל):** אם מופעל תחת *הגדרות → התנהגות*, נשלח פינג יומי עם גרסת האפליקציה בלבד, ערוץ ההתקנה, מערכת ההפעלה, השפה, המדינה ובריאות מנוע ההורדה — **לעולם לא מזהים, כתובות URL, כותרות וידאו או שמות קבצים**.",
  privacy_3: "**הכניסות נשארות מופרדות.** סשנים בגילוי נשמרים בפרופיל דפדפן מבודד בדיסק; כשאתם מורידים מאתר שאתם מחוברים אליו, קובצי ה-Cookie נקראים ומועתקים במחשב הזה, נשלחים רק לאתר שממנו מורידים ולעולם אינם נשלחים ל-Creelbox.",
  privacy_4: "**הספרייה שלכם היא קבצים פשוטים.** ההגדרות, מצב התור, ההתחברויות בגילוי והכלים שהורדו נשמרים בתיקיית נתוני המשתמש (`%APPDATA%\\creelbox` ב-Windows כולל גרסה ניידת/Scoop, `~/Library/Application Support/creelbox` ב-macOS, `${XDG_CONFIG_HOME:-~/.config}/creelbox` ב-Linux, ו-`~/.var/app/io.github.MFayizE.Creelbox/config/creelbox` ב-Flatpak); הסרת ההתקנה משאירה את התיקייה הזו במקומה אלא אם תבחרו למחוק אותה. *שמירת קובץ אבחון* מסירה את שם המשתמש והנתיב של מערכת ההפעלה לפני אריזת היומנים.",
  privacy_warn_title: "הערת חשבון בעת שימוש ב-Cookies / התחברות ב'גילוי':",
  privacy_warn_body: "אתרים כמו YouTube עשויים לסמן — ולעיתים להגביל — חשבונות שה-Cookies שלהם משמשים כלי הורדה. אם אתם מתחברים בתוך 'גילוי' עבור סרטונים פרטיים או מוגבלי גיל, השתמשו בחשבון משני במידת האפשר.",
  faq_h2: "שאלות",
  faq_q1: "האם עליי להתקין את yt-dlp או FFmpeg בעצמי?",
  faq_a1: "לא. Creelbox מושך את שניהם בהפעלה הראשונה ושומר על yt-dlp מעודכן בעצמו. FFmpeg מותקן פעם אחת ונשמר בין עדכונים.",
  faq_q2: "למה יש דפדפן בתוך תוכנת הורדה?",
  faq_a2: "מכיוון שחלק מהסרטונים קיימים רק עבור חשבון שיכול לראות אותם, ומכיוון שמציאת סרטון קלה יותר מהעתקת הכתובת שלו. התחברות בתוך 'גילוי' מאפשרת ל-Creelbox למשוך את הסרטונים הפרטיים שלכם, רשימות 'לצפייה בהמשך' ו'סרטונים שאהבתם' ללא צורך בייצוא קובץ Cookie.",
  faq_q3: "האם כדאי להשתמש בחשבון שני?",
  faq_a3: "עבור YouTube, כן. הורדות כבדות מחשבון אחד עלולות למשוך תשומת לב. Creelbox מציע חשבון משני בשימוש ראשון מהסיבה הזו, והבחירה היא שלכם.",
  faq_q4: "האם התוכנה תפסיק לעבוד כשאתר ישנה את המבנה שלו?",
  faq_a4: "לפעמים, לזמן קצר. yt-dlp הוא זה שמתאים את עצמו, ו-Creelbox שומר עליו מעודכן אוטומטית, כך שרוב התקלות מתקנות את עצמן ללא עדכון אפליקציה.",
  faq_q5: "מדוע \"Best picture\" (AV1 / VP9) לעיתים לא מתנגן ב-QuickTime או בטלוויזיות ישנות?",
  faq_a5: "AV1 ו-VP9 מספקים את האיכות החדה ביותר בגודל קובץ קטן ביותר ומנגנים בצורה נקייה ב-VLC, mpv ודפדפנים מודרניים. לתאימות מובטחת בטלוויזיות ישנות, QuickTime או עורכי וידאו, בחרו כל פרופיל **Smart TV (MP4 · H.264)**.",
  faq_q6: "האם ניתן להוריד רק את השמע או להימנע ממגבלות קצב ברשימות השמעה גדולות?",
  faq_a6: "כן — חלצו שמע כפי שהוא או המירו ל-MP3, M4A, Opus, WAV או FLAC עם עטיפת אלבום ותגים מוטמעים. עבור רשימות השמעה גדולות, השאירו את **הורדות עדינות** על *מאוזן* או *זהיר* תחת *הגדרות → רשת* ושמרו על *הורדות בו-זמנית* נמוך (1–2).",
  faq_q7: "כמה שפות האפליקציה דוברת?",
  faq_a7: "הממשק מתורגם ל-{{LANG_COUNT}} שפות ועוקב אחר מערכת ההפעלה שלכם כברירת מחדל.",
  faq_q8: "האם זה חוקי?",
  faq_a8: "הורדת משהו שיש לכם זכות להחזיק בו היא חוקית. הורדת משהו שאין לכם זכות להחזיק בו אינה חוקית, ושום כלי לא משנה זאת. ראו את התנאים להלן.",
  trouble_h2: "כשמשהו משתבש",
  trouble_intro: "1. **בדקו את יומן השורה:** במסך *הורדות*, בחרו את הפריט שנכשל ופתחו את כרטיסיית **יומנים** במפקח הימני כדי לראות את הודעת מנוע ההורדה המדויקת.\n2. **שמרו קובץ אבחון:** עברו ל-*הגדרות → התנהגות → שמירת אבחון* כדי לארוז גרסאות ויומנים אחרונים עם נתיב תיקיית המשתמש שלכם מוסר.\n3. **פתחו דיווח על תקלה:** צרפו את החבילה הזו ב-[GitHub Issues](https://github.com/MFayizE/creelbox/issues) כדי שנוכל לשחזר ולתקן זאת במהירות.",
  trouble_terminal_summary: "הפעילו מהטרמינל עבור יומני הפעלה מפורטים (<code>--enable-logging --v=1</code>)",
  trouble_logs_note: "צרפו את הקובץ שנוצר או את פלט הטרמינל לדיווח התקלה שלכם.",
  tech_h2: "מתחת למכסה המנוע",
  tech_content: TECH_CONTENT,
  contrib_h2: "תרומה לפרויקט",
  contrib_line: "דיווח על באגים, תרגומים ({{LANG_COUNT}} שפות), ליטוש ממשק המשתמש ו-pull requests יתקבלו בברכה. קראו את [`CONTRIBUTING.md`](CONTRIBUTING.md) עבור commits קונבנציונליים, קטעי changelog, חוקי PR באנגלית בלבד ובדיקות נדרשות, ואת [`AGENTS.md`](AGENTS.md) עבור ארכיטקטורת בסיס הקוד.",
  tos_h2: "תנאי שימוש ורישיון",
  tos_note: "Creelbox הוא כלי שולחני לשימוש כללי לשימוש אישי. מה שאתם מורידים איתו, והאם יש לכם זכות לכך, היא אחריות שלכם — כולל תנאי האתר וחוקי זכויות היוצרים במקום מגוריכם. אל תשתמשו בו כדי להעתיק או להפיץ מחדש עבודה שאין לכם זכות עליה; המחברים אינם מקבלים אחריות לשימוש לרעה.",
  license_h2: "רישיון",
  license_note: "מופץ תחת [**GNU General Public License v3.0 or later (GPLv3)**](LICENSE) — חינמי, בקוד פתוח, ושלכם לשימוש. Creelbox החל כ-fork של [Arroxy](https://github.com/Arroxy/Arroxy) מאת [Antonio Orionus](https://github.com/antonio-orionus), שהודעות זכויות היוצרים שלו נשארות ב-`LICENSE` וב-`THIRD_PARTY_NOTICES.txt` כפי שהרישיון דורש; Creelbox אינו אותו פרויקט, אינו נושא את המיתוג שלו, ואינו מאושר או נתמך על ידי המחבר שלו. באגים כאן שייכים ל-[מאגר זה](https://github.com/MFayizE/creelbox/issues).",
  back_to_top: "↑ חזרה למעלה",
  footer_credit: "GPLv3 · נוצר על ידי <a href=\"https://github.com/MFayizE\">@MFayizE</a>",
};
