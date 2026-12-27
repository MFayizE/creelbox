const TECH_CONTENT = `<details>
<summary><strong>スタック</strong></summary>

- **Electron** — クロスプラットフォームのデスクトップシェル
- **React 19** + **TypeScript** — UI
- **Tailwind CSS v4** — スタイリング
- **Zustand** — 状態管理
- **yt-dlp** + **ffmpeg** — ダウンロード・マルチプレクサエンジン（実行時に取得：yt-dlp は最新に保たれ、ffmpeg/ffprobe は一度インストールされアップデート後も維持）
- **Vite** + **electron-vite** — ビルドツール
- **Vitest** + **Playwright** — ユニットテスト・E2E テスト

</details>

<details>
<summary><strong>前提条件とプラットフォーム設定 — 全プラットフォーム共通</strong></summary>

### 全プラットフォーム共通

| ツール | バージョン | インストール |
| --- | --- | --- |
| Git | 任意 | [git-scm.com](https://git-scm.com) |
| Node.js | 24.21.0 | \`mise install\` または \`.node-version\` |
| Bun | 1.4.2 | \`mise install\` または \`package.json\` \`packageManager\` |

推奨: \`mise\` をインストールし、チェックアウト内で \`mise install\` を実行します。mise を使わない場合は、\`bun run bootstrap\` の前に \`.node-version\` の Node.js と \`package.json\` の Bun を手動で有効化してください。

### Windows

\`\`\`powershell
powershell -c "irm bun.sh/install.ps1 | iex"
\`\`\`

ネイティブのリビルドには Visual Studio Build Tools (デスクトップ開発用 C++) と Python が必要な場合があります。

### macOS

\`\`\`bash
brew install mise
xcode-select --install
\`\`\`

クローン後、チェックアウト内で \`mise trust && mise install\` を実行してください。シェルがすでに \`fnm\`、\`nvm\`、または Homebrew の Bun を使用している場合は、Creelbox が Node.js 24.21.0 と Bun 1.4.2 を使用するように \`~/.zshrc\` で mise を有効化してください：

\`\`\`bash
printf '\\n# mise\\nif command -v mise >/dev/null 2>&1; then\\n  eval "$(mise activate zsh)"\\nfi\\n' >> ~/.zshrc
exec zsh
\`\`\`

### Linux (Ubuntu / Debian)

\`\`\`bash
curl -fsSL https://bun.sh/install | bash

# ビルド + Electron ランタイム依存
sudo apt install -y build-essential python3 tar libgtk-3-0 libnss3 libasound2t64

# E2E テストのみ (Electron にはディスプレイが必要)
sudo apt install -y xvfb
\`\`\`

</details>

### クローンと実行

\`\`\`bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
\`\`\`

### ビルドとパッケージ化

\`\`\`bash
bun run build        # 型チェック + コンパイル
bun run dist         # 現在の OS 向けパッケージ
bun run dist:win     # 対応ホストで Windows ターゲットをパッケージ
\`\`\`

> \`bun run bootstrap\` は依存関係をインストールし、Electron のネイティブモジュールをリビルドし、Electron を検証し、開発用の埋め込み ffmpeg/ffprobe を準備し、Playwright Chromium をインストールします。リリースビルドでは、yt-dlp、ffmpeg、ffprobe は実行時にアプリデータフォルダーで管理され、インストーラーには含まれません。`;

export const ja = {
  icon_alt: "Creelbox アイコン",
  hero_image_alt: "リンクを貼り付けるか、そのままブラウズしてください。ダウンロード進行中の Creelbox の URL 画面と内蔵ブラウザー。",
  hero_banner_line1: "リンクを貼り付けるか、",
  hero_banner_line2: "そのままブラウズ。",
  title: "**ユニバーサルな動画ダウンローダー**。YouTube を含む 2,000 以上のサイトに対応し、本格的なブラウザーを内蔵しています。<br />無料・オープンソースで、**Windows、macOS、Linux、Android** でずっと使い続けられます。",
  tagline: "広告なし。アカウント登録不要。アップセルなし。ダウンロードしたファイル以外、何もあなたのマシンから外部へ送信されません。",
  read_in_label: "言語：",
  read_in_summary: "この README を {{LANG_COUNT}} 言語で読む",
  badge_release_alt: "リリース",
  badge_build_alt: "ビルド",
  badge_website_alt: "ウェブサイト",
  badge_platforms_alt: "プラットフォーム",
  badge_license_alt: "ライセンス",
  badge_i18n_alt: "対応言語",
    cta_website: "ウェブサイト",
cta_latest: "↓ Creelbox をインストール",
  cta_screens: "画面を見る",
  cta_source: "ソースからビルド",
  cta_issue: "問題を報告",
  last_updated: "最終更新：{{LAST_UPDATED}}。",
  toc_heading: "目次",
  nav_start: "3 つの開始方法",
  nav_screens: "4 つの画面",
  nav_can: "取得できるもの",
  nav_sites: "2,000 以上のサイト",
  nav_install: "インストール",
  nav_privacy: "プライバシー",
  nav_faq: "FAQ",
  nav_tech: "ビルド",
  start_h2: "ダウンロードを開始する 3 つの方法",
  start_paste_h3: "リンクを貼り付ける",
  start_paste: "どこからでもアドレスをコピーすれば、Creelbox に切り替えたときに待機しています。ワンクリックでアクティブなプロフィールを使用してキューに直接送信でき、もう一度クリックすればステップバイステップの形式選択画面が開きます。",
  start_browse_h3: "ブラウズして探す",
  start_browse: "**探索**は、アプリに組み込まれた本格的なマルチタブブラウザーです。通常通りに動画を見つけ、「ダウンロード」をクリックするか、リンクを右クリックするか、ページ検出機能を使って複数のストリームを取得できます。",
  start_hotkey_h3: "ホットキーを使う",
  start_hotkey: "どのアプリからでもグローバルショートカット（`Ctrl+Shift+D` / `Cmd+Shift+D`）を押せば、ウィンドウを切り替えずにクリップボードにあるリンクをキューに追加できます。ブラウジングを続けながらダウンロードを開始できます。",
  screens_h2: "4 つの画面",
  screen_url_h3: "URL",
  screen_url_subtitle: "単一リンクと一括処理",
  screen_url: "リンクを 1 つ貼り付けると、Creelbox がその内容（単一動画、プレイリスト、チャンネル、ライブ配信）を読み取り、最適な選択肢を提示します。複数のリンクを一度に貼り付ければ、重複は自動的に整理されます。",
  screen_explore_h3: "探索",
  screen_explore_subtitle: "内蔵ライブブラウザー",
  screen_explore: "ライブタブを備えた本格的なブラウザーです。タブを離れて戻っても、スクロール位置や再生状態が維持されます。ここで一度サインインすれば、Cookie ファイルをエクスポートすることなく、非公開動画やメンバー限定動画を取得できます。現在のページのストリーム検出機能も備えています。",
  screen_downloads_h3: "ダウンロード",
  screen_downloads_subtitle: "キューとインスペクター",
  screen_downloads: "進行中および完了したすべてのダウンロードを、並べ替えや検索が可能なテーブルまたは広々としたカード形式で表示します。ステータス、種類、サイトでフィルタリングしたり、チェックを入れた行を一括操作したり、サイドパネルで書き込まれたファイル、パス、生のログを検査したりできます。",
  screen_profiles_h3: "プロフィール",
  screen_profiles_subtitle: "保存されたダウンロード設定",
  screen_profiles: "プロフィールとは、<em>「どのようにダウンロードするか」</em>という設定（解像度、コーデック、字幕、SponsorBlock、フォルダー、ファイル名）を保存したものです。最大 5 つまで URL クイックバーにピン留めしたり、プレイリストの項目ごとに割り当てたりできます。",
  more_screenshots_summary: "その他のスクリーンショット — 一括 URL 処理、プロフィールエディター、探索サインイン、8K HDR、トリミングとテーマ",
  shot_bulk_cap: "一括 URL 処理の行",
  shot_editor_cap: "プロフィールエディターとファイル名トークン",
  shot_explore_cap: "探索サインインの安全ガイダンス",
  shot_8k_cap: "8K HDR とコーデック選択",
  shot_audio_cap: "多言語音声トラック",
  shot_part_cap: "範囲スライダーとチャプタークリップ",
  shot_per_item_cap: "プレイリスト項目ごとのプロフィール上書き",
  shot_themes_cap: "ダークテーマとライトテーマ",
  android_h2: "Android 版 Creelbox",
  android_intro: "**Android 8.0+（64 ビット: `arm64-v8a`、`x86_64`）**向けのネイティブモバイル体験 — Capacitor 製で、`yt-dlp` + QuickJS-ng を内蔵し、端末上でのロスレス `MediaMuxer` HD 結合、共有シート連携（`Share → Creelbox`）、リアルタイムのページリンク検出を備えた広告なしの内蔵ブラウザ「探索」、SAF 保存フォルダ選択、フォアグラウンドサービスによるバックグラウンドダウンロードに対応しています。32 ビット Android 端末には対応していません。",
  android_shot_pull: "ダウンロードとクイックプロフィール",
  android_shot_explore: "探索とリアルタイム検出",
  android_shot_downloads: "ダウンロードとリアルタイムの進行状況",
  android_shot_profiles: "カスタムプロフィール",
  can_h2: "取得できるもの",
  can_quality_h3: "画質と音質",
  can_quality_summary: "• 最大 **8K (4320p) / 4K HDR10** (60 fps) または軽量な 480p–720p<br/>• **Best picture (AV1 · VP9)** または **Smart TV (MP4 · H.264)**<br/>• YouTube の **AI アップスケール** ストリームをデフォルトでスキップ<br/>• ステレオ、**サラウンド / Dolby** 音声、多言語トラックに対応<br/>• **Audio only** (そのまま、または MP3、M4A、Opus、WAV、FLAC) および字幕のみ",
  can_quality_1: "最大 **8K (4320p)**、4K UHD、1440p、1080p、720p 以下",
  can_quality_2: "**60 fps および HDR10** をそのまま保持（フラット化しません）",
  can_quality_3: "**AV1、VP9、H.264** — コーデックを選択するか、プロフィールで優先設定が可能",
  can_quality_4: "サイトが提供する **サラウンドおよび Dolby** 音声トラック",
  can_quality_5: "1 つの動画に含まれる **複数の音声言語** をダウンロードごとに選択可能",
  can_quality_6: "**Audio only** — そのまま保持、または MP3、M4A、Opus、WAV、FLAC に変換",
  can_pick_h3: "取得内容の選択",
  can_pick_summary: "• 単一動画、Mix、プレイリスト、チャンネル、ライブ配信<br/>• 範囲指定 (例: `1–10`)、チャプター、フレーム単位のトリミング、特定のトラック<br/>• **プレイリスト項目ごとに異なるプロフィールを割り当て**<br/>• **SponsorBlock** — チャプターとしてマーク、または 7 つのセグメントカテゴリをカット<br/>• チャプター、メタデータ、カバーアート、`.m3u` プレイリストを埋め込み",
  can_pick_1: "**動画の一部** — 範囲をドラッグするか、チャプターを選択。フレーム単位の正確なカットが可能",
  can_pick_2: "**プレイリストとチャンネル** — すべて、最初の N 件、またはチェックを入れたもの",
  can_pick_3: "**字幕** — サイトが持つあらゆる言語。埋め込みまたは別ファイルとして保存。字幕がない場合は自動生成キャプションに対応",
  can_pick_4: "**SponsorBlock** セグメントをチャプターとしてマーク、またはカット",
  can_pick_5: "**サムネイル、チャプター、メタデータ** をファイルに書き込み",
  can_where_h3: "保存先",
  can_where_summary: "• グローバルな保存先、またはプロフィールごとのフォルダー上書き<br/>• プロフィールとプレイリストの自動サブフォルダー作成と `.m3u` リスト<br/>• **14 種類のファイル名トークン** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• テンプレートで `/` を使用してネストされたフォルダーに自動分類<br/>• レート制限を防ぐための緩やかなリクエストペースと速度制限",
  can_where_1: "プロフィールごとのフォルダー、またはすべてを 1 つのフォルダーに保存",
  can_where_2: "テンプレートによるファイル名 — タイトル、アップローダー、日付、解像度、インデックス",
  can_where_3: "プレイリストをフォルダーとして保持し、`.m3u` を作成",
  can_where_4: "複数のダウンロードを同時に実行。必要に応じて速度制限を設定可能",
  sites_h2: "サイト",
  sites_line: "Creelbox は **YouTube** および **2,000 以上の動画、音声、放送サイト**（Vimeo、Twitch、SoundCloud、Bandcamp、Reddit、Dailymotion、PeerTube など）からダウンロードできます。ランタイム管理される `yt-dlp` および `FFmpeg` ダウンロードエンジンを搭載しており、コマンドライン設定不要でアプリ内で自動更新されます。",
  dl_h2: "インストール",
  dl_requirements: "**動作環境:** Windows 10/11 (x64) · macOS 13+（Apple Silicon および Intel） · Linux x86_64（AppImage、Flatpak、または tar.gz） · Android 8.0+（64 ビット APK） — Python、FFmpeg、CLI ツールは不要です。",
  dl_oneline_note: "Linux インストールスクリプトは `x86_64` ビルドを `~/.local/bin` にインストールし、`~/.local/bin` がまだ PATH に含まれていない場合は警告を表示します。",
  dl_platform_col: "プラットフォーム",
  dl_format_col: "ダウンロード",
  dl_notes_col: "備考",
  dl_win_package_note: "標準 NSIS インストーラー（`Setup.exe`）、ポータブル版（`.exe`、`%APPDATA%\\creelbox` を共有）、または Scoop（`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`）。",
  dl_mac_package_note: "`Applications` フォルダーにドラッグ（Apple Silicon & Intel）、または Homebrew cask でインストール。",
  dl_linux_package_note: "`x86_64` AppImage（`chmod +x`）、Flatpak バンドル、またはポータブル `.tar.gz` アーカイブ。",
  dl_android_package_note: "アプリ内アップデーターを備えた Android 8.0+ 向け 64 ビット APK（`arm64-v8a`、`x86_64`、または 64 ビット `universal`）。32 ビット Android には対応していません。",
  dl_cli_summary: "Homebrew およびワンライナーのシェルインストーラーコマンド",
  dl_grab: "最新リリースを入手",
  dl_win_first_h3: "Windows: 初回起動",
  dl_win_smartscreen_intro: "Creelbox はまだコード署名されていないため、初回起動時に Windows SmartScreen が警告を表示します。**「詳細情報」**を選択し、**「実行」**をクリックしてください。各リリースで公開されているチェックサムを使用して、実行前にファイルを検証できます。",
  dl_macos_first_h3: "macOS: 初回起動",
  dl_macos_first: "Homebrew の cask を使えば自動で処理されます。`.dmg` を直接ダウンロードした場合、初回起動は macOS によってブロックされます。**システム設定 → プライバシーとセキュリティ** を開いて **このまま開く** を選択するか、検疫フラグを解除してください:",
  dl_linux_first_h3: "Linux: 初回起動",
  dl_linux_first: "AppImage には実行権限（`chmod +x`）が必要です。Flatpak および tar.gz 版はそのまま実行できます。Wayland では、Creelbox はファイルダイアログとグローバルショートカットにポータルを使用します（必要に応じてデスクトップの「キーボードショートカット」設定で承認または割り当ててください）。ブラウザ Cookie の復号にはデスクトップの Secret Service（`org.freedesktop.secrets`）を使用します。GPU ドライバの問題でウィンドウが空白になる場合は、ユーザーデータフォルダに `{\"disable-hardware-acceleration\": true}` と記述した `argv.json` を作成して再起動してください。",
  shot_smartscreen_more_alt: "Windows SmartScreen、「詳細情報」が強調表示された状態",
  shot_smartscreen_run_alt: "Windows SmartScreen、「実行」が強調表示された状態",
  privacy_h2: "プライバシー",
  privacy_tip_title: "ローカルファースト設計",
  privacy_tip_body: "Creelbox にはユーザーアカウント、広告、トラッキングはありません。ダウンロード、プロフィール、探索ブラウザーのセッションは、すべてあなたのマシン内にのみ保存されます。",
  privacy_1: "**許可なく何も送信しません。** Creelbox がデフォルトで行う通信は、指定したサイトへのアクセス、自身の更新およびランタイムツール `yt-dlp` / `FFmpeg` を取得するための GitHub へのアクセス、そして起動時にセッショントークンを準備するための YouTube へのリクエストのみです。",
  privacy_2: "**オプションの匿名ハートビート（デフォルトでオフ）：** 「設定 → 動作」で有効にすると、アプリのバージョン、インストールチャネル、OS、言語、国、エンジン設定の健全性のみを毎日送信します。**ID、URL、動画タイトル、ファイル名は一切送信されません。**",
  privacy_3: "**ログイン状態は分離して保持されます。** 探索のセッションはディスク上の隔離されたブラウザプロフィールに保存されます。ログイン済みのサイトからダウンロードする際、Cookie はこのコンピュータ上で読み取られてコピーされ、ダウンロード先のサイトのみに送信され、Creelbox に送信されることは決してありません。",
  privacy_4: "**ライブラリは通常のファイルです。** 設定、キューの状態、探索のログイン情報、ダウンロードしたツールはユーザーデータフォルダに保存されます（Windows のポータブル/Scoop を含む場合は `%APPDATA%\\creelbox`、macOS では `~/Library/Application Support/creelbox`、Linux では `${XDG_CONFIG_HOME:-~/.config}/creelbox`、Flatpak では `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox`）。アンインストールしても、削除を選ばない限りこのフォルダは残ります。*診断ファイルを保存* はログをまとめる前に OS のユーザー名とパスを取り除きます。",
  privacy_warn_title: "Cookie / 探索サインイン使用時のアカウントに関する注意：",
  privacy_warn_body: "YouTube などのサイトは、ダウンロードツールによって Cookie が使用されているアカウントにフラグを立てたり、制限をかけたりする場合があります。非公開動画や年齢制限付き動画のために探索でサインインする場合は、可能な限りサブアカウントを使用してください。",
  faq_h2: "よくある質問",
  faq_q1: "yt-dlp や FFmpeg を自分でインストールする必要がありますか？",
  faq_a1: "いいえ。Creelbox は初回起動時に両方を取得し、yt-dlp は自動的に最新の状態に保たれます。FFmpeg は一度インストールされればアップデート後も維持されます。",
  faq_q2: "なぜダウンローダーにブラウザーが内蔵されているのですか？",
  faq_a2: "一部の動画は、それを閲覧できるアカウントでしか存在しないため、また動画の検索はアドレスをコピーするよりも簡単だからです。探索内でサインインすることで、Creelbox はクッキーファイルをエクスポートすることなく、あなた自身の非公開動画、「後で見る」、および「高評価」リストを取得できるようになります。",
  faq_q3: "サブアカウントを使うべきですか？",
  faq_a3: "YouTube の場合は、はい。1 つのアカウントで大量にダウンロードすると注目される可能性があります。そのため、Creelbox は初回起動時にサブアカウントの使用を推奨していますが、選択はあなた次第です。",
  faq_q4: "サイトが変更されたら使えなくなりますか？",
  faq_a4: "一時的にそうなることがあります。yt-dlp が適応を担当しており、Creelbox はそれを自動的に最新の状態に保つため、ほとんどの不具合はアプリのアップデートなしで自動的に修正されます。",
  faq_q5: "なぜ「Best picture」(AV1 / VP9) が QuickTime や古いテレビで再生できないことがありますか？",
  faq_a5: "AV1 と VP9 は最小のファイルサイズで最高の画質を提供し、VLC、mpv、最新のブラウザーで問題なく再生できます。古いテレビ、QuickTime、動画編集ソフトでの互換性を保証するには、**Smart TV (MP4 · H.264)** プロフィールを選択してください。",
  faq_q6: "音声だけを取得したり、大きなプレイリストでのレート制限を回避したりできますか？",
  faq_a6: "はい。音声をそのまま抽出するか、カバーアートやタグを埋め込んで MP3、M4A、Opus、WAV、FLAC に変換できます。大きなプレイリストの場合は、「設定 → ネットワーク」で「緩やかなダウンロード」を「バランス」または「慎重」に設定し、「同時ダウンロード数」を低く (1–2) してください。",
  faq_q7: "アプリは何言語に対応していますか？",
  faq_a7: "インターフェースは {{LANG_COUNT}} 言語に翻訳されており、デフォルトでシステム設定に従います。",
  faq_q8: "これは合法ですか？",
  faq_a8: "権利を持つコンテンツをダウンロードすることは合法です。権利を持たないものをダウンロードすることは違法であり、ツールによってそれが変わることはありません。以下の利用規約を参照してください。",
  trouble_h2: "問題が発生した場合",
  trouble_intro: "1. **行のログを検査する:** 「ダウンロード」画面で失敗した項目を選択し、右側のインスペクターの「ログ」タブを開いて、エンジンの正確なメッセージを確認してください。\n2. **診断ファイルを保存する:** 「設定 → 動作 → 診断情報を保存」から、ユーザーフォルダーのパスを削除した状態でバージョンと最近のログをバンドルしてください。\n3. **問題を報告する:** そのバンドルを [GitHub Issues](https://github.com/MFayizE/creelbox/issues) に添付してください。迅速に再現・修正します。",
  trouble_terminal_summary: "詳細な起動ログを確認するにはターミナルから起動してください (<code>--enable-logging --v=1</code>)",
  trouble_logs_note: "生成されたファイルまたはターミナルの出力を問題報告に添付してください。",
  tech_h2: "技術詳細",
  tech_content: TECH_CONTENT,
  contrib_h2: "貢献",
  contrib_line: "バグ報告、翻訳 ({{LANG_COUNT}} 言語)、UI の改善、プルリクエストを歓迎します。コミット規約、変更ログの断片、英語のみの PR ルール、必須チェックについては [`CONTRIBUTING.md`](CONTRIBUTING.md) を、コードベースのアーキテクチャについては [`AGENTS.md`](AGENTS.md) をお読みください。",
  tos_h2: "利用規約とライセンス",
  tos_note: "Creelbox は個人的な使用を目的とした汎用デスクトップツールです。ダウンロードするコンテンツ、およびその権利の有無については、サイトの利用規約や居住地の著作権法を含め、ユーザー自身の責任で判断してください。権利を持たない作品のコピーや再配布には使用しないでください。開発者は誤用に対して一切の責任を負いません。",
  license_h2: "ライセンス",
  license_note: "[**GNU General Public License v3.0 or later (GPLv3)**](LICENSE) の下でリリースされています。無料・オープンソースであり、ずっと使い続けられます。Creelbox は [Antonio Orionus](https://github.com/antonio-orionus) 氏による [Arroxy](https://github.com/Arroxy/Arroxy) のフォークとして始まりました。同氏の著作権表示はライセンスの要求に従い `LICENSE` および `THIRD_PARTY_NOTICES.txt` に保持されています。Creelbox はそのプロジェクトとは別物であり、ブランドを継承しておらず、作者による推奨やサポートも受けていません。バグ報告は [このリポジトリ](https://github.com/MFayizE/creelbox/issues) までお願いします。",
  back_to_top: "↑ トップへ戻る",
  footer_credit: "GPLv3 · <a href=\"https://github.com/MFayizE\">@MFayizE</a> により制作",
};
