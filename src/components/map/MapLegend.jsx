export default function MapLegend() {
  return (
    <div className="map-legend" aria-label="Map legend">
      <span className="map-legend__item">
        <span className="map-legend__swatch" aria-hidden="true" />
        Bus
      </span>
      <span className="map-legend__item">
        <span
          className="map-legend__swatch map-legend__swatch--dashed"
          aria-hidden="true"
        />
        Last mile
      </span>
      <span className="map-legend__item">
        <span
          className="map-legend__marker map-legend__marker--origin"
          aria-hidden="true"
        />
        Origin
      </span>
      <span className="map-legend__item">
        <span
          className="map-legend__marker map-legend__marker--handoff"
          aria-hidden="true"
        />
        Transfer / handoff
      </span>
      <span className="map-legend__item">
        <span
          className="map-legend__marker map-legend__marker--destination"
          aria-hidden="true"
        />
        Destination
      </span>
    </div>
  )
}
