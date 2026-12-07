import { act, renderHook } from '@testing-library/react'
import { useTranslation } from './useTranslation'
import { TranslateError, translateText } from '../services/translate'

vi.mock('../services/translate', async (importOriginal) => ({
  ...(await importOriginal()),
  translateText: vi.fn(),
}))

const deferred = () => {
  let resolve
  const promise = new Promise((res) => {
    resolve = res
  })
  return { promise, resolve }
}
const args = { text: 'oi', source: 'pt', target: 'fr' }

describe('useTranslation', () => {
  beforeEach(() => {
    translateText.mockReset()
  })

  it('vai de idle para loading para success', async () => {
    const d = deferred()
    translateText.mockReturnValue(d.promise)
    const { result } = renderHook(() => useTranslation())
    expect(result.current.status).toBe('idle')
    let p
    act(() => {
      p = result.current.translate(args)
    })
    expect(result.current.status).toBe('loading')
    await act(async () => {
      d.resolve({ translatedText: 'salut', detectedLanguage: 'pt' })
      await p
    })
    expect(result.current.status).toBe('success')
    expect(result.current.result).toBe('salut')
    expect(result.current.detected).toBe('pt')
  })

  it('define erro com a mensagem amigável', async () => {
    translateText.mockRejectedValue(new TranslateError('NETWORK', 'Falha de conexão'))
    const { result } = renderHook(() => useTranslation())
    await act(() => result.current.translate(args))
    expect(result.current.status).toBe('error')
    expect(result.current.error).toBe('Falha de conexão')
    expect(result.current.result).toBe('')
  })

  it('resposta antiga não sobrescreve a nova', async () => {
    const first = deferred()
    const second = deferred()
    translateText.mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise)
    const { result } = renderHook(() => useTranslation())
    let p1
    let p2
    act(() => {
      p1 = result.current.translate(args)
    })
    act(() => {
      p2 = result.current.translate(args)
    })
    expect(translateText.mock.calls[0][0].signal.aborted).toBe(true)
    await act(async () => {
      second.resolve({ translatedText: 'nova', detectedLanguage: null })
      await p2
    })
    await act(async () => {
      first.resolve({ translatedText: 'antiga', detectedLanguage: null })
      await p1
    })
    expect(result.current.result).toBe('nova')
    expect(result.current.status).toBe('success')
  })

  it('ignora ABORTED silenciosamente', async () => {
    translateText.mockRejectedValue(new TranslateError('ABORTED', 'x'))
    const { result } = renderHook(() => useTranslation())
    await act(() => result.current.translate(args))
    expect(result.current.status).toBe('loading')
    expect(result.current.error).toBeNull()
  })

  it('aborta ao desmontar', () => {
    translateText.mockReturnValue(new Promise(() => {}))
    const { result, unmount } = renderHook(() => useTranslation())
    act(() => {
      result.current.translate(args)
    })
    const { signal } = translateText.mock.calls[0][0]
    unmount()
    expect(signal.aborted).toBe(true)
  })

  it('reset volta ao estado inicial e descarta resposta pendente', async () => {
    const d = deferred()
    translateText.mockReturnValue(d.promise)
    const { result } = renderHook(() => useTranslation())
    let p
    act(() => {
      p = result.current.translate(args)
    })
    act(() => result.current.reset())
    await act(async () => {
      d.resolve({ translatedText: 'tarde', detectedLanguage: null })
      await p
    })
    expect(result.current.status).toBe('idle')
    expect(result.current.result).toBe('')
  })

  it('setResult altera o resultado', () => {
    const { result } = renderHook(() => useTranslation())
    act(() => result.current.setResult('abc'))
    expect(result.current.result).toBe('abc')
  })
})
