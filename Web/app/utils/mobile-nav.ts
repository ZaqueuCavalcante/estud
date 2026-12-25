import type { UserType } from '~/composables/useUserAccount'

export interface MobileNavLink {
  label: string
  icon: string
  to: string
  nested?: string[]
}

export const HOME_LINK: MobileNavLink = { label: 'Home', icon: 'i-lucide-house', to: '/home' }
export const MORE_LINK: MobileNavLink = { label: 'Mais', icon: 'i-lucide-menu', to: '/more' }
export const ACCOUNT_LINK: MobileNavLink = { label: 'Conta', icon: 'i-lucide-user', to: '/account' }

// Cinco itens é o máximo que cabe com rótulo legível em 360px: Início, três telas e Mais/Conta.
const MAX_SCREENS = 3

// Do mais usado no dia a dia para o menos. A barra pega os primeiros que o perfil
// de acesso libera; tela fora daqui só entra na barra se sobrar espaço.
const priorities: Record<UserType, string[]> = {
  Teacher: ['/agenda', '/my-classes'],
  Student: ['/agenda', '/my-classes', '/frequencies', '/documents'],
  Manager: [
    '/classes',
    '/students',
    '/calendar',
    '/teachers',
    '/course-offerings',
    '/notifications',
    '/courses',
    '/disciplines',
    '/course-curriculums',
    '/campi',
    '/configs',
    '/security',
    '/webhooks'
  ]
}

function byPriority<T extends MobileNavLink>(links: T[], userType: UserType): T[] {
  const order = priorities[userType]
  const position = ({ to }: T) => {
    const index = order.indexOf(to)
    return index === -1 ? order.length : index
  }
  return [...links].sort((a, b) => position(a) - position(b))
}

/** Itens da barra de baixo, a partir das telas que o usuário pode acessar. */
export function buildMobileNav(allowedLinks: MobileNavLink[], userType: UserType): MobileNavLink[] {
  const sorted = byPriority(allowedLinks, userType)

  // Com tudo cabendo na barra, "Mais" abriria uma tela só com a conta.
  if (sorted.length <= MAX_SCREENS) return [HOME_LINK, ...sorted, ACCOUNT_LINK]

  return [HOME_LINK, ...sorted.slice(0, MAX_SCREENS), MORE_LINK]
}

function covers({ to, nested = [] }: MobileNavLink, path: string) {
  return [to, ...nested].some(base => path === base || path.startsWith(`${base}/`))
}

/** Item aceso: o da própria tela ou, para as que ficaram fora da barra, o "Mais". */
export function findActiveMobileNavLink(nav: MobileNavLink[], path: string): MobileNavLink | null {
  return nav.find(link => covers(link, path))
    ?? nav.find(link => link.to === MORE_LINK.to)
    ?? null
}
