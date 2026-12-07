import { useCallback, useEffect, useRef, useState } from 'react'

const COPY_ERROR = 'Não foi possível copiar'

export function useClipboard(resetMs = 2000) {
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState(null)
  const timeoutRef = useRef(null)

  useEffect(() => () => clearTimeout(timeoutRef.current), [])

  const copy = useCallback(
    async (text) => {
      clearTimeout(timeoutRef.current)
      try {
        if (!navigator.clipboard?.writeText) throw new Error('unsupported')
        await navigator.clipboard.writeText(text)
        setError(null)
        setCopied(true)
        timeoutRef.current = setTimeout(() => setCopied(false), resetMs)
      } catch {
        setCopied(false)
        setError(COPY_ERROR)
      }
    },
    [resetMs],
  )

  return { copy, copied, error }
}
