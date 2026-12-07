import { decodeEntities } from './decodeEntities'

describe('decodeEntities', () => {
  it('decodifica entidades comuns', () => {
    expect(decodeEntities('a &amp; b &quot;c&quot; d&#39;e&nbsp;f')).toBe('a & b "c" d\'e f')
  })

  it('troca espaço não separável por espaço comum', () => {
    expect(decodeEntities('a b')).toBe('a b')
  })

  it('não decodifica duas vezes', () => {
    expect(decodeEntities('&amp;quot;')).toBe('&quot;')
  })
})
