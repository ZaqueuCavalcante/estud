import { isRunningAsApp } from '~/utils/app-mode'
import { detectIosBrowser, isIos, isIpad } from '~/utils/ios-browser'

const DISMISSAL_KEY = 'estud-pwa-banner'
const DAYS_HIDDEN = 2
const MAX_DISMISSALS = 3

interface Dismissal {
  count: number
  until: number
}

function readDismissal(): Dismissal {
  try {
    const saved = JSON.parse(localStorage.getItem(DISMISSAL_KEY) ?? '')
    if (typeof saved?.count === 'number' && typeof saved?.until === 'number') return saved
  } catch { /* sem registro válido, vale como nunca dispensado */ }
  return { count: 0, until: 0 }
}

export function usePwaInstall() {
  const pwa = usePWA()
  const mounted = useMounted()

  const isAndroid = computed(() => mounted.value && /Android/i.test(navigator.userAgent))
  const ipad = computed(() => mounted.value && isIpad(navigator.userAgent, navigator.maxTouchPoints))

  const canPrompt = computed(() => mounted.value && !!pwa?.showInstallPrompt && !pwa.isPWAInstalled)

  // No iOS não há evento de instalação nem como saber se o app já foi instalado.
  const needsIosGuide = computed(() =>
    mounted.value && isIos(navigator.userAgent, navigator.maxTouchPoints) && !isRunningAsApp()
  )

  const canInstall = computed(() => canPrompt.value || needsIosGuide.value)

  const iosBrowser = computed(() => mounted.value ? detectIosBrowser(navigator.userAgent, ipad.value) : 'safari')
  const iosDevice = computed(() => ipad.value ? 'iPad' : 'iPhone')
  const iosGuideOpen = useState('pwa-ios-guide', () => false)

  async function install() {
    if (needsIosGuide.value) {
      iosGuideOpen.value = true
      return true
    }

    const choice = await pwa?.install()
    return choice?.outcome === 'accepted'
  }

  function dismissBanner() {
    const count = readDismissal().count + 1
    const until = count >= MAX_DISMISSALS
      ? Number.MAX_SAFE_INTEGER
      : Date.now() + DAYS_HIDDEN * 24 * 60 * 60 * 1000

    localStorage.setItem(DISMISSAL_KEY, JSON.stringify({ count, until }))
  }

  function isBannerDismissed() {
    return readDismissal().until > Date.now()
  }

  return { isAndroid, canInstall, needsIosGuide, iosBrowser, iosDevice, iosGuideOpen, install, dismissBanner, isBannerDismissed }
}
