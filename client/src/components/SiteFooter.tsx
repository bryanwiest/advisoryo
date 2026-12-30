import { Link } from 'react-router'
import logo from '../assets/logo/advisoryo-dark.svg'

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container container-wide">
        <div className="footer-panel">
          <div className="footer-grid">
            <div className="footer-brand">
              {/* The footer is dark in both colour schemes */}
              <img src={logo} alt="advisoryo" width="160" height="45" />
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
