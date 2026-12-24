import { submitIssueReport } from './busBondhuApi.js'

export function submitJourneyReport(report) {
  return submitIssueReport({
    journey_reference: report.journeyId,
    route_id: report.routeId ? Number(report.routeId) : null,
    fare_record_id:
      report.issueType === 'incorrect-fare' && report.fareRecordId
        ? Number(report.fareRecordId)
        : null,
    claimed_fare_bdt:
      report.issueType === 'incorrect-fare' && report.claimedFare
        ? Number(report.claimedFare)
        : null,
    issue_type: report.issueType,
    description: report.description || null,
  })
}

export const REPORT_ISSUE_TYPES = [
  { value: 'incorrect-bus-route', label: 'Incorrect bus route' },
  { value: 'incorrect-fare', label: 'Incorrect fare' },
  { value: 'incorrect-last-mile', label: 'Incorrect last-mile suggestion' },
  { value: 'incorrect-geometry', label: 'Incorrect route geometry' },
  { value: 'other', label: 'Other' },
]
