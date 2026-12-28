import { createSharedComposable } from '@vueuse/core'
import { isRunningAsApp } from '~/utils/app-mode'
import { decodeBase64Url, isSameKey } from '~/utils/push'

type PushStatus = 'unavailable' | 'off' | 'on' | 'blocked'

const OWNER_KEY = 'estud-push-user'

const _usePushNotifications = () => {
  const config = useRuntimeConfig()
  const { account } = useUserAccount()

  const endpointUrl = `${config.public.backendUrl}/notifications/push-subscriptions`
  const publicKey = config.public.vapidPublicKey

  const loading = ref(false)
  const status = ref<PushStatus>('unavailable')

  function isSupported() {
    return !!publicKey
      && isRunningAsApp()
      && 'serviceWorker' in navigator
      && 'PushManager' in window
      && 'Notification' in window
  }

  async function subscribe() {
    const { pushManager } = await navigator.serviceWorker.ready
    const applicationServerKey = decodeBase64Url(publicKey)

    let subscription = await pushManager.getSubscription()
    if (subscription && !isSameKey(subscription.options.applicationServerKey, applicationServerKey)) {
      await subscription.unsubscribe()
      subscription = null
    }
    subscription ??= await pushManager.subscribe({ userVisibleOnly: true, applicationServerKey })

    const { endpoint, keys } = subscription.toJSON()
    await $fetch(endpointUrl, {
      method: 'POST',
      credentials: 'include',
      body: { endpoint, p256dh: keys?.p256dh, auth: keys?.auth }
    })
  }

  async function unsubscribe() {
    const { pushManager } = await navigator.serviceWorker.ready
    const subscription = await pushManager.getSubscription()
    if (!subscription) return

    // Se o back não responder, o unsubscribe já basta: o próximo envio recebe 410 e apaga a inscrição.
    await $fetch(endpointUrl, {
      method: 'DELETE',
      credentials: 'include',
      timeout: 5_000,
      body: { endpoint: subscription.endpoint }
    }).catch(() => {})
    await subscription.unsubscribe()
  }

  // O navegador pode descartar a inscrição sem avisar, então ela é conferida a cada abertura.
  async function sync() {
    const user = account.value
    // Só professores e alunos recebem notificações.
    if (!user || user.userType === 'Manager' || !isSupported()) {
      status.value = 'unavailable'
      return
    }

    try {
      if (localStorage.getItem(OWNER_KEY) !== String(user.id)) {
        await unsubscribe()
        status.value = Notification.permission === 'denied' ? 'blocked' : 'off'
        return
      }

      if (Notification.permission !== 'granted') {
        status.value = Notification.permission === 'denied' ? 'blocked' : 'off'
        return
      }

      await subscribe()
      status.value = 'on'
    } catch {
      status.value = 'off'
    }
  }

  async function enable() {
    loading.value = true
    try {
      // O iOS só aceita o pedido como primeira ação do toque: nada assíncrono pode vir antes.
      const permission = await Notification.requestPermission()
      if (permission !== 'granted') {
        status.value = permission === 'denied' ? 'blocked' : 'off'
        return
      }

      await subscribe()
      localStorage.setItem(OWNER_KEY, String(account.value!.id))
      status.value = 'on'
    } finally {
      loading.value = false
    }
  }

  async function disable() {
    loading.value = true
    try {
      await unsubscribe()
      localStorage.removeItem(OWNER_KEY)
      status.value = 'off'
    } finally {
      loading.value = false
    }
  }

  // Mantém o dono gravado: se a mesma pessoa entrar de novo, o push volta sozinho.
  async function releaseDevice() {
    if (status.value === 'on') await unsubscribe().catch(() => {})
  }

  if (import.meta.client) {
    watch(account, sync, { immediate: true })

    useEventListener(document, 'visibilitychange', () => {
      if (document.visibilityState === 'visible' && status.value === 'blocked') sync()
    })
  }

  return { status, loading, enable, disable, releaseDevice }
}

export const usePushNotifications = createSharedComposable(_usePushNotifications)
