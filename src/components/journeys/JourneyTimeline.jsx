import { Fragment } from 'react'
import { getPlaceById } from '../../services/placeSearchService.js'
import JourneyLeg from './JourneyLeg.jsx'

export default function JourneyTimeline({ journey }) {
  const destination = journey.destination ?? getPlaceById(journey.destinationId)
  const legs = journey.legs ?? []

  return (
    <ol className="timeline" aria-label="Journey steps">
      {legs.map((leg, index) => {
        const next = legs[index + 1]
        const showTransferNote = leg.type === 'bus' && next?.type === 'bus'
        const transferPlace = getPlaceById(leg.toPlaceId)

        return (
          <Fragment key={leg.id}>
            <JourneyLeg leg={leg} destinationPlace={destination} />
            {showTransferNote ? (
              <li className="timeline__item">
                <div className="timeline__rail">
                  <span className="timeline__dot" aria-hidden="true" />
                </div>
                <div className="timeline__body">
                  <p className="timeline__title">
                    Change bus at {transferPlace?.displayName ?? 'interchange'}
                  </p>
                  <p className="timeline__meta">
                    Bus transfer — separate from any last-mile change later.
                  </p>
                </div>
              </li>
            ) : null}
            {leg.type === 'bus' && next?.type === 'last-mile' ? (
              <li className="timeline__item">
                <div className="timeline__rail">
                  <span
                    className="timeline__dot timeline__dot--last-mile"
                    aria-hidden="true"
                  />
                </div>
                <div className="timeline__body">
                  <p className="timeline__title">
                    Leave the bus at {transferPlace?.displayName ?? 'handoff'}
                  </p>
                  <p className="timeline__meta">
                    Bus portion ends here. Last-mile continues separately.
                  </p>
                </div>
              </li>
            ) : null}
          </Fragment>
        )
      })}

      <li className="timeline__item">
        <div className="timeline__rail">
          <span
            className="timeline__dot timeline__dot--arrive"
            aria-hidden="true"
          />
        </div>
        <div className="timeline__body">
          <p className="timeline__title">
            Arrive at {destination?.displayName ?? 'destination'}
          </p>
        </div>
      </li>
    </ol>
  )
}
