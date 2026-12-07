import './StatusMessage.css'

/**
 * Região aria-live sempre montada: o conteúdo muda, o container permanece,
 * o que garante o anúncio por leitores de tela.
 */
export default function StatusMessage({ id, children, tone = 'info', visuallyHidden = false }) {
  const className = ['status', `status--${tone}`, visuallyHidden ? 'sr-only' : ''].filter(Boolean).join(' ')
  return (
    <p id={id} className={className} aria-live="polite">
      {children}
    </p>
  )
}
