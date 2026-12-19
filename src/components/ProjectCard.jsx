import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { SiUnity, SiUnrealengine } from 'react-icons/si'
import { TbBriefcase, TbUser, TbSchool, TbBolt } from 'react-icons/tb'
import { engineLabels } from '../data/projects'
import { useInView } from '../hooks/useInView'
import './ProjectCard.css'

const engineIcons = {
  unity: SiUnity,
  unreal: SiUnrealengine,
}

const originIcons = {
  company: TbBriefcase,
  personal: TbUser,
  course: TbSchool,
  'game-jam': TbBolt,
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
      to={`/projects/${project.slug}`}
      className="card"
      inert={peek}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div className="card-media">
        {/* alt="": the card link already reads the title, a second copy would be announced twice */}
        <img src={project.cover} alt="" className="card-image" loading="lazy" decoding="async" />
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
            <h3 className="card-title">{project.title}</h3>
          </div>
          <div className="card-origin">
            {(() => {
              const OriginIcon = originIcons[project.origin]
              return <OriginIcon aria-hidden="true" />
            })()}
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