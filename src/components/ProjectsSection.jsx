import { useState, useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import ProjectCard from './ProjectCard'
import { projects } from '../data/projects'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { useInView } from '../hooks/useInView'
import { PiCaretDownBold } from 'react-icons/pi'
import RollButton from './RollButton'
import './ProjectsSection.css'

// Survives navigating to a project page and back (the component remounts),
// but not a page reload: a refresh starts collapsed again
let wasExpanded = false

function ProjectsSection() {
  const { t } = useTranslation()
  const [showAll, setShowAll] = useState(wasExpanded)
  const [titleRef, isTitleVisible] = useInView()
  const focusAfterExpand = useRef(false)

  const isMobile = useMediaQuery('(max-width: 640px)')
  const defaultCount = isMobile ? 2 : 3

  const isPeek = projects.length > defaultCount && !showAll
  // Collapsed: first row plus a clipped second row ("peek")
  const visibleProjects = isPeek ? projects.slice(0, defaultCount * 2) : projects

  function expand() {
    // The button disappears: hand focus to the first newly revealed card
    focusAfterExpand.current = document.activeElement?.classList.contains('toggle-btn')
    wasExpanded = true
    setShowAll(true)
  }

  useEffect(() => {
    if (!showAll || !focusAfterExpand.current) return
    focusAfterExpand.current = false
    document.querySelectorAll('.project-grid .card')[defaultCount]?.focus({ preventScroll: true })
  }, [showAll, defaultCount])

  return (
    <section className="projects-section" id="projects">
      <div className="projects-inner">
        <div
          ref={titleRef}
          className={`section-title-row fade-in-section ${isTitleVisible ? 'is-visible' : ''}`}
        >
          <span className="section-title">{t('projects.sectionTitle')}</span>
        </div>

        <div className="project-grid-wrap">
          <div className="project-grid">
            {visibleProjects.map((project, i) => (
              <ProjectCard
                key={project.slug}
                project={project}
                staggerIndex={i % defaultCount}
                peek={isPeek && i >= defaultCount}
                onPeekClick={expand}
              />
            ))}
          </div>
        </div>

        {isPeek && (
          <div className="project-toggle-row">
            <RollButton
              className="toggle-btn"
              label={t('projects.showAll', { total: projects.length })}
              onClick={expand}
            >
              <PiCaretDownBold className="toggle-icon" aria-hidden="true" />
            </RollButton>
          </div>
        )}
      </div>
    </section>
  )
}

export default ProjectsSection
