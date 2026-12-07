import { useState } from 'react'
import { SOURCE_LANGUAGES, TARGET_LANGUAGES } from '../constants/languages'
import { ChevronIcon, SwapIcon } from './Icons'
import './LanguageBar.css'

export default function LanguageBar({
  source,
  target,
  onSourceChange,
  onTargetChange,
  onSwap,
  swapDisabled,
  detectedLabel,
  notice,
  noticeId,
}) {
  const [turns, setTurns] = useState(0)

  const handleSwap = () => {
    if (swapDisabled) return
    setTurns((t) => t + 1)
    onSwap()
  }

  return (
    <div className="language-bar enter" style={{ '--enter-delay': '90ms' }}>
      <div className="language-bar__field">
        <label htmlFor="source-language">Idioma de origem</label>
        <div className="select-pill">
          <select id="source-language" value={source} onChange={(e) => onSourceChange(e.target.value)}>
            {SOURCE_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
          <ChevronIcon className="select-pill__chevron" />
        </div>
      </div>

      <button
        type="button"
        className="language-bar__swap"
        aria-label="Inverter idiomas"
        aria-describedby={swapDisabled && notice ? noticeId : undefined}
        disabled={swapDisabled}
        onClick={handleSwap}
      >
        <span className="language-bar__swap-icon" style={{ '--turns': turns }}>
          <SwapIcon />
        </span>
      </button>

      <div className="language-bar__field">
        <label htmlFor="target-language">Idioma de destino</label>
        <div className="select-pill">
          <select id="target-language" value={target} onChange={(e) => onTargetChange(e.target.value)}>
            {TARGET_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
          <ChevronIcon className="select-pill__chevron" />
        </div>
      </div>

      {detectedLabel && <span className="chip">{detectedLabel}</span>}

      {notice && (
        <p id={noticeId} className="language-bar__notice">
          {notice}
        </p>
      )}
    </div>
  )
}
