import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import TranslateApp from './TranslateApp'
import TranslateForm from './TranslateForm'

const apiBody = (text, detected, status = 200) => ({
  responseData: { translatedText: text, ...(detected ? { detectedLanguage: detected } : {}) },
  quotaFinished: false,
  responseStatus: status,
})
const okResponse = (text, detected) => ({ ok: true, json: () => Promise.resolve(apiBody(text, detected)) })

const deferred = () => {
  let resolve
  const promise = new Promise((res) => {
    resolve = res
  })
  return { promise, resolve }
}

const lastParams = () => new URL(fetch.mock.calls.at(-1)[0]).searchParams

const setup = () => {
  const user = userEvent.setup()
  // userEvent.setup() instala um stub próprio de clipboard; restaura o mock do projeto
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: vi.fn().mockResolvedValue(undefined) },
    configurable: true,
    writable: true,
  })
  render(<TranslateForm />)
  return user
}

const traduzir = (user) => user.click(screen.getByRole('button', { name: 'Traduzir' }))

describe('TranslateForm', () => {
  beforeEach(() => {
    globalThis.fetch = vi.fn()
    vi.spyOn(window, 'alert').mockImplementation(() => {})
  })

  describe('estado inicial', () => {
    it('mostra texto padrão, Detectar idioma, Francês e contador', () => {
      setup()
      expect(screen.getByLabelText('Texto de origem')).toHaveValue('Olá, como vai você?')
      expect(screen.getByLabelText('Idioma de origem')).toHaveDisplayValue('Detectar idioma')
      expect(screen.getByLabelText('Idioma de destino')).toHaveDisplayValue('Francês')
      expect(screen.getByText('19/500')).toBeInTheDocument()
      expect(screen.getByText('A tradução aparecerá aqui.')).toBeInTheDocument()
    })

    it('destino não oferece Detectar idioma', () => {
      setup()
      const options = Array.from(screen.getByLabelText('Idioma de destino').options).map((o) => o.textContent)
      expect(options).toEqual(['Português', 'Inglês', 'Francês'])
    })

    it('controles têm nomes acessíveis', () => {
      setup()
      for (const name of [
        'Inverter idiomas',
        'Copiar texto de origem',
        'Ouvir texto de origem',
        'Copiar tradução',
        'Ouvir tradução',
      ]) {
        expect(screen.getByRole('button', { name })).toBeInTheDocument()
      }
    })

    it('copiar e ouvir tradução começam desabilitados', () => {
      setup()
      expect(screen.getByRole('button', { name: 'Copiar tradução' })).toBeDisabled()
      expect(screen.getByRole('button', { name: 'Ouvir tradução' })).toBeDisabled()
    })

    it('TranslateApp renderiza o formulário', () => {
      render(<TranslateApp />)
      expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Traduzir' })).toBeInTheDocument()
    })
  })

  describe('traduzir', () => {
    it('chama a API com Autodetect|fr e mostra o resultado', async () => {
      fetch.mockResolvedValue(okResponse('Bonjour, comment allez-vous ?', 'pt'))
      const user = setup()
      await traduzir(user)
      expect(await screen.findByText('Bonjour, comment allez-vous ?')).toBeInTheDocument()
      expect(lastParams().get('q')).toBe('Olá, como vai você?')
      expect(lastParams().get('langpair')).toBe('Autodetect|fr')
    })

    it('usa o par explícito quando a origem é escolhida', async () => {
      fetch.mockResolvedValue(okResponse('Hello'))
      const user = setup()
      await user.selectOptions(screen.getByLabelText('Idioma de origem'), 'pt')
      await user.selectOptions(screen.getByLabelText('Idioma de destino'), 'en')
      await traduzir(user)
      await screen.findByText('Hello')
      expect(lastParams().get('langpair')).toBe('pt|en')
    })

    it('desabilita o botão com "Traduzindo…" durante o carregamento', async () => {
      const d = deferred()
      fetch.mockReturnValue(d.promise)
      const user = setup()
      await traduzir(user)
      const button = await screen.findByRole('button', { name: 'Traduzindo…' })
      expect(button).toBeDisabled()
      d.resolve(okResponse('Salut'))
      expect(await screen.findByRole('button', { name: 'Traduzir' })).toBeEnabled()
      expect(screen.getByText('Salut')).toBeInTheDocument()
    })

    it('texto vazio mostra mensagem, não chama a API e mantém o botão habilitado', async () => {
      const user = setup()
      await user.clear(screen.getByLabelText('Texto de origem'))
      await traduzir(user)
      expect(fetch).not.toHaveBeenCalled()
      expect(screen.getByText('Digite um texto para traduzir')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Traduzir' })).toBeEnabled()
      expect(screen.getByLabelText('Texto de origem')).toHaveAccessibleDescription(/Digite um texto para traduzir/)
    })

    it('texto só com espaços é tratado como vazio', async () => {
      const user = setup()
      await user.clear(screen.getByLabelText('Texto de origem'))
      await user.type(screen.getByLabelText('Texto de origem'), '   ')
      await traduzir(user)
      expect(fetch).not.toHaveBeenCalled()
      expect(screen.getByText('Digite um texto para traduzir')).toBeInTheDocument()
    })

    it('idiomas iguais não chamam a API', async () => {
      const user = setup()
      await user.selectOptions(screen.getByLabelText('Idioma de origem'), 'fr')
      await traduzir(user)
      expect(fetch).not.toHaveBeenCalled()
      expect(screen.getByText('Escolha idiomas diferentes para traduzir')).toBeInTheDocument()
    })

    it('editar o texto limpa a validação e não traduz sozinho', async () => {
      const user = setup()
      await user.clear(screen.getByLabelText('Texto de origem'))
      await traduzir(user)
      await user.type(screen.getByLabelText('Texto de origem'), 'a')
      expect(screen.queryByText('Digite um texto para traduzir')).not.toBeInTheDocument()
      expect(fetch).not.toHaveBeenCalled()
    })
  })

  describe('limite de caracteres', () => {
    it('textarea tem maxLength 500 e o contador acompanha', async () => {
      const user = setup()
      const textarea = screen.getByLabelText('Texto de origem')
      expect(textarea).toHaveAttribute('maxLength', '500')
      await user.clear(textarea)
      await user.type(textarea, 'abc')
      expect(screen.getByText('3/500')).toBeInTheDocument()
    })

    it('trunca em 500 caracteres', () => {
      setup()
      const textarea = screen.getByLabelText('Texto de origem')
      fireEvent.change(textarea, { target: { value: 'a'.repeat(600) } })
      expect(textarea.value).toHaveLength(500)
      expect(screen.getByText('500/500')).toBeInTheDocument()
    })
  })

  describe('erros', () => {
    it('erro de rede aparece inline, preserva o texto e não usa alert', async () => {
      fetch.mockRejectedValue(new TypeError('Failed to fetch'))
      const user = setup()
      await traduzir(user)
      const alert = await screen.findByRole('alert')
      expect(alert).toHaveTextContent(/conexão/i)
      expect(screen.getByLabelText('Texto de origem')).toHaveValue('Olá, como vai você?')
      expect(window.alert).not.toHaveBeenCalled()
      expect(screen.getByRole('button', { name: 'Traduzir' })).toBeEnabled()
    })

    it('limpa o resultado anterior quando a nova tradução falha', async () => {
      fetch.mockResolvedValueOnce(okResponse('Salut', 'pt'))
      const user = setup()
      await traduzir(user)
      await screen.findByText('Salut')
      fetch.mockResolvedValueOnce({ ok: false, status: 500, json: () => Promise.resolve({}) })
      await traduzir(user)
      await screen.findByRole('alert')
      expect(screen.queryByText('Salut')).not.toBeInTheDocument()
    })

    it('cota esgotada mostra a mensagem específica', async () => {
      fetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ ...apiBody('MYMEMORY WARNING', null, 429), quotaFinished: true }),
      })
      const user = setup()
      await traduzir(user)
      expect(await screen.findByRole('alert')).toHaveTextContent(
        'Limite diário de traduções atingido. Tente novamente mais tarde.',
      )
    })

    it('resultado vazio mostra erro', async () => {
      fetch.mockResolvedValue({ ok: true, json: () => Promise.resolve(apiBody('', null)) })
      const user = setup()
      await traduzir(user)
      expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível traduzir este texto')
    })

    it('erro de status "403" da API aparece inline', async () => {
      fetch.mockResolvedValue({ ok: true, json: () => Promise.resolve(apiBody('INVALID', null, '403')) })
      const user = setup()
      await traduzir(user)
      expect(await screen.findByRole('alert')).toBeInTheDocument()
    })
  })

  describe('detecção e inversão', () => {
    it('inverter fica desabilitado antes de detectar, com explicação visível', () => {
      setup()
      expect(screen.getByRole('button', { name: 'Inverter idiomas' })).toBeDisabled()
      expect(screen.getByText('Traduza primeiro para que o idioma seja detectado.')).toBeInTheDocument()
    })

    it('mostra o idioma detectado e inverte usando-o como destino', async () => {
      fetch.mockResolvedValue(okResponse('Bonjour', 'pt'))
      const user = setup()
      await traduzir(user)
      await screen.findByText('Bonjour')
      expect(screen.getByText('Detectado: Português')).toBeInTheDocument()
      const swap = screen.getByRole('button', { name: 'Inverter idiomas' })
      expect(swap).toBeEnabled()
      await user.click(swap)
      expect(screen.getByLabelText('Idioma de origem')).toHaveDisplayValue('Francês')
      expect(screen.getByLabelText('Idioma de destino')).toHaveDisplayValue('Português')
      expect(screen.getByLabelText('Texto de origem')).toHaveValue('Bonjour')
      expect(screen.getByText('A tradução aparecerá aqui.')).toBeInTheDocument()
    })

    it('idioma detectado não suportado avisa, mas mostra a tradução', async () => {
      fetch.mockResolvedValue(okResponse('Bonjour', 'es'))
      const user = setup()
      await traduzir(user)
      expect(await screen.findByText('Bonjour')).toBeInTheDocument()
      expect(screen.getByText('Idioma detectado (es) não é suportado para inverter')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Inverter idiomas' })).toBeDisabled()
    })

    it('detectado igual ao destino desabilita a inversão com aviso', async () => {
      fetch.mockResolvedValue(okResponse('Bonjour', 'fr'))
      const user = setup()
      await traduzir(user)
      await screen.findByText('Bonjour')
      expect(screen.getByRole('button', { name: 'Inverter idiomas' })).toBeDisabled()
      expect(screen.getByText(/já está em Francês/)).toBeInTheDocument()
    })

    it('origem explícita troca idiomas e textos', async () => {
      fetch.mockResolvedValue(okResponse('Hello, how are you?'))
      const user = setup()
      await user.selectOptions(screen.getByLabelText('Idioma de origem'), 'pt')
      await user.selectOptions(screen.getByLabelText('Idioma de destino'), 'en')
      await traduzir(user)
      await screen.findByText('Hello, how are you?')
      await user.click(screen.getByRole('button', { name: 'Inverter idiomas' }))
      expect(screen.getByLabelText('Idioma de origem')).toHaveDisplayValue('Inglês')
      expect(screen.getByLabelText('Idioma de destino')).toHaveDisplayValue('Português')
      expect(screen.getByLabelText('Texto de origem')).toHaveValue('Hello, how are you?')
      expect(screen.getByText('A tradução aparecerá aqui.')).toBeInTheDocument()
    })

    it('origem explícita sem resultado só inverte idiomas e mantém o texto', async () => {
      const user = setup()
      await user.selectOptions(screen.getByLabelText('Idioma de origem'), 'pt')
      await user.click(screen.getByRole('button', { name: 'Inverter idiomas' }))
      expect(screen.getByLabelText('Idioma de origem')).toHaveDisplayValue('Francês')
      expect(screen.getByLabelText('Idioma de destino')).toHaveDisplayValue('Português')
      expect(screen.getByLabelText('Texto de origem')).toHaveValue('Olá, como vai você?')
    })

    it('inverter cancela a fala', async () => {
      const user = setup()
      await user.selectOptions(screen.getByLabelText('Idioma de origem'), 'pt')
      window.speechSynthesis.cancel.mockClear()
      await user.click(screen.getByRole('button', { name: 'Inverter idiomas' }))
      expect(window.speechSynthesis.cancel).toHaveBeenCalled()
    })

    it('inverter fica desabilitado durante o carregamento', async () => {
      fetch.mockReturnValue(deferred().promise)
      const user = setup()
      await user.selectOptions(screen.getByLabelText('Idioma de origem'), 'pt')
      await traduzir(user)
      await screen.findByRole('button', { name: 'Traduzindo…' })
      expect(screen.getByRole('button', { name: 'Inverter idiomas' })).toBeDisabled()
    })

    it('trocar o destino durante o carregamento descarta a resposta antiga', async () => {
      const d = deferred()
      fetch.mockReturnValue(d.promise)
      const user = setup()
      await traduzir(user)
      await screen.findByRole('button', { name: 'Traduzindo…' })
      await user.selectOptions(screen.getByLabelText('Idioma de destino'), 'en')
      d.resolve(okResponse('Salut', 'pt'))
      await waitFor(() => expect(screen.getByRole('button', { name: 'Traduzir' })).toBeEnabled())
      expect(screen.queryByText('Salut')).not.toBeInTheDocument()
    })

    it('trocar o destino depois de traduzir invalida o resultado', async () => {
      fetch.mockResolvedValue(okResponse('Salut', 'pt'))
      const user = setup()
      await traduzir(user)
      await screen.findByText('Salut')
      await user.selectOptions(screen.getByLabelText('Idioma de destino'), 'en')
      expect(screen.queryByText('Salut')).not.toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Ouvir tradução' })).toBeDisabled()
    })

    it('editar o texto invalida o resultado e o inverter mantém o texto editado', async () => {
      fetch.mockResolvedValue(okResponse('Hello'))
      const user = setup()
      await user.selectOptions(screen.getByLabelText('Idioma de origem'), 'pt')
      await user.selectOptions(screen.getByLabelText('Idioma de destino'), 'en')
      await traduzir(user)
      await screen.findByText('Hello')
      await user.type(screen.getByLabelText('Texto de origem'), '!')
      expect(screen.queryByText('Hello')).not.toBeInTheDocument()
      await user.click(screen.getByRole('button', { name: 'Inverter idiomas' }))
      expect(screen.getByLabelText('Texto de origem')).toHaveValue('Olá, como vai você?!')
      expect(screen.getByLabelText('Idioma de origem')).toHaveDisplayValue('Inglês')
    })

    it('inverter não corta par substituto no limite de 500', async () => {
      fetch.mockResolvedValue(okResponse('a'.repeat(499) + '\u{1F600}'))
      const user = setup()
      await user.selectOptions(screen.getByLabelText('Idioma de origem'), 'pt')
      await traduzir(user)
      await screen.findByText(/^a{499}/)
      await user.click(screen.getByRole('button', { name: 'Inverter idiomas' }))
      expect(screen.getByLabelText('Texto de origem')).toHaveValue('a'.repeat(499))
    })

    it('"Áudio indisponível" some ao traduzir', async () => {
      fetch.mockResolvedValue(okResponse('Bonjour', 'pt'))
      const user = setup()
      await user.click(screen.getByRole('button', { name: 'Ouvir texto de origem' }))
      expect(screen.getByText('Áudio indisponível para este idioma')).toBeInTheDocument()
      await traduzir(user)
      await screen.findByText('Bonjour')
      expect(screen.queryByText('Áudio indisponível para este idioma')).not.toBeInTheDocument()
    })

    it('erro textual da MyMemory com HTTP 200 vira erro inline', async () => {
      fetch.mockResolvedValue(okResponse('PLEASE SELECT TWO DISTINCT LANGUAGES', null))
      const user = setup()
      await traduzir(user)
      expect(await screen.findByRole('alert')).toBeInTheDocument()
      expect(screen.queryByText('PLEASE SELECT TWO DISTINCT LANGUAGES')).not.toBeInTheDocument()
    })
  })

  describe('copiar', () => {
    it('copia o texto de origem e mostra "Copiado"', async () => {
      const user = setup()
      await user.click(screen.getByRole('button', { name: 'Copiar texto de origem' }))
      expect(navigator.clipboard.writeText).toHaveBeenCalledWith('Olá, como vai você?')
      expect(await screen.findByText('Copiado')).toBeInTheDocument()
    })

    it('copia a tradução, e o "Copiado" é independente por cartão', async () => {
      fetch.mockResolvedValue(okResponse('Bonjour', 'pt'))
      const user = setup()
      await traduzir(user)
      await screen.findByText('Bonjour')
      await user.click(screen.getByRole('button', { name: 'Copiar tradução' }))
      expect(navigator.clipboard.writeText).toHaveBeenCalledWith('Bonjour')
      expect(await screen.findAllByText('Copiado')).toHaveLength(1)
    })

    it('falha ao copiar mostra erro', async () => {
      const user = setup()
      navigator.clipboard.writeText.mockRejectedValue(new Error('negado'))
      await user.click(screen.getByRole('button', { name: 'Copiar texto de origem' }))
      expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível copiar')
    })

    it('copiar origem fica desabilitado com o texto vazio', async () => {
      const user = setup()
      await user.clear(screen.getByLabelText('Texto de origem'))
      expect(screen.getByRole('button', { name: 'Copiar texto de origem' })).toBeDisabled()
      expect(screen.getByRole('button', { name: 'Ouvir texto de origem' })).toBeDisabled()
    })
  })

  describe('ouvir', () => {
    it('ouve a origem explícita com a lang do idioma', async () => {
      const user = setup()
      await user.selectOptions(screen.getByLabelText('Idioma de origem'), 'pt')
      await user.click(screen.getByRole('button', { name: 'Ouvir texto de origem' }))
      const utterance = window.speechSynthesis.speak.mock.calls[0][0]
      expect(utterance.text).toBe('Olá, como vai você?')
      expect(utterance.lang).toBe('pt-BR')
    })

    it('ouve a origem com o idioma detectado quando auto', async () => {
      fetch.mockResolvedValue(okResponse('Hello', 'pt'))
      const user = setup()
      await user.selectOptions(screen.getByLabelText('Idioma de destino'), 'en')
      await traduzir(user)
      await screen.findByText('Hello')
      await user.click(screen.getByRole('button', { name: 'Ouvir texto de origem' }))
      expect(window.speechSynthesis.speak.mock.calls.at(-1)[0].lang).toBe('pt-BR')
    })

    it('auto sem detecção informa áudio indisponível', async () => {
      const user = setup()
      await user.click(screen.getByRole('button', { name: 'Ouvir texto de origem' }))
      expect(window.speechSynthesis.speak).not.toHaveBeenCalled()
      expect(screen.getByText('Áudio indisponível para este idioma')).toBeInTheDocument()
    })

    it('ouve a tradução com a lang do destino', async () => {
      fetch.mockResolvedValue(okResponse('Bonjour', 'pt'))
      const user = setup()
      await traduzir(user)
      await screen.findByText('Bonjour')
      await user.click(screen.getByRole('button', { name: 'Ouvir tradução' }))
      const utterance = window.speechSynthesis.speak.mock.calls.at(-1)[0]
      expect(utterance.text).toBe('Bonjour')
      expect(utterance.lang).toBe('fr-FR')
    })

    it('sem voz do idioma mostra áudio indisponível', async () => {
      window.speechSynthesis.getVoices.mockReturnValue([{ lang: 'en-US' }])
      const user = setup()
      await user.selectOptions(screen.getByLabelText('Idioma de origem'), 'pt')
      await user.click(screen.getByRole('button', { name: 'Ouvir texto de origem' }))
      expect(screen.getByText('Áudio indisponível para este idioma')).toBeInTheDocument()
    })
  })
})
