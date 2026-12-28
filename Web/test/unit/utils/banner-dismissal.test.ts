import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { isBannerDismissed, saveBannerDismissal } from '~/utils/banner-dismissal'

const DAY_MS = 24 * 60 * 60 * 1000

describe('banner-dismissal', () => {
  beforeEach(() => {
    const storage = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => { storage.set(key, value) }
    })
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('esconde por 2 dias a cada dispensa', () => {
    expect(isBannerDismissed('a')).toBe(false)

    saveBannerDismissal('a')
    expect(isBannerDismissed('a')).toBe(true)

    vi.advanceTimersByTime(2 * DAY_MS + 1)
    expect(isBannerDismissed('a')).toBe(false)
  })

  it('esconde para sempre na terceira dispensa', () => {
    for (let i = 0; i < 3; i++) saveBannerDismissal('a')

    vi.advanceTimersByTime(365 * DAY_MS)
    expect(isBannerDismissed('a')).toBe(true)
  })

  it('cada banner tem a própria dispensa', () => {
    saveBannerDismissal('a')
    expect(isBannerDismissed('b')).toBe(false)
  })

  it('ignora registro inválido', () => {
    localStorage.setItem('a', 'não é json')
    expect(isBannerDismissed('a')).toBe(false)
  })
})
