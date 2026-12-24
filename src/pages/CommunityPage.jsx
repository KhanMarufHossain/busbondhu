import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router'
import PageContainer from '../components/layout/PageContainer.jsx'
import FareProposalLookup from '../components/community/FareProposalLookup.jsx'
import SearchSelect from '../components/community/SearchSelect.jsx'
import {
  fetchMyProposals,
  fetchOpenProposals,
  fetchRouteStops,
  fetchRoutes,
  fetchStops,
  submitAliasProposal,
  submitProposal,
  voteOnProposal,
} from '../services/busBondhuApi.js'

const TABLES = [
  { value: 'stops', label: 'Stops' },
  { value: 'routes', label: 'Routes' },
  { value: 'route_stops', label: 'Route stops' },
]

const TABLE_LABELS = {
  stops: 'Stop details',
  stop_aliases: 'Stop name suggestion',
  routes: 'Bus route',
  route_stops: 'Route stop',
  fare_records: 'Fare',
}

const PROPOSAL_FIELDS = {
  stops: [
    { name: 'name_en', label: 'English stop name', type: 'text' },
    { name: 'name_bn', label: 'Bangla stop name', type: 'text' },
    { name: 'area', label: 'Area', type: 'text' },
    { name: 'latitude', label: 'Latitude', type: 'number', step: 'any', min: -90, max: 90 },
    { name: 'longitude', label: 'Longitude', type: 'number', step: 'any', min: -180, max: 180 },
    { name: 'is_verified', label: 'Verified', type: 'boolean' },
  ],
  stop_aliases: [
    { name: 'stop_id', label: 'Stop', type: 'stop-select' },
    { name: 'alias_text', label: 'Alternate name', type: 'text' },
    {
      name: 'lang_code',
      label: 'Language',
      type: 'select',
      options: [
        { value: 'en', label: 'English' },
        { value: 'bn', label: 'Bangla' },
        { value: 'banglish', label: 'Banglish / phonetic' },
      ],
    },
  ],
  routes: [
    { name: 'bus_name_en', label: 'English bus name', type: 'text' },
    { name: 'bus_name_bn', label: 'Bangla bus name', type: 'text' },
    { name: 'operator_company', label: 'Operator', type: 'text' },
    {
      name: 'service_type',
      label: 'Service type',
      type: 'select',
      options: ['Local', 'Sitting', 'AC', 'BRTC'].map((value) => ({ value, label: value })),
    },
    { name: 'has_women_seat', label: 'Women-reserved seating', type: 'boolean' },
    { name: 'bus_identification_tip', label: 'Bus identification tip', type: 'text' },
    { name: 'is_active', label: 'Route is active', type: 'boolean' },
  ],
  route_stops: [
    { name: 'stop_id', label: 'Stop', type: 'stop-select' },
    { name: 'stop_sequence', label: 'Stop order', type: 'number', min: 1, step: 1 },
    { name: 'dist_from_start_km', label: 'Distance from route start (km)', type: 'number', min: 0, step: 'any' },
  ],
  fare_records: [
    { name: 'fare_bdt', label: 'Fare (BDT)', type: 'number', min: 10, step: 'any' },
    {
      name: 'source_type',
      label: 'Fare source',
      type: 'select',
      options: ['Official', 'Verified', 'Reported', 'Estimated'].map((value) => ({ value, label: value })),
    },
    { name: 'report_count', label: 'Community report count', type: 'number', min: 0, step: 1 },
    { name: 'last_confirmed_at', label: 'Last confirmed', type: 'datetime-local' },
  ],
}

function getProposalChanges(proposal, stops) {
  const fields = PROPOSAL_FIELDS[proposal.target_table] ?? []
  return Object.entries(proposal.proposed_payload ?? {}).map(([name, value]) => {
    if (name.endsWith('_id')) {
      const stop = name === 'stop_id'
        ? stops.find((item) => String(item.id) === String(value))
        : null
      return {
        label: fields.find((field) => field.name === name)?.label ?? name.replaceAll('_', ' '),
        value: stop ? `${stop.name_en} — ${stop.name_bn}` : 'Selected record',
      }
    }
    return {
      label: fields.find((field) => field.name === name)?.label ?? name.replaceAll('_', ' '),
      value: typeof value === 'boolean' ? (value ? 'Yes' : 'No') : String(value),
    }
  })
}

function ProposalCard({ proposal, onVote, stops, routes }) {
  const changes = getProposalChanges(proposal, stops)
  const targetStop = (
    proposal.target_table === 'stops' ||
    (proposal.target_table === 'stop_aliases' && proposal.operation === 'create')
  )
    ? stops.find((stop) => String(stop.id) === String(proposal.target_record_id))
    : null
  const targetRoute = proposal.target_table === 'routes'
    ? routes.find((route) => String(route.id) === String(proposal.target_record_id))
    : null
  return (
    <article className="detail-section" key={proposal.id}>
      <h3>
        {proposal.operation === 'create'
          ? 'New stop alias'
          : `${TABLE_LABELS[proposal.target_table] ?? 'Data'} proposal`}
        {proposal.conflict_flag ? ' · Conflicting submissions' : ''}
      </h3>
      {targetStop ? <p className="field__hint">{targetStop.name_en} — {targetStop.name_bn}</p> : null}
      {targetRoute ? <p className="field__hint">{targetRoute.bus_name_en} — {targetRoute.bus_name_bn}</p> : null}
      {proposal.proposer_username ? (
        <p className="field__hint">Submitted by {proposal.proposer_username}</p>
      ) : null}
      <ul aria-label="Proposed changes">
        {changes.map((change) => (
          <li key={change.label}><strong>{change.label}:</strong> {change.value}</li>
        ))}
      </ul>
      {proposal.reason ? <p>{proposal.reason}</p> : null}
      <p className="field__hint">
        {proposal.vote_count} vote(s) · weighted score {proposal.weighted_score}
      </p>
      {proposal.status ? <p>Status: {proposal.status}</p> : null}
      {proposal.can_vote ? (
        <div className="row-actions">
          <button className="btn btn--secondary" onClick={() => onVote(proposal.id, 1)}>
            Support
          </button>
          <button className="btn btn--ghost" onClick={() => onVote(proposal.id, -1)}>
            Oppose
          </button>
        </div>
      ) : null}
      {!proposal.eligible_to_vote && proposal.status == null ? (
        <p className="field__hint">A reputation score of 10 is required to vote.</p>
      ) : null}
    </article>
  )
}

export default function CommunityPage() {
  const [openProposals, setOpenProposals] = useState([])
  const [myProposals, setMyProposals] = useState([])
  const [targetTable, setTargetTable] = useState('stops')
  const [targetRecordId, setTargetRecordId] = useState('')
  const [targetRouteId, setTargetRouteId] = useState('')
  const [recordSearchReset, setRecordSearchReset] = useState(0)
  const [aliasSearchReset, setAliasSearchReset] = useState(0)
  const [stops, setStops] = useState([])
  const [routes, setRoutes] = useState([])
  const [routeStopOptions, setRouteStopOptions] = useState([])
  const [loadingReferences, setLoadingReferences] = useState(true)
  const [loadingRouteStops, setLoadingRouteStops] = useState(false)
  const [proposedValues, setProposedValues] = useState({})
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [aliasStopId, setAliasStopId] = useState('')
  const [aliasText, setAliasText] = useState('')
  const [aliasLanguage, setAliasLanguage] = useState('banglish')
  const [aliasReason, setAliasReason] = useState('')

  const stopOptions = stops.map((stop) => ({
    value: stop.id,
    label: `${stop.name_en} — ${stop.name_bn} · ${stop.area ?? ''} ${stop.aliases?.join(' ') ?? ''}`.trim(),
  }))
  const routeOptions = routes.map((route) => ({
    value: route.id,
    label: `${route.bus_name_en} — ${route.bus_name_bn} · ${route.operator_company ?? ''}`.trim(),
  }))

  const refresh = useCallback(async () => {
    const [open, mine] = await Promise.all([
      fetchOpenProposals(),
      fetchMyProposals(),
    ])
    setOpenProposals(open)
    setMyProposals(mine)
  }, [])

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect
    refresh()
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false))
  }, [refresh])

  useEffect(() => {
    let active = true
    Promise.all([fetchStops(), fetchRoutes()])
      .then(([nextStops, nextRoutes]) => {
        if (active) {
          setStops(nextStops)
          setRoutes(nextRoutes)
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setLoadingReferences(false)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (targetTable !== 'route_stops' || !targetRouteId) {
      return
    }

    let active = true
    fetchRouteStops(targetRouteId)
      .then((routeStops) => {
        if (active) {
          setRouteStopOptions(routeStops.map((stop) => ({
            value: stop.route_stop_id,
            label: `${stop.stop_sequence}. ${stop.name_en} — ${stop.name_bn} · ${stop.dist_from_start_km} km`,
          })))
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setLoadingRouteStops(false)
      })
    return () => {
      active = false
    }
  }, [targetTable, targetRouteId])

  async function handleVote(proposalId, voteValue) {
    setError('')
    setNotice('')
    try {
      await voteOnProposal(proposalId, voteValue)
      setNotice('Your vote was recorded.')
      await refresh()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    if (!targetRecordId) {
      setError('Search for and select a matching record.')
      return
    }
    const proposedPayload = {}
    for (const field of PROPOSAL_FIELDS[targetTable]) {
      const value = proposedValues[field.name]
      if (value === undefined || value === '') continue
      if (field.type === 'number' || field.type === 'stop-select') {
        const number = Number(value)
        if (!Number.isFinite(number)) {
          setError(`${field.label} must be a valid number.`)
          return
        }
        proposedPayload[field.name] = number
      } else if (field.type === 'boolean') {
        proposedPayload[field.name] = value === 'true'
      } else if (field.type === 'datetime-local') {
        const date = new Date(value)
        if (Number.isNaN(date.getTime())) {
          setError(`${field.label} must be a valid date and time.`)
          return
        }
        proposedPayload[field.name] = date.toISOString()
      } else {
        proposedPayload[field.name] = value
      }
    }
    if (!Object.keys(proposedPayload).length) {
      setError('Enter at least one proposed change.')
      return
    }
    setSubmitting(true)
    try {
      const result = await submitProposal({
        target_table: targetTable,
        target_record_id: Number(targetRecordId),
        proposed_payload: proposedPayload,
        reason: reason.trim() || null,
      })
      setNotice(
        result.conflict_flag
          ? 'Proposal submitted and flagged for a potential conflict.'
          : 'Proposal submitted for community review.',
      )
      setTargetRecordId('')
      setTargetRouteId('')
      setRecordSearchReset((value) => value + 1)
      setProposedValues({})
      setReason('')
      await refresh()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleAliasSubmit(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    if (!aliasStopId) {
      setError('Search for and select the stop first.')
      return
    }
    setSubmitting(true)
    try {
      const result = await submitAliasProposal({
        stop_id: Number(aliasStopId),
        alias_text: aliasText.trim(),
        lang_code: aliasLanguage,
        reason: aliasReason.trim() || null,
      })
      setNotice(
        result.conflict_flag
          ? 'Alias submitted and flagged for a potential conflict.'
          : 'Alias submitted for administrator approval.',
      )
      setAliasStopId('')
      setAliasSearchReset((value) => value + 1)
      setAliasText('')
      setAliasReason('')
      await refresh()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <PageContainer>
      <h1 className="page-title">Community contributions</h1>
      <p className="page-lead">
        Suggest data corrections and review pending community proposals. Approved
        changes are applied by an administrator.
      </p>
      <FareProposalLookup onSubmitted={refresh} />
      <div className="community-grid">
        <form className="detail-section stack-md" onSubmit={handleSubmit}>
          <h2>Submit a data proposal</h2>
          <label className="field">
            <span className="field__label">Data type</span>
            <select
              className="select"
              value={targetTable}
              onChange={(event) => {
                setTargetTable(event.target.value)
                setTargetRecordId('')
                setTargetRouteId('')
                setRecordSearchReset((value) => value + 1)
                setProposedValues({})
                setError('')
              }}
            >
              {TABLES.map((table) => (
                <option key={table.value} value={table.value}>{table.label}</option>
              ))}
            </select>
          </label>
          {targetTable === 'route_stops' ? (
            <>
              <SearchSelect
                key={`route-${recordSearchReset}`}
                label="Search for a bus route"
                placeholder="Type a bus name or operator"
                options={routeOptions}
                value={targetRouteId}
                disabled={loadingReferences}
                onChange={(value) => {
                  setTargetRouteId(value)
                  setTargetRecordId('')
                  setRouteStopOptions([])
                  setLoadingRouteStops(Boolean(value))
                  setRecordSearchReset((current) => current + 1)
                }}
              />
              {targetRouteId ? (
                <SearchSelect
                  key={`route-stop-${recordSearchReset}-${targetRouteId}`}
                  label="Search for a stop on this route"
                  placeholder="Type a stop name"
                  options={routeStopOptions}
                  value={targetRecordId}
                  disabled={loadingRouteStops}
                  onChange={setTargetRecordId}
                />
              ) : null}
            </>
          ) : (
            <SearchSelect
              key={`record-${targetTable}-${recordSearchReset}`}
              label={targetTable === 'stops' ? 'Search for a stop' : 'Search for a bus route'}
              placeholder={targetTable === 'stops' ? 'Type a stop name or area' : 'Type a bus name or operator'}
              options={targetTable === 'stops' ? stopOptions : routeOptions}
              value={targetRecordId}
              disabled={loadingReferences}
              onChange={setTargetRecordId}
            />
          )}
          <fieldset className="stack-md" style={{ border: 0, padding: 0, margin: 0 }}>
            <legend className="field__label">Proposed changes</legend>
            <p className="field__hint">Fill in only the fields you want to change.</p>
            {PROPOSAL_FIELDS[targetTable].map((field) => (
              field.type === 'stop-select' ? (
                <SearchSelect
                  key={field.name}
                  label={field.label}
                  placeholder="Type a stop name"
                  options={stopOptions}
                  value={proposedValues[field.name] ?? ''}
                  disabled={loadingReferences}
                  onChange={(value) => setProposedValues((values) => ({
                    ...values,
                    [field.name]: value,
                  }))}
                />
              ) : (
                <label className="field" key={field.name}>
                  <span className="field__label">{field.label}</span>
                  {field.type === 'select' || field.type === 'boolean' ? (
                    <select
                      className="select"
                      value={proposedValues[field.name] ?? ''}
                      onChange={(event) => setProposedValues((values) => ({
                        ...values,
                        [field.name]: event.target.value,
                      }))}
                    >
                      <option value="">No change</option>
                      {field.type === 'boolean'
                        ? (
                          <>
                            <option value="true">Yes</option>
                            <option value="false">No</option>
                          </>
                        )
                        : field.options.map((option) => (
                          <option key={option.value} value={option.value}>{option.label}</option>
                        ))}
                    </select>
                  ) : (
                    <input
                      className="input"
                      type={field.type}
                      min={field.min}
                      max={field.max}
                      step={field.step}
                      value={proposedValues[field.name] ?? ''}
                      onChange={(event) => setProposedValues((values) => ({
                        ...values,
                        [field.name]: event.target.value,
                      }))}
                    />
                  )}
                </label>
              )
            ))}
          </fieldset>
          <label className="field">
            <span className="field__label">Reason (optional)</span>
            <textarea
              className="textarea"
              maxLength={1000}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            />
          </label>
          {error ? <p className="field__error" role="alert">{error}</p> : null}
          {notice ? <p className="success-box" role="status">{notice}</p> : null}
          <button className="btn btn--primary" disabled={submitting}>
            {submitting ? 'Submitting…' : 'Submit proposal'}
          </button>
        </form>

        <form className="detail-section stack-md" onSubmit={handleAliasSubmit}>
          <h2>Submit a stop name or landmark alias</h2>
          <p className="field__hint">
            Add an alternate English, Bangla, or Banglish name for an existing
            stop. It becomes searchable after administrator approval.
          </p>
          <SearchSelect
            key={`alias-stop-${aliasSearchReset}`}
            label="Search for the stop"
            placeholder="Type a stop name or area"
            options={stopOptions}
            value={aliasStopId}
            disabled={loadingReferences}
            onChange={setAliasStopId}
          />
          <label className="field">
            <span className="field__label">Alternate name</span>
            <input
              className="input"
              value={aliasText}
              onChange={(event) => setAliasText(event.target.value)}
              maxLength={150}
              required
            />
          </label>
          <label className="field">
            <span className="field__label">Language</span>
            <select
              className="select"
              value={aliasLanguage}
              onChange={(event) => setAliasLanguage(event.target.value)}
            >
              <option value="banglish">Banglish / phonetic</option>
              <option value="bn">Bangla</option>
              <option value="en">English</option>
            </select>
          </label>
          <label className="field">
            <span className="field__label">Reason (optional)</span>
            <textarea
              className="textarea"
              maxLength={1000}
              value={aliasReason}
              onChange={(event) => setAliasReason(event.target.value)}
            />
          </label>
          <button className="btn btn--primary" disabled={submitting}>
            {submitting ? 'Submitting…' : 'Submit alias'}
          </button>
        </form>

        <section className="stack-md">
          <div>
            <h2 className="page-title">Open proposals</h2>
            {loading ? <p>Loading proposals…</p> : null}
            {!loading && !openProposals.length ? (
              <div className="empty-state"><p>No proposals are awaiting community review.</p></div>
            ) : null}
            {openProposals.map((proposal) => (
              <ProposalCard key={proposal.id} proposal={proposal} onVote={handleVote} stops={stops} routes={routes} />
            ))}
          </div>
          <div>
            <h2 className="page-title">My proposals</h2>
            {!loading && !myProposals.length ? (
              <div className="empty-state"><p>You have not submitted any proposals yet.</p></div>
            ) : null}
            {myProposals.map((proposal) => (
              <ProposalCard key={proposal.id} proposal={proposal} onVote={handleVote} stops={stops} routes={routes} />
            ))}
          </div>
          <p><Link to="/about">How community moderation works</Link></p>
        </section>
      </div>
    </PageContainer>
  )
}
