import { Link } from 'react-router'
import logo from '../assets/logo/advisoryo.svg'
import logoDark from '../assets/logo/advisoryo-dark.svg'

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-panel">
          <div className="footer-grid">
            <div className="footer-brand">
              <picture>
                <source media="(prefers-color-scheme: dark)" srcSet={logoDark} />
                <img src={logo} alt="advisoryo" width="132" height="37" />
              </picture>
              <p>Validated CSAF 2.0 security advisories from manufacturers, searchable by everyone.</p>
            </div>
            <nav className="footer-col" aria-labelledby="footer-explore">
              <h2 id="footer-explore">Explore</h2>
              <ul>
                <li><Link to="/advisories">Advisories</Link></li>
                <li><Link to="/upload">Upload an advisory</Link></li>
                <li><Link to="/register">Register your organization</Link></li>
                <li><Link to="/login">Sign in</Link></li>
              </ul>
            </nav>
            <nav className="footer-col" aria-labelledby="footer-resources">
              <h2 id="footer-resources">Resources</h2>
              <ul>
                <li><a href="https://docs.oasis-open.org/csaf/csaf/v2.0/csaf-v2.0.html">CSAF 2.0 specification</a></li>
                <li><a href="https://secvisogram.github.io/">Secvisogram editor</a></li>
                <li><a href="https://github.com/bryanwiest/advisoryo">Source code</a></li>
                <li><a href="/.well-known/security.txt">security.txt</a></li>
              </ul>
            </nav>
          </div>
          <div className="footer-inner">
            <p>advisoryo, a student project for Web Applications at HTWG Konstanz, winter term 2026/27.</p>
            <p>Built on CSAF 2.0, an OASIS standard.</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
