import { buildMobileNav, findActiveMobileNavLink } from '~/utils/mobile-nav'
import type { MobileNavLink } from '~/utils/mobile-nav'
import type { SidebarGroup } from '~/composables/useSidebarNav'

export function useMobileNav() {
  const route = useRoute()
  const { account } = useUserAccount()
  const { visibleGroups } = useSidebarNav()

  const mobileNav = computed<MobileNavLink[]>(() =>
    account.value
      ? buildMobileNav(visibleGroups.value.flatMap(group => group.items), account.value.userType)
      : []
  )

  const activeMobileNavLink = computed(() => findActiveMobileNavLink(mobileNav.value, route.path))

  // O que não coube na barra, nos mesmos grupos da sidebar.
  const moreGroups = computed<SidebarGroup[]>(() => {
    const inBar = new Set(mobileNav.value.map(({ to }) => to))
    return visibleGroups.value
      .map(group => ({ ...group, items: group.items.filter(({ to }) => !inBar.has(to)) }))
      .filter(group => group.items.length > 0)
  })

  return { mobileNav, activeMobileNavLink, moreGroups }
}
