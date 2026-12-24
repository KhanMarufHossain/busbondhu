import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import PageContainer from '../components/layout/PageContainer.jsx'
import JourneySearchForm from '../components/search/JourneySearchForm.jsx'
import { getPlaceById, loadPlaces } from '../services/placeSearchService.js'
import { useLanguage } from '../app/useLanguage.js'
import { DEMO_MODE } from '../app/demoMode.js'
import { DEMO_DATA_NOTICE } from '../data/demoPlaces.js'

export default function HomePage() {
  const { t } = useLanguage()
  const [searchParams] = useSearchParams()
  const [placesLoaded, setPlacesLoaded] = useState(false)
  const [loadError, setLoadError] = useState('')
  useEffect(() => {
    loadPlaces()
      .then(() => setPlacesLoaded(true))
      .catch((error) => setLoadError(error.message))
  }, [])
  const initialOrigin = getPlaceById(searchParams.get('from'))
  const rawLatitude = searchParams.get('toLat')
  const rawLongitude = searchParams.get('toLng')
  const destinationLatitude = Number(rawLatitude)
  const destinationLongitude = Number(rawLongitude)
  const hasCoordinates =
    rawLatitude !== null &&
    rawLongitude !== null &&
    Number.isFinite(destinationLatitude) &&
    Number.isFinite(destinationLongitude) &&
    Math.abs(destinationLatitude) <= 90 &&
    Math.abs(destinationLongitude) <= 180
  const initialDestination = searchParams.get('to')
    ? getPlaceById(searchParams.get('to'))
    : hasCoordinates
      ? {
          id: null,
          displayName: 'Pinned destination',
          nativeName: 'নির্বাচিত গন্তব্য',
          area: 'Map pin',
          coordinates: [destinationLatitude, destinationLongitude],
          type: 'custom-location',
        }
      : null

  return (
    <PageContainer>
      <section className="home-hero">
        <p className="home-hero__eyebrow">{t('homeEyebrow')}</p>
        <h1 className="home-hero__title">
          {t('homeTitle')}
        </h1>
        <p className="home-hero__lead">
          {t('homeLead')}
        </p>
      </section>

      <div style={{ marginTop: '1.5rem', maxWidth: '40rem' }}>
        <JourneySearchForm
          key={`${initialOrigin?.id ?? 'o'}-${initialDestination?.id ?? 'd'}`}
          initialOrigin={initialOrigin}
          initialDestination={initialDestination}
        />
      </div>

      {loadError ? (
        <div className="empty-state" role="alert">
          <p>{loadError}</p>
        </div>
      ) : null}

      {placesLoaded ? (
        <div
          className="demo-banner"
          style={{ marginTop: '1.5rem', maxWidth: '40rem' }}
        >
          <p>
            <strong>{DEMO_MODE ? 'Presentation demo:' : t('liveData')}</strong>{' '}
            {DEMO_MODE
              ? `${DEMO_DATA_NOTICE} Use Mirpur 10 → NSU to see direct and transfer options.`
              : 'Search stop names in Bangla, English, or Banglish; choose a map pin for a precise last-mile destination.'}
          </p>
        </div>
      ) : null}
    </PageContainer>
  )
}
