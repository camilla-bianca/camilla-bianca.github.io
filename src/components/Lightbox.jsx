import { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { LuChevronLeft, LuChevronRight } from 'react-icons/lu'
import { galleryVariant } from '../utils/galleryVariant'

const MAX_ZOOM = 2

const touchDistance = (a, b) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
const touchMidpoint = (a, b) => ({ x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2 })

// Full-screen image viewer: swipe, keyboard, wheel / pinch / click zoom and pan.
// Mounted only while open, so every opening starts from a clean state.
// Props: images (list of paths), title (dialog name), index (current image),
// setIndex (state setter of the parent), onClose.
function Lightbox({ images, title, index, setIndex, onClose }) {
  const { t } = useTranslation()
  const [touchStart, setTouchStart] = useState(null)
  const [touchDelta, setTouchDelta] = useState(0)
  const [isSwiping, setIsSwiping] = useState(false)
  const lightboxRef = useRef(null)
  const viewportRef = useRef(null)
  const currentImgRef = useRef(null)
  const zoomRef = useRef({ scale: 1, x: 0, y: 0 })
  const gestureRef = useRef(null)
  const didDragRef = useRef(false)
  // index of the image currently zoomed in (null = none), so a slide change resets it by itself
  const [zoomedIndex, setZoomedIndex] = useState(null)
  const isZoomed = zoomedIndex !== null && zoomedIndex === index

  // center of the current image without the zoom transform applied
  const getImageCenter = () => {
    const rect = currentImgRef.current.getBoundingClientRect()
    return {
      x: rect.left + rect.width / 2 - zoomRef.current.x,
      y: rect.top + rect.height / 2 - zoomRef.current.y,
    }
  }

  // applies scale and pan, keeping the image covering the viewport
  const setZoom = (scale, x, y, animate) => {
    const img = currentImgRef.current
    const viewport = viewportRef.current
    if (!img || !viewport) return
    const s = Math.min(Math.max(scale, 1), MAX_ZOOM)
    const maxX = Math.max(0, (img.offsetWidth * s - viewport.clientWidth) / 2)
    const maxY = Math.max(0, (img.offsetHeight * s - viewport.clientHeight) / 2)
    const cx = Math.min(Math.max(x, -maxX), maxX)
    const cy = Math.min(Math.max(y, -maxY), maxY)
    zoomRef.current = { scale: s, x: cx, y: cy }
    img.style.transition = animate ? 'transform 0.25s ease' : 'none'
    img.style.transform = s === 1 ? '' : `translate(${cx}px, ${cy}px) scale(${s})`
    setZoomedIndex(s > 1 ? index : null)
  }

  // wheel / trackpad pinch zooms around the cursor
  const handleWheel = (e) => {
    e.preventDefault()
    if (!currentImgRef.current) return
    const { scale, x, y } = zoomRef.current
    const deltaY = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY
    const s = Math.min(Math.max(scale * Math.exp(-deltaY * (e.ctrlKey ? 0.01 : 0.002)), 1), MAX_ZOOM)
    if (s === scale) return
    const c = getImageCenter()
    const qx = (e.clientX - c.x - x) / scale
    const qy = (e.clientY - c.y - y) / scale
    setZoom(s, e.clientX - c.x - qx * s, e.clientY - c.y - qy * s, false)
  }

  // native listener: React's onWheel is passive and cannot block the browser page zoom.
  // handleWheel is recreated on every render: the listener is attached once
  // and always calls the latest version through a ref.
  const handleWheelRef = useRef(handleWheel)
  useEffect(() => {
    handleWheelRef.current = handleWheel
  })
  useEffect(() => {
    const el = lightboxRef.current
    if (!el) return
    const onWheel = (e) => handleWheelRef.current(e)
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  // Freeze the page behind the lightbox. The cleanup gives the page back and returns to
  // the saved position.
  useEffect(() => {
    const scrollY = window.scrollY
    document.body.style.position = 'fixed'
    document.body.style.top = `-${scrollY}px`
    document.body.style.width = '100%'

    return () => {
      document.body.style.position = ''
      document.body.style.top = ''
      document.body.style.width = ''
      window.scrollTo({ top: scrollY, left: 0, behavior: 'instant' })
    }
  }, [])

  // zoom always restarts from 1x when the image changes or the lightbox opens/closes
  useEffect(() => {
    zoomRef.current = { scale: 1, x: 0, y: 0 }
    gestureRef.current = null
    lightboxRef.current?.querySelectorAll('.lightbox-content').forEach((img) => {
      img.style.transform = ''
      img.style.transition = ''
    })
  }, [index])

  // move focus into the lightbox on open, give it back on close
  useEffect(() => {
    const previouslyFocused = document.activeElement
    lightboxRef.current?.focus()
    return () => previouslyFocused?.focus?.({ preventScroll: true })
  }, [])

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowLeft' && index > 0) setIndex(index - 1)
      if (e.key === 'ArrowRight' && index < images.length - 1) setIndex(index + 1)
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [index, images.length, setIndex, onClose])

  // keep Tab inside the lightbox: prev -> next -> close -> prev
  const handleLightboxKeyDown = (e) => {
    // + / - zoom from the keyboard
    if ((e.key === '+' || e.key === '=') && zoomRef.current.scale === 1) toggleZoom()
    if ((e.key === '-' || e.key === '_') && zoomRef.current.scale > 1) toggleZoom()
    if (e.key !== 'Tab') return
    const buttons = e.currentTarget.querySelectorAll('button')
    if (!buttons.length) return
    const first = buttons[0]
    const last = buttons[buttons.length - 1]
    const active = document.activeElement
    if (e.shiftKey && (active === first || active === e.currentTarget)) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && active === last) {
      e.preventDefault()
      first.focus()
    }
  }

  const goToPrevImage = (e) => {
    e.stopPropagation()
    setIndex((i) => (i > 0 ? i - 1 : i))
  }

  const goToNextImage = (e) => {
    e.stopPropagation()
    setIndex((i) => (i < images.length - 1 ? i + 1 : i))
  }

  // toggles 1x / max zoom, around a screen point when given (mouse click)
  const toggleZoom = (point) => {
    if (zoomRef.current.scale > 1) {
      setZoom(1, 0, 0, true)
    } else if (point) {
      const c = getImageCenter()
      setZoom(MAX_ZOOM, (point.x - c.x) * (1 - MAX_ZOOM), (point.y - c.y) * (1 - MAX_ZOOM), true)
    } else {
      setZoom(MAX_ZOOM, 0, 0, true)
    }
  }

  // click zooms in/out at the pointer (mouse only: touch uses pinch)
  const handleImageClick = (e) => {
    e.stopPropagation()
    if (didDragRef.current) {
      didDragRef.current = false
      return
    }
    const hasMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const pointerType = e.nativeEvent.pointerType
    if (hasMouse && pointerType !== 'touch' && pointerType !== 'pen') {
      toggleZoom({ x: e.clientX, y: e.clientY })
    }
  }

  // mouse drag to pan while zoomed
  const handleMouseDown = (e) => {
    if (e.button !== 0 || zoomRef.current.scale <= 1) return
    e.preventDefault()
    didDragRef.current = false
    const start = { x: e.clientX, y: e.clientY, x0: zoomRef.current.x, y0: zoomRef.current.y }
    const handleMove = (ev) => {
      const dx = ev.clientX - start.x
      const dy = ev.clientY - start.y
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
        didDragRef.current = true
        lightboxRef.current?.classList.add('is-dragging')
      }
      setZoom(zoomRef.current.scale, start.x0 + dx, start.y0 + dy, false)
    }
    const handleUp = () => {
      lightboxRef.current?.classList.remove('is-dragging')
      window.removeEventListener('mousemove', handleMove)
      window.removeEventListener('mouseup', handleUp)
    }
    window.addEventListener('mousemove', handleMove)
    window.addEventListener('mouseup', handleUp)
  }

  const handleTouchStart = (e) => {
    if (e.touches.length === 2) {
      // pinch: cancels any swipe in progress
      setTouchStart(null)
      setTouchDelta(0)
      setIsSwiping(false)
      const [a, b] = [e.touches[0], e.touches[1]]
      const mid = touchMidpoint(a, b)
      const c = getImageCenter()
      const { scale, x, y } = zoomRef.current
      gestureRef.current = {
        type: 'pinch',
        dist0: touchDistance(a, b),
        scale0: scale,
        qx: (mid.x - c.x - x) / scale,
        qy: (mid.y - c.y - y) / scale,
        cx: c.x,
        cy: c.y,
      }
      return
    }

    const touch = e.touches[0]

    if (zoomRef.current.scale > 1) {
      // zoomed: one finger pans instead of swiping between images
      gestureRef.current = {
        type: 'pan',
        startX: touch.clientX,
        startY: touch.clientY,
        x0: zoomRef.current.x,
        y0: zoomRef.current.y,
      }
      return
    }

    setTouchStart({ x: touch.clientX, y: touch.clientY })
    setTouchDelta(0)
    setIsSwiping(false)
  }

  const handleTouchMove = (e) => {
    const g = gestureRef.current
    if (g?.type === 'pinch' && e.touches.length === 2) {
      const [a, b] = [e.touches[0], e.touches[1]]
      const mid = touchMidpoint(a, b)
      const s = Math.min(Math.max(g.scale0 * (touchDistance(a, b) / g.dist0), 1), MAX_ZOOM)
      setZoom(s, mid.x - g.cx - g.qx * s, mid.y - g.cy - g.qy * s, false)
      return
    }
    if (g?.type === 'pan' && e.touches.length === 1) {
      const t = e.touches[0]
      setZoom(zoomRef.current.scale, g.x0 + t.clientX - g.startX, g.y0 + t.clientY - g.startY, false)
      return
    }

    if (!touchStart) return
    const dx = e.touches[0].clientX - touchStart.x
    const dy = e.touches[0].clientY - touchStart.y

    if (!isSwiping) {
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 10) {
        setIsSwiping(true)
      } else {
        return
      }
    }

    const atFirstImage = index === 0
    const atLastImage = index === images.length - 1

    let clampedDx = dx
    if (atFirstImage && dx > 0) clampedDx = dx * 0.3
    if (atLastImage && dx < 0) clampedDx = dx * 0.3

    setTouchDelta(clampedDx)
  }

  const handleTouchEnd = (e) => {
    const g = gestureRef.current
    if (g) {
      if (e.touches.length === 0) {
        gestureRef.current = null
        if (zoomRef.current.scale < 1.05) setZoom(1, 0, 0, true)
      } else if (e.touches.length === 1 && zoomRef.current.scale > 1) {
        // one finger left after a pinch: keep panning with it
        const t = e.touches[0]
        gestureRef.current = {
          type: 'pan',
          startX: t.clientX,
          startY: t.clientY,
          x0: zoomRef.current.x,
          y0: zoomRef.current.y,
        }
      } else {
        gestureRef.current = null
      }
    }

    if (g) return

    const minSwipeDistance = 50

    if (touchDelta < -minSwipeDistance && index < images.length - 1) {
      setIndex(index + 1)
    } else if (touchDelta > minSwipeDistance && index > 0) {
      setIndex(index - 1)
    }

    setTouchStart(null)
    setTouchDelta(0)
    setIsSwiping(false)
  }

  const trackStyle = {
    transform: `translateX(calc(-${index ?? 0} * 100% + ${touchDelta}px))`,
    transition: isSwiping ? 'none' : 'transform 0.3s ease',
  }

  return createPortal(
    <div
      ref={lightboxRef}
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      tabIndex={-1}
      onKeyDown={handleLightboxKeyDown}
      onClick={() => {
        if (didDragRef.current) {
          didDragRef.current = false
          return
        }
        if (!isSwiping) onClose()
      }}
    >
      <button
        className="lightbox-nav prev"
        onClick={goToPrevImage}
        aria-label={t('projectDetail.prevImage')}
        aria-disabled={index === 0}
      >
        <LuChevronLeft />
      </button>

      <div
        ref={viewportRef}
        className="lightbox-viewport"
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div className="lightbox-track" style={trackStyle}>
          {images.map((image, i) => (
            <div className="lightbox-slide" key={i} aria-hidden={i !== index}>
              {/* only current and adjacent slides load their image */}
              {Math.abs(i - index) <= 1 && (
                <img
                  ref={i === index ? currentImgRef : undefined}
                  src={galleryVariant(image, 'lightbox')}
                  alt={`${title} - ${t('projectDetail.galleryAlt')} ${i + 1}`}
                  className={`lightbox-content${i === index && isZoomed ? ' is-zoomed' : ''}`}
                  draggable={false}
                  onClick={handleImageClick}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      <button
        className="lightbox-nav next"
        onClick={goToNextImage}
        aria-label={t('projectDetail.nextImage')}
        aria-disabled={index === images.length - 1}
      >
        <LuChevronRight />
      </button>
      <button
        className="lightbox-close"
        onClick={(e) => { e.stopPropagation(); onClose() }}
      >
        {t('common.close')}
      </button>
    </div>,
document.body
  )
}

export default Lightbox
