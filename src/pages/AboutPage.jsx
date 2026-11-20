import PageContainer from '../components/layout/PageContainer.jsx'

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
          This build is a frontend-only prototype. Places, routes, map geometry
          and fares come from local demo data and are illustrative, not
          verified.
        </p>
        <p>
          It is not a live bus tracker, ride-hailing app, or traffic prediction
          system.
        </p>
      </div>
    </PageContainer>
  )
}
