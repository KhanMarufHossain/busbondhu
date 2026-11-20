import { useEffect, useId, useRef, useState } from 'react'
import { X } from 'lucide-react'
import {
  REPORT_ISSUE_TYPES,
  submitJourneyReport,
} from '../../services/reportService.js'

const MAX_DESCRIPTION = 500

function ReportIssueForm({ journeyId, journeyTitle, onClose }) {
  const titleId = useId()
  const firstFieldRef = useRef(null)
  const [issueType, setIssueType] = useState('')
  const [description, setDescription] = useState('')
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState(null)

  useEffect(() => {
    const timer = setTimeout(() => firstFieldRef.current?.focus(), 40)
    return () => clearTimeout(timer)
  }, [])

  function validate() {
    const next = {}
    if (!issueType) next.issueType = 'Select an issue type.'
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
      })
      setResult(response)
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
          <p className="field__hint">Journey reference: {journeyId}</p>
        </div>
        <button
          type="button"
          className="btn btn--ghost btn--icon"
          onClick={onClose}
          aria-label="Close report form"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      {result ? (
        <div className="success-box" role="status">
          <p>
            <strong>{result.message}</strong>
          </p>
          <p>{result.disclaimer}</p>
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
              Issue type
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
              <option value="">Select an issue type</option>
              {REPORT_ISSUE_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
            {errors.issueType ? (
              <p className="field__error">{errors.issueType}</p>
            ) : null}
          </div>

          <div className="field">
            <label className="field__label" htmlFor="report-description">
              Description (optional)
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

          <p className="demo-banner">
            Demo only — this report is not sent to a live server.
          </p>

          <div className="modal__actions">
            <button
              type="button"
              className="btn btn--secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn--primary"
              disabled={submitting}
            >
              {submitting ? 'Submitting…' : 'Submit report'}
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
}) {
  useEffect(() => {
    if (!open) return undefined
    function onKeyDown(event) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open) return null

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
        onClose={onClose}
      />
    </div>
  )
}
