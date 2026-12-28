export function decodeBase64Url(value: string) {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/')
  return Uint8Array.from(atob(base64), char => char.charCodeAt(0))
}

export function isSameKey(current: ArrayBuffer | null | undefined, expected: Uint8Array) {
  if (!current || current.byteLength !== expected.length) return false
  const bytes = new Uint8Array(current)
  return expected.every((byte, i) => byte === bytes[i])
}
