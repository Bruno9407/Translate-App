import { useState } from 'react'
import {
  AUTO,
  DEFAULT_SOURCE,
  DEFAULT_TARGET,
  DEFAULT_TEXT,
  MAX_CHARS,
  getLanguage,
} from '../constants/languages'
import { truncate } from '../utils/truncate'
import { useSpeech } from '../hooks/useSpeech'
import { useTranslation } from '../hooks/useTranslation'
import CardActions from './CardActions'
import LanguageBar from './LanguageBar'
import StatusMessage from './StatusMessage'
import TextCard from './TextCard'
import './TranslateForm.css'

const EMPTY_MESSAGE = 'Digite um texto para traduzir'
const SAME_LANGUAGE_MESSAGE = 'Escolha idiomas diferentes para traduzir'
const DETECT_FIRST_MESSAGE = 'Traduza primeiro para que o idioma seja detectado.'

export default function TranslateForm() {
  const [text, setText] = useState(DEFAULT_TEXT)
  const [source, setSource] = useState(DEFAULT_SOURCE)
  const [target, setTarget] = useState(DEFAULT_TARGET)
  const [validationMessage, setValidationMessage] = useState('')
  const [speakingFrom, setSpeakingFrom] = useState(null)

  const { status, result, detected, error, translate, reset } = useTranslation()
  const speech = useSpeech()

  const loading = status === 'loading'
  const hasResult = status === 'success' && result !== ''
  const shownResult = status === 'success' ? result : ''

  const detectedLanguage = source === AUTO && status === 'success' && detected ? getLanguage(detected) : null
  const detectedUnsupported = source === AUTO && status === 'success' && !!detected && !detectedLanguage
  const detectedIsTarget = !!detectedLanguage && detectedLanguage.code === target

  const swapDisabled = loading || (source === AUTO && (!detectedLanguage || detectedIsTarget))

  let notice = ''
  if (source === AUTO) {
    if (detectedUnsupported) notice = `Idioma detectado (${detected}) não é suportado para inverter`
    else if (detectedIsTarget) notice = `O texto já está em ${getLanguage(target).label}; não há o que inverter.`
    else if (!detectedLanguage) notice = DETECT_FIRST_MESSAGE
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (loading) return
    if (text.trim() === '') {
      setValidationMessage(EMPTY_MESSAGE)
      return
    }
    if (source !== AUTO && source === target) {
      setValidationMessage(SAME_LANGUAGE_MESSAGE)
      return
    }
    setValidationMessage('')
    speech.cancel()
    translate({ text, source, target })
  }

  // Editar texto ou idiomas invalida o resultado atual (e aborta requisição em andamento)
  const handleTextChange = (event) => {
    setText(truncate(event.target.value, MAX_CHARS))
    setValidationMessage('')
    if (status !== 'idle') reset()
  }

  const handleSourceChange = (value) => {
    if (value !== source) reset()
    setSource(value)
    setValidationMessage('')
  }

  const handleTargetChange = (value) => {
    if (value !== target) reset()
    setTarget(value)
    setValidationMessage('')
  }

  const handleSwap = () => {
    if (swapDisabled) return
    speech.cancel()

    const newSource = target
    const newTarget = source === AUTO ? detectedLanguage.code : source
    const newText = hasResult ? truncate(result, MAX_CHARS) : text

    setSource(newSource)
    setTarget(newTarget)
    setText(newText)
    setValidationMessage('')
    reset()
  }

  const speakSource = () => {
    const started = speech.speak(text, source === AUTO ? detectedLanguage?.speech : getLanguage(source)?.speech)
    setSpeakingFrom(started ? 'source' : null)
  }

  const speakResult = () => {
    const started = speech.speak(shownResult, getLanguage(target)?.speech)
    setSpeakingFrom(started ? 'result' : null)
  }

  const speakingSource = speech.speaking && speakingFrom === 'source'
  const speakingResult = speech.speaking && speakingFrom === 'result'

  const describedBy = ['char-count', validationMessage ? 'validation-message' : null].filter(Boolean).join(' ')

  return (
    <form className="translate-form" onSubmit={handleSubmit} noValidate>
      <LanguageBar
        source={source}
        target={target}
        onSourceChange={handleSourceChange}
        onTargetChange={handleTargetChange}
        onSwap={handleSwap}
        swapDisabled={swapDisabled}
        detectedLabel={detectedLanguage ? `Detectado: ${detectedLanguage.label}` : ''}
        notice={notice}
        noticeId="swap-notice"
      />

      <div className="translate-form__cards">
        <TextCard
          className="enter"
          style={{ '--enter-delay': '180ms' }}
          title={
            <label className="card-title" htmlFor="source-text">
              Texto de origem
            </label>
          }
          meta={
            <span id="char-count" className="char-count">
              {text.length}/{MAX_CHARS}
            </span>
          }
          footer={
            <CardActions
              text={text}
              copyLabel="Copiar texto de origem"
              speakLabel="Ouvir texto de origem"
              copiedAnnouncement="Texto de origem copiado"
              onSpeak={speakSource}
              speaking={speakingSource}
            />
          }
        >
          <textarea
            id="source-text"
            className="text-area"
            value={text}
            maxLength={MAX_CHARS}
            rows={6}
            onChange={handleTextChange}
            aria-describedby={describedBy}
            aria-invalid={validationMessage ? 'true' : undefined}
          />
        </TextCard>

        <TextCard
          className="text-card--result enter"
          style={{ '--enter-delay': '270ms' }}
          busy={loading}
          labelledBy="result-title"
          title={
            <h2 id="result-title" className="card-title">
              Tradução
            </h2>
          }
          footer={
            <CardActions
              text={shownResult}
              copyLabel="Copiar tradução"
              speakLabel="Ouvir tradução"
              copiedAnnouncement="Tradução copiada"
              onSpeak={speakResult}
              speaking={speakingResult}
            />
          }
        >
          {error ? (
            <p className="result-error" role="alert">
              {error}
            </p>
          ) : shownResult ? (
            <p className="result-text" lang={target}>
              {shownResult}
            </p>
          ) : (
            <p className="result-empty">A tradução aparecerá aqui.</p>
          )}
        </TextCard>
      </div>

      <div className="translate-form__footer">
        <div className="translate-form__messages">
          <StatusMessage id="validation-message" tone="error">
            {validationMessage}
          </StatusMessage>
          <StatusMessage tone="warning">{speech.unavailable ?? ''}</StatusMessage>
        </div>
        <button type="submit" className="translate-button" disabled={loading}>
          {loading && <span className="spinner" aria-hidden="true" />}
          {loading ? 'Traduzindo…' : 'Traduzir'}
        </button>
      </div>
    </form>
  )
}
