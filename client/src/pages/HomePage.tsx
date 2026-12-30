import { useState } from 'react'
import { Link } from 'react-router'
import { AdvisoryCard } from '../components/AdvisoryCard'
import { Icon } from '../components/Icon'
import { ProductCheck } from '../components/ProductCheck'
import { SearchForm, type HomeSearch } from '../components/SearchForm'
import { SeverityBadge } from '../components/SeverityBadge'
import { SignalField } from '../components/SignalField'
import { Walkthrough } from '../components/Walkthrough'
import { findOrganization, organizations } from '../data/organizations'
import { newestFirst } from '../lib/filter'
import { matchProducts, summarizeProducts } from '../lib/products'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import type { Advisory } from '../types/advisory'

interface HomePageProps {
  advisories: Advisory[]
}

const EXAMPLES = ['NetGate 500', 'CVE-2026-39877', 'Kessler']

const organizationName = (slug: string) => findOrganization(slug)?.name ?? ''

export function HomePage({ advisories }: HomePageProps) {
  useDocumentTitle('')
  // The search lives here because two components need it: the form changes it, the product check shows the matches.
  const [search, setSearch] = useState<HomeSearch>({ query: '', severity: '' })
  const products = matchProducts(summarizeProducts(advisories), search.query, search.severity, organizationName)

  const newest = newestFirst(advisories)
  const severe = newest.filter(({ severity }) => severity === 'critical' || severity === 'high')
  const publisher = organizations[0]

  return (
    <main id="main" className="home">
      <section className="hero" aria-labelledby="hero-title">
        <div className="container hero-text">
          <h1 id="hero-title">Is your product affected?</h1>
          <p className="lead">
            Search security advisories straight from the manufacturers, validated against CSAF&nbsp;2.0.
            No account needed.
          </p>
          <SearchForm search={search} onChange={setSearch} />
          <p className="examples">
            Try{' '}
            {EXAMPLES.map((example) => (
              <button key={example} type="button" onClick={() => setSearch({ query: example, severity: '' })}>
                {example}
              </button>
            ))}
          </p>
        </div>
        <div className="container container-wide">
          <div className="stage hero-stage">
            <SignalField origin={[0.5, 0]} pulse={products.map((product) => product.name).join()} />
            <div className="stage-content">
              <ProductCheck products={products} query={search.query.trim()} />
            </div>
          </div>
        </div>
      </section>

      <section className="publishers" aria-labelledby="publishers-title">
        <div className="container container-wide">
          <div className="publishers-panel">
            <h2 id="publishers-title">Published by the manufacturers themselves.</h2>
            <ul>
              {organizations.map((organization) => (
                <li key={organization.slug}>
                  <Link to={`/organizations/${organization.slug}`}>{organization.name}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="latest-title">
        <div className="container">
          <div className="section-head">
            <h2 id="latest-title">Latest advisories</h2>
            <Link className="button button-secondary" to="/advisories">View all {advisories.length}</Link>
          </div>
          <ul className="advisory-grid">
            {newest.slice(0, 4).map((advisory) => (
              <li key={advisory.id}>
                <AdvisoryCard advisory={advisory} organization={findOrganization(advisory.organizationSlug)} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" aria-labelledby="how-title">
        <div className="container">
          <div className="section-head">
            <h2 id="how-title">From a CSAF file to a public advisory</h2>
          </div>
          <Walkthrough />
        </div>
      </section>

      <section className="section" aria-labelledby="audiences-title">
        <div className="container container-wide">
          <h2 className="visually-hidden" id="audiences-title">Who it is for</h2>
          <div className="audience-grid">
            <article className="audience audience-operators">
              <h3>For operators and security teams</h3>
              <p>
                Filter all advisories and send the result as a link. Download the original CSAF document
                and feed it into your own tooling.
              </p>
              <Link className="link-arrow" to="/advisories?severity=critical&severity=high">
                Show critical and high advisories <Icon name="arrow" />
              </Link>
              <div className="audience-visual" aria-hidden="true">
                <div className="window">
                  <div className="window-bar"><p>/advisories?severity=<b>critical</b>&amp;severity=<b>high</b></p></div>
                  <ul className="link-sample">
                    {severe.slice(0, 4).map((advisory) => (
                      <li key={advisory.id}>
                        <SeverityBadge severity={advisory.severity} score={advisory.score} />
                        <span>{advisory.title}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>

            <article className="audience audience-manufacturers">
              <h3>For manufacturers</h3>
              <p>
                Meet your disclosure duties under the EU Cyber Resilience Act without running your own CSAF portal.
                A platform admin checks every organization before its first advisory goes public.
              </p>
              <Link className="link-arrow" to="/upload">Upload an advisory <Icon name="arrow" /></Link>
              <div className="audience-visual" aria-hidden="true">
                <div className="window">
                  <div className="window-bar"><p>/organizations/{publisher.slug}</p></div>
                  <div className="profile-sample">
                    <span className="badge badge-verified">Verified manufacturer</span>
                    <p className="profile-name">{publisher.name}</p>
                    <dl className="meta">
                      <dt>Security contact</dt>
                      <dd>{publisher.securityContact}</dd>
                      <dt>Advisories</dt>
                      <dd>{advisories.filter((advisory) => advisory.organizationSlug === publisher.slug).length}</dd>
                    </dl>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="closing" aria-labelledby="closing-title">
        <SignalField origin={[1, 0.5]} />
        <div className="container">
          <h2 id="closing-title">Publish your first advisory.</h2>
          <div className="closing-actions">
            <Link className="button" to="/register">Register your organization</Link>
            <Link className="button button-secondary" to="/upload">Try the upload</Link>
          </div>
        </div>
      </section>
    </main>
  )
}
