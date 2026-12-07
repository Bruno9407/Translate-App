import { useCallback, useEffect, useRef, useState } from 'react'
import { translateText } from '../services/translate'

export function useTranslation() {
  const [status, setStatus] = useState('idle')
  const [result, setResultState] = useState('')
  const [detected, setDetected] = useState(null)
  const [error, setError] = useState(null)

  const controllerRef = useRef(null)
  const requestIdRef = useRef(0)

  const abortCurrent = useCallback(() => {
    controllerRef.current?.abort()
    controllerRef.current = null
  }, [])

  const translate = useCallback(
    async ({ text, source, target }) => {
      abortCurrent()
      const id = ++requestIdRef.current
      const controller = new AbortController()
      controllerRef.current = controller

      setStatus('loading')
      setError(null)
      setResultState('')
      setDetected(null)

      try {
        const data = await translateText({ text, source, target, signal: controller.signal })
        if (id !== requestIdRef.current) return
        setResultState(data.translatedText)
        setDetected(data.detectedLanguage)
        setStatus('success')
      } catch (err) {
        if (id !== requestIdRef.current || err?.code === 'ABORTED') return
        setError(err?.userMessage ?? 'Não foi possível traduzir este texto')
        setStatus('error')
      }
    },
    [abortCurrent],
  )

  const reset = useCallback(() => {
    abortCurrent()
    requestIdRef.current++
    setStatus('idle')
    setResultState('')
    setDetected(null)
    setError(null)
  }, [abortCurrent])

  const setResult = useCallback((text) => setResultState(text), [])

  useEffect(
    () => () => {
      requestIdRef.current++
      controllerRef.current?.abort()
    },
    [],
  )

  return { status, result, detected, error, translate, reset, setResult }
}
