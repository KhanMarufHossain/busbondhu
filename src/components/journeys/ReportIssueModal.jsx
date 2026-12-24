import { useEffect, useId, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { Link, useLocation } from 'react-router'
import {
  REPORT_ISSUE_TYPES,
  submitJourneyReport,
} from '../../services/reportService.js'
import { useLanguage } from '../../app/useLanguage.js'
import { useAuth } from '../../app/useAuth.js'

const MAX_DESCRIPTION = 500
const ISSUE_TYPE_KEYS = {
  'incorrect-bus-route': 'issueIncorrectBusRoute',
  'incorrect-fare': 'issueIncorrectFare',
  'incorrect-last-mile': 'issueIncorrectLastMile',
  'incorrect-geometry': 'issueIncorrectGeometry',
  other: 'issueOther',
}

function ReportIssueForm({
  journeyId,
  journeyTitle,
  fareRecordId,
  routeId,
  fareOptions = [],
  onClose,
}) {
  const { t } = useLanguage()
  const titleId = useId()
  const firstFieldRef = useRef(null)
  const [issueType, setIssueType] = useState('')
  const [description, setDescription] = useState('')
  const [claimedFare, setClaimedFare] = useState('')
  const [selectedFareId, setSelectedFareId] = useState(String(fareRecordId ?? ''))
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState(null)

  useEffect(() => {
    const timer = setTimeout(() => firstFieldRef.current?.focus(), 40)
    return () => clearTimeout(timer)
  }, [])

  function validate() {
    const next = {}
    if (!issueType) next.issueType = 'Select an issue type.'
    if (issueType === 'incorrect-fare' && claimedFare && Number(claimedFare) <= 0) {
      next.claimedFare = 'Enter a fare greater than zero.'
    }
    if (description.length > MAX_DESCRIPTION) {
      next.description = `Keep description under ${MAX_DESCRIPTION} characters.`
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    try {
      const response = await submitJourneyReport({
        journeyId,
        journeyTitle,
        issueType,
        description: description.trim(),
        claimedFare,
        fareRecordId:
          fareOptions.find((option) => String(option.fareRecordId) === selectedFareId)
            ?.fareRecordId ?? fareRecordId,
        routeId:
          fareOptions.find((option) => String(option.fareRecordId) === selectedFareId)
            ?.routeId ?? routeId,
      })
      setResult(response)
      setSubmitError('')
    } catch (error) {
      setSubmitError(error.message || 'The report could not be submitted.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div className="modal__header">
        <div>
          <h2 id={titleId} className="modal__title">
            Report an issue
          </h2>
          <p className="field__hint">{journeyTitle}</p>
          <p className="field__hint">Journey reference: {journeyId}</p>
        </div>
        <button
          type="button"
          className="btn btn--ghost btn--icon"
          onClick={onClose}
          aria-label={t('closeReport')}
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      {result ? (
        <div className="success-box" role="status">
          <p>
            <strong>{result.message || 'Thanks. Your report was submitted for review.'}</strong>
          </p>
          <p>It will not automatically change route or fare data.</p>
          <div className="modal__actions">
            <button type="button" className="btn btn--primary" onClick={onClose}>
              Done
            </button>
          </div>
        </div>
      ) : (
        <form className="stack-md" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label className="field__label" htmlFor="report-issue-type">
              {t('issueType')}
            </label>
            <select
              ref={firstFieldRef}
              id="report-issue-type"
              className="select"
              value={issueType}
              aria-invalid={errors.issueType ? 'true' : 'false'}
              onChange={(event) => {
                setIssueType(event.target.value)
                setErrors((prev) => ({ ...prev, issueType: undefined }))
              }}
            >
              <option value="">{t('selectIssueType')}</option>
              {REPORT_ISSUE_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {t(ISSUE_TYPE_KEYS[type.value])}
                </option>
              ))}
            </select>
            {errors.issueType ? (
              <p className="field__error">{errors.issueType}</p>
            ) : null}
          </div>

          <div className="field">
            <label className="field__label" htmlFor="report-description">
              {t('descriptionOptional')}
            </label>
            <textarea
              id="report-description"
              className="textarea"
              value={description}
              maxLength={MAX_DESCRIPTION + 20}
              aria-invalid={errors.description ? 'true' : 'false'}
              onChange={(event) => {
                setDescription(event.target.value)
                setErrors((prev) => ({ ...prev, description: undefined }))
              }}
              placeholder="Short note about what looks wrong"
            />
            <p className="field__hint">
              {description.length}/{MAX_DESCRIPTION}
            </p>
            {errors.description ? (
              <p className="field__error">{errors.description}</p>
            ) : null}
          </div>

          {issueType === 'incorrect-fare' ? (
            <>
              {fareOptions.length > 1 ? (
                <label className="field">
                  <span className="field__label">Bus segment</span>
                  <select
                    id="report-fare-segment"
                    className="select"
                    value={selectedFareId}
                    onChange={(event) => {
                      setSelectedFareId(event.target.value)
                    }}
                  >
                    {fareOptions.map((option) => (
                      <option key={option.fareRecordId} value={option.fareRecordId}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
              ) : null}
              <div className="field">
                <label className="field__label" htmlFor="report-claimed-fare">
                  {t('farePaid')}
                </label>
                <input
                  id="report-claimed-fare"
                  className="input"
                  type="number"
                  min="0.01"
                  max="10000"
                  step="0.01"
                  value={claimedFare}
                  onChange={(event) => setClaimedFare(event.target.value)}
                  aria-invalid={errors.claimedFare ? 'true' : 'false'}
                />
                {errors.claimedFare ? (
                  <p className="field__error">{errors.claimedFare}</p>
                ) : null}
              </div>
            </>
          ) : null}

          {submitError ? <p className="field__error" role="alert">{submitError}</p> : null}
          <p className="field__hint">
            {t('reportPendingNote')}
          </p>

          <div className="modal__actions">
            <button
              type="button"
              className="btn btn--secondary"
              onClick={onClose}
              disabled={submitting}
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              className="btn btn--primary"
              disabled={submitting}
            >
              {submitting ? t('submitting') : t('submitReport')}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}

export default function ReportIssueModal({
  open,
  onClose,
  journeyId,
  journeyTitle,
  fareRecordId,
  routeId,
  fareOptions,
}) {
  const { t } = useLanguage()
  const { user } = useAuth()
  const location = useLocation()
  useEffect(() => {
    if (!open) return undefined
    function onKeyDown(event) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open) return null

  if (!user) {
    return (
      <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}>
        <section className="modal" role="dialog" aria-modal="true" aria-labelledby="report-signin-title">
          <div className="modal__header">
            <h2 className="modal__title" id="report-signin-title">
              {t('reportSignInRequired')}
            </h2>
            <button
              type="button"
              className="btn btn--ghost btn--icon"
              onClick={onClose}
              aria-label={t('closeReport')}
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          <p className="field__hint">{t('reportSignInDescription')}</p>
          <div className="modal__actions">
            <button type="button" className="btn btn--secondary" onClick={onClose}>
              {t('cancel')}
            </button>
            <Link
              className="btn btn--primary"
              to="/login"
              state={{ from: location }}
            >
              {t('signIn')}
            </Link>
          </div>
        </section>
      </div>
    )
  }

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <ReportIssueForm
        key={journeyId}
        journeyId={journeyId}
        journeyTitle={journeyTitle}
        fareRecordId={fareRecordId}
        routeId={routeId}
        fareOptions={fareOptions}
        onClose={onClose}
      />
    </div>
  )
}
