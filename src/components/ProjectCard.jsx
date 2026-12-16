import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { SiUnity, SiUnrealengine } from 'react-icons/si'
import { engineLabels } from '../data/projects'
import { useInView } from '../hooks/useInView'
import './ProjectCard.css'

const engineIcons = {
  unity: SiUnity,
  unreal: SiUnrealengine,
}

const originIcons = {
  company: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 7m0 2a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v9a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2z" />
      <path d="M8 7v-2a2 2 0 0 1 2 -2h4a2 2 0 0 1 2 2v2" />
      <path d="M12 12l0 .01" />
      <path d="M3 13a20 20 0 0 0 18 0" />
    </svg>
  ),
  personal: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21v-1a7 7 0 0 1 7-7h2a7 7 0 0 1 7 7v1" />
    </svg>
  ),
  course: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 9l-10 -4l-10 4l10 4l10 -4v6" />
      <path d="M6 10.6v5.4a6 3 0 0 0 12 0v-5.4" />
    </svg>
  ),
  'game-jam': (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 3l0 7l6 0l-8 11l0 -7l-6 0l8 -11" />
    </svg>
  ),
}

function ProjectCard({ project, staggerIndex = 0, peek = false, onPeekClick }) {
  const { t } = useTranslation()
  const videoRef = useRef(null)
  const [previewLoaded, setPreviewLoaded] = useState(false)
  const [cardRef, isVisible] = useInView()

  function handleMouseEnter() {
    if (!window.matchMedia('(hover: hover)').matches) return
    const video = videoRef.current
    if (!previewLoaded) {
      video.src = project.preview
      setPreviewLoaded(true)
    }
    video.play().catch(() => {})
  }

  function handleMouseLeave() {
    const video = videoRef.current
    video.pause()
    video.currentTime = 0
  }

  return (
    // Wrapper owns the scroll fade-in so it doesn't clash with the card's own
    // hover transition (two transition shorthands on one element = last wins)
    <div
      ref={cardRef}
      className={`card-reveal fade-in-section ${isVisible ? 'is-visible' : ''} ${peek ? 'is-peek' : ''}`}
      style={{ '--stagger-index': staggerIndex }}
    >
    <Link
      to={`/progetti/${project.slug}`}
      className="card"
      inert={peek}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div className="card-media">
        <img src={project.cover} alt={project.title} className="card-image" loading="lazy" decoding="async" />
        <video
          ref={videoRef}
          className="card-hover-preview"
          muted
          loop
          playsInline
          preload="none"
        />
      </div>

      <div className="card-body-clip">
        <div className="card-body">
          <div className="card-title-row">
            <span className="card-title">{project.title}</span>
          </div>
          <div className="card-origin">
            {originIcons[project.origin]}
            <div className="card-origin-text">
              {/* company/entity name if present, otherwise the role (e.g. Solo Developer) */}
              {project.company
                ? <div className="card-origin-company">{project.company}</div>
                : <div>{t(`projects.items.${project.slug}.role`)}</div>}
            </div>
          </div>
          <div className="card-footer-row">
            <span className="card-platform">{project.platform}</span>
            <span className={`engine-badge ${project.engine}`}>{engineLabels[project.engine]}</span>
            {(() => {
              const EngineIcon = engineIcons[project.engine]
              return (
                <span
                  className={`card-engine ${project.engine}`}
                  role="img"
                  aria-label={engineLabels[project.engine]}
                  title={engineLabels[project.engine]}
                >
                  <EngineIcon aria-hidden="true" />
                </span>
              )
            })()}
          </div>
        </div>
      </div>
    </Link>
    {/* Peeking card: the whole strip acts as "show all" (the toggle button stays the accessible path) */}
    {peek && <div className="card-peek-hit" onClick={onPeekClick} aria-hidden="true" />}
    </div>
  )
}

export default ProjectCard