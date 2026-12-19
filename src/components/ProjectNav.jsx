import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { PiArrowLeftBold, PiArrowRightBold } from 'react-icons/pi'
import './ProjectNav.css'

function ProjectNav({ previous, next }) {
  const { t } = useTranslation()

  return (
    <nav className="project-nav-fixed" aria-label={t('projectDetail.projectNavLabel')}>
      <div className="project-nav-fixed-inner">
        {previous ? (
          <Link to={`/projects/${previous.slug}`} className="nav-link prev link-accent">
            <span className="nav-label">
              <PiArrowLeftBold className="nav-arrow" aria-hidden="true" />
              {t('projectNav.previous')}
            </span>
            <span className="nav-title">{previous.title}</span>
          </Link>
        ) : <span></span>}
        {next && (
          <Link to={`/projects/${next.slug}`} className="nav-link next link-accent">
            <span className="nav-label">
              {t('projectNav.next')}
              <PiArrowRightBold className="nav-arrow" aria-hidden="true" />
            </span>
            <span className="nav-title">{next.title}</span>
          </Link>
        )}
      </div>
    </nav>
  )
}

export default ProjectNav