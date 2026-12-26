const TECH_CONTENT = `<details>
<summary><strong>Stack</strong></summary>

- **Electron** — shell desktop multiplataforma
- **React 19** + **TypeScript** — interface
- **Tailwind CSS v4** — estilos
- **Zustand** — gerenciamento de estado
- **yt-dlp** + **ffmpeg** — mecanismo de download e mux (baixado em tempo de execução: yt-dlp mantido atualizado e ffmpeg/ffprobe instalados uma vez e mantidos entre atualizações)
- **Vite** + **electron-vite** — ferramentas de build
- **Vitest** + **Playwright** — testes unitários e de ponta a ponta

</details>

<details>
<summary><strong>Pré-requisitos e configuração por plataforma — Todas as plataformas, Windows, macOS e Linux</strong></summary>

### Todas as plataformas

| Ferramenta | Versão | Instalação |
| --- | --- | --- |
| Git | qualquer | [git-scm.com](https://git-scm.com) |
| Node.js | 24.21.0 | \`mise install\` ou \`.node-version\` |
| Bun | 1.4.2 | \`mise install\` ou \`package.json\` \`packageManager\` |

Recomendado: instale o \`mise\` e execute \`mise install\` no repositório clonado. Sem o mise, ative manualmente o Node.js de \`.node-version\` e o Bun de \`package.json\` antes de \`bun run bootstrap\`.

### Windows

\`\`\`powershell
powershell -c "irm bun.sh/install.ps1 | iex"
\`\`\`

Visual Studio Build Tools (Desenvolvimento para desktop com C++) e Python podem ser necessários para recompilações nativas.

### macOS

\`\`\`bash
brew install mise
xcode-select --install
\`\`\`

Após clonar, execute \`mise trust && mise install\` na pasta do projeto. Se o seu shell já usa \`fnm\`, \`nvm\` ou um Bun do Homebrew, ative o mise em \`~/.zshrc\` para que o Creelbox use Node.js 24.21.0 e Bun 1.4.2:

\`\`\`bash
printf '\\n# mise\\nif command -v mise >/dev/null 2>&1; then\\n  eval "$(mise activate zsh)"\\nfi\\n' >> ~/.zshrc
exec zsh
\`\`\`

### Linux (Ubuntu / Debian)

\`\`\`bash
curl -fsSL https://bun.sh/install | bash

# Dependências de build + runtime do Electron
sudo apt install -y build-essential python3 tar libgtk-3-0 libnss3 libasound2t64

# Somente testes E2E (o Electron precisa de um display)
sudo apt install -y xvfb
\`\`\`

</details>

### Clonar e executar

\`\`\`bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
\`\`\`

### Compilar e empacotar

\`\`\`bash
bun run build        # typecheck + compilação
bun run dist         # empacota para o sistema atual
bun run dist:win     # empacota alvos do Windows quando executado em um host compatível
\`\`\`

> \`bun run bootstrap\` instala dependências, recompila módulos nativos do Electron, verifica o Electron, prepara ffmpeg/ffprobe embutidos para desenvolvimento e instala o Chromium do Playwright. Builds de release baixam yt-dlp, ffmpeg e ffprobe de forma limpa em tempo de execução na pasta de dados do app — nenhum vai dentro do instalador.`;

export const pt = {
  icon_alt: "Ícone do Creelbox",
  hero_image_alt: "Creelbox: a tela de URL com um link pronto para baixar, ao lado do navegador integrado.",
  hero_banner_line1: "Cole um link",
  hero_banner_line2: "ou só navegue.",
  title: "**O baixador de vídeos universal** para YouTube e mais de 2.000 outros sites — com um navegador real integrado.<br />Gratuito, de código aberto e seu para sempre no **Windows, macOS, Linux e Android**.",
  tagline: "Sem anúncios. Sem contas. Sem vendas adicionais. Nada sai da sua máquina além do próprio download.",
  read_in_label: "Leia em:",
  read_in_summary: "Leia este README em {{LANG_COUNT}} idiomas",
  badge_release_alt: "Versão",
  badge_build_alt: "Build",
  badge_website_alt: "Site",
  badge_platforms_alt: "Plataformas",
  badge_license_alt: "Licença",
  badge_i18n_alt: "Idiomas",
    cta_website: "Site",
cta_latest: "↓ Instalar Creelbox",
  cta_screens: "Conheça as telas",
  cta_source: "Compilar do código-fonte",
  cta_issue: "Relatar um problema",
  last_updated: "Última atualização: {{LAST_UPDATED}}.",
  toc_heading: "Conteúdo",
  nav_start: "3 formas de baixar",
  nav_screens: "As 4 telas",
  nav_can: "O que ele baixa",
  nav_sites: "Mais de 2.000 sites",
  nav_install: "Instalar",
  nav_privacy: "Privacidade",
  nav_faq: "FAQ",
  nav_tech: "Compilar",
  start_h2: "Três formas de iniciar um download",
  start_paste_h3: "Cole um link",
  start_paste: "Copie um endereço em qualquer lugar e o Creelbox já o deixa pronto quando você voltar ao app. Um clique envia direto para a fila com o seu perfil ativo; mais um clique abre o seletor de formatos passo a passo.",
  start_browse_h3: "Navegue até ele",
  start_browse: "O **Explorar** é um navegador real com várias abas integrado diretamente ao app. Encontre um vídeo como você faria normalmente, clique em **Baixar**, clique com o botão direito em qualquer link ou capture vários streams pelo detector da página.",
  start_hotkey_h3: "Use o atalho",
  start_hotkey: "Pressione o atalho global (`Ctrl+Shift+D` / `Cmd+Shift+D`) em qualquer aplicativo para colocar na fila o link que estiver na área de transferência sem trocar de janela, para os downloads começarem enquanto você continua lendo.",
  screens_h2: "As quatro telas",
  screen_url_h3: "URL",
  screen_url_subtitle: "Links únicos e lotes",
  screen_url: "Cole um link e o Creelbox lê o que há ali de fato — um vídeo avulso, uma playlist, um canal ou uma transmissão ao vivo — e oferece as opções adequadas. Cole vários links de uma vez e as duplicatas são removidas automaticamente.",
  screen_explore_h3: "Explorar",
  screen_explore_subtitle: "Navegador integrado ao vivo",
  screen_explore: "Um navegador real com abas vivas: saia de uma aba e volte encontrando-a exatamente onde parou e ainda reproduzindo. Entre uma vez aqui para baixar vídeos privados ou de membros sem precisar exportar arquivo de cookies, além de contar com um detector de streams para a página atual.",
  screen_downloads_h3: "Downloads",
  screen_downloads_subtitle: "Fila e inspetor",
  screen_downloads: "Tudo o que está em andamento e concluído, em uma tabela ordenável e pesquisável ou em cartões espaçosos. Filtre por status, tipo ou site; execute ações em lote nas linhas marcadas; inspecione arquivos gravados, caminhos e logs brutos no painel lateral.",
  screen_profiles_h3: "Perfis",
  screen_profiles_subtitle: "Receitas de download salvas",
  screen_profiles: "Um perfil é uma resposta salva para <em>\"como isto deve ser baixado?\"</em> — resolução, codec, legendas, SponsorBlock, pasta e nome de arquivo. Fixe até 5 na barra rápida de URL ou atribua por item da playlist.",
  more_screenshots_summary: "Mais capturas de tela — URLs em lote, Editor de perfis, Login do Explorar, 8K HDR, Recorte e Temas",
  shot_bulk_cap: "Linhas em lote de URLs em massa",
  shot_editor_cap: "Editor de perfis e variáveis de nome de arquivo",
  shot_explore_cap: "Orientações de segurança para login no Explorar",
  shot_8k_cap: "Seleção de 8K HDR e codec",
  shot_audio_cap: "Faixas de áudio em vários idiomas",
  shot_part_cap: "Controle deslizante de intervalo e clipes por capítulo",
  shot_per_item_cap: "Substituições de perfil por item da playlist",
  shot_themes_cap: "Temas escuro e claro",
  android_h2: "Creelbox para Android",
  android_intro: "Experiência móvel nativa para **Android 8.0+ (64 bits: `arm64-v8a`, `x86_64`)** — feito com Capacitor, `yt-dlp` + QuickJS-ng integrados, mesclagem HD sem perdas no dispositivo via `MediaMuxer`, recebimento pela folha de compartilhamento (`Share → Creelbox`), navegador Explorar integrado sem anúncios com detecção de links ao vivo, seletor de pasta de destino SAF e downloads em segundo plano com serviço em primeiro plano. Dispositivos Android 32 bits não são suportados.",
  android_shot_pull: "Download e perfis rápidos",
  android_shot_explore: "Explorar e detecção ao vivo",
  android_shot_downloads: "Downloads e progresso ao vivo",
  android_shot_profiles: "Perfis personalizados",
  can_h2: "O que ele consegue baixar",
  can_quality_h3: "Imagem e som",
  can_quality_summary: "• Até **8K (4320p) / 4K HDR10** a 60 fps ou 480p–720p compactos<br/>• **Melhor imagem (AV1 · VP9)** ou **Smart TV (MP4 · H.264)**<br/>• Pula streams **ampliados por IA** do YouTube por padrão<br/>• Estéreo compatível, áudio **Surround / Dolby** e faixas em vários idiomas<br/>• **Somente áudio** (mantido como está ou em MP3, M4A, Opus, WAV, FLAC) e somente legendas",
  can_quality_1: "Até **8K (4320p)**, passando por 4K UHD, 1440p, 1080p, 720p e inferiores",
  can_quality_2: "**60 fps e HDR10** preservados como estão, sem achatamento",
  can_quality_3: "**AV1, VP9 e H.264** — escolha o codec ou deixe um perfil dar preferência",
  can_quality_4: "Faixas de áudio **Surround e Dolby** quando o site oferece",
  can_quality_5: "**Vários idiomas de áudio** em um mesmo vídeo, escolhidos por download",
  can_quality_6: "**Somente áudio**, mantido como está ou convertido para MP3, M4A, Opus, WAV ou FLAC",
  can_pick_h3: "Escolhendo o que baixar",
  can_pick_summary: "• Vídeos avulsos, Mixes, playlists, canais e transmissões ao vivo<br/>• Escolha intervalos (ex.: `1–10`), capítulos, cortes com precisão de quadro ou faixas específicas<br/>• **Atribua perfis diferentes por item da playlist**<br/>• **SponsorBlock** — marque como capítulos ou corte 7 categorias de segmentos<br/>• Embuta capítulos, metadados, capa e playlists `.m3u`",
  can_pick_1: "**Parte de um vídeo** — arraste um intervalo ou escolha capítulos, com corte exato quando precisar do quadro certo",
  can_pick_2: "**Playlists e canais** — tudo, os primeiros N ou os que você marcar",
  can_pick_3: "**Legendas** em qualquer idioma disponível no site, embutidas ou ao lado do arquivo, com legendas automáticas quando não houver outra opção",
  can_pick_4: "Segmentos do **SponsorBlock** marcados como capítulos ou removidos",
  can_pick_5: "**Miniaturas, capítulos e metadados** gravados dentro do arquivo",
  can_where_h3: "Para onde vai",
  can_where_summary: "• Destino global ou pastas específicas por perfil<br/>• Subpastas automáticas de perfil e playlist com listas `.m3u`<br/>• **14 variáveis de nome de arquivo** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• Use `/` nos modelos para organizar automaticamente em pastas aninhadas<br/>• Controle suave de ritmo de requisições e limites de velocidade para evitar bloqueios",
  can_where_1: "Uma pasta por perfil ou uma única para tudo",
  can_where_2: "Nomes de arquivo a partir de um modelo — título, canal, data, resolução, índice",
  can_where_3: "Playlists organizadas em pastas, com um `.m3u` ao lado",
  can_where_4: "Vários downloads simultâneos, com limite de velocidade se desejar",
  sites_h2: "Sites",
  sites_line: "O Creelbox baixa do **YouTube** e de **mais de 2.000 outros sites de vídeo, áudio e transmissão** — incluindo Vimeo, Twitch, SoundCloud, Bandcamp, Reddit, Dailymotion e PeerTube. Impulsionado pelos mecanismos `yt-dlp` e `FFmpeg` gerenciados em tempo de execução, que são atualizados automaticamente dentro do app sem nenhuma configuração por linha de comando.",
  dl_h2: "Instalação",
  dl_requirements: "**Requisitos:** Windows 10/11 (x64) · macOS 13+ (Apple Silicon e Intel) · Linux x86_64 (AppImage, Flatpak ou tar.gz) · Android 8.0+ (APK 64 bits) — não requer Python, FFmpeg nem ferramentas de CLI.",
  dl_oneline_note: "O script instalador para Linux instala a versão `x86_64` em `~/.local/bin` e avisa se `~/.local/bin` ainda não estiver no seu PATH.",
  dl_platform_col: "Plataforma",
  dl_format_col: "Download",
  dl_notes_col: "Observações",
  dl_win_package_note: "Instalador NSIS padrão (`Setup.exe`), Portátil (`.exe`, compartilha `%APPDATA%\\creelbox`) ou Scoop (`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`).",
  dl_mac_package_note: "Arraste para `Applications` (Apple Silicon e Intel) ou instale via Homebrew cask.",
  dl_linux_package_note: "`x86_64` AppImage (`chmod +x`), pacote Flatpak ou arquivo portátil `.tar.gz`.",
  dl_android_package_note: "APKs 64 bits para Android 8.0+ (`arm64-v8a`, `x86_64` ou `universal` 64 bits) com atualizador integrado; Android 32 bits não é suportado.",
  dl_cli_summary: "Comandos do Homebrew e instalador de linha única no shell",
  dl_grab: "Baixar a versão mais recente",
  dl_win_first_h3: "Windows: primeira execução",
  dl_win_smartscreen_intro: "O Creelbox ainda não tem assinatura de código, então o Windows SmartScreen exibirá um aviso na primeira vez. Escolha **Mais informações** e depois **Executar assim mesmo**. Os checksums publicados em cada lançamento permitem verificar o arquivo antes de executá-lo.",
  dl_macos_first_h3: "macOS: primeira execução",
  dl_macos_first: "O cask do Homebrew cuida disso para você. Se você baixou o `.dmg` diretamente, o macOS vai bloquear a primeira abertura; abra **Ajustes do Sistema → Privacidade e Segurança** e escolha **Abrir Mesmo Assim**, ou remova o atributo de quarentena:",
  dl_linux_first_h3: "Linux: primeira execução",
  dl_linux_first: "O AppImage precisa da permissão de execução (`chmod +x`). As versões Flatpak e tar.gz funcionam como estão. No Wayland, o Creelbox usa o portal para diálogos de arquivo e atalhos globais (confirme ou associe o atalho nas configurações de Atalhos de Teclado da sua área de trabalho, se necessário); a descriptografia de cookies do navegador usa o Secret Service do ambiente (`org.freedesktop.secrets`). Se a janela abrir em branco devido a um problema no driver da GPU, crie `argv.json` na pasta de dados do usuário com `{\"disable-hardware-acceleration\": true}` e reinicie.",
  shot_smartscreen_more_alt: "Windows SmartScreen com Mais informações destacado",
  shot_smartscreen_run_alt: "Windows SmartScreen com Executar assim mesmo destacado",
  privacy_h2: "Privacidade",
  privacy_tip_title: "Local por padrão.",
  privacy_tip_body: "O Creelbox não tem contas de usuário, anúncios nem rastreamento. Seus downloads, perfis e sessões do navegador Explorar ficam estritamente na sua própria máquina.",
  privacy_1: "**Nada sai sem pedir.** O único tráfego que o Creelbox faz por padrão é para os sites que você indicar, para o GitHub em busca das próprias atualizações e das ferramentas em tempo de execução `yt-dlp` / `FFmpeg`, e uma solicitação ao YouTube na inicialização para preparar tokens de sessão.",
  privacy_2: "**Pulso anônimo opcional (desativado por padrão):** se ativado em *Configurações → Comportamento*, envia um ping diário apenas com versão do app, canal de instalação, sistema operacional, idioma, país e integridade da configuração do mecanismo — **nunca IDs, URLs, títulos de vídeos ou nomes de arquivo**.",
  privacy_3: "**Os logins ficam separados.** As sessões no Explorar ficam em um perfil de navegador isolado no disco; quando você baixa de um site em que está conectado, os cookies são lidos e copiados neste computador, enviados apenas para o site que está sendo baixado e nunca para o Creelbox.",
  privacy_4: "**Sua biblioteca são arquivos simples.** Configurações, estado da fila, logins do Explorar e ferramentas baixadas ficam na sua pasta de dados do usuário (`%APPDATA%\\creelbox` no Windows, incluindo Portátil/Scoop, `~/Library/Application Support/creelbox` no macOS, `${XDG_CONFIG_HOME:-~/.config}/creelbox` no Linux e `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox` no Flatpak); desinstalar mantém essa pasta intacta, a menos que você opte por excluí-la. *Salvar arquivo de diagnóstico* remove seu nome de usuário e caminhos do sistema antes de empacotar os logs.",
  privacy_warn_title: "Aviso sobre a conta ao usar Cookies / login do Explorar:",
  privacy_warn_body: "Sites como o YouTube podem sinalizar — e às vezes restringir — contas cujos cookies são usados por ferramentas de download. Se você fizer login no Explorar para vídeos privados ou com restrição de idade, use uma conta secundária sempre que possível.",
  faq_h2: "Perguntas",
  faq_q1: "Preciso instalar o yt-dlp ou o FFmpeg por conta própria?",
  faq_a1: "Não. O Creelbox baixa os dois na primeira execução e mantém o yt-dlp atualizado sozinho. O FFmpeg é instalado uma vez e preservado entre atualizações.",
  faq_q2: "Por que um navegador dentro de um baixador?",
  faq_a2: "Porque alguns vídeos só existem para uma conta autorizada a vê-los, e porque encontrar um vídeo navegando é mais fácil do que copiar o endereço. Fazer login dentro do Explorar permite que o Creelbox baixe seus vídeos privados e suas listas Assistir mais tarde e Vídeos curtidos sem precisar exportar um arquivo de cookies.",
  faq_q3: "Usar uma conta secundária é uma boa ideia?",
  faq_a3: "Para o YouTube, sim. Downloads intensivos em uma única conta podem chamar atenção para ela. O Creelbox sugere uma conta secundária no primeiro uso por esse motivo, e a escolha é sua.",
  faq_q4: "Ele vai quebrar quando um site mudar?",
  faq_a4: "Às vezes, por pouco tempo. Quem se adapta é o yt-dlp, e o Creelbox o mantém atualizado automaticamente, então a maioria das falhas se resolve sozinha sem precisar atualizar o app.",
  faq_q5: "Por que \"Melhor imagem\" (AV1 / VP9) às vezes não toca no QuickTime ou em TVs mais antigas?",
  faq_a5: "AV1 e VP9 oferecem a melhor nitidez no menor tamanho de arquivo e funcionam perfeitamente no VLC, mpv e navegadores modernos. Para garantir compatibilidade em TVs antigas, QuickTime ou editores de vídeo, escolha qualquer perfil **Smart TV (MP4 · H.264)**.",
  faq_q6: "Posso baixar só o áudio ou evitar limites de taxa em playlists grandes?",
  faq_a6: "Sim — extraia o áudio como está ou converta para MP3, M4A, Opus, WAV ou FLAC com capa e tags embutidas. Para playlists grandes, mantenha **Downloads suaves** em *Equilibrado* ou *Cuidadoso* em *Configurações → Rede* e deixe *Downloads simultâneos* baixo (1–2).",
  faq_q7: "Quantos idiomas o app fala?",
  faq_a7: "A interface é traduzida para {{LANG_COUNT}} idiomas e acompanha o idioma do seu sistema por padrão.",
  faq_q8: "Isso é legal?",
  faq_a8: "Baixar algo que você tem o direito de ter é. Baixar algo que você não tem não é, e nenhuma ferramenta muda isso. Veja os termos abaixo.",
  trouble_h2: "Quando algo dá errado",
  trouble_intro: "1. **Inspecione o log da linha:** na tela *Downloads*, selecione o item com falha e abra a aba **Logs** no inspetor à direita para ver a mensagem exata do mecanismo.\n2. **Salve um arquivo de diagnóstico:** vá em *Configurações → Comportamento → Salvar arquivo de diagnóstico* para reunir versões e logs recentes com o caminho da sua pasta de usuário removido.\n3. **Abra uma issue:** anexe esse pacote em [GitHub Issues](https://github.com/MFayizE/creelbox/issues) para que possamos reproduzir e corrigir rapidamente.",
  trouble_terminal_summary: "Iniciar pelo terminal para ver logs detalhados de inicialização (<code>--enable-logging --v=1</code>)",
  trouble_logs_note: "Anexe o arquivo gerado ou a saída do terminal ao seu relato de problema.",
  tech_h2: "Por baixo dos panos",
  tech_content: TECH_CONTENT,
  contrib_h2: "Contribuições",
  contrib_line: "Relatos de bugs, traduções ({{LANG_COUNT}} idiomas), melhorias visuais e pull requests são bem-vindos. Leia [`CONTRIBUTING.md`](CONTRIBUTING.md) para commits convencionais, fragmentos de changelog, regras de PR apenas em inglês e verificações obrigatórias, e [`AGENTS.md`](AGENTS.md) para a arquitetura do código.",
  tos_h2: "Termos de uso e licença",
  tos_note: "O Creelbox é uma ferramenta desktop de uso geral para uso pessoal. O que você baixa com ele e se tem o direito de fazê-lo são decisões e responsabilidades suas — incluindo os termos dos sites e as leis de direitos autorais do local onde você mora. Não o utilize para copiar ou redistribuir obras sobre as quais você não tenha direito; os autores não assumem nenhuma responsabilidade por uso indevido.",
  license_h2: "Licença",
  license_note: "Distribuído sob a [**GNU General Public License v3.0 or later (GPLv3)**](LICENSE) — gratuito, de código aberto e seu para sempre. O Creelbox começou como um fork do [Arroxy](https://github.com/Arroxy/Arroxy), de [Antonio Orionus](https://github.com/antonio-orionus), cujos avisos de direitos autorais permanecem em `LICENSE` e `THIRD_PARTY_NOTICES.txt` conforme exigido pela licença; o Creelbox não é aquele projeto, não carrega nenhuma marca dele e não é endossado nem mantido pelo seu autor. Problemas aqui devem ser relatados [neste repositório](https://github.com/MFayizE/creelbox/issues).",
  back_to_top: "↑ Voltar ao topo",
  footer_credit: "GPLv3 · Desenvolvido por <a href=\"https://github.com/MFayizE\">@MFayizE</a>",
};
