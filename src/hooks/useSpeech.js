import { useCallback, useEffect, useRef, useState } from 'react'

const UNAVAILABLE = 'Áudio indisponível para este idioma'

const isSupported = () =>
  typeof window !== 'undefined' &&
  'speechSynthesis' in window &&
  typeof window.SpeechSynthesisUtterance !== 'undefined'

export function useSpeech() {
  const supported = isSupported()
  const [speaking, setSpeaking] = useState(false)
  const [unavailable, setUnavailable] = useState(null)
  const voicesRef = useRef([])
  const currentRef = useRef(null)

  useEffect(() => {
    if (!supported) return undefined
    const synth = window.speechSynthesis
    const load = () => {
      voicesRef.current = synth.getVoices?.() ?? []
    }
    load()
    synth.addEventListener?.('voiceschanged', load)
    return () => {
      synth.removeEventListener?.('voiceschanged', load)
      currentRef.current = null
      synth.cancel()
    }
  }, [supported])

  const cancel = useCallback(() => {
    currentRef.current = null
    setSpeaking(false)
    setUnavailable(null)
    if (isSupported()) window.speechSynthesis.cancel()
  }, [])

  // Idioma indisponível: interrompe a fala anterior para o estado "falando" nunca ficar desatualizado
  const failUnavailable = useCallback(() => {
    currentRef.current = null
    setSpeaking(false)
    setUnavailable(UNAVAILABLE)
    if (isSupported()) window.speechSynthesis.cancel()
    return false
  }, [])

  /** Retorna true se a fala foi iniciada; false se o áudio está indisponível. */
  const speak = useCallback((text, speechLang) => {
    if (!isSupported() || !speechLang || !text) return failUnavailable()
    const synth = window.speechSynthesis
    const voices = synth.getVoices?.() ?? voicesRef.current
    const prefix = speechLang.split('-')[0].toLowerCase()
    if (voices.length > 0 && !voices.some((v) => v.lang?.toLowerCase().startsWith(prefix))) {
      return failUnavailable()
    }

    setUnavailable(null)
    synth.cancel()

    const utterance = new window.SpeechSynthesisUtterance(text)
    utterance.lang = speechLang
    const finish = () => {
      if (currentRef.current === utterance) {
        currentRef.current = null
        setSpeaking(false)
      }
    }
    utterance.onend = finish
    utterance.onerror = finish
    currentRef.current = utterance
    setSpeaking(true)
    synth.speak(utterance)
    return true
  }, [failUnavailable])

  return { speak, cancel, speaking, unavailable, supported }
}
