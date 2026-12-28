const DAYS_HIDDEN = 2
const MAX_DISMISSALS = 3

interface Dismissal {
  count: number
  until: number
}

function readDismissal(key: string): Dismissal {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? '')
    if (typeof saved?.count === 'number' && typeof saved?.until === 'number') return saved
  } catch { /* sem registro válido, vale como nunca dispensado */ }
  return { count: 0, until: 0 }
}

export function saveBannerDismissal(key: string) {
  const count = readDismissal(key).count + 1
  const until = count >= MAX_DISMISSALS
    ? Number.MAX_SAFE_INTEGER
    : Date.now() + DAYS_HIDDEN * 24 * 60 * 60 * 1000

  localStorage.setItem(key, JSON.stringify({ count, until }))
}

export function isBannerDismissed(key: string) {
  return readDismissal(key).until > Date.now()
}
