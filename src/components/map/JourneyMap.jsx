import { useEffect, useMemo } from 'react'
import {
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  useMap,
} from 'react-leaflet'
import L from 'leaflet'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'
import { mapConfig } from '../../config/mapConfig.js'
import { getPlaceById, listPlaces } from '../../services/placeSearchService.js'
import {
  getAllGeometry,
  getHandoffPoints,
  hasGeometry,
} from '../../utils/journeyHelpers.js'
import MapLegend from './MapLegend.jsx'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
})

function createDivIcon(color, label) {
  return L.divIcon({
    className: 'busbondhu-marker',
    html: `<span style="
      display:inline-flex;align-items:center;justify-content:center;
      width:1.5rem;height:1.5rem;border-radius:999px;background:${color};
      color:#fff;font:600 0.65rem/1 Figtree,Segoe UI,sans-serif;
      border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.25);
    ">${label}</span>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  })
}

const originIcon = createDivIcon('#0f766e', 'O')
const handoffIcon = createDivIcon('#b45309', 'H')
const destinationIcon = createDivIcon('#1d4ed8', 'D')

function FitBounds({ positions }) {
  const map = useMap()

  useEffect(() => {
    if (!positions.length) return
    const bounds = L.latLngBounds(positions)
    map.fitBounds(bounds, { padding: [28, 28] })
  }, [map, positions])

  useEffect(() => {
    const handleResize = () => map.invalidateSize()
    window.addEventListener('resize', handleResize)
    const timer = setTimeout(handleResize, 80)
    return () => {
      window.removeEventListener('resize', handleResize)
      clearTimeout(timer)
    }
  }, [map])

  return null
}

export default function JourneyMap({ journey }) {
  const placesById = Object.fromEntries(listPlaces().map((place) => [place.id, place]))
  const origin = getPlaceById(journey.originId)
  const destination = journey.destination ?? getPlaceById(journey.destinationId)
  const geometryAvailable = hasGeometry(journey)

  const busLines = useMemo(
    () =>
      (journey.legs ?? [])
        .filter((leg) => leg.type === 'bus' && leg.geometry?.length >= 2)
        .map((leg) => ({ id: leg.id, positions: leg.geometry })),
    [journey],
  )

  const lastMileLines = useMemo(
    () =>
      (journey.legs ?? [])
        .filter((leg) => leg.type === 'last-mile' && leg.geometry?.length >= 2)
        .map((leg) => ({ id: leg.id, positions: leg.geometry })),
    [journey],
  )

  const transferLines = useMemo(
    () =>
      (journey.legs ?? [])
        .filter((leg) => leg.type === 'transfer' && leg.geometry?.length >= 2)
        .map((leg) => ({ id: leg.id, positions: leg.geometry })),
    [journey],
  )

  const handoffs = useMemo(
    () => getHandoffPoints(journey, placesById),
    [journey, placesById],
  )

  const allPositions = useMemo(() => getAllGeometry(journey), [journey])

  if (!geometryAvailable) {
    return (
      <section className="journey-map" aria-label="Journey map">
        <div className="journey-map__fallback">
          <p>
            Map geometry is not available for this journey. Route path
            cannot be drawn without supplied coordinates.
          </p>
        </div>
        <MapLegend />
      </section>
    )
  }

  return (
    <section className="journey-map" aria-label="Journey map">
      <MapContainer
        className="journey-map__canvas"
        center={mapConfig.defaultCenter}
        zoom={mapConfig.defaultZoom}
        scrollWheelZoom
        key={journey.id}
      >
        <TileLayer
          attribution={mapConfig.attribution}
          url={mapConfig.tileUrl}
          maxZoom={mapConfig.maxZoom}
        />
        <FitBounds positions={allPositions} />

        {busLines.map((line) => (
          <Polyline
            key={line.id}
            positions={line.positions}
            pathOptions={{
              color: '#0f766e',
              weight: 5,
              opacity: 0.9,
            }}
          />
        ))}

        {lastMileLines.map((line) => (
          <Polyline
            key={line.id}
            positions={line.positions}
            pathOptions={{
              color: '#b45309',
              weight: 4,
              opacity: 0.9,
              dashArray: '8 8',
            }}
          />
        ))}

        {transferLines.map((line) => (
          <Polyline
            key={line.id}
            positions={line.positions}
            pathOptions={{
              color: '#b45309',
              weight: 4,
              opacity: 0.9,
              dashArray: '3 6',
            }}
          />
        ))}

        {origin?.coordinates ? (
          <Marker position={origin.coordinates} icon={originIcon}>
            <Popup>Origin: {origin.displayName}</Popup>
          </Marker>
        ) : null}

        {handoffs.map((point) => (
          <Marker
            key={point.id}
            position={point.coordinates}
            icon={handoffIcon}
          >
            <Popup>
              {point.kind === 'transfer' ? 'Transfer' : 'Handoff'}:{' '}
              {point.placeName}
            </Popup>
          </Marker>
        ))}

        {destination?.coordinates ? (
          <Marker position={destination.coordinates} icon={destinationIcon}>
            <Popup>Destination: {destination.displayName}</Popup>
          </Marker>
        ) : null}
      </MapContainer>
      <MapLegend />
      <p
        className="field__hint"
        style={{ padding: '0.5rem 1rem 0.75rem', margin: 0 }}
      >
        {journey.dataStatus === 'demo'
          ? 'Illustrative route geometry. Map tiles: '
          : 'Route geometry is supplied by the BusBondhu API. Map tiles: '}
        {mapConfig.attributionText}.
      </p>
    </section>
  )
}
