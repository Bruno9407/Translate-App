import { AUTO } from '../constants/languages'
import { decodeEntities } from '../utils/decodeEntities'

const ENDPOINT = 'https://api.mymemory.translated.net/get'

export class TranslateError extends Error {
  constructor(code, userMessage) {
    super(userMessage)
    this.name = 'TranslateError'
    this.code = code
    this.userMessage = userMessage
  }
}

const MESSAGES = {
  NETWORK: 'Falha de conexão. Verifique sua internet e tente novamente.',
  HTTP: 'O serviço de tradução está indisponível no momento. Tente novamente.',
  INVALID_JSON: 'Resposta inválida do serviço de tradução.',
  API_STATUS: 'O serviço de tradução não conseguiu processar o pedido.',
  EMPTY_RESULT: 'Não foi possível traduzir este texto',
  QUOTA: 'Limite diário de traduções atingido. Tente novamente mais tarde.',
  ABORTED: 'Tradução cancelada.',
}

// A MyMemory devolve erros lógicos como translatedText em MAIÚSCULAS.
// - Aviso de cota: qualquer texto que comece com "MYMEMORY WARNING" (o texto real termina com uma URL em minúsculas).
// - Demais erros: casam o padrão E são todo maiúsculos (ignorando URLs). Traduções legítimas em caixa mista não são afetadas.
const QUOTA_WARNING_PATTERN = /^\s*MYMEMORY WARNING/i
const API_ERROR_PATTERN = /PLEASE SELECT|INVALID .*LANGUAGE|NO QUERY SPECIFIED|QUERY LENGTH LIMIT/i
const looksLikeApiError = (text) => {
  const withoutUrls = text.replace(/https?:\/\/\S+/gi, '')
  return API_ERROR_PATTERN.test(withoutUrls) && withoutUrls === withoutUrls.toUpperCase()
}

const fail = (code) => new TranslateError(code, MESSAGES[code])

function normalizeDetected(value) {
  if (typeof value !== 'string' || !value.trim()) return null
  return value.trim().toLowerCase().split('-')[0] || null
}

export async function translateText({ text, source, target, signal }) {
  const from = source === AUTO ? 'Autodetect' : source
  const params = new URLSearchParams({ q: text, langpair: `${from}|${target}` })

  let res
  try {
    res = await fetch(`${ENDPOINT}?${params}`, { signal })
  } catch (err) {
    if (err?.name === 'AbortError') throw fail('ABORTED')
    throw fail('NETWORK')
  }

  if (!res.ok) throw fail('HTTP')

  let data
  try {
    data = await res.json()
  } catch (err) {
    if (err?.name === 'AbortError') throw fail('ABORTED')
    throw fail('INVALID_JSON')
  }

  if (data?.quotaFinished === true) throw fail('QUOTA')
  if (Number(data?.responseStatus) !== 200) throw fail('API_STATUS')

  const raw = data?.responseData?.translatedText
  if (typeof raw !== 'string' || raw.trim() === '') throw fail('EMPTY_RESULT')

  if (QUOTA_WARNING_PATTERN.test(raw)) throw fail('QUOTA')
  if (looksLikeApiError(raw)) throw fail('API_STATUS')

  return {
    translatedText: decodeEntities(raw.trim()).trim(),
    detectedLanguage: normalizeDetected(data.responseData.detectedLanguage),
  }
}

