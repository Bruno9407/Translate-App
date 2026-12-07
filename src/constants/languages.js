export const AUTO = 'auto'

export const SOURCE_LANGUAGES = [
  { code: AUTO, label: 'Detectar idioma', speech: null },
  { code: 'pt', label: 'Português', speech: 'pt-BR' },
  { code: 'en', label: 'Inglês', speech: 'en-US' },
  { code: 'fr', label: 'Francês', speech: 'fr-FR' },
]

export const TARGET_LANGUAGES = SOURCE_LANGUAGES.filter((l) => l.code !== AUTO)

export const MAX_CHARS = 500
export const DEFAULT_TEXT = 'Olá, como vai você?'
export const DEFAULT_SOURCE = 'auto'
export const DEFAULT_TARGET = 'fr'

export function getLanguage(code) {
  return SOURCE_LANGUAGES.find((l) => l.code === code) ?? null
}
