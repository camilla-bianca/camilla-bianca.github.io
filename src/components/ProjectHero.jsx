import { useState, useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { IoGameControllerOutline } from 'react-icons/io5'
import { TbMovie } from 'react-icons/tb'
import { PiArrowUpRightBold } from 'react-icons/pi'
import RollButton from './RollButton'
import './ProjectHero.css'

const gameBadgeIcon = <IoGameControllerOutline />
const videoBadgeIcon = <TbMovie />

function EmbedHero({ hero, title }) {
  const wrapperRef = useRef(null)
  const [scale, setScale] = useState(1)

  useEffect(() => {
    const wrapper = wrapperRef.current
    if (!wrapper) return

    const updateScale = () => {
      setScale(wrapper.offsetWidth / hero.width)
    }

    updateScale()
    const observer = new ResizeObserver(updateScale)
    observer.observe(wrapper)
    return () => observer.disconnect()
  }, [hero.width])

  return (
    <div ref={wrapperRef} className="embed-wrapper">
      <iframe
        src={hero.src}
        title={title}
        width={hero.width}
        height={hero.height}
        allowFullScreen
        scrolling="no"
        style={{
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
          imageRendering: 'pixelated',
        }}
      />
    </div>
  )
}

function EmbedFallback({ hero, project }) {
  const { t } = useTranslation()

  return (
    <div
      className="embed-fallback"
      style={{ backgroundImage: `url(${hero.poster})` }}
    >
      <div className="embed-fallback-overlay">
        <p>{t('projectHero.desktopOnly')}</p>
        <RollButton
          as="a"
          className="external-cta"
          label={t('projectHero.goToItch')}
          href={project.externalLink.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          <PiArrowUpRightBold className="arrow-icon arrow-icon--ne" aria-hidden="true" />
        </RollButton>
      </div>
    </div>
  )
}

function ClickToPlayOverlay({ cover, badgeIcon, children }) {
  const { t } = useTranslation()
  const [activated, setActivated] = useState(false)

  if (activated) {
    return children
  }

  return (
    <div className="embed-click-overlay" onClick={() => setActivated(true)}>
      <div
        className="embed-click-image"
        style={{ backgroundImage: `url(${cover})` }}
      />
      <div className="embed-click-scrim" />
      <button className="play-button" aria-label={t('projectHero.play')}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <polygon points="9,6 9,18 18,12" />
        </svg>
      </button>
      {badgeIcon && <div className="type-badge" aria-hidden="true">{badgeIcon}</div>}
    </div>
  )
}

function EmbedClickToPlay({ hero, title }) {
  return (
    <ClickToPlayOverlay
      cover={hero.poster}
      badgeIcon={gameBadgeIcon}
    >
      <EmbedHero hero={hero} title={title} />
    </ClickToPlayOverlay>
  )
}

function VideoClickToPlay({ hero, title }) {
  return (
    <ClickToPlayOverlay
      cover={hero.poster}
      badgeIcon={videoBadgeIcon}
    >
      <video
        src={hero.src}
        title={title}
        autoPlay
        loop
        playsInline
        controls
      />
    </ClickToPlayOverlay>
  )
}

function YoutubeHero({ hero, title }) {
  return (
    <ClickToPlayOverlay cover={hero.poster} badgeIcon={videoBadgeIcon}>
      <iframe
        className="youtube-iframe"
        src={`https://www.youtube.com/embed/${hero.videoId}?autoplay=1`}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </ClickToPlayOverlay>
  )
}

function ProjectHero({ hero, title, project, isMobile }) {
  if (hero.type === 'embed' && isMobile) {
    return <EmbedFallback hero={hero} project={project} />
  }

  if (hero.type === 'video') {
    return <VideoClickToPlay key={project.slug} hero={hero} title={title} />
  }

  if (hero.type === 'embed') {
    return <EmbedClickToPlay key={project.slug} hero={hero} title={title} />
  }

  if (hero.type === 'youtube') {
    return <YoutubeHero key={project.slug} hero={hero} title={title} />
  }

  // main content of the page: load it early, not lazily
  // wrapper only exists to host the sheen pseudo-element (img can't have ::after)
  return (
    <div key={project.slug} className="hero-image">
      <img src={hero.src} alt={title} fetchPriority="high" decoding="async" />
    </div>
  )
}

export default ProjectHero