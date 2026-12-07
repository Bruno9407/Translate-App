import { useCallback, useEffect, useState } from 'react'

export const THEME_STORAGE_KEY = 'poliglota-theme'
export const THEME_COLORS = { light: '#fff7ee', dark: '#0b1020' }

const isTheme = (value) => value === 'light' || value === 'dark'
const DARK_QUERY = '(prefers-color-scheme: dark)'

function getMediaQuery() {
  try {
    return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia(DARK_QUERY)
      : null
  } catch {
    return null
  }
}

function readStoredTheme() {
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY)
    return isTheme(value) ? value : null
  } catch {
    return null
  }
}

function systemTheme() {
  return getMediaQuery()?.matches ? 'dark' : 'light'
}

function initialState() {
  const attr = typeof document !== 'undefined' ? document.documentElement.dataset.theme : undefined
  const stored = readStoredTheme()
  return {
    theme: isTheme(attr) ? attr : (stored ?? systemTheme()),
    // Só uma escolha explícita (salva) desliga o acompanhamento do sistema
    explicit: stored !== null,
  }
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme
  let meta = document.querySelector('meta[name="theme-color"]')
  if (!meta) {
    meta = document.createElement('meta')
    meta.setAttribute('name', 'theme-color')
    document.head.appendChild(meta)
  }
  meta.setAttribute('content', THEME_COLORS[theme])
}

export function useTheme() {
  const [state, setState] = useState(initialState)
  const { theme, explicit } = state

  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  useEffect(() => {
    if (explicit) return undefined
    const mq = getMediaQuery()
    if (!mq?.addEventListener) return undefined
    const onChange = (event) => setState({ theme: event.matches ? 'dark' : 'light', explicit: false })
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [explicit])

  const setTheme = useCallback((next) => {
    if (!isTheme(next)) return
    setState({ theme: next, explicit: true })
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next)
    } catch {
      // armazenamento indisponível: a escolha vale só para esta sessão
    }
  }, [])

  const toggle = useCallback(() => setTheme(theme === 'dark' ? 'light' : 'dark'), [setTheme, theme])

  return { theme, toggle, setTheme }
}
