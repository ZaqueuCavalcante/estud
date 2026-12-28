<script setup lang="ts">
import { extendLocale } from '@nuxt/ui/composables'
import { pt_br as ptBR } from '@nuxt/ui/locale'

const locale = extendLocale(ptBR, {
  messages: {
    selectMenu: { noData: 'Nenhum dado encontrado' },
    inputMenu: { noData: 'Nenhum dado encontrado' },
    listbox: { noData: 'Nenhum dado encontrado' },
    commandPalette: { noData: 'Nenhum dado encontrado' },
    table: { noData: 'Nenhum dado encontrado' },
  },
})

const colorMode = useColorMode()

const color = computed(() => colorMode.value === 'dark' ? '#18181b' : 'white')

// O servidor não conhece o tema salvo no localStorage e manda sempre a cor clara. Sem este
// script, a barra de status do PWA pisca em branco no modo escuro até a hidratação.
const themeColorScript = `if (window.__NUXT_COLOR_MODE__?.value === 'dark') document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#18181b')`

useEventListener('keydown', (e: KeyboardEvent) => {
  if (e.ctrlKey && e.shiftKey && e.key === 'L') {
    colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark'
  }
})

const { unreadCount } = useNotifications()

usePushNotifications()
usePushNavigation()

const route = useRoute()

useHead(() => {
  const prefix = unreadCount.value > 0 ? `(${unreadCount.value > 9 ? '+9' : unreadCount.value}) ` : ''
  const canonical = `https://estud.com.br${route.path === '/' ? '' : route.path}`

  return {
    titleTemplate: (title?: string) => `${prefix}${title || 'Estud'}`,
    meta: [
      { charset: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
      { name: 'theme-color', content: color.value },
      { property: 'og:url', content: canonical }
    ],
    link: [
      { rel: 'icon', href: '/favicon.ico' },
      { rel: 'canonical', href: canonical }
    ],
    script: [
      { key: 'theme-color', innerHTML: themeColorScript, tagPosition: 'bodyOpen' }
    ]
  }
})

// Embaixo o toast cobriria a barra de navegação do celular.
const hasBottomNav = useMediaQuery('(max-width: 1023px)')

const loggingOut = useState('loggingOut', () => false)
</script>

<style>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>

<template>
  <UApp :locale="locale" :tooltip="{ delayDuration: 0 }" :toaster="{ position: hasBottomNav ? 'top-center' : 'bottom-right' }">
    <NuxtLoadingIndicator color="var(--ui-primary)" />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <Transition name="fade">
      <div
        v-if="loggingOut"
        class="fixed inset-0 z-9999 flex flex-col items-center justify-center gap-4 bg-default"
      >
        <AppSpinner class="size-10" />
        <p class="text-sm text-muted">
          Saindo...
        </p>
      </div>
    </Transition>
  </UApp>
</template>
