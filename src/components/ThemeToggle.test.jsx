import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ThemeToggle from './ThemeToggle'

const mockDark = (matches) => {
  window.matchMedia = vi.fn(() => ({
    matches,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }))
}

describe('ThemeToggle', () => {
  it('tema claro oferece ativar o escuro e alterna o aria-label', async () => {
    mockDark(false)
    const user = userEvent.setup()
    render(<ThemeToggle />)
    expect(screen.getByRole('button', { name: 'Ativar tema escuro' })).toBeInTheDocument()
    await user.click(screen.getByRole('button'))
    expect(screen.getByRole('button', { name: 'Ativar tema claro' })).toBeInTheDocument()
  })

  it('tema escuro inicial oferece ativar o claro', () => {
    mockDark(true)
    render(<ThemeToggle />)
    expect(screen.getByRole('button', { name: 'Ativar tema claro' })).toBeInTheDocument()
  })

  it('alterna data-theme no <html>', async () => {
    mockDark(false)
    const user = userEvent.setup()
    render(<ThemeToggle />)
    expect(document.documentElement.dataset.theme).toBe('light')
    await user.click(screen.getByRole('button'))
    expect(document.documentElement.dataset.theme).toBe('dark')
    await user.click(screen.getByRole('button'))
    expect(document.documentElement.dataset.theme).toBe('light')
  })

  it('mantém o mesmo nó e o foco após o clique, sem aria-pressed', async () => {
    mockDark(false)
    const user = userEvent.setup()
    render(<ThemeToggle />)
    const button = screen.getByRole('button')
    await user.click(button)
    expect(screen.getByRole('button')).toBe(button)
    expect(button).toHaveFocus()
    expect(button).not.toHaveAttribute('aria-pressed')
  })

  it('funciona com Enter e Espaço', async () => {
    mockDark(false)
    const user = userEvent.setup()
    render(<ThemeToggle />)
    await user.tab()
    await user.keyboard('{Enter}')
    expect(document.documentElement.dataset.theme).toBe('dark')
    await user.keyboard(' ')
    expect(document.documentElement.dataset.theme).toBe('light')
  })

  it('é type=button e o ícone é aria-hidden', () => {
    mockDark(false)
    render(<ThemeToggle />)
    const button = screen.getByRole('button')
    expect(button).toHaveAttribute('type', 'button')
    expect(button.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })
})
