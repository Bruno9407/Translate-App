import { act, renderHook } from '@testing-library/react'
import { useClipboard } from './useClipboard'

describe('useClipboard', () => {
  it('copia e volta copied a false após 2s', async () => {
    vi.useFakeTimers()
    const { result } = renderHook(() => useClipboard())
    await act(() => result.current.copy('texto'))
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith('texto')
    expect(result.current.copied).toBe(true)
    act(() => vi.advanceTimersByTime(1999))
    expect(result.current.copied).toBe(true)
    act(() => vi.advanceTimersByTime(1))
    expect(result.current.copied).toBe(false)
  })

  it('define erro quando writeText falha', async () => {
    navigator.clipboard.writeText.mockRejectedValue(new Error('negado'))
    const { result } = renderHook(() => useClipboard())
    await act(() => result.current.copy('x'))
    expect(result.current.copied).toBe(false)
    expect(result.current.error).toBe('Não foi possível copiar')
  })

  it('define erro quando a API não existe', async () => {
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true })
    const { result } = renderHook(() => useClipboard())
    await act(() => result.current.copy('x'))
    expect(result.current.error).toBe('Não foi possível copiar')
  })

  it('limpa o timeout ao desmontar', async () => {
    vi.useFakeTimers()
    const { result, unmount } = renderHook(() => useClipboard())
    await act(() => result.current.copy('x'))
    unmount()
    expect(vi.getTimerCount()).toBe(0)
  })
})
