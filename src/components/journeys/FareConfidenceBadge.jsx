import { formatConfidence } from '../../utils/formatters.js'
import { useLanguage } from '../../app/useLanguage.js'

export default function FareConfidenceBadge({ confidence }) {
  const { t } = useLanguage()
  const label = formatConfidence(confidence)
  return (
    <span className="badge badge--confidence" title={`Fare confidence: ${label}`}>
      {t('confidence')}: {label}
    </span>
  )
}
