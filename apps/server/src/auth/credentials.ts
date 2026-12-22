const USERNAME_PATTERN = /^[\w\u4e00-\u9fff]{2,32}$/

export function readUsername(input: unknown): string | null {
  if (typeof input !== 'string') return null
  const username = input.trim()
  return USERNAME_PATTERN.test(username) ? username : null
}

export function readPassword(input: unknown): string | null {
  if (typeof input !== 'string') return null
  if (input.length < 6 || input.length > 72) return null
  return input
}
