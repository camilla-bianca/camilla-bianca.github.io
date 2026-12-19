import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Trans, useTranslation } from 'react-i18next'
import { PiPauseBold, PiPlayBold } from 'react-icons/pi'
import { scrollToSection } from '../utils/smoothScroll'
import { trackEvent } from '../utils/analytics'
import { projects } from '../data/projects'
import { useMediaQuery } from '../hooks/useMediaQuery'
import RollButton from './RollButton'
import './Hero.css'

function Hero() {
  const { t } = useTranslation()
  const videoRef = useRef(null)
  // Kept in sync with the video itself (play/pause events), so it is also right when
  // the browser refuses to autoplay (e.g. iOS low-power mode): the poster stays and
  // the button offers "play".
  const [playing, setPlaying] = useState(false)
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')

  // projects.js is ordered from newest to oldest
  const latestProject = projects[0]

  const scrollToContact = () => {
    scrollToSection('contact')
  }

  // React does not always put the `muted` attribute in the DOM; autoplay needs it
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    video.muted = true
    video.defaultMuted = true
  }, [])

  // If the setting is turned on while the page is open
  useEffect(() => {
    if (reduceMotion) videoRef.current?.pause()
  }, [reduceMotion])

  const togglePlayback = () => {
    const video = videoRef.current
    if (!video) return
    if (video.paused) video.play().catch(() => {})
    else video.pause()
  }

  return (
    <div className="hero" id="hero">
      {/* Decorative background. With "reduce motion" it does not autoplay and the
          file is not even downloaded: the poster is all that is shown. */}
      <video
        ref={videoRef}
        className="hero-bg"
        src="/videos/video-hero.mp4"
        poster="/videos/hero-poster.jpg"
        autoPlay={!reduceMotion}
        preload={reduceMotion ? 'none' : 'auto'}
        muted
        loop
        playsInline
        aria-hidden="true"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />

      <div className="hero-scrim"></div>

      <div className="hero-content-wrap">
        <div className="hero-content">
          <span className="hero-eyebrow">{t('hero.eyebrow')}</span>
          <h1><Trans i18nKey="hero.title" components={{ br: <br /> }} /></h1>
          <p><Trans i18nKey="hero.subtitle" components={{ br: <br /> }} /></p>
          <div className="cta-row">
            <RollButton
              variant="primary"
              label={t('hero.ctaContact')}
              onClick={scrollToContact}
            />
            <RollButton
              as={Link}
              to={`/projects/${latestProject.slug}`}
              label={t('hero.ctaLatest')}
              onClick={() => trackEvent('click-ultimo-progetto', { slug: latestProject.slug })}
            />
          </div>
        </div>

        <button
          type="button"
          className="hero-video-toggle"
          onClick={togglePlayback}
          aria-label={t(playing ? 'hero.pauseVideo' : 'hero.playVideo')}
        >
          {playing ? <PiPauseBold aria-hidden="true" /> : <PiPlayBold aria-hidden="true" />}
        </button>
      </div>
    </div>
  )
}

export default Hero