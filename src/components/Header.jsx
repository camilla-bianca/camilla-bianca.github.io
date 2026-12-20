import { useState, useEffect, useLayoutEffect, useRef } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { scrollToSection } from '../utils/smoothScroll'
import LangSwitch from './LangSwitch'
import './Header.css'

const SECTIONS = ['hero', 'projects', 'about', 'contact']

const NAV_ITEMS = [
  { id: 'hero', labelKey: 'home' },
  { id: 'projects', labelKey: 'projects' },
  { id: 'about', labelKey: 'about' },
  { id: 'contact', labelKey: 'contact' },
]

function Header() {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('hero')

  const isClickScrolling = useRef(false)

  // Altezza della sola barra (senza il menu a panino aperto): serve al blocco
  // "spacer" che prende il posto dell'header, ora position: fixed.
  const innerRef = useRef(null)
  const [barHeight, setBarHeight] = useState(null)

  useLayoutEffect(() => {
    const el = innerRef.current
    if (!el) return
    const measure = () => setBarHeight(el.getBoundingClientRect().height)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const handleScroll = () => {
      if (isClickScrolling.current) return

      const scrollY = window.scrollY

      if (scrollY < 10) {
        setActiveSection(SECTIONS[0])
        return
      }

      // At the very bottom the last section can never reach the trigger point (it is shorter than the screen): highlight it anyway
      if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 2) {
        setActiveSection(SECTIONS[SECTIONS.length - 1])
        return
      }

      const header = document.querySelector('.header-inner')
      const headerHeight = header ? header.offsetHeight : 0
      const triggerPoint = scrollY + headerHeight + 1
      let current = SECTIONS[0]

      for (const id of SECTIONS) {
        const el = document.getElementById(id)
        if (el && el.offsetTop <= triggerPoint) {
          current = id
        }
      }
      setActiveSection(current)
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // The sections only exist on the home page: elsewhere nothing is highlighted
  const isHome = pathname === '/'
  const linkClass = (id) => (isHome && activeSection === id ? 'active' : '')
  const linkHref = (id) => (isHome ? `#${id}` : `/#${id}`)

  const handleNavClick = (id, e) => {
    if (e.metaKey || e.ctrlKey || e.button === 1) return

    e.preventDefault()
    setMenuOpen(false)

    // Not on the home page (e.g. a page that does not exist): go there, ScrollToTop then reaches the section
    if (!isHome) {
      navigate(`/#${id}`)
      return
    }

    setActiveSection(id)
    window.history.pushState(null, '', `#${id}`)

    isClickScrolling.current = true
    scrollToSection(id, () => {
      isClickScrolling.current = false
    })
  }

  // Già in home: il Link a "/" non fa nulla, quindi si torna in cima come con "Home"
  const handleLogoClick = (e) => {
    if (pathname !== '/') return
    handleNavClick('hero', e)
  }

  return (
    <>
    <header
      className="header"
      style={barHeight ? { '--header-h': `${barHeight}px` } : undefined}
    >
      <div className="header-inner" ref={innerRef}>
        <Link to="/" className="logo underline-hover" onClick={handleLogoClick}>Camilla Bianca</Link>

        <nav className="nav">
          {NAV_ITEMS.map(({ id, labelKey }) => (
            <a
              key={id}
              href={linkHref(id)}
              className={linkClass(id)}
              onClick={(e) => handleNavClick(id, e)}
            >
              {t(`header.nav.${labelKey}`)}
            </a>
          ))}
          <LangSwitch />
        </nav>

        <button
          className="mobile-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={t(menuOpen ? 'header.closeMenu' : 'header.openMenu')}
          aria-expanded={menuOpen}
        >
          {menuOpen ? (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="6" y1="6" x2="18" y2="18" />
              <line x1="6" y1="18" x2="18" y2="6" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="4" y1="7" x2="20" y2="7" />
              <line x1="4" y1="12" x2="20" y2="12" />
              <line x1="4" y1="17" x2="20" y2="17" />
            </svg>
          )}
        </button>
      </div>

      <div className={`mobile-menu ${menuOpen ? 'open' : ''}`}>
        {NAV_ITEMS.map(({ id, labelKey }) => (
          <a
            key={id}
            href={linkHref(id)}
            className={linkClass(id)}
            onClick={(e) => handleNavClick(id, e)}
          >
            <span className="mobile-link-label">{t(`header.nav.${labelKey}`)}</span>
          </a>
        ))}
        <LangSwitch />
      </div>
    </header>
    <div className="header-spacer" style={barHeight ? { height: barHeight } : undefined} aria-hidden="true" />
    </>
  )
}

export default Header