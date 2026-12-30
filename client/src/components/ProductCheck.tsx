import { useState } from 'react'
import { Link } from 'react-router'
import { findOrganization } from '../data/organizations'
import { advisoryPath } from '../lib/csaf'
import { describeVersion, VERDICT_LABELS, type ProductFinding, type ProductSummary } from '../lib/products'
import { STATUS_LABELS, STATUSES } from '../lib/severity'
import { SeverityBadge } from './SeverityBadge'

interface ProductCheckProps {
  /** Products that match the search, see summarizeProducts() */
  products: ProductSummary[]
  /** Search text, shown when nothing matches */
  query: string
}

const productKey = (product: ProductSummary) => `${product.organizationSlug}/${product.name}`

function FindingRow({ finding: { advisory, versions } }: { finding: ProductFinding }) {
  return (
    <li>
      <SeverityBadge severity={advisory.severity} score={advisory.score} />
      <Link to={advisoryPath(advisory)}>{advisory.title}</Link>
      <dl>
        {STATUSES.map((status) => versions[status] && (
          <div key={status} className={`version version-${status}`}>
            <dt>{STATUS_LABELS[status]}</dt>
            <dd>{versions[status].map(describeVersion).join(', ')}</dd>
          </div>
        ))}
      </dl>
    </li>
  )
}

/** Pick a product, get the answer: affected or not, in which versions, and which version fixes it. */
export function ProductCheck({ products, query }: ProductCheckProps) {
  const [selectedKey, setSelectedKey] = useState('')
  // If the search hides the selected product, the first match takes its place.
  const selected = products.find((product) => productKey(product) === selectedKey) ?? products[0]

  return (
    <section className="window product-check" aria-labelledby="product-check-title">
      <header className="window-bar">
        <h2 id="product-check-title">Product check</h2>
        <p role="status">{products.length} {products.length === 1 ? 'product' : 'products'}</p>
      </header>

      {selected ? (
        <div className="product-check-body">
          <ul className="product-list" aria-label="Products">
            {products.map((product) => (
              <li key={productKey(product)}>
                <button
                  type="button"
                  className={`product-option verdict-${product.verdict}`}
                  aria-pressed={product === selected}
                  onClick={() => setSelectedKey(productKey(product))}
                >
                  <span>{product.name}</span>
                  <small>{findOrganization(product.organizationSlug)?.name}</small>
                </button>
              </li>
            ))}
          </ul>
          <div className="product-answer" key={productKey(selected)}>
            <p className={`verdict verdict-${selected.verdict}`}>{VERDICT_LABELS[selected.verdict]}</p>
            <h3>{selected.name}</h3>
            <ul className="findings">
              {selected.findings.map((finding) => <FindingRow key={finding.advisory.id} finding={finding} />)}
            </ul>
          </div>
        </div>
      ) : (
        <div className="product-check-empty">
          <h3>No advisory found{query && <> for “{query}”</>}</h3>
          <p>
            No published advisory names it. That is not proof that the product is safe:
            its manufacturer may not publish on advisoryo.
          </p>
        </div>
      )}
    </section>
  )
}
