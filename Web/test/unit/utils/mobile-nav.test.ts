import { describe, expect, it } from 'vitest'
import { buildMobileNav, findActiveMobileNavLink } from '~/utils/mobile-nav'

const link = (to: string, nested?: string[]) => ({ label: to, icon: '', to, nested })
const paths = (links: { to: string }[]) => links.map(l => l.to)

describe('buildMobileNav', () => {
  it('shows every screen and the account when they fit', () => {
    const nav = buildMobileNav([link('/agenda'), link('/my-classes')], 'Teacher')
    expect(paths(nav)).toEqual(['/home', '/agenda', '/my-classes', '/account'])
  })

  it('does not need "Mais" with exactly three screens', () => {
    const nav = buildMobileNav([link('/courses'), link('/campi'), link('/disciplines')], 'Manager')
    expect(paths(nav)).toEqual(['/home', '/courses', '/disciplines', '/campi', '/account'])
  })

  it('moves what does not fit to "Mais"', () => {
    const links = ['/agenda', '/my-classes', '/frequencies', '/documents'].map(to => link(to))
    expect(paths(buildMobileNav(links, 'Student'))).toEqual(['/home', '/agenda', '/my-classes', '/frequencies', '/more'])
  })

  it('picks the most used screens among the allowed ones', () => {
    const links = ['/campi', '/courses', '/classes', '/calendar', '/students', '/configs'].map(to => link(to))
    expect(paths(buildMobileNav(links, 'Manager'))).toEqual(['/home', '/classes', '/students', '/calendar', '/more'])
  })

  it('keeps screens without a priority, after the others', () => {
    const nav = buildMobileNav([link('/finance'), link('/webhooks')], 'Manager')
    expect(paths(nav)).toEqual(['/home', '/webhooks', '/finance', '/account'])
  })

  it('works for a role without any permission', () => {
    expect(paths(buildMobileNav([], 'Manager'))).toEqual(['/home', '/account'])
  })
})

describe('findActiveMobileNavLink', () => {
  const full = buildMobileNav(['/classes', '/students', '/calendar', '/campi'].map(to => link(to)), 'Manager')
  const compact = buildMobileNav([link('/agenda'), link('/my-classes', ['/classes'])], 'Teacher')

  it('keeps the item active on nested screens', () => {
    expect(findActiveMobileNavLink(full, '/students/7')?.to).toBe('/students')
    expect(findActiveMobileNavLink(compact, '/classes/186/activities/26')?.to).toBe('/my-classes')
    expect(findActiveMobileNavLink(compact, '/account/2fa')?.to).toBe('/account')
  })

  it('activates "Mais" on screens outside the bar', () => {
    expect(findActiveMobileNavLink(full, '/campi/53')?.to).toBe('/more')
    expect(findActiveMobileNavLink(full, '/account')?.to).toBe('/more')
  })

  it('activates nothing when there is no "Mais"', () => {
    expect(findActiveMobileNavLink(compact, '/privacy')).toBeNull()
  })
})
