import PageContainer from '../components/layout/PageContainer.jsx'
import { getApiRoot } from '../services/busBondhuApi.js'

export default function AboutPage() {
  return (
    <PageContainer narrow>
      <h1 className="page-title">About BusBondhu</h1>
      <div className="stack-md">
        <p className="page-lead" style={{ marginBottom: 0 }}>
          BusBondhu helps Dhaka commuters discover practical bus journeys —
          including where the bus portion ends and what to take for the
          remaining distance.
        </p>
        <p>
          Places, routes, map geometry and fares are loaded from the BusBondhu
          API. Availability and fare confidence follow the backend response.
        </p>
        <p>
          It is not a live bus tracker, ride-hailing app, or traffic prediction
          system.
        </p>
        <p>
          Download public route data:{' '}
          <a href={`${getApiRoot()}/export/routes.json`}>JSON</a>
          {' · '}
          <a href={`${getApiRoot()}/export/routes.csv`}>CSV</a>
        </p>
      </div>
    </PageContainer>
  )
}
