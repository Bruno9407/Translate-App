import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import TranslateForm from './TranslateForm'

const okResponse = (text, detected) => ({
  ok: true,
  json: () =>
    Promise.resolve({
      responseData: { translatedText: text, ...(detected ? { detectedLanguage: detected } : {}) },
      quotaFinished: false,
      responseStatus: 200,
    }),
})

const deferred = () => {
  let resolve
  const promise = new Promise((res) => {
    resolve = res
  })
  return { promise, resolve }
}

const setup = () => {
  const user = userEvent.setup()
  render(<TranslateForm />)
  return user
}

const traduzir = (user) => user.click(screen.getByRole('button', { name: 'Traduzir' }))
const turns = () => document.querySelector('.language-bar__swap-icon').style.getPropertyValue('--turns')

describe('TranslateForm - apresentação', () => {
  beforeEach(() => {
    globalThis.fetch = vi.fn()
  })

  it('--turns incrementa a cada inversão habilitada', async () => {
    const user = setup()
    await user.selectOptions(screen.getByLabelText('Idioma de origem'), 'pt')
    expect(turns()).toBe('0')
    await user.click(screen.getByRole('button', { name: 'Inverter idiomas' }))
    expect(turns()).toBe('1')
    await user.click(screen.getByRole('button', { name: 'Inverter idiomas' }))
    expect(turns()).toBe('2')
  })

  it('--turns não muda com o botão desabilitado', async () => {
    const user = setup()
    await user.click(screen.getByRole('button', { name: 'Inverter idiomas' }))
    expect(turns()).toBe('0')
  })

  it('resultado tem aria-busy durante o carregamento e não depois', async () => {
    const d = deferred()
    fetch.mockReturnValue(d.promise)
    const user = setup()
    await traduzir(user)
    await screen.findByRole('button', { name: 'Traduzindo…' })
    const body = screen.getByRole('region', { name: 'Tradução' }).querySelector('.text-card__body')
    expect(body).toHaveAttribute('aria-busy', 'true')
    d.resolve(okResponse('Salut', 'pt'))
    await screen.findByText('Salut')
    expect(body).not.toHaveAttribute('aria-busy')
  })

  it('spinner é aria-hidden e o botão mantém o nome "Traduzindo…"', async () => {
    fetch.mockReturnValue(deferred().promise)
    const user = setup()
    await traduzir(user)
    const button = await screen.findByRole('button', { name: 'Traduzindo…' })
    expect(button.querySelector('.spinner')).toHaveAttribute('aria-hidden', 'true')
  })

  it('chip de detecção tem o texto exato em um único nó', async () => {
    fetch.mockResolvedValue(okResponse('Bonjour', 'pt'))
    const user = setup()
    await traduzir(user)
    const chip = await screen.findByText('Detectado: Português')
    expect(chip).toHaveClass('chip')
  })

  it('áudio indisponível não deixa o realce "falando" no cartão errado', async () => {
    const user = setup()
    const speakSource = screen.getByRole('button', { name: 'Ouvir texto de origem' })
    await user.selectOptions(screen.getByLabelText('Idioma de origem'), 'pt')
    await user.click(speakSource)
    expect(speakSource).toHaveAttribute('data-speaking', 'true')
    // volta para "Detectar idioma": sem detecção, a origem não tem idioma de voz
    await user.selectOptions(screen.getByLabelText('Idioma de origem'), 'auto')
    window.speechSynthesis.cancel.mockClear()
    await user.click(speakSource)
    expect(screen.getByText('Áudio indisponível para este idioma')).toBeInTheDocument()
    expect(window.speechSynthesis.cancel).toHaveBeenCalled()
    expect(speakSource).toHaveAttribute('data-speaking', 'false')
    expect(screen.getByRole('button', { name: 'Ouvir tradução' })).toHaveAttribute('data-speaking', 'false')
  })

  it('data-speaking indica o cartão que está falando', async () => {
    fetch.mockResolvedValue(okResponse('Bonjour', 'pt'))
    const user = setup()
    const speakSource = screen.getByRole('button', { name: 'Ouvir texto de origem' })
    const speakResult = screen.getByRole('button', { name: 'Ouvir tradução' })
    await user.selectOptions(screen.getByLabelText('Idioma de origem'), 'pt')
    expect(speakSource).toHaveAttribute('data-speaking', 'false')
    await user.click(speakSource)
    expect(speakSource).toHaveAttribute('data-speaking', 'true')
    expect(speakResult).toHaveAttribute('data-speaking', 'false')
    act(() => window.speechSynthesis.speak.mock.calls.at(-1)[0].onend())
    expect(speakSource).toHaveAttribute('data-speaking', 'false')

    await traduzir(user)
    await screen.findByText('Bonjour')
    await user.click(speakResult)
    expect(speakResult).toHaveAttribute('data-speaking', 'true')
    expect(speakSource).toHaveAttribute('data-speaking', 'false')
    expect(speakResult).not.toHaveAttribute('aria-pressed')
  })
})
