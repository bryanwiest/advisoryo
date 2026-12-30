import { Link } from 'react-router'
import heroArt from '../assets/img/hero-glass.svg'
import { AdvisoryCard } from '../components/AdvisoryCard'
import { Icon } from '../components/Icon'
import { SearchForm } from '../components/SearchForm'
import { findOrganization, organizations } from '../data/organizations'
import { newestFirst } from '../lib/filter'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import type { Advisory } from '../types/advisory'

interface HomePageProps {
  advisories: Advisory[]
}

export function HomePage({ advisories }: HomePageProps) {
  useDocumentTitle('')
  const latest = newestFirst(advisories).slice(0, 4)
  const cveCount = new Set(advisories.flatMap((advisory) => advisory.cves)).size
  const criticalCount = advisories.filter((advisory) => advisory.severity === 'critical').length

  return (
    <main id="main">
      <section className="hero" aria-labelledby="hero-title">
        <div className="container">
          <div className="hero-grid">
            <div>
              <p className="eyebrow"><Icon name="shield" /> CSAF 2.0 advisory platform</p>
              <h1 id="hero-title">
                Security advisories, <span className="hero-accent">in one place</span>
              </h1>
              <p className="lead">
                Manufacturers publish their advisories as validated CSAF documents.
                Operators and security teams find out in seconds whether their products are affected.
              </p>
              <SearchForm />
              <ul className="quick-links" aria-label="Popular searches">
                <li>Popular:</li>
                <li><Link className="chip chip-critical" to="/advisories?severity=critical">Critical</Link></li>
                <li><Link className="chip chip-high" to="/advisories?severity=high">High</Link></li>
                <li><Link className="chip chip-fixed" to="/advisories?status=fixed">Fixed</Link></li>
                <li><Link className="chip" to="/advisories?sort=severity">Highest severity</Link></li>
              </ul>
            </div>
            <div className="hero-art">
              <img src={heroArt} alt="" width="560" height="520" />
            </div>
          </div>

          <dl className="stats" aria-label="advisoryo in numbers">
            <div><dt>Published advisories</dt><dd>{advisories.length}</dd></div>
            <div><dt>Manufacturers</dt><dd>{organizations.length}</dd></div>
            <div><dt>CVEs covered</dt><dd>{cveCount}</dd></div>
            <div><dt>Rated critical</dt><dd>{criticalCount}</dd></div>
          </dl>
        </div>
      </section>

      <section className="latest" aria-labelledby="latest-title">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">Just published</p>
              <h2 id="latest-title">Latest advisories</h2>
            </div>
            <Link className="link-arrow" to="/advisories">
              View all {advisories.length} advisories <Icon name="arrow" />
            </Link>
          </div>
          <ul className="advisory-grid">
            {latest.map((advisory) => (
              <li key={advisory.id}>
                <AdvisoryCard advisory={advisory} organization={findOrganization(advisory.organizationSlug)} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="features" aria-labelledby="features-title">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">Why advisoryo</p>
              <h2 id="features-title">Built around the CSAF standard</h2>
              <p>One format from upload to download, so people and tools read the same advisory.</p>
            </div>
          </div>
          <ul className="feature-grid">
            <li className="feature">
              <span className="icon-tile"><Icon name="check" /></span>
              <h3>Validated on upload</h3>
              <p>Every document is checked against the CSAF rules before anyone can see it.</p>
            </li>
            <li className="feature">
              <span className="icon-tile icon-tile-sky"><Icon name="search" /></span>
              <h3>Search everything</h3>
              <p>Find advisories by CVE, product, manufacturer, severity and product status.</p>
            </li>
            <li className="feature">
              <span className="icon-tile icon-tile-indigo"><Icon name="code" /></span>
              <h3>Machine-readable</h3>
              <p>Download the original CSAF JSON and feed it straight into your own tooling.</p>
            </li>
            <li className="feature">
              <span className="icon-tile icon-tile-navy"><Icon name="building" /></span>
              <h3>Verified manufacturers</h3>
              <p>A platform admin checks every organization before its first advisory goes public.</p>
            </li>
          </ul>
        </div>
      </section>

      <section className="how" aria-labelledby="how-title">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">Three steps</p>
              <h2 id="how-title">How it works</h2>
            </div>
          </div>
          <ol className="steps">
            <li>
              <span className="icon-tile icon-tile-navy"><Icon name="document" /></span>
              <h3>Write</h3>
              <p>Publishers create the advisory in an editor such as Secvisogram and export it as CSAF&nbsp;2.0 JSON.</p>
            </li>
            <li>
              <span className="icon-tile"><Icon name="upload" /></span>
              <h3>Upload and validate</h3>
              <p>advisoryo checks the document against the CSAF rules and lists every error in plain language.</p>
            </li>
            <li>
              <span className="icon-tile icon-tile-indigo"><Icon name="radar" /></span>
              <h3>Publish and find</h3>
              <p>Valid advisories are public right away and searchable by CVE, product, manufacturer, severity and status.</p>
            </li>
          </ol>
        </div>
      </section>

      <section className="audiences" aria-labelledby="audiences-title">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">For both sides of a disclosure</p>
              <h2 id="audiences-title">Who it is for</h2>
            </div>
          </div>
          <div className="audience-grid">
            <article className="audience">
              <span className="icon-tile"><Icon name="building" /></span>
              <h3>Manufacturers</h3>
              <p>
                Meet your disclosure duties under the EU Cyber Resilience Act without running your own CSAF portal.
                Organisation managers invite publishers and keep the company profile up to date.
              </p>
              <Link className="link-arrow" to="/upload">Upload an advisory <Icon name="arrow" /></Link>
            </article>
            <article className="audience">
              <span className="icon-tile icon-tile-indigo"><Icon name="shield" /></span>
              <h3>Operators and security teams</h3>
              <p>
                Search all advisories without an account, check which product versions are affected
                and download the original CSAF document for your own tooling.
              </p>
              <Link className="link-arrow" to="/advisories">Browse advisories <Icon name="arrow" /></Link>
            </article>
          </div>
        </div>
      </section>

      <section className="cta" aria-labelledby="cta-title">
        <div className="container">
          <div className="cta-band">
            <div>
              <h2 id="cta-title">Ready to publish your first advisory?</h2>
              <p>Register your organization, upload a CSAF document and it is searchable the moment it passes validation.</p>
            </div>
            <div className="cta-actions">
              <Link className="button button-large" to="/register">Register organization</Link>
              <Link className="button button-secondary button-large" to="/advisories">Browse advisories</Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
