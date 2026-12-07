const ENTITIES = [
  [/&quot;/g, '"'],
  [/&#39;/g, "'"],
  [/&nbsp;/g, ' '],
  // &amp; por último para não decodificar duas vezes (ex.: &amp;quot;)
  [/&amp;/g, '&'],
]

export function decodeEntities(value) {
  let out = String(value)
  for (const [pattern, replacement] of ENTITIES) {
    out = out.replace(pattern, replacement)
  }
  return out.replace(/ /g, ' ')
}
