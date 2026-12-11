import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import PageContainer from '../components/layout/PageContainer.jsx'
import JourneySearchForm from '../components/search/JourneySearchForm.jsx'
import { getPlaceById, loadPlaces } from '../services/placeSearchService.js'

export default function HomePage() {
  const [searchParams] = useSearchParams()
  const [, setPlacesLoaded] = useState(false)
  useEffect(() => {
    loadPlaces().then(() => setPlacesLoaded(true)).catch(() => {})
  }, [])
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
          Enter two bus stops and BusBondhu will show the live routes, distance,
          and fare information available from the API.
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
          <strong>Live API data.</strong> Stop, route, geometry, and fare data
          are loaded from the BusBondhu backend.
        </p>
      </div>
    </PageContainer>
  )
}
