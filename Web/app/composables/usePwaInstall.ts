import { isRunningAsApp } from '~/utils/app-mode'
import { detectIosBrowser, isIos, isIpad } from '~/utils/ios-browser'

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

  return { isAndroid, canInstall, needsIosGuide, iosBrowser, iosDevice, iosGuideOpen, install }
}
