/** Corta em `max` unidades UTF-16 sem partir um par substituto ao meio. */
export function truncate(value, max) {
  if (value.length <= max) return value
  let end = max
  const last = value.charCodeAt(end - 1)
  if (last >= 0xd800 && last <= 0xdbff) end -= 1
  return value.slice(0, end)
}
