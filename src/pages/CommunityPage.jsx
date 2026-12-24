import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router'
import PageContainer from '../components/layout/PageContainer.jsx'
import {
  fetchMyProposals,
  fetchOpenProposals,
  submitAliasProposal,
  submitProposal,
  voteOnProposal,
} from '../services/busBondhuApi.js'

const TABLES = ['stops', 'stop_aliases', 'routes', 'route_stops', 'fare_records']

function ProposalCard({ proposal, onVote }) {
  return (
    <article className="detail-section" key={proposal.id}>
      <h3>
        {proposal.operation === 'create' ? 'New stop alias' : proposal.target_table} #{proposal.target_record_id}
        {proposal.conflict_flag ? ' · Conflicting submissions' : ''}
      </h3>
      {proposal.proposer_username ? (
        <p className="field__hint">Submitted by {proposal.proposer_username}</p>
      ) : null}
      <pre className="proposal-payload">
        {JSON.stringify(proposal.proposed_payload, null, 2)}
      </pre>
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
  const [payloadText, setPayloadText] = useState('{\n  "name_en": ""\n}')
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [aliasStopId, setAliasStopId] = useState('')
  const [aliasText, setAliasText] = useState('')
  const [aliasLanguage, setAliasLanguage] = useState('banglish')
  const [aliasReason, setAliasReason] = useState('')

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
    let proposedPayload
    try {
      proposedPayload = JSON.parse(payloadText)
    } catch {
      setError('Enter a valid JSON object for the proposed field changes.')
      return
    }
    if (!proposedPayload || Array.isArray(proposedPayload) || typeof proposedPayload !== 'object') {
      setError('The proposed changes must be a JSON object.')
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
                setPayloadText('{}')
              }}
            >
              {TABLES.map((table) => <option key={table}>{table}</option>)}
            </select>
          </label>
          <label className="field">
            <span className="field__label">Existing record ID</span>
            <input
              className="input"
              type="number"
              min="1"
              value={targetRecordId}
              onChange={(event) => setTargetRecordId(event.target.value)}
              required
            />
          </label>
          <label className="field">
            <span className="field__label">Proposed changes (JSON)</span>
            <textarea
              className="textarea proposal-json"
              value={payloadText}
              onChange={(event) => setPayloadText(event.target.value)}
              required
            />
            <span className="field__hint">
              Allowed fields depend on the selected data type. The API validates
              all fields before saving.
            </span>
          </label>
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
          <label className="field">
            <span className="field__label">Stop ID</span>
            <input
              className="input"
              type="number"
              min="1"
              value={aliasStopId}
              onChange={(event) => setAliasStopId(event.target.value)}
              required
            />
          </label>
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
              <ProposalCard key={proposal.id} proposal={proposal} onVote={handleVote} />
            ))}
          </div>
          <div>
            <h2 className="page-title">My proposals</h2>
            {!loading && !myProposals.length ? (
              <div className="empty-state"><p>You have not submitted any proposals yet.</p></div>
            ) : null}
            {myProposals.map((proposal) => (
              <ProposalCard key={proposal.id} proposal={proposal} onVote={handleVote} />
            ))}
          </div>
          <p><Link to="/about">How community moderation works</Link></p>
        </section>
      </div>
    </PageContainer>
  )
}
