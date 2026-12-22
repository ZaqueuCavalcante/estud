export type IosBrowser = 'safari-26' | 'safari' | 'safari-ipad' | 'chrome' | 'in-app' | 'other'

const IN_APP = /Instagram|FBAN|FBAV|FB_IAB|Line\/|TikTok|musical_ly|BytedanceWebview|Snapchat|Pinterest|LinkedInApp|WhatsApp|GSA\//i
const OTHERS = /FxiOS|EdgiOS|OPiOS|OPT\/|YaBrowser|DuckDuckGo/i

export function detectIosBrowser(userAgent: string, ipad = false): IosBrowser {
  if (IN_APP.test(userAgent)) return 'in-app'
  if (/CriOS/i.test(userAgent)) return 'chrome'
  if (OTHERS.test(userAgent)) return 'other'

  // No iOS 26 o Safari congelou a versão do sistema no user agent (OS 18_6), mas a dele segue certa.
  const version = Number(/Version\/(\d+)/.exec(userAgent)?.[1])

  // Sem Version/ e Safari/ é uma webview, quase sempre dentro de outro app.
  if (!version || !/Safari\//.test(userAgent)) return 'in-app'
  if (ipad) return 'safari-ipad'
  return version >= 26 ? 'safari-26' : 'safari'
}

// O iPadOS se apresenta como Mac; o que o diferencia é a tela de toque.
export function isIpad(userAgent: string, maxTouchPoints: number) {
  return /iPad/i.test(userAgent) || (/Macintosh/i.test(userAgent) && maxTouchPoints > 1)
}

export function isIos(userAgent: string, maxTouchPoints: number) {
  return /iPhone|iPod/i.test(userAgent) || isIpad(userAgent, maxTouchPoints)
}
