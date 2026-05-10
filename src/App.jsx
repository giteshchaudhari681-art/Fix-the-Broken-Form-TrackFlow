import { useRef, useState } from 'react'
import { submitBugReport } from './api'

const SEVERITIES = ['Critical', 'High', 'Medium', 'Low']
const COMPONENTS = ['Authentication', 'Dashboard', 'Billing', 'API', 'Notifications', 'Settings']
const EMPTY_FORM = {
  title: '',
  severity: '',
  component: '',
  description: '',
  steps: '',
  stepsCount: '',
}

export default function App() {
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [serverError, setServerError] = useState(null)
  const [submitted, setSubmitted] = useState([])
  const [successId, setSuccessId] = useState(null)
  const isSubmittingRef = useRef(false)

  const handleChange = (e) => {
    const { name, value } = e.target

    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => {
      if (!current[name]) {
        return current
      }

      const next = { ...current }
      delete next[name]
      return next
    })
    setServerError(null)
  }

  const validate = (data) => {
    const nextErrors = {}

    if (!data.title.trim()) {
      nextErrors.title = 'Bug title is required.'
    }

    if (!data.severity) {
      nextErrors.severity = 'Severity is required.'
    }

    if (!data.component) {
      nextErrors.component = 'Affected component is required.'
    }

    if (!data.description.trim()) {
      nextErrors.description = 'Description is required.'
    }

    if (!data.stepsCount.trim()) {
      nextErrors.stepsCount = 'Number of steps is required.'
    } else {
      const parsedSteps = Number(data.stepsCount)
      if (!Number.isInteger(parsedSteps) || parsedSteps <= 0) {
        nextErrors.stepsCount = 'Number of steps must be a positive integer.'
      }
    }

    return nextErrors
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (isSubmittingRef.current) {
      return
    }

    const validationErrors = validate(form)
    setErrors(validationErrors)
    setServerError(null)
    setSuccessId(null)

    if (Object.keys(validationErrors).length > 0) {
      return
    }

    setLoading(true)
    isSubmittingRef.current = true

    try {
      const result = await submitBugReport(form)
      setSuccessId(result.id)
      setSubmitted((prev) => [result, ...prev])
      setForm(EMPTY_FORM)
    } catch (err) {
      if (err?.field) {
        setErrors({ [err.field]: err.message || 'Please review this field.' })
      } else {
        setServerError(err?.message || 'Something went wrong while submitting the bug report.')
      }
    } finally {
      setLoading(false)
      isSubmittingRef.current = false
    }
  }

  const sevClass = (s) =>
    ({ Critical: 'sev-critical', High: 'sev-high', Medium: 'sev-medium', Low: 'sev-low' }[s] ?? '')

  const fieldErrorStyle = (fieldName) =>
    errors[fieldName] ? { borderColor: '#f75f5f', boxShadow: '0 0 0 1px rgba(247,95,95,0.25)' } : undefined

  const renderFieldError = (fieldName) =>
    errors[fieldName] ? (
      <div style={{ color: '#f75f5f', fontSize: 13, marginTop: 6 }}>{errors[fieldName]}</div>
    ) : null

  return (
    <div className="app-wrapper">
      <header className="app-header">
        <div className="badge">⬡ TrackFlow Internal Tools</div>
        <h1>Report a Bug</h1>
        <p>
          You're on the <strong>QA Engineering</strong> team at <strong>TrackFlow Inc.</strong> The
          team uses this form to log bugs before sprint planning every Monday. Help your teammates
          by making sure the form works correctly.
        </p>
      </header>

      <div className="card">
        <p className="section-label">New Bug Report</p>
        <form onSubmit={handleSubmit} noValidate>
          {successId && (
            <div
              style={{
                background: 'rgba(76,175,125,0.1)',
                border: '1px solid rgba(76,175,125,0.3)',
                borderRadius: 8,
                padding: '12px 16px',
                marginBottom: 20,
                fontSize: 14,
                color: '#4caf7d',
              }}
            >
              ✓ Bug <strong>{successId}</strong> filed successfully!
            </div>
          )}

          {serverError && (
            <div
              style={{
                background: 'rgba(247,95,95,0.1)',
                border: '1px solid rgba(247,95,95,0.3)',
                borderRadius: 8,
                padding: '12px 16px',
                marginBottom: 20,
                fontSize: 14,
                color: '#f75f5f',
              }}
            >
              {serverError}
            </div>
          )}

          <div className="form-group">
            <label>
              Bug Title <span className="req">*</span>
            </label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Checkout button unresponsive on mobile Safari"
              style={fieldErrorStyle('title')}
            />
            {renderFieldError('title')}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>
                Severity <span className="req">*</span>
              </label>
              <select
                name="severity"
                value={form.severity}
                onChange={handleChange}
                style={fieldErrorStyle('severity')}
              >
                <option value="">— Select —</option>
                {SEVERITIES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              {renderFieldError('severity')}
            </div>
            <div className="form-group">
              <label>
                Affected Component <span className="req">*</span>
              </label>
              <select
                name="component"
                value={form.component}
                onChange={handleChange}
                style={fieldErrorStyle('component')}
              >
                <option value="">— Select —</option>
                {COMPONENTS.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              {renderFieldError('component')}
            </div>
          </div>

          <div className="form-group">
            <label>
              Description <span className="req">*</span>
            </label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe what's happening and what the expected behaviour should be…"
              style={fieldErrorStyle('description')}
            />
            {renderFieldError('description')}
          </div>

          <hr className="divider" />

          <div className="form-row">
            <div className="form-group">
              <label>Steps to Reproduce</label>
              <textarea
                name="steps"
                value={form.steps}
                onChange={handleChange}
                style={{ minHeight: 72 }}
                placeholder={'1. Go to…\n2. Click…\n3. Observe…'}
              />
            </div>
            <div className="form-group">
              <label>
                No. of Steps <span className="req">*</span>
              </label>
              <input
                type="number"
                name="stepsCount"
                value={form.stepsCount}
                onChange={handleChange}
                placeholder="e.g. 3"
                style={fieldErrorStyle('stepsCount')}
              />
              {renderFieldError('stepsCount')}
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Submitting…' : 'Submit Bug Report'}
          </button>
        </form>
      </div>

      {submitted.length > 0 && (
        <div className="submitted-list">
          <p className="section-label" style={{ marginBottom: 8 }}>
            Filed This Session
          </p>
          {submitted.map((bug, i) => (
            <div key={i} className="submitted-item">
              <div>
                <div className="title">{bug.title}</div>
                <div className="meta">
                  {bug.component} · {bug.stepsCount} steps
                </div>
              </div>
              <span className={`severity-badge ${sevClass(bug.severity)}`}>{bug.severity}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
