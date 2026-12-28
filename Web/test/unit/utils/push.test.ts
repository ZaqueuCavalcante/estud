import { describe, expect, it } from 'vitest'
import { decodeBase64Url, isSameKey } from '~/utils/push'

describe('decodeBase64Url', () => {
  it('decodifica os caracteres trocados e sem padding', () => {
    expect([...decodeBase64Url('-_8')]).toEqual([0xfb, 0xff])
  })
})

describe('isSameKey', () => {
  const key = new Uint8Array([1, 2, 3])

  it.each([
    [new Uint8Array([1, 2, 3]).buffer, true],
    [new Uint8Array([1, 2, 4]).buffer, false],
    [new Uint8Array([1, 2]).buffer, false],
    [null, false]
  ])('compara %o com a chave atual', (current, expected) => {
    expect(isSameKey(current, key)).toBe(expected)
  })
})
