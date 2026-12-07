import { translateText, TranslateError } from './translate'

const ok = (body, init = {}) => ({
  ok: true,
  json: () => Promise.resolve(body),
  ...init,
})

const success = (extra = {}, text = 'Bonjour') => ({
  responseData: { translatedText: text, ...extra },
  quotaFinished: false,
  responseStatus: 200,
})

async function catchError(promise) {
  try {
    await promise
  } catch (e) {
    return e
  }
  throw new Error('não lançou')
}

describe('translateText', () => {
  beforeEach(() => {
    globalThis.fetch = vi.fn()
  })

  it('monta a URL com parâmetros codificados', async () => {
    fetch.mockResolvedValue(ok(success()))
    await translateText({ text: 'Olá, você?', source: 'pt', target: 'fr' })
    const url = new URL(fetch.mock.calls[0][0])
    expect(url.origin + url.pathname).toBe('https://api.mymemory.translated.net/get')
    expect(url.searchParams.get('q')).toBe('Olá, você?')
    expect(url.searchParams.get('langpair')).toBe('pt|fr')
    expect(fetch.mock.calls[0][0]).toContain('q=Ol%C3%A1')
  })

  it('usa Autodetect para origem auto', async () => {
    fetch.mockResolvedValue(ok(success()))
    await translateText({ text: 'oi', source: 'auto', target: 'fr' })
    expect(new URL(fetch.mock.calls[0][0]).searchParams.get('langpair')).toBe('Autodetect|fr')
  })

  it('repassa o signal', async () => {
    fetch.mockResolvedValue(ok(success()))
    const ctrl = new AbortController()
    await translateText({ text: 'oi', source: 'pt', target: 'fr', signal: ctrl.signal })
    expect(fetch.mock.calls[0][1].signal).toBe(ctrl.signal)
  })

  it('faz trim, decodifica entidades e troca \u00a0', async () => {
    fetch.mockResolvedValue(ok(success({}, '  Tom &amp; Jerry &quot;x&quot; l&#39;eau&nbsp;ici là ')))
    const r = await translateText({ text: 'a', source: 'pt', target: 'fr' })
    expect(r.translatedText).toBe('Tom & Jerry "x" l\'eau ici là')
  })

  it('normaliza detectedLanguage', async () => {
    fetch.mockResolvedValue(ok(success({ detectedLanguage: 'PT-BR' })))
    const r = await translateText({ text: 'a', source: 'auto', target: 'fr' })
    expect(r.detectedLanguage).toBe('pt')
  })

  it('detectedLanguage é null quando ausente', async () => {
    fetch.mockResolvedValue(ok(success()))
    const r = await translateText({ text: 'a', source: 'pt', target: 'fr' })
    expect(r.detectedLanguage).toBeNull()
  })

  it('NETWORK quando fetch lança', async () => {
    fetch.mockRejectedValue(new TypeError('Failed to fetch'))
    const e = await catchError(translateText({ text: 'a', source: 'pt', target: 'fr' }))
    expect(e).toBeInstanceOf(TranslateError)
    expect(e.code).toBe('NETWORK')
    expect(e.userMessage).toBeTruthy()
  })

  it('ABORTED quando fetch lança AbortError', async () => {
    fetch.mockRejectedValue(new DOMException('x', 'AbortError'))
    const e = await catchError(translateText({ text: 'a', source: 'pt', target: 'fr' }))
    expect(e.code).toBe('ABORTED')
  })

  it('HTTP quando !res.ok', async () => {
    fetch.mockResolvedValue({ ok: false, status: 500, json: () => Promise.resolve({}) })
    const e = await catchError(translateText({ text: 'a', source: 'pt', target: 'fr' }))
    expect(e.code).toBe('HTTP')
  })

  it('INVALID_JSON quando json falha', async () => {
    fetch.mockResolvedValue({ ok: true, json: () => Promise.reject(new SyntaxError('bad')) })
    const e = await catchError(translateText({ text: 'a', source: 'pt', target: 'fr' }))
    expect(e.code).toBe('INVALID_JSON')
  })

  it('API_STATUS com responseStatus string "403"', async () => {
    fetch.mockResolvedValue(
      ok({ responseStatus: '403', quotaFinished: false, responseData: { translatedText: 'INVALID LANGUAGE' } }),
    )
    const e = await catchError(translateText({ text: 'a', source: 'pt', target: 'fr' }))
    expect(e.code).toBe('API_STATUS')
  })

  it('aceita responseStatus "200" como string', async () => {
    fetch.mockResolvedValue(ok({ ...success(), responseStatus: '200' }))
    const r = await translateText({ text: 'a', source: 'pt', target: 'fr' })
    expect(r.translatedText).toBe('Bonjour')
  })

  it.each([[null], [''], ['   ']])('EMPTY_RESULT para %j', async (value) => {
    fetch.mockResolvedValue(ok(success({}, value)))
    const e = await catchError(translateText({ text: 'a', source: 'pt', target: 'fr' }))
    expect(e.code).toBe('EMPTY_RESULT')
    expect(e.userMessage).toBe('Não foi possível traduzir este texto')
  })

  it('QUOTA tem prioridade sobre o status', async () => {
    fetch.mockResolvedValue(
      ok({ responseStatus: 429, quotaFinished: true, responseData: { translatedText: 'MYMEMORY WARNING' } }),
    )
    const e = await catchError(translateText({ text: 'a', source: 'pt', target: 'fr' }))
    expect(e.code).toBe('QUOTA')
    expect(e.userMessage).toBe('Limite diário de traduções atingido. Tente novamente mais tarde.')
  })

  it('MYMEMORY WARNING com HTTP 200 e quotaFinished falso vira QUOTA', async () => {
    fetch.mockResolvedValue(
      ok(success({}, 'MYMEMORY WARNING: YOU USED ALL AVAILABLE FREE TRANSLATIONS FOR TODAY. NEXT AVAILABLE IN 05 HOURS')),
    )
    const e = await catchError(translateText({ text: 'a', source: 'pt', target: 'fr' }))
    expect(e.code).toBe('QUOTA')
  })

  it('aviso real de cota com URL em minúsculas vira QUOTA', async () => {
    fetch.mockResolvedValue(
      ok(
        success(
          {},
          'MYMEMORY WARNING: YOU USED ALL AVAILABLE FREE TRANSLATIONS FOR TODAY. NEXT AVAILABLE IN 05 HOURS 12 MINUTES 10 SECONDS VISIT https://mymemory.translated.net/doc/usagelimits.php TO TRANSLATE MORE',
        ),
      ),
    )
    const e = await catchError(translateText({ text: 'a', source: 'pt', target: 'fr' }))
    expect(e.code).toBe('QUOTA')
  })

  it('erro com URL em minúsculas ao final vira API_STATUS', async () => {
    fetch.mockResolvedValue(ok(success({}, 'INVALID TARGET LANGUAGE SEE https://mymemory.translated.net/doc/spec.php')))
    const e = await catchError(translateText({ text: 'a', source: 'pt', target: 'fr' }))
    expect(e.code).toBe('API_STATUS')
  })

  it.each(['PLEASE SELECT TWO DISTINCT LANGUAGES', 'INVALID TARGET LANGUAGE', 'NO QUERY SPECIFIED. EXAMPLE REQUEST: GET?Q=HELLO'])(
    'texto de erro da API "%s" vira API_STATUS',
    async (msg) => {
      fetch.mockResolvedValue(ok(success({}, msg)))
      const e = await catchError(translateText({ text: 'a', source: 'pt', target: 'fr' }))
      expect(e.code).toBe('API_STATUS')
    },
  )

  it('tradução legítima em caixa mista com palavras do padrão não é erro', async () => {
    fetch.mockResolvedValue(ok(success({}, 'Please select two distinct languages')))
    const r = await translateText({ text: 'a', source: 'pt', target: 'en' })
    expect(r.translatedText).toBe('Please select two distinct languages')
  })
})
