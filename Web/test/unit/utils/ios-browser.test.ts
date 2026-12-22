import { describe, expect, it } from 'vitest'
import { detectIosBrowser, isIos, isIpad } from '~/utils/ios-browser'

const SAFARI_26 = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1'
const SAFARI_18 = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'
const SAFARI_IPAD = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Safari/605.1.15'
const OLD_SAFARI_IPAD = 'Mozilla/5.0 (iPad; CPU OS 12_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/12.1.2 Mobile/15E148 Safari/604.1'
const CHROME = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/138.0.7204.156 Mobile/15E148 Safari/604.1'
const FIREFOX = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) FxiOS/140.0 Mobile/15E148 Safari/605.1.15'
const EDGE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 EdgiOS/138.0.3351.83 Mobile/15E148 Safari/605.1.15'
const INSTAGRAM = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 389.0.0.30.112 (iPhone15,2; iOS 18_5; pt_BR; pt; scale=3.00; 1179x2556; 123456789)'
const FACEBOOK = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/520.0.0.38.101;FBBV/123;FBDV/iPhone15,2;FBMD/iPhone;FBSN/iOS;FBSV/18.5;FBSS/3;FBID/phone;FBLC/pt_BR;FBOP/5]'
const WEBVIEW = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148'
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Safari/605.1.15'
const ANDROID = 'Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Mobile Safari/537.36'

describe('detectIosBrowser', () => {
  it('separates the iPhone Safari by version: 26+ keeps Share inside the ••• menu', () => {
    expect(detectIosBrowser(SAFARI_26)).toBe('safari-26')
    expect(detectIosBrowser(SAFARI_18)).toBe('safari')
  })

  it('returns safari-ipad on the iPad, whatever the version', () => {
    expect(detectIosBrowser(SAFARI_IPAD, true)).toBe('safari-ipad')
    expect(detectIosBrowser(OLD_SAFARI_IPAD, true)).toBe('safari-ipad')
  })

  it('recognizes Chrome', () => {
    expect(detectIosBrowser(CHROME)).toBe('chrome')
    expect(detectIosBrowser(CHROME, true)).toBe('chrome')
  })

  it('returns in-app inside Instagram, Facebook and other webviews', () => {
    expect(detectIosBrowser(INSTAGRAM)).toBe('in-app')
    expect(detectIosBrowser(FACEBOOK)).toBe('in-app')
    expect(detectIosBrowser(WEBVIEW)).toBe('in-app')
  })

  it('returns other for other browsers, even with Version/ in the user agent', () => {
    expect(detectIosBrowser(FIREFOX)).toBe('other')
    expect(detectIosBrowser(EDGE)).toBe('other')
  })
})

describe('isIpad', () => {
  it('recognizes the iPad that presents itself as a Mac by the touch points', () => {
    expect(isIpad(SAFARI_IPAD, 5)).toBe(true)
    expect(isIpad(OLD_SAFARI_IPAD, 5)).toBe(true)
  })

  it('does not take a Mac or an iPhone for an iPad', () => {
    expect(isIpad(MAC, 0)).toBe(false)
    expect(isIpad(SAFARI_26, 5)).toBe(false)
  })
})

describe('isIos', () => {
  it('is true on iPhone and iPad', () => {
    expect(isIos(SAFARI_26, 5)).toBe(true)
    expect(isIos(CHROME, 5)).toBe(true)
    expect(isIos(SAFARI_IPAD, 5)).toBe(true)
  })

  it('is false on Mac and Android', () => {
    expect(isIos(MAC, 0)).toBe(false)
    expect(isIos(ANDROID, 5)).toBe(false)
  })
})
