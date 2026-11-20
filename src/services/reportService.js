/**
 * Simulated local report submission. Later replace with a backend endpoint.
 * No data leaves the browser in this prototype.
 */
export async function submitJourneyReport(report) {
  await new Promise((resolve) => setTimeout(resolve, 450))

  return {
    ok: true,
    demoOnly: true,
    recordedAt: new Date().toISOString(),
    report: {
      ...report,
    },
    message: 'Thanks. Your report has been recorded in this prototype.',
    disclaimer: 'Demo only — this report is not sent to a live server.',
  }
}

export const REPORT_ISSUE_TYPES = [
  { value: 'incorrect-bus-route', label: 'Incorrect bus route' },
  { value: 'incorrect-fare', label: 'Incorrect fare' },
  { value: 'incorrect-last-mile', label: 'Incorrect last-mile suggestion' },
  { value: 'incorrect-geometry', label: 'Incorrect route geometry' },
  { value: 'other', label: 'Other' },
]
