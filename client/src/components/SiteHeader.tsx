import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import logo from '../assets/logo/advisoryo.svg'
import logoDark from '../assets/logo/advisoryo-dark.svg'
import { Icon } from './Icon'

export function SiteHeader() {
  // On phones the links fold into a menu, so the floating header stays one row high.
  // The menu remembers the page it was opened on, so it closes by itself after navigating.
  const { pathname } = useLocation()
  const [openOn, setOpenOn] = useState<string | null>(null)
  const menuOpen = openOn === pathname
  const setMenuOpen = (next: boolean) => setOpenOn(next ? pathname : null)

  useEffect(() => {
    if (!menuOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenOn(null)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [menuOpen])

  return (
    <header className="site-header">
      <div className={menuOpen ? 'container header-inner menu-open' : 'container header-inner'}>
        <Link className="brand" to="/" aria-label="advisoryo home">
          <picture>
            <source media="(prefers-color-scheme: dark)" srcSet={logoDark} />
            <img src={logo} alt="advisoryo" width="160" height="45" />
          </picture>
        </Link>
        <nav className="main-nav" id="main-nav" aria-label="Main navigation">
          <ul>
            {/* NavLink sets aria-current="page" on the active link, which the CSS highlights */}
            <li><NavLink to="/" end>Home</NavLink></li>
            <li><NavLink to="/advisories">Advisories</NavLink></li>
            <li><NavLink to="/upload">Upload</NavLink></li>
          </ul>
        </nav>
        <div className="header-actions">
          <Link className="button button-small" to="/login">Sign in</Link>
          <button
            className="menu-toggle"
            type="button"
            aria-expanded={menuOpen}
            aria-controls="main-nav"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <Icon name={menuOpen ? 'close' : 'menu'} />
          </button>
        </div>
      </div>
    </header>
  )
}
