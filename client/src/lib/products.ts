import type { Advisory, ProductStatus, Severity } from '../types/advisory'

/** Answer to "is this product affected?" across all advisories */
export type Verdict = 'no_fix' | 'update' | 'investigating' | 'fixed' | 'not_affected'

export const VERDICT_LABELS: Record<Verdict, string> = {
  no_fix: 'Affected, no fix yet',
  update: 'Affected, update available',
  investigating: 'Under investigation',
  fixed: 'Fixed',
  not_affected: 'Not affected',
}

/** What one advisory says about one product: the versions listed for each status */
export interface ProductFinding {
  advisory: Advisory
  versions: Partial<Record<ProductStatus, string[]>>
}

export interface ProductSummary {
  name: string
  organizationSlug: string
  verdict: Verdict
  findings: ProductFinding[]
}

/** "<4.2.1" → "below 4.2.1", ">=2.0" → "2.0 and later" */
export function describeVersion(version: string): string {
  if (!version) return 'all versions'
  const [, operator, number] = /^(<=|>=|<|>)?\s*(.*)$/.exec(version)!
  switch (operator) {
    case '<': return `below ${number}`
    case '<=': return `up to ${number}`
    case '>': return `above ${number}`
    case '>=': return `${number} and later`
    default: return number
  }
}

function verdictOf(findings: ProductFinding[]): Verdict {
  const affected = findings.filter((finding) => finding.versions.known_affected)
  if (affected.some((finding) => !finding.versions.fixed)) return 'no_fix'
  if (affected.length > 0) return 'update'
  if (findings.some((finding) => finding.versions.under_investigation)) return 'investigating'
  return findings.some((finding) => finding.versions.fixed) ? 'fixed' : 'not_affected'
}

const highestScore = (product: ProductSummary) => Math.max(...product.findings.map((f) => f.advisory.score ?? 0))
const isAffected = (product: ProductSummary) => product.verdict === 'no_fix' || product.verdict === 'update'

/** Turns the advisories around: one entry per product, affected products with the highest score first. */
export function summarizeProducts(advisories: Advisory[]): ProductSummary[] {
  const products = new Map<string, Omit<ProductSummary, 'verdict'>>()

  for (const advisory of advisories) {
    for (const entry of advisory.vulnerabilities.flatMap((vulnerability) => vulnerability.products)) {
      const key = `${advisory.organizationSlug}/${entry.product}`
      const product = products.get(key) ?? { name: entry.product, organizationSlug: advisory.organizationSlug, findings: [] }
      products.set(key, product)

      let finding = product.findings.find((existing) => existing.advisory.id === advisory.id)
      if (!finding) {
        finding = { advisory, versions: {} }
        product.findings.push(finding)
      }
      const versions = (finding.versions[entry.status] ??= [])
      if (!versions.includes(entry.version)) versions.push(entry.version)
    }
  }

  return [...products.values()]
    .map((product) => ({
      ...product,
      verdict: verdictOf(product.findings),
      findings: product.findings.sort((a, b) => (b.advisory.score ?? 0) - (a.advisory.score ?? 0)),
    }))
    .sort((a, b) => Number(isAffected(b)) - Number(isAffected(a)) || highestScore(b) - highestScore(a))
}

/** Products whose name, manufacturer or advisories contain every word of the query */
export function matchProducts(
  products: ProductSummary[],
  query: string,
  severity: Severity | '',
  organizationName: (slug: string) => string,
): ProductSummary[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  return products.filter((product) => {
    // The product keeps all its findings, so a filter never hides a worse advisory.
    if (severity && !product.findings.some((finding) => finding.advisory.severity === severity)) return false
    const text = [
      product.name,
      organizationName(product.organizationSlug),
      ...product.findings.flatMap(({ advisory }) => [advisory.id, advisory.title, ...advisory.cves]),
    ].join(' ').toLowerCase()
    return words.every((word) => text.includes(word))
  })
}
