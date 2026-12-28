import { isBannerDismissed, saveBannerDismissal } from '~/utils/banner-dismissal'

const DELAY_MS = 30_000

export function usePwaBanner(dismissalKey: string) {
  const route = useRoute()
  const router = useRouter()
  const { account } = useUserAccount()

  const released = ref(false)
  const dismissed = ref(true)

  const { start } = useTimeoutFn(() => {
    released.value = true
  }, DELAY_MS, { immediate: false })

  onMounted(() => {
    dismissed.value = isBannerDismissed(dismissalKey)
    start()
  })

  const removeHook = router.afterEach((to, from) => {
    if (to.path !== from.path) released.value = true
  })
  onBeforeUnmount(removeHook)

  // Nessas telas o botão de salvar fica no fim da página, embaixo do banner.
  const onFormPage = computed(() => /^\/classes\/[^/]+\/(lessons|activities)/.test(route.path))

  const ready = computed(() =>
    (account.value?.userType === 'Student' || account.value?.userType === 'Teacher')
    && released.value
    && !dismissed.value
    && !onFormPage.value
  )

  function dismiss() {
    saveBannerDismissal(dismissalKey)
    dismissed.value = true
  }

  return { ready, dismiss }
}
