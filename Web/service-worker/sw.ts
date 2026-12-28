/// <reference lib="webworker" />
import { registerRoute } from '@vite-pwa/workbox-swkit/routing'
import { NetworkOnly } from '@vite-pwa/workbox-swkit/strategies'
import { precacheAndRoute, PrecacheFallbackPlugin } from '@vite-pwa/workbox-swkit/precaching'

declare const self: ServiceWorkerGlobalScope & { __WB_MANIFEST: (string | { url: string, revision: string | null })[] }

interface PushPayload {
  notification?: { title?: string, body?: string, tag?: string, lang?: string, navigate?: string }
}

// Sem isso a versão nova só assume quando todas as janelas do Estud fecham, e até lá o push
// cai na antiga. Trocar com o app aberto é seguro: o precache só tem a tela offline e os ícones.
self.addEventListener('install', () => {
  self.skipWaiting()
})

precacheAndRoute(self.__WB_MANIFEST)

registerRoute(
  // Os logins com Google e SSO navegam por /api: um callback lento cairia na tela
  // "Sem internet" com o código de login já consumido.
  ({ request, url }) => request.mode === 'navigate' && !url.pathname.startsWith('/api/'),
  new NetworkOnly({
    networkTimeoutSeconds: 10,
    plugins: [new PrecacheFallbackPlugin({ fallbackURL: '/offline' })]
  })
)

function readPayload(event: PushEvent): PushPayload {
  try {
    return event.data?.json() ?? {}
  } catch {
    return {}
  }
}

// O iOS cancela a inscrição de quem recebe push e não mostra notificação, então ela é
// exibida mesmo com o conteúdo inválido ou o app aberto.
self.addEventListener('push', (event) => {
  const { title, body, tag, lang, navigate } = readPayload(event).notification ?? {}

  event.waitUntil(self.registration.showNotification(title ?? 'Estud', {
    tag,
    lang,
    body: body ?? 'Você tem uma nova notificação.',
    icon: '/pwa/icon-192.png',
    badge: '/pwa/badge-96.png',
    data: { url: navigate ?? '/home' }
  }))
})

async function openApp(target: string) {
  const { pathname, search, hash } = new URL(target, self.location.origin)
  const path = `${pathname}${search}${hash}`

  const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
  const client = windows.find(({ visibilityState }) => visibilityState === 'visible') ?? windows[0]
  if (!client) return self.clients.openWindow(path)

  // Em algumas versões do iOS o focus() é rejeitado mesmo com o app já em primeiro plano.
  await client.focus().catch(() => {})
  client.postMessage({ type: 'push-click', path })
}

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil(openApp(event.notification.data?.url ?? '/home'))
})
