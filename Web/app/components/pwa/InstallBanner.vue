<script setup lang="ts">
const DELAY_MS = 30_000
const POLL_MS = 2_000
const GIVE_UP_MS = 60_000
const NOTICE_MS = 6_000

const route = useRoute()
const router = useRouter()
const { account } = useUserAccount()
const { isAndroid, canInstall, needsIosGuide, iosGuideOpen, install, dismissBanner, isBannerDismissed } = usePwaInstall()

const released = ref(false)
const dismissed = ref(true)

const { start: startDelay } = useTimeoutFn(() => {
  released.value = true
}, DELAY_MS, { immediate: false })

onMounted(() => {
  dismissed.value = isBannerDismissed()
  startDelay()
})

const removeHook = router.afterEach((to, from) => {
  if (to.path !== from.path) released.value = true
})
onBeforeUnmount(removeHook)

// Nessas telas o botão de salvar fica no fim da página, embaixo do banner.
const onFormPage = computed(() => /^\/classes\/[^/]+\/(lessons|activities)/.test(route.path))

const visible = computed(() =>
  canInstall.value
  && (isAndroid.value || needsIosGuide.value)
  && (account.value?.userType === 'Student' || account.value?.userType === 'Teacher')
  && released.value
  && !dismissed.value
  && !iosGuideOpen.value
  && !onFormPage.value
)

function dismiss() {
  dismissBanner()
  dismissed.value = true
}

watch(iosGuideOpen, (isOpen) => {
  if (!isOpen) dismiss()
})

async function onInstall() {
  if (!(await install())) dismiss()
}

type NavigatorWithApps = Navigator & { getInstalledRelatedApps?: () => Promise<unknown[]> }

const NOTICES = {
  installing: { title: 'Instalando o app...', text: 'Pode levar até um minuto.', icon: 'i-lucide-loader-circle' },
  installed: { title: 'App instalado!', text: 'O Estud já está no seu celular.', icon: 'i-lucide-circle-check' },
  almost: { title: 'Quase lá!', text: 'O Estud vai aparecer na tela inicial em instantes.', icon: 'i-lucide-smartphone' }
}

const status = ref<keyof typeof NOTICES>()
const notice = computed(() => status.value && NOTICES[status.value])
let deadline = 0

const { start: startPolling, stop: stopPolling } = useTimeoutFn(checkInstalled, POLL_MS, { immediate: false })
const { start: startClosing, stop: stopClosing } = useTimeoutFn(closeNotice, NOTICE_MS, { immediate: false })

function closeNotice() {
  stopPolling()
  stopClosing()
  status.value = undefined
}

function finish(result: 'installed' | 'almost') {
  stopPolling()
  status.value = result
  startClosing()
}

async function hasInstalledApp() {
  try {
    const apps = await (navigator as NavigatorWithApps).getInstalledRelatedApps?.()
    return apps && apps.length > 0
  } catch {
    return undefined
  }
}

async function checkInstalled() {
  if (status.value !== 'installing') return

  const installed = await hasInstalledApp()
  if (status.value !== 'installing') return

  if (installed) return finish('installed')
  if (installed === undefined || Date.now() > deadline) return finish('almost')
  startPolling()
}

// O `appinstalled` chega antes de o Android terminar de criar o app, e não há evento de
// progresso: só consultando dá para saber quando o ícone existe.
useEventListener((): EventTarget | null => import.meta.client ? window : null, 'appinstalled', () => {
  if (!isAndroid.value) return
  closeNotice()
  status.value = 'installing'
  deadline = Date.now() + GIVE_UP_MS
  checkInstalled()
})

// Em segundo plano o navegador segura os timers.
useEventListener(() => import.meta.client ? document : null, 'visibilitychange', () => {
  if (document.visibilityState === 'visible') checkInstalled()
})
</script>

<template>
  <Transition name="pwa-banner">
    <aside
      v-if="notice"
      role="status"
      class="fixed inset-x-3 bottom-[calc(var(--bottom-nav-space,0px)+1rem)] z-40 mx-auto flex max-w-md items-center gap-3 rounded-xl bg-default p-3 shadow-lg ring ring-default"
    >
      <UIcon
        :name="notice.icon"
        class="size-8 shrink-0 text-primary"
        :class="{ 'animate-spin': status === 'installing' }"
      />
      <div class="min-w-0 flex-1">
        <p class="font-semibold text-highlighted">
          {{ notice.title }}
        </p>
        <p class="text-sm text-muted">
          {{ notice.text }}
        </p>
      </div>
      <UButton
        icon="i-lucide-x"
        color="neutral"
        variant="ghost"
        aria-label="Fechar"
        @click="() => { closeNotice() }"
      />
    </aside>

    <aside
      v-else-if="visible"
      aria-label="Instalar o app"
      class="fixed inset-x-3 bottom-[calc(var(--bottom-nav-space,0px)+1rem)] z-40 mx-auto flex max-w-md items-center gap-3 rounded-xl bg-default p-3 shadow-lg ring ring-default"
    >
      <EstudIcon class="size-10 shrink-0" />
      <div class="min-w-0 flex-1">
        <p class="font-semibold text-highlighted">
          Instale o Estud
        </p>
        <p class="text-sm text-muted">
          Abra direto da tela inicial.
        </p>
      </div>
      <UButton label="Instalar" @click="() => { onInstall() }" />
      <UButton
        icon="i-lucide-x"
        color="neutral"
        variant="ghost"
        aria-label="Agora não"
        @click="() => { dismiss() }"
      />
    </aside>
  </Transition>
</template>

<style scoped>
.pwa-banner-enter-active,
.pwa-banner-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.pwa-banner-enter-from,
.pwa-banner-leave-to {
  opacity: 0;
  transform: translateY(1.5rem);
}

@media (prefers-reduced-motion: reduce) {
  .pwa-banner-enter-from,
  .pwa-banner-leave-to {
    transform: none;
  }
}
</style>
