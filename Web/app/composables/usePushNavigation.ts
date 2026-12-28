export function usePushNavigation() {
  const route = useRoute()
  const router = useRouter()
  const { account } = useUserAccount()
  const { markAsViewed } = useNotifications()
  const { isNotificationsSlideoverOpen } = useDashboard()

  async function onOpenedByPush(notificationId: number) {
    await router.replace({ query: { ...route.query, push: undefined }, hash: route.hash })
    // O painel busca a lista ao abrir, e trocar a rota o fecha: ele precisa vir depois dos dois.
    await markAsViewed(notificationId).catch(() => {})

    if (route.path === '/home') isNotificationsSlideoverOpen.value = true
  }

  onMounted(() => {
    watch([() => route.query.push, account], ([push, user]) => {
      const notificationId = Number(push)
      if (notificationId > 0 && user) onOpenedByPush(notificationId)
    }, { immediate: true })
  })

  useEventListener(() => import.meta.client ? navigator.serviceWorker : null, 'message', (event: MessageEvent) => {
    if (event.data?.type === 'push-click') navigateTo(event.data.path)
  })
}
