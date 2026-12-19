const SCROLL_DURATION = 1500 // ms — desktop only
const MOBILE_BREAKPOINT = 640 // px — matches Header.css

// easeInOutExpo (same curve as jQuery's easing plugin / Bootstrap Agency theme).
// Desktop only — the slow start feels off on a direct mobile tap.
function easeInOutExpo(t) {
  if (t === 0) return 0
  if (t === 1) return 1
  return t < 0.5
    ? 0.5 * Math.pow(2, 20 * t - 10)
    : 0.5 * (2 - Math.pow(2, -20 * t + 10))
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function isMobileViewport() {
  return window.innerWidth <= MOBILE_BREAKPOINT
}

let currentAnimation = 0
let cancelCurrent = null

// The user always wins: as soon as they use the wheel, touch, keys or the scrollbar
// the animation stops and the browser takes over. Nothing is blocked (all listeners
// are passive), so the page never fights the user's own scrolling.
const SCROLL_KEYS = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ']

function listenForUserScroll(onUserScroll) {
  const onKey = (e) => {
    if (SCROLL_KEYS.includes(e.key)) onUserScroll()
  }
  // Dragging the scrollbar: the press lands in the strip outside the page content
  const onPointerDown = (e) => {
    if (e.clientX >= document.documentElement.clientWidth) onUserScroll()
  }
  const opts = { passive: true }
  window.addEventListener('wheel', onUserScroll, opts)
  window.addEventListener('touchstart', onUserScroll, opts)
  window.addEventListener('keydown', onKey, opts)
  window.addEventListener('pointerdown', onPointerDown, opts)
  return () => {
    window.removeEventListener('wheel', onUserScroll, opts)
    window.removeEventListener('touchstart', onUserScroll, opts)
    window.removeEventListener('keydown', onKey, opts)
    window.removeEventListener('pointerdown', onPointerDown, opts)
  }
}

// Animates scroll to targetY with easing. onDone fires when the animation
// finishes or is interrupted by the user (never if replaced by a newer animation).
export function animatedScrollTo(targetY, duration = SCROLL_DURATION, onDone) {
  const id = ++currentAnimation
  const startY = window.scrollY
  const diff = targetY - startY

  if (diff === 0 || prefersReducedMotion()) {
    window.scrollTo(0, targetY)
    onDone?.()
    return
  }

  const startTime = performance.now()
  let rafId = 0
  let stopListening = () => {}

  // Frees the frame callback and the input listeners
  const release = () => {
    cancelAnimationFrame(rafId)
    stopListening()
    if (cancelCurrent === release) cancelCurrent = null
  }
  // A newer animation replaces the running one: only release it, its onDone never fires
  cancelCurrent?.()
  cancelCurrent = release

  const finish = () => {
    release()
    onDone?.()
  }
  // Interrupted by the user: leave the page exactly where it is
  stopListening = listenForUserScroll(() => {
    currentAnimation++
    finish()
  })

  function step(now) {
    if (id !== currentAnimation) return

    const elapsed = now - startTime
    const progress = Math.min(elapsed / duration, 1)
    const eased = easeInOutExpo(progress)
    window.scrollTo(0, startY + diff * eased)

    if (progress < 1) {
      rafId = requestAnimationFrame(step)
    } else {
      finish()
    }
  }

  rafId = requestAnimationFrame(step)
}

// Scrolls to a section by id, accounting for the sticky header height.
// Mobile: instant jump, no animation. Desktop: animated with easeInOutExpo.
export function scrollToSection(id, onDone) {
  const el = document.getElementById(id)
  if (!el) return false

  // Solo la barra: l'header è fixed e il menu aperto non deve contare nell'offset
  const header = document.querySelector('.header-inner') || document.querySelector('.header')
  const headerHeight = header ? header.offsetHeight : 0
  // +1: offsetTop e offsetHeight sono arrotondati ma l'header ha un bordo da 0.5px,
  // quindi senza sovrapposizione resta una fessura sub-pixel in cui si vede la
  // sezione precedente (es. il bordo del video dell'hero).
  const targetY = el.offsetTop - headerHeight + 1

  if (isMobileViewport()) {
    window.scrollTo(0, targetY)
    onDone?.()
    return true
  }

  animatedScrollTo(targetY, undefined, onDone)
  return true
}