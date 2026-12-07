import './TextCard.css'

export default function TextCard({ title, meta, footer, children, labelledBy, busy = false, className = '', style }) {
  return (
    <section className={`text-card ${className}`.trim()} aria-labelledby={labelledBy} style={style}>
      <header className="text-card__header">
        {title}
        {meta}
      </header>
      <div className="text-card__body" aria-busy={busy || undefined}>
        {children}
      </div>
      <footer className="text-card__footer">{footer}</footer>
    </section>
  )
}
