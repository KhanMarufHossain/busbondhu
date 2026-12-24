import { useCallback, useEffect, useState } from 'react'
import PageContainer from '../components/layout/PageContainer.jsx'
import {
  fetchEditHistory,
  fetchIssueReports,
  fetchPendingProposals,
  fetchUsers,
  resolveIssueReport,
  reviewProposal,
  rollbackHistory,
  updateAccountRole,
} from '../services/busBondhuApi.js'

export default function AdminPage() {
  const [proposals, setProposals] = useState([])
  const [reports, setReports] = useState([])
  const [history, setHistory] = useState([])
  const [users, setUsers] = useState([])
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    const [nextProposals, nextReports, nextHistory, nextUsers] = await Promise.all([
      fetchPendingProposals(),
      fetchIssueReports(),
      fetchEditHistory(),
      fetchUsers(),
    ])
    setProposals(nextProposals)
    setReports(nextReports)
    setHistory(nextHistory)
    setUsers(nextUsers)
  }, [])

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect
    refresh()
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false))
  }, [refresh])

  async function perform(action, message) {
    setError('')
    setNotice('')
    try {
      await action()
      setNotice(message)
      await refresh()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <PageContainer>
      <h1 className="page-title">Administration</h1>
      <p className="page-lead">Review reports and proposals. Proposal reviews and rollbacks are recorded in edit history.</p>
      {loading ? <p>Loading moderation queues…</p> : null}
      {error ? <p className="field__error" role="alert">{error}</p> : null}
      {notice ? <p className="success-box" role="status">{notice}</p> : null}

      <section className="admin-metrics" id="overview" aria-label="Workspace summary">
        {[
          ['Open issue reports', reports.length],
          ['Pending proposals', proposals.length],
          ['User accounts', users.length],
          ['Audit entries', history.length],
        ].map(([label, value]) => (
          <article className="admin-metric" key={label}>
            <span>{label}</span>
            <strong>{loading ? '—' : value}</strong>
          </article>
        ))}
      </section>

      <section className="stack-md" id="issue-reports">
        <h2 className="page-title">Issue reports ({reports.length})</h2>
        {reports.map((report) => (
          <article className="detail-section" key={report.id}>
            <h3>{report.issue_type} · {report.journey_reference}</h3>
            <p>Reported by {report.reporter_username}{report.route_id ? ` · route ${report.route_id}` : ''}</p>
            {report.claimed_fare_bdt != null ? <p>Fare paid: ৳{report.claimed_fare_bdt}</p> : null}
            {report.description ? <p>{report.description}</p> : null}
            <button
              className="btn btn--secondary"
              onClick={() => perform(
                () => resolveIssueReport(report.id),
                'Issue report marked resolved.',
              )}
            >
              Mark resolved
            </button>
          </article>
        ))}
        {!loading && reports.length === 0 ? <p>No open issue reports.</p> : null}
      </section>

      <section className="stack-md" id="pending-proposals" style={{ marginTop: '2rem' }}>
        <h2 className="page-title">Pending proposals ({proposals.length})</h2>
        {proposals.map((proposal) => (
          <article className="detail-section" key={proposal.id}>
            <h3>
              {proposal.operation === 'create' ? 'New stop alias' : proposal.target_table} #{proposal.target_record_id}
              {proposal.conflict_flag ? ' · conflict flagged' : ''}
            </h3>
            <p>Submitted by {proposal.proposer_username}</p>
            <pre className="proposal-payload">
              {JSON.stringify(proposal.proposed_payload, null, 2)}
            </pre>
            {proposal.reason ? <p>{proposal.reason}</p> : null}
            <p className="field__hint">
              {proposal.vote_count} vote(s) · weighted score {proposal.weighted_score}
            </p>
            <div className="row-actions">
              <button
                className="btn btn--primary"
                onClick={() => perform(
                  () => reviewProposal(proposal.id, 'approved'),
                  'Proposal approved and applied.',
                )}
              >
                Approve
              </button>
              <button
                className="btn btn--secondary"
                onClick={() => perform(
                  () => reviewProposal(proposal.id, 'rejected'),
                  'Proposal rejected.',
                )}
              >
                Reject
              </button>
            </div>
          </article>
        ))}
        {!loading && proposals.length === 0 ? <p>No pending proposals.</p> : null}
      </section>

      <section className="stack-md" id="account-roles" style={{ marginTop: '2rem' }}>
        <h2 className="page-title">Account roles</h2>
        {users.map((account) => (
          <article className="detail-section" key={account.id}>
            <h3>{account.username} · {account.email}</h3>
            <p>Reputation: {account.reputation_score} · {account.is_active ? 'Active' : 'Inactive'}</p>
            <label className="field">
              <span className="field__label">Role</span>
              <select
                className="select"
                value={account.role}
                onChange={(event) => perform(
                  () => updateAccountRole(account.id, event.target.value),
                  `Updated ${account.username}'s role.`,
                )}
              >
                <option value="passenger">Passenger</option>
                <option value="contributor">Contributor</option>
                <option value="admin">Admin</option>
              </select>
            </label>
          </article>
        ))}
      </section>

      <section className="stack-md" id="edit-history" style={{ marginTop: '2rem' }}>
        <h2 className="page-title">Edit history</h2>
        {history.map((entry) => (
          <article className="detail-section" key={entry.id}>
            <h3>Proposal #{entry.proposal_id} · {entry.action_taken}</h3>
            <p>{entry.reviewer_username} · {new Date(entry.reviewed_at).toLocaleString()}</p>
            <details>
              <summary>View before and after</summary>
              <pre className="proposal-payload">
                {JSON.stringify({ before: entry.previous_data, after: entry.new_data }, null, 2)}
              </pre>
            </details>
            {entry.action_taken === 'approved' ? (
              <button
                className="btn btn--secondary"
                onClick={() => perform(
                  () => rollbackHistory(entry.id),
                  'Approved change rolled back and logged.',
                )}
              >
                Roll back this change
              </button>
            ) : null}
          </article>
        ))}
        {!loading && history.length === 0 ? <p>No edit history yet.</p> : null}
      </section>
    </PageContainer>
  )
}
