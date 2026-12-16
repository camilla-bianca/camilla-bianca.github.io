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

// While an animation runs, manual scrolling is blocked: otherwise each frame's
// scrollTo fights the wheel/keys and the page flickers
const SCROLL_KEYS = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ']

function blockScrollInput(e) {
  if (e.type === 'keydown' && !SCROLL_KEYS.includes(e.key)) return
  e.preventDefault()
}

function lockScrollInput() {
  // passive: false, or preventDefault is ignored on wheel/touchmove
  window.addEventListener('wheel', blockScrollInput, { passive: false })
  window.addEventListener('touchmove', blockScrollInput, { passive: false })
  window.addEventListener('keydown', blockScrollInput)
}

function unlockScrollInput() {
  window.removeEventListener('wheel', blockScrollInput)
  window.removeEventListener('touchmove', blockScrollInput)
  window.removeEventListener('keydown', blockScrollInput)
}

// Animates scroll to targetY with easing. onDone fires when the animation
// actually finishes (never if it was replaced by a newer animation).
export function animatedScrollTo(targetY, duration = SCROLL_DURATION, onDone) {
  const id = ++currentAnimation
  const startY = window.scrollY
  const diff = targetY - startY

  if (diff === 0 || prefersReducedMotion()) {
    window.scrollTo(0, targetY)
    onDone?.()
    return
  }

  lockScrollInput()
  const startTime = performance.now()

  function step(now) {
    // Replaced by a newer animation: it owns the lock now
    if (id !== currentAnimation) return

    const elapsed = now - startTime
    const progress = Math.min(elapsed / duration, 1)
    const eased = easeInOutExpo(progress)
    window.scrollTo(0, startY + diff * eased)

    if (progress < 1) {
      requestAnimationFrame(step)
    } else {
      unlockScrollInput()
      onDone?.()
    }
  }

  requestAnimationFrame(step)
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