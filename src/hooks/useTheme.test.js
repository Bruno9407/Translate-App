import { StrictMode } from 'react'
import { act, renderHook } from '@testing-library/react'
import { THEME_COLORS, THEME_STORAGE_KEY, useTheme } from './useTheme'

function mockMatchMedia(matches) {
  const listeners = new Set()
  const mq = {
    matches,
    media: '(prefers-color-scheme: dark)',
    addEventListener: vi.fn((type, fn) => listeners.add(fn)),
    removeEventListener: vi.fn((type, fn) => listeners.delete(fn)),
  }
  window.matchMedia = vi.fn(() => mq)
  const fire = (next) => {
    mq.matches = next
    listeners.forEach((fn) => fn({ matches: next }))
  }
  return { mq, fire, listeners }
}

const metaContent = () => document.querySelector('meta[name="theme-color"]')?.getAttribute('content')

describe('useTheme', () => {
  it('sem preferência salva segue o sistema (escuro) sem gravar', () => {
    mockMatchMedia(true)
    const setItem = vi.spyOn(Storage.prototype, 'setItem')
    const { result } = renderHook(() => useTheme())
    expect(result.current.theme).toBe('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(metaContent()).toBe(THEME_COLORS.dark)
    expect(setItem).not.toHaveBeenCalled()
  })

  it('sem preferência salva segue o sistema (claro) sem gravar', () => {
    mockMatchMedia(false)
    const setItem = vi.spyOn(Storage.prototype, 'setItem')
    const { result } = renderHook(() => useTheme())
    expect(result.current.theme).toBe('light')
    expect(metaContent()).toBe(THEME_COLORS.light)
    expect(setItem).not.toHaveBeenCalled()
  })

  it.each(['light', 'dark'])('preferência salva "%s" vence o sistema', (saved) => {
    mockMatchMedia(saved === 'light')
    window.localStorage.setItem(THEME_STORAGE_KEY, saved)
    const { result } = renderHook(() => useTheme())
    expect(result.current.theme).toBe(saved)
  })

  it.each(['blue', '', 'DARK'])('valor salvo inválido "%s" cai no sistema', (saved) => {
    window.localStorage.setItem(THEME_STORAGE_KEY, saved)
    mockMatchMedia(true)
    expect(renderHook(() => useTheme()).result.current.theme).toBe('dark')
    document.documentElement.removeAttribute('data-theme')
    mockMatchMedia(false)
    expect(renderHook(() => useTheme()).result.current.theme).toBe('light')
  })

  it('usa o data-theme já aplicado no <html> pelo script inicial', () => {
    mockMatchMedia(false)
    document.documentElement.dataset.theme = 'dark'
    const { result } = renderHook(() => useTheme())
    expect(result.current.theme).toBe('dark')
  })

  it('getItem lançando não quebra e cai no sistema', () => {
    mockMatchMedia(true)
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloqueado')
    })
    const { result } = renderHook(() => useTheme())
    expect(result.current.theme).toBe('dark')
  })

  it('setItem lançando no toggle ainda muda o estado', () => {
    mockMatchMedia(false)
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('cheio')
    })
    const { result } = renderHook(() => useTheme())
    act(() => result.current.toggle())
    expect(result.current.theme).toBe('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
  })

  it('matchMedia ausente resulta em claro sem erro', () => {
    Object.defineProperty(window, 'matchMedia', { value: undefined, configurable: true, writable: true })
    const { result } = renderHook(() => useTheme())
    expect(result.current.theme).toBe('light')
  })

  it('toggle grava só light/dark e atualiza data-theme e meta', () => {
    mockMatchMedia(false)
    const { result } = renderHook(() => useTheme())
    act(() => result.current.toggle())
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(metaContent()).toBe(THEME_COLORS.dark)
    act(() => result.current.toggle())
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light')
    expect(metaContent()).toBe(THEME_COLORS.light)
    expect(window.localStorage).toHaveLength(1)
  })

  it('setTheme ignora valores inválidos', () => {
    mockMatchMedia(false)
    const { result } = renderHook(() => useTheme())
    act(() => result.current.setTheme('blue'))
    expect(result.current.theme).toBe('light')
    expect(window.localStorage).toHaveLength(0)
  })

  it('não grava na montagem, nem em StrictMode', () => {
    mockMatchMedia(true)
    const setItem = vi.spyOn(Storage.prototype, 'setItem')
    renderHook(() => useTheme(), { wrapper: StrictMode })
    expect(setItem).not.toHaveBeenCalled()
    expect(window.localStorage).toHaveLength(0)
  })

  it('acompanha mudança do sistema só sem preferência explícita', () => {
    const { fire } = mockMatchMedia(false)
    const { result } = renderHook(() => useTheme())
    act(() => fire(true))
    expect(result.current.theme).toBe('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(window.localStorage).toHaveLength(0)
    act(() => result.current.setTheme('light'))
    act(() => fire(true))
    expect(result.current.theme).toBe('light')
  })

  it('ignora o sistema quando há preferência salva', () => {
    const { fire } = mockMatchMedia(false)
    window.localStorage.setItem(THEME_STORAGE_KEY, 'light')
    const { result } = renderHook(() => useTheme())
    act(() => fire(true))
    expect(result.current.theme).toBe('light')
  })

  it('remove o listener ao desmontar', () => {
    const { mq, listeners } = mockMatchMedia(false)
    const { unmount } = renderHook(() => useTheme())
    expect(listeners.size).toBe(1)
    unmount()
    expect(mq.removeEventListener).toHaveBeenCalledWith('change', expect.any(Function))
    expect(listeners.size).toBe(0)
  })
})
