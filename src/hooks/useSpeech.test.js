import { act, renderHook } from '@testing-library/react'
import { useSpeech } from './useSpeech'

describe('useSpeech', () => {
  it('cancela antes de falar e define lang', () => {
    const { result } = renderHook(() => useSpeech())
    act(() => result.current.speak('Olá', 'pt-BR'))
    const synth = window.speechSynthesis
    expect(synth.cancel).toHaveBeenCalled()
    expect(synth.speak).toHaveBeenCalledTimes(1)
    const utterance = synth.speak.mock.calls[0][0]
    expect(utterance.lang).toBe('pt-BR')
    expect(utterance.text).toBe('Olá')
    expect(synth.cancel.mock.invocationCallOrder.at(-1)).toBeLessThan(synth.speak.mock.invocationCallOrder[0])
    expect(result.current.speaking).toBe(true)
    act(() => utterance.onend())
    expect(result.current.speaking).toBe(false)
  })

  it('fala mesmo com getVoices vazio', () => {
    const { result } = renderHook(() => useSpeech())
    act(() => result.current.speak('Hi', 'en-US'))
    expect(result.current.unavailable).toBeNull()
    expect(window.speechSynthesis.speak).toHaveBeenCalled()
  })

  it('indisponível quando há vozes e nenhuma do idioma', () => {
    window.speechSynthesis.getVoices.mockReturnValue([{ lang: 'en-US' }])
    const { result } = renderHook(() => useSpeech())
    act(() => result.current.speak('Salut', 'fr-FR'))
    expect(result.current.unavailable).toBe('Áudio indisponível para este idioma')
    expect(window.speechSynthesis.speak).not.toHaveBeenCalled()
  })

  it('fala quando existe voz com o prefixo', () => {
    window.speechSynthesis.getVoices.mockReturnValue([{ lang: 'fr_FR' }, { lang: 'fr-CA' }])
    const { result } = renderHook(() => useSpeech())
    act(() => result.current.speak('Salut', 'fr-FR'))
    expect(window.speechSynthesis.speak).toHaveBeenCalled()
  })

  it('indisponível sem lang', () => {
    const { result } = renderHook(() => useSpeech())
    act(() => result.current.speak('x', null))
    expect(result.current.unavailable).toBe('Áudio indisponível para este idioma')
  })

  it('indisponível sem a API', () => {
    delete window.speechSynthesis
    const { result } = renderHook(() => useSpeech())
    expect(result.current.supported).toBe(false)
    act(() => result.current.speak('x', 'pt-BR'))
    expect(result.current.unavailable).toBe('Áudio indisponível para este idioma')
  })

  it('cancel interrompe a fala', () => {
    const { result } = renderHook(() => useSpeech())
    act(() => result.current.speak('x', 'pt-BR'))
    act(() => result.current.cancel())
    expect(result.current.speaking).toBe(false)
    expect(window.speechSynthesis.cancel).toHaveBeenCalled()
  })

  it('speak devolve true ao iniciar e false quando indisponível', () => {
    const { result } = renderHook(() => useSpeech())
    let started
    act(() => {
      started = result.current.speak('x', 'pt-BR')
    })
    expect(started).toBe(true)
    act(() => {
      started = result.current.speak('x', null)
    })
    expect(started).toBe(false)
  })

  it('indisponível interrompe a fala anterior', () => {
    const { result } = renderHook(() => useSpeech())
    act(() => result.current.speak('x', 'pt-BR'))
    expect(result.current.speaking).toBe(true)
    window.speechSynthesis.cancel.mockClear()
    act(() => result.current.speak('y', null))
    expect(result.current.speaking).toBe(false)
    expect(window.speechSynthesis.cancel).toHaveBeenCalled()
  })

  it('cancel limpa a mensagem de indisponível', () => {
    const { result } = renderHook(() => useSpeech())
    act(() => result.current.speak('x', null))
    expect(result.current.unavailable).not.toBeNull()
    act(() => result.current.cancel())
    expect(result.current.unavailable).toBeNull()
  })
})
