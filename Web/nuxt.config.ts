// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  runtimeConfig: {
    // Server-only. Usada nas chamadas SSR ao backend (ex.: checagem de auth da landing).
    // Se vazia, cai no backendUrl público. Aponte para a URL interna (ex.: rede privada
    // da Railway) para reduzir a latência da checagem no caminho do usuário logado.
    internalBackendUrl: "",
    public: {
      backendUrl: "",
    },
  },

  modules: [
    "@nuxt/ui",
    "@nuxt/fonts",
    "@nuxt/eslint",
    "@vueuse/nuxt",
    "@nuxt/content",
    "@posthog/nuxt",
    "@nuxtjs/sitemap",
    "@vite-pwa/nuxt",
  ],

  site: {
    url: "https://estud.com.br",
    name: "Estud - Gestão Educacional",
  },

  sitemap: {
    include: [
      "/",
      "/docs",
      "/docs/**",
      "/contact",
      "/privacy-policy",
      "/terms-of-service",
    ],
  },

  posthogConfig: {
    publicKey: "",
    host: "https://us.i.posthog.com",
    clientConfig: {
      defaults: "2026-06-25",
      person_profiles: "identified_only",
      mask_all_text: true,
      capture_exceptions: true,
    },
    serverConfig: {
      enableExceptionAutocapture: true,
    },
  },

  app: {
    head: {
      title: 'Estud',
      htmlAttrs: { lang: 'pt-BR' },
      meta: [
        { name: 'description', content: 'Organize sua instituição de ensino com excelência!' },
        { name: 'robots', content: 'noindex, nofollow' },
        { name: 'mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-title', content: 'Estud' },
        { property: 'og:site_name', content: 'Estud' },
        { property: 'og:locale', content: 'pt_BR' },
        { property: 'og:type', content: 'website' },
        { property: 'og:title', content: 'Estud - Gestão Educacional' },
        { property: 'og:description', content: 'Organize sua instituição de ensino com excelência!' },
        { property: 'og:image', content: 'https://estud.com.br/images/campus-preview.png' },
        { property: 'og:image:type', content: 'image/png' },
        { property: 'og:image:width', content: '2400' },
        { property: 'og:image:height', content: '1260' },
        { property: 'og:image:alt', content: 'Tela de ocupação de campus do Estud: mapa de uso das salas por dia e turno' },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: 'Estud - Gestão Educacional' },
        { name: 'twitter:description', content: 'Organize sua instituição de ensino com excelência!' },
        { name: 'twitter:image', content: 'https://estud.com.br/images/campus-preview.png' },
        { name: 'twitter:image:alt', content: 'Tela de ocupação de campus do Estud: mapa de uso das salas por dia e turno' }
      ],
      link: [
        { rel: 'manifest', href: '/manifest.webmanifest' },
        { rel: 'apple-touch-icon', href: '/pwa/apple-touch-icon.png' }
      ]
    }
  },

  pwa: {
    // Com "autoUpdate" o módulo recarrega a página aberta a cada deploy, e quem está
    // preenchendo um formulário perde o que digitou.
    registerType: "prompt",
    manifest: {
      id: "/",
      name: "Estud - Gestão Educacional",
      short_name: "Estud",
      description: "Organize sua instituição de ensino com excelência!",
      lang: "pt-BR",
      start_url: "/home",
      scope: "/",
      display: "standalone",
      background_color: "#6b3de8",
      theme_color: "#6b3de8",
      icons: [
        { src: "/pwa/icon-192.png", sizes: "192x192", type: "image/png" },
        { src: "/pwa/icon-512.png", sizes: "512x512", type: "image/png" },
        { src: "/pwa/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      ],
      related_applications: [
        { platform: "webapp", url: "https://estud.com.br/manifest.webmanifest" },
      ],
    },
    generateSW: {
      // O módulo procura por _payload.json quando há rota pré-renderizada (@nuxt/content),
      // e o build quebra se nenhum existir.
      globStrict: false,
      navigateFallback: null,
      globPatterns: ["offline/index.html", "pwa/*.png"],
      runtimeCaching: [
        {
          // Os logins com Google e SSO navegam por /api: um callback lento cairia na tela
          // "Sem internet" com o código de login já consumido.
          urlPattern: ({ request, url }) =>
            request.mode === "navigate" && !url.pathname.startsWith("/api/"),
          handler: "NetworkOnly",
          options: {
            networkTimeoutSeconds: 10,
            precacheFallback: { fallbackURL: "/offline" },
          },
        },
      ],
    },
    client: {
      installPrompt: true,
    },
  },

  content: {
    build: {
      markdown: {
        toc: { depth: 3, searchDepth: 3 },
      },
    },
  },

  devtools: {
    enabled: true,
  },

  css: ["~/assets/css/main.css"],

  icon: {
    clientBundle: {
      icons: ["lucide:loader-circle"],
    },
  },

  sourcemap: {
    server: false,
    client: false,
  },

  routeRules: {
    "/api/**": {
      cors: true,
    },
    "/sw.js": {
      headers: { "cache-control": "no-cache" },
    },
  },

  vite: {
    optimizeDeps: {
      include: [
        "zod",
        "date-fns",
        "@unovis/vue",
        // Todo o tiptap precisa entrar no mesmo pre-bundle: se só parte dele for otimizada, o
        // prosemirror-state carrega duas vezes e o editor quebra com "keyed plugin (plugin$)".
        "@tiptap/vue-3",
        "@tiptap/vue-3/menus",
        "@nuxt/ui > @tiptap/core",
        "@nuxt/ui > @tiptap/markdown",
        "@nuxt/ui > @tiptap/pm/state",
        "@nuxt/ui > @tiptap/suggestion",
        "@nuxt/ui > @tiptap/starter-kit",
        "@nuxt/ui > @tiptap/extension-code",
        "@nuxt/ui > @tiptap/extension-image",
        "@nuxt/ui > @tiptap/extension-mention",
        "@nuxt/ui > @tiptap/extension-bubble-menu",
        "@nuxt/ui > @tiptap/extension-placeholder",
        "@nuxt/ui > @tiptap/extension-floating-menu",
        "@nuxt/ui > @tiptap/extension-horizontal-rule",
        "@nuxt/ui > @tiptap/extension-drag-handle-vue-3",
        "@internationalized/date",
      ],
    },
  },

  compatibilityDate: "2024-07-11",

  eslint: {
    config: {
      stylistic: {
        braceStyle: "1tbs",
        commaDangle: "never",
      },
    },
  },

  fonts: {
    families: [
      { name: "Saira", provider: "google", weights: [300, 400, 500, 600, 700, 800] },
      {
        name: "Saira Condensed",
        provider: "google",
        weights: [300, 400, 500, 700],
      },
      { name: "JetBrains Mono", provider: "google", weights: [400, 600] },
    ],
  },
});
