import { formatConfidence } from '../../utils/formatters.js'

export default function FareConfidenceBadge({ confidence }) {
  const label = formatConfidence(confidence)
  return (
    <span className="badge badge--confidence" title={`Fare confidence: ${label}`}>
      Confidence: {label}
    </span>
  )
}
