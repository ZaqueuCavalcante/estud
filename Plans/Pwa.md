# PWA: instalar o Estud no Android e no iPhone

Trazer para o Estud a instalação como app que o Molecando já tem: ícone na tela de início, abertura em
tela cheia, botão "Instalar" no Android e guia passo a passo no iPhone.

Referência: `molecando@8634f86`, pasta `web/`. Este documento é só o plano, nenhum código foi alterado.

## Resumo

- Dá para reaproveitar quase tudo. O trabalho é quase todo de front, sem migration nem endpoint novo.
- **Android**: o navegador entrega um evento de instalação, e o nosso botão abre a caixa nativa.
- **iPhone**: não existe instalação por código. O botão abre um guia com o caminho do navegador em uso.
- Quatro coisas **não** devem ser copiadas como estão: versão do módulo sem ajuste, `autoUpdate`,
  service worker passando pelas rotas de login e bloqueio de zoom (ver "O que muda no Estud").
- A entrega sai em 3 PRs, e o primeiro já deixa o Estud instalável.

## Como o Molecando faz

| Peça | Arquivo em `web/` | O que faz |
|---|---|---|
| Módulo | `nuxt.config.ts` (`pwa`) | `@vite-pwa/nuxt` gera o manifest e o service worker |
| Ícones | `public/pwa/` | 192, 512, maskable 512 e apple-touch 180 |
| Sem internet | `public/offline/index.html` | HTML puro, servido pelo service worker quando a navegação falha |
| Regras de instalação | `app/composables/usePwaInstalar.ts` | Decide entre Android e iPhone e controla as dispensas do banner |
| Navegador do iPhone | `app/utils/navegadorIos.ts` | Lê o user agent; tem teste unitário |
| Banner | `app/components/PwaInstalarBanner.vue` | Convite, "Instalando...", "App instalado!" |
| Guia do iPhone | `app/components/PwaGuiaIphone.vue`, `PwaGuiaDesenho.vue`, `PwaGuiaToque.vue` | Modal em tela cheia com carrossel de desenhos em SVG |
| Abertura | `app/components/AppSplash.vue` | Continua a splash nativa até o app ficar pronto |
| Entrada fixa | `app/pages/mais.vue` | "Instalar" continua disponível depois de fechar o banner |
| Modo do app | `app/utils/modoDoApp.ts` | Manda `X-App-Mode` no login, e o back grava `pwa` ou `browser` |

### Android

1. O Chrome dispara `beforeinstallprompt` quando o app pode ser instalado e ainda não foi. O módulo guarda
   o evento (`client.installPrompt: true`).
2. O banner aparece depois da 2ª página ou de 30 s. Fechar esconde por 2 dias; na 3ª vez, para sempre.
3. "Instalar" abre a caixa nativa.
4. O `appinstalled` chega antes de o ícone existir. O banner mostra "Instalando..." e consulta
   `getInstalledRelatedApps()` a cada 2 s, por até 60 s. Isso depende do `related_applications` no manifest.

### iPhone e iPad

O guia muda conforme o navegador:

| Onde a pessoa está | O que o guia mostra |
|---|---|
| Safari 26+ no iPhone | `•••` → Compartilhar → Adicionar à Tela de Início → Adicionar |
| Safari mais antigo | Compartilhar na barra de baixo → Adicionar à Tela de Início → Adicionar |
| Safari no iPad | Compartilhar na barra de cima → mesmos passos |
| Chrome | Compartilhar na barra de endereço → mesmos passos |
| Dentro do Instagram, WhatsApp etc. | "Abra no Safari", com botão de copiar o link |
| Firefox, Edge e outros | Também sugere o Safari |

Não há como saber, pelo Safari, se o app já foi instalado. O banner some só com as dispensas ou quando o
Estud é aberto pelo ícone.

## O que muda no Estud

### 1. O módulo precisa de dois ajustes para buildar

O Estud está no Nuxt 4.4.6 com Vite 7.3.5; o Molecando, no Nuxt 4.7.1 com Vite 8.4.2. Testei
`@vite-pwa/nuxt@2.0.5` numa cópia descartável do `Web/`:

| Tentativa | Resultado |
|---|---|
| Só o módulo | Build quebra: `Cannot find package 'rolldown'` |
| Com `rolldown@1.4.0` em `devDependencies` | Build quebra: o padrão `**/_payload.json` não encontra arquivos |
| Com `rolldown` e `generateSW.globStrict: false` | Build passa, service worker ativa e a tela sem internet abre |

A cópia usou ícones do Molecando e fontes do Google desligadas, porque o ambiente não alcança todos os
provedores. O teste não cobriu instalação em celular de verdade.

Alternativa: atualizar antes para o Nuxt 4.7 com Vite 8. É uma mudança maior e não precisa travar o PWA.
Usar a versão 1.1.1 do módulo não compensa: a configuração muda de nome (`workbox`) e ela recusa
`networkTimeoutSeconds` com `NetworkOnly`, que a tela sem internet usa.

O módulo também não colocou o `<link rel="manifest">` na página durante o teste. Ele precisa ser declarado
em `app.head.link`, como o Molecando faz.

### 2. `registerType: 'prompt'`, não `'autoUpdate'`

O service worker gerado inclui `_nuxt/builds/latest.json`, que muda a cada build. Com `autoUpdate`, o módulo
chama `window.location.reload()` quando uma versão nova é ativada. Na prática, **cada deploy poderia
recarregar a página de quem está com o Estud aberto**, e um professor perderia a chamada ou as notas ainda
não salvas.

Com `'prompt'` e sem tela de aviso, a versão nova espera o app ser fechado. Isso é seguro porque o service
worker só guarda a tela sem internet e os ícones: as páginas continuam vindo do servidor.

### 3. O service worker não toca em `/api`

Google e SSO fazem navegações de página inteira por `/api/identity/...`. A regra do Molecando vale para
qualquer navegação, com limite de 10 s. Um callback lento cairia na tela "Sem internet" com o código de
login já consumido. A regra do Estud exclui `/api/`.

### 4. Nada autenticado em cache

O Molecando guarda a tela de entregas para uso sem internet. No Estud, notas, frequência e documentos são
dados pessoais e o aparelho pode ser compartilhado, então nenhuma página ou resposta da API é guardada.
O cache de `/_nuxt` também fica fora: sem telas offline ele traz pouco ganho sobre o cache normal do navegador.

### 5. Não bloquear o zoom

O Molecando usa `user-scalable=no` e um plugin que cancela a pinça. No Estud isso prejudica a acessibilidade
e a leitura de grades e calendários. Fica de fora.

### 6. Tema claro e escuro

O Molecando só tem tema claro. O manifest aceita uma cor de fundo só, então a sugestão é usar o violeta da
marca (`#6b3de8`, `violet-600`) no `background_color` e na splash. Funciona nos dois temas e emenda com o ícone.
O `theme-color` continua dinâmico no `app.vue`. Banner e guia usam os tokens do Nuxt UI (`bg-default`,
`text-highlighted`, `primary`) no lugar das cores do Molecando.

### 7. Layout

O Estud não tem barra de navegação embaixo, então o banner fica a `1rem` do fim da tela. Se algum elemento
usar `env(safe-area-inset-*)`, é preciso `viewport-fit=cover` no viewport; sem isso o valor é zero. O Molecando
usa os `env()` sem essa opção. Para a primeira versão, manter o viewport atual e não depender deles.

## Pontos de atenção no login

- **O app do iPhone não compartilha a sessão com o Safari.** Quem instala precisa entrar de novo. O último
  passo do guia deve avisar.
- **Magic link abre no navegador, não no app do iPhone.** Ele é usado no primeiro acesso e nos convites, e
  essas contas (aluno, professor e cadastro novo) nascem com uma senha aleatória que a pessoa não conhece.
  No app, ela precisa entrar com Google ou SSO, ou criar a senha em "Esqueci minha senha". O guia do iPhone
  deve dizer isso antes de a pessoa instalar.
- **A sessão dura 6000 minutos** (cerca de 4 dias, `appsettings.Production.json`) e não é renovada. Num app
  instalado isso incomoda mais do que no navegador. É uma decisão de segurança separada, listada abaixo.
- **Google e SSO saem do domínio e voltam.** Precisam ser testados com o app instalado nos dois sistemas.

## Implementação

### PR 1: Estud instalável

- `Web/package.json` e `pnpm-lock.yaml`: `@vite-pwa/nuxt` e `rolldown` em `devDependencies`.
- `Web/public/pwa/`: `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` e `apple-touch-icon.png` (180),
  gerados do `EstudIcon.vue`. O maskable e o do iPhone têm fundo violeta até a borda, sem transparência, com
  o "e" dentro dos 80% centrais.
- `Web/public/offline/index.html`: adaptado do Molecando, com a marca do Estud e suporte a tema escuro por
  `prefers-color-scheme`.
- `Web/nuxt.config.ts`:

```ts
app: {
  head: {
    meta: [
      { name: 'mobile-web-app-capable', content: 'yes' },
      { name: 'apple-mobile-web-app-title', content: 'Estud' }
    ],
    link: [
      { rel: 'manifest', href: '/manifest.webmanifest' },
      { rel: 'apple-touch-icon', href: '/pwa/apple-touch-icon.png' }
    ]
  }
},

routeRules: {
  '/sw.js': { headers: { 'cache-control': 'no-cache' } }
},

pwa: {
  registerType: 'prompt',
  manifest: {
    id: '/',
    name: 'Estud - Gestão Educacional',
    short_name: 'Estud',
    description: 'Organize sua instituição de ensino com excelência!',
    lang: 'pt-BR',
    start_url: '/home',
    scope: '/',
    display: 'standalone',
    background_color: '#6b3de8',
    theme_color: '#6b3de8',
    icons: [
      { src: '/pwa/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/pwa/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/pwa/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
    ],
    related_applications: [{ platform: 'webapp', url: 'https://estud.com.br/manifest.webmanifest' }]
  },
  generateSW: {
    globStrict: false,
    navigateFallback: null,
    globPatterns: ['offline/index.html', 'pwa/*.png'],
    runtimeCaching: [{
      urlPattern: ({ request, url }) => request.mode === 'navigate' && !url.pathname.startsWith('/api/'),
      handler: 'NetworkOnly',
      options: { networkTimeoutSeconds: 10, precacheFallback: { fallbackURL: '/offline' } }
    }]
  },
  client: { installPrompt: true }
}
```

O trecho mostra só o que entra; as chaves existentes continuam. `start_url: '/home'` abre direto no sistema.
Sem sessão, o middleware atual manda para `/`, que tem o botão "Entrar".

### PR 2: convite e guia de instalação

| Arquivo novo em `Web/app/` | Base no Molecando |
|---|---|
| `utils/ios-browser.ts` | `navegadorIos.ts` |
| `utils/app-mode.ts` | `modoDoApp.ts`, sem o header |
| `composables/usePwaInstall.ts` | `usePwaInstalar.ts` |
| `components/pwa/InstallBanner.vue` | `PwaInstalarBanner.vue` |
| `components/pwa/IosGuide.vue` | `PwaGuiaIphone.vue` |
| `components/pwa/IosGuideDrawing.vue` | `PwaGuiaDesenho.vue` |
| `components/pwa/IosGuideTouch.vue` | `PwaGuiaToque.vue` |

- `layouts/default.vue` recebe o banner e o guia. O banner também confere se a conta está
  carregada, para nunca aparecer a quem não está logado.
- `pages/account/index.vue` ganha o item fixo "Instalar app", visível só quando dá para instalar.
- Nomes em inglês, `@click` com arrow function e poucos comentários, como pede o `CLAUDE.md`.
- Os desenhos trocam "molecando.com.br", o nome, as cores e o ícone pelos do Estud.
- A página `/ios-pwa` e o estado `simulado` são marcados como temporários no Molecando. Se ajudarem no
  desenvolvimento, ficam em `pages/dev/`, sem ir para o composable de produção.
- `test/unit/utils/ios-browser.test.ts`: portar os casos de user agent do Molecando.

### PR 3: acabamento e medição

- `components/AppSplash.vue` com o CSS em `main.css`, só em `display-mode: standalone`, respeitando
  `prefers-reduced-motion`. O Molecando segura a splash por 1,4 s; no Estud, tirar assim que o app
  estiver pronto, sem tempo mínimo.
- Medição pelo PostHog, que o Estud já usa: propriedade `app_mode` (`pwa` ou `browser`) e eventos
  `pwa_install_clicked`, `pwa_installed`, `pwa_banner_dismissed` e `pwa_ios_guide_opened`.
- O header `X-App-Mode` não entra. No Molecando ele alimenta o histórico de logins (`UserSignIn`), que o
  Estud não tem.

## Testes

O service worker não roda em `nuxt dev`: usar `pnpm build` e `pnpm preview`. Em celular é preciso HTTPS.

**Automático**

- Unitários do `ios-browser.ts`.
- `pnpm build` precisa passar. O workflow de PR roda só os testes unitários do front, então um erro como o do
  `rolldown` não apareceria nele. Vale adicionar o build ao `pr.tests.yml` junto do PR 1.

**Manual, em aparelho de verdade**

- [ ] Android com Chrome: banner, instalação, "App instalado!" e ícone sem corte
- [ ] Android: recusar a caixa nativa conta como dispensa
- [ ] iPhone com Safari 26+: o guia confere com a tela e o app abre em tela cheia
- [ ] iPhone com Safari mais antigo, Chrome no iPhone e Safari no iPad: o guia confere
- [ ] Link aberto dentro do WhatsApp e do Instagram: pede para abrir no Safari
- [ ] App instalado: login por senha, 2FA, Google e SSO, e logout
- [ ] App instalado: baixar o comprovante em `/documents`, já que no iPhone o download funciona diferente
- [ ] Modo avião: tela "Sem internet", e volta sozinha quando a conexão retorna
- [ ] Deploy com o app aberto e um formulário preenchido: a página não recarrega
- [ ] Tema claro e escuro, e fonte do sistema aumentada

## Fora do escopo

- **Notificações push.** O PWA abre esse caminho (no iPhone, só com o app instalado), mas precisa de chaves
  VAPID, tabela de inscrições e envio pelo sistema de `Command`. Merece plano próprio.
- **Uso sem internet**, como agenda offline ou chamada com sincronização.
- **Publicação na Play Store e na App Store.**

## Decisões em aberto

1. **Quem vê o banner?** Sugestão: só alunos e professores, que usam mais o celular. Gestores encontram
   "Instalar app" na conta.
2. **Aumentar a duração da sessão?** Sugestão: manter os 4 dias agora e decidir com os dados do PostHog.
3. **Atualizar para o Nuxt 4.7 antes?** Sugestão: não. Fazer o PWA com os dois ajustes e remover o que
   sobrar quando a atualização acontecer.
