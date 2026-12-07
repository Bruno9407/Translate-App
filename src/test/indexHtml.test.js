import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { THEME_COLORS, THEME_STORAGE_KEY } from '../hooks/useTheme'

const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8')

describe('index.html x useTheme', () => {
  it('usa a mesma chave de armazenamento do hook', () => {
    expect(html).toContain(`'${THEME_STORAGE_KEY}'`)
  })

  it('usa as mesmas cores de theme-color do hook', () => {
    expect(html).toContain(`'${THEME_COLORS.dark}'`)
    expect(html).toContain(`'${THEME_COLORS.light}'`)
    expect(html).toContain(`content="${THEME_COLORS.light}"`)
  })

  it('declara a meta theme-color com id e o título da marca', () => {
    expect(html).toContain('id="theme-color"')
    expect(html).toContain('<title>Poliglota')
  })
})
