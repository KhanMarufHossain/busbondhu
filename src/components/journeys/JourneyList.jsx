import JourneyCard from './JourneyCard.jsx'

export default function JourneyList({ journeys }) {
  if (!journeys.length) return null

  return (
    <div className="journey-list" role="list">
      {journeys.map((journey) => (
        <div key={journey.id} role="listitem">
          <JourneyCard journey={journey} />
        </div>
      ))}
    </div>
  )
}
