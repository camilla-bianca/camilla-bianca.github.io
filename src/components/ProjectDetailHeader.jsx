import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { LuLayoutGrid } from 'react-icons/lu'
import { useElementHeight } from '../hooks/useElementHeight'
import LangSwitch from './LangSwitch'

// Fixed header of the project pages (logo, back to the projects, language switch) and
// the spacer that holds its place in the page flow.
function ProjectDetailHeader({ isMobile }) {
  const { t } = useTranslation()
  const [headerInnerRef, headerHeight] = useElementHeight()

  return (
    <>
      <header className="project-detail-header">
        <div className="project-detail-header-inner" ref={headerInnerRef}>
          <Link to="/" className="project-detail-logo underline-hover">Camilla Bianca</Link>
          <div className="header-right">
            <Link to="/#projects" className="back-link underline-hover">
              <LuLayoutGrid aria-hidden="true" />
              {/* short label on mobile, same key as the home nav item */}
              <span>{t(isMobile ? 'header.nav.projects' : 'projectDetail.backToProjects')}</span>
            </Link>
            <LangSwitch />
          </div>
        </div>
      </header>
      <div
        className="project-detail-header-spacer"
        style={headerHeight ? { height: headerHeight } : undefined}
        aria-hidden="true"
      />
    </>
  )
}

export default ProjectDetailHeader
