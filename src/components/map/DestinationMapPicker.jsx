import { useState } from 'react'
import { MapContainer, Marker, TileLayer, useMapEvents } from 'react-leaflet'
import { mapConfig } from '../../config/mapConfig.js'

function LocationMarker({ position, onChange }) {
  useMapEvents({
    click(event) {
      onChange([event.latlng.lat, event.latlng.lng])
    },
  })
  return position ? <Marker position={position} /> : null
}

export default function DestinationMapPicker({ open, onClose, onSelect }) {
  const [position, setPosition] = useState(null)
  if (!open) return null

  function confirm() {
    if (position) onSelect(position)
    onClose()
  }

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        className="modal destination-picker"
        role="dialog"
        aria-modal="true"
        aria-labelledby="destination-picker-title"
      >
        <div className="modal__header">
          <div>
            <h2 id="destination-picker-title" className="modal__title">
              Choose your exact destination
            </h2>
            <p className="field__hint">
              Click the map to add a destination pin in Dhaka.
            </p>
          </div>
          <button type="button" className="btn btn--secondary" onClick={onClose}>
            Close
          </button>
        </div>
        <MapContainer
          className="destination-picker__map"
          center={mapConfig.defaultCenter}
          zoom={mapConfig.defaultZoom}
          scrollWheelZoom
        >
          <TileLayer
            attribution={mapConfig.attribution}
            url={mapConfig.tileUrl}
            maxZoom={mapConfig.maxZoom}
          />
          <LocationMarker position={position} onChange={setPosition} />
        </MapContainer>
        {position ? (
          <p className="field__hint" role="status">
            Selected: {position[0].toFixed(5)}, {position[1].toFixed(5)}
          </p>
        ) : null}
        <div className="modal__actions">
          <button type="button" className="btn btn--secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn--primary"
            onClick={confirm}
            disabled={!position}
          >
            Use this destination
          </button>
        </div>
      </section>
    </div>
  )
}
