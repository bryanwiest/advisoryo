import { SEVERITY_LABELS } from '../lib/severity'
import type { Severity } from '../types/advisory'

interface SeverityScoreProps {
  severity: Severity
  score: number | null
}

/** The CVSS score as a large figure on the colour of its severity */
export function SeverityScore({ severity, score }: SeverityScoreProps) {
  return (
    <p className={`score score-${severity}`}>
      <strong>{score === null ? '–' : score.toFixed(1)}</strong>
      <span>{SEVERITY_LABELS[severity]}</span>
    </p>
  )
}
