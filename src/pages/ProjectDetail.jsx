import { useState, useEffect, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { getProjectBySlug, getAdjacentProjects, getFourthField, engineLabels } from '../data/projects'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { useInView } from '../hooks/useInView'
import { LuMonitor } from 'react-icons/lu'
import { PiArrowUpRightBold } from 'react-icons/pi'
import { SiApple, SiAndroid } from 'react-icons/si'
import { BsNintendoSwitch, BsPlaystation, BsXbox } from "react-icons/bs";
import { trackEvent } from '../utils/analytics'
import Header from '../components/Header'
import RollButton from '../components/RollButton'
import ProjectHero from '../components/ProjectHero'
import ProjectNav from '../components/ProjectNav'
import ProjectDetailHeader from '../components/ProjectDetailHeader'
import Lightbox from '../components/Lightbox'
import { galleryVariant } from '../utils/galleryVariant'
import '../components/ProjectDetail.css'

const platformIconMap = {
  pc: { Icon: LuMonitor, size: 18, label: 'PC' },
  ps5: { Icon: BsPlaystation, size: 18, label: 'PlayStation 5' },
  xbox: { Icon: BsXbox, label: 'Xbox' },
  switch: { Icon: BsNintendoSwitch, label: 'Nintendo Switch' },
  ios: { Icon: SiApple, size: 18, label: 'iOS' },
  android: { Icon: SiAndroid, size: 18, label: 'Android' },
}

function GalleryItem({ image, index, alt, onClick }) {
  const [ref, isVisible] = useInView()

  return (
    // A real <button>: Enter, Space and focus come from the browser; its name is the img alt
    <button
      ref={ref}
      type="button"
      className={`gallery-item fade-in-section ${isVisible ? 'is-visible' : ''}`}
      style={{ '--stagger-index': index % 3 }}
      onClick={onClick}
    >
      <img src={galleryVariant(image, 'thumb')} alt={alt} loading="lazy" decoding="async" />
      <div className="gallery-item-scrim" />
    </button>
  )
}

function ProjectDetail() {
  const { t } = useTranslation()
  const { slug } = useParams()
  const project = getProjectBySlug(slug)
  const [lightboxIndex, setLightboxIndex] = useState(null)

  const [contentRef, isContentVisible] = useInView()
  const [ctaRef, isCtaVisible] = useInView()

  const closeLightbox = useCallback(() => setLightboxIndex(null), [])

  // tab title follows the current project, restored on unmount
  useEffect(() => {
    if (!project) return
    const previousTitle = document.title
    document.title = `${project.title} · Camilla Bianca`
    return () => { document.title = previousTitle }
  }, [project])

  const isMobile = useMediaQuery('(max-width: 640px)')

  if (!project) {
    return (
      <div>
        <Header />
        <div style={{ padding: '40px' }}>
          <p>{t('projectDetail.notFound')}</p>
          <Link to="/" className="link-accent">{t('projectDetail.backToHome')}</Link>
        </div>
      </div>
    )
  }

  const { previous, next } = getAdjacentProjects(slug)
  const fourthField = getFourthField(project)
  const fourthValue = fourthField.value || t('projectDetail.labels.personalValue')

  const openLightbox = (i) => {
    const key = `galleria-tracciata-${project.slug}`
    if (!sessionStorage.getItem(key)) {
      trackEvent('apertura-galleria', { progetto: project.slug })
      sessionStorage.setItem(key, 'true')
    }
    setLightboxIndex(i)
  }

  return (
    <div key={project.slug}>
      <ProjectDetailHeader isMobile={isMobile} />

      <main className="project-detail-wrap">
        <div
          className="project-hero"
          style={
            project.hero.type === 'embed' && !isMobile
              ? { aspectRatio: `${project.hero.width} / ${project.hero.visibleHeight ?? project.hero.height}` }
              : undefined
          }
        >
          <ProjectHero hero={project.hero} title={project.title} project={project} isMobile={isMobile} />
        </div>

        <div className="project-body">
          <div ref={contentRef} className={`fade-in-section ${isContentVisible ? 'is-visible' : ''}`}>
            <div className="project-title-row">
              <h1>{project.title}</h1>
              <span className={`engine-badge ${project.engine}`}>{engineLabels[project.engine]}</span>
            </div>

            <div className="project-origin">
              <span className="role-company">{t(`projects.items.${project.slug}.role`)}</span>
              {project.company && (
                <>
                  <span className="separator"> · </span>
                  <span className="role-company">{project.company}</span>
                </>
              )}
            </div>

            <p className="project-description">
              {renderHighlights(t(`projects.items.${project.slug}.description`))}
            </p>

            <dl className="metadata-row">
              <div>
                <dt className="metadata-label">{t('projectDetail.labels.stack')}</dt>
                <dd className="metadata-value">{project.stack}</dd>
              </div>
              <div>
                <dt className="metadata-label">{t('projectDetail.labels.platforms')}</dt>
                {project.platforms?.length > 0 && (
                  <dd className="platform-icons">
                    {project.platforms.map((key) => {
                      const entry = platformIconMap[key]
                      if (!entry) return null
                      const { Icon, size, label } = entry
                      return (
                        <Icon
                          key={key}
                          title={label}
                          aria-label={label}
                          style={size ? { width: size, height: size } : undefined}
                        />
                      )
                    })}
                  </dd>
                )}
              </div>
              <div>
                <dt className="metadata-label">{t('projectDetail.labels.period')}</dt>
                <dd className="metadata-value">{t(`projects.items.${project.slug}.duration`)}</dd>
              </div>
              <div>
                <dt className="metadata-label">{t(`projectDetail.labels.${fourthField.labelKey}`)}</dt>
                <dd className="metadata-value">
                  {fourthField.url ? (
                    <a
                      href={fourthField.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-accent link-with-arrow"
                    >
                      {fourthValue}
                      <PiArrowUpRightBold className="arrow-icon arrow-icon--ne" aria-hidden="true" />
                    </a>
                  ) : (
                    fourthValue
                  )}
                </dd>
              </div>
            </dl>
          </div>

          <div className="gallery">
            {project.gallery.map((image, i) => (
              <GalleryItem
                key={i}
                image={image}
                index={i}
                alt={`${project.title} - ${t('projectDetail.galleryAlt')} ${i + 1}`}
                onClick={() => openLightbox(i)}
              />
            ))}
          </div>
          <div
            ref={ctaRef}
            className={`fade-in-section ${isCtaVisible ? 'is-visible' : ''}`}
          >
            <RollButton
              as="a"
              className="external-cta"
              label={t(`projects.externalLinkLabels.${project.externalLink.type}`)}
              href={project.externalLink.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <PiArrowUpRightBold className="arrow-icon arrow-icon--ne" aria-hidden="true" />
            </RollButton>
          </div>
        </div>
      </main>

      <ProjectNav previous={previous} next={next} />

      {lightboxIndex !== null && (
        <Lightbox
          images={project.gallery}
          title={project.title}
          index={lightboxIndex}
          setIndex={setLightboxIndex}
          onClose={closeLightbox}
        />
      )}
    </div>
  )
}

function renderHighlights(text) {
  const lines = text.split('\n')

  return lines.map((line, lIndex) => {
    const parts = line.split(/(\*\*_.*?_\*\*|\*\*.*?\*\*|_.*?_)/g).map((part, i) => {
      if (part.startsWith('**_') && part.endsWith('_**')) {
        return (
          <span key={i} className="highlight">
            <em>{part.slice(3, -3)}</em>
          </span>
        )
      }
      if (part.startsWith('**') && part.endsWith('**')) {
        return <span key={i} className="highlight">{part.slice(2, -2)}</span>
      }
      if (part.startsWith('_') && part.endsWith('_') && part.length > 1) {
        return <em key={i}>{part.slice(1, -1)}</em>
      }
      return part
    })

    return (
      <span key={lIndex}>
        {parts}
        {lIndex < lines.length - 1 && <br />}
      </span>
    )
  })
}

export default ProjectDetail