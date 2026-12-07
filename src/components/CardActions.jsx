import { useClipboard } from '../hooks/useClipboard'
import { CheckIcon, CopyIcon, SpeakerIcon } from './Icons'
import StatusMessage from './StatusMessage'
import './CardActions.css'

export default function CardActions({ text, copyLabel, speakLabel, copiedAnnouncement, onSpeak, speaking = false }) {
  const { copy, copied, error } = useClipboard()
  const empty = text.trim() === ''

  return (
    <div className="card-actions">
      <button type="button" className="icon-button" aria-label={copyLabel} disabled={empty} onClick={() => copy(text)}>
        {copied ? <CheckIcon /> : <CopyIcon />}
      </button>
      <button type="button" className="icon-button" aria-label={speakLabel}
        data-speaking={speaking ? 'true' : 'false'}
        disabled={empty}
        onClick={onSpeak}
      >
        <SpeakerIcon />
      </button>
      {copied && (
        <span className="card-actions__copied" aria-hidden="true">
          Copiado
        </span>
      )}
      {error && (
        <span className="card-actions__error" role="alert">
          {error}
        </span>
      )}
      <StatusMessage visuallyHidden>{copied ? copiedAnnouncement : ''}</StatusMessage>
    </div>
  )
}
