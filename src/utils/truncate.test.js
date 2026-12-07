import { truncate } from './truncate'

describe('truncate', () => {
  it('não altera textos dentro do limite', () => {
    expect(truncate('abc', 3)).toBe('abc')
  })

  it('corta no limite', () => {
    expect(truncate('abcdef', 3)).toBe('abc')
  })

  it('não parte um par substituto', () => {
    const text = 'ab' + '\u{1F600}'
    expect(truncate(text, 3)).toBe('ab')
    expect(truncate(text, 4)).toBe(text)
  })
})
