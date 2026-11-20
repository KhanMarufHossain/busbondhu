import { useSearchParams } from 'react-router'
import PageContainer from '../components/layout/PageContainer.jsx'
import JourneySearchForm from '../components/search/JourneySearchForm.jsx'
import { getPlaceById } from '../services/placeSearchService.js'

export default function HomePage() {
  const [searchParams] = useSearchParams()
  const initialOrigin = getPlaceById(searchParams.get('from'))
  const initialDestination = getPlaceById(searchParams.get('to'))

  return (
    <PageContainer>
      <section className="home-hero">
        <p className="home-hero__eyebrow">Dhaka bus journey discovery</p>
        <h1 className="home-hero__title">
          Find a practical bus journey — and know what to take for the last
          mile.
        </h1>
        <p className="home-hero__lead">
          Enter where you are and where you need to go. BusBondhu shows direct
          and one-transfer demo journeys, where the bus portion ends, and a
          suggested rickshaw, walking, or CNG option for the remaining
          distance.
        </p>
      </section>

      <div style={{ marginTop: '1.5rem', maxWidth: '40rem' }}>
        <JourneySearchForm
          key={`${initialOrigin?.id ?? 'o'}-${initialDestination?.id ?? 'd'}`}
          initialOrigin={initialOrigin}
          initialDestination={initialDestination}
        />
      </div>

      <div
        className="demo-banner"
        style={{ marginTop: '1.5rem', maxWidth: '40rem' }}
      >
        <p>
          <strong>Demo data.</strong> Sample places, routes, geometry and fares
          are illustrative for this frontend prototype — not verified service
          information.
        </p>
      </div>
    </PageContainer>
  )
}
