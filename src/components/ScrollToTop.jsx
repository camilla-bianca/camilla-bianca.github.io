import { useLayoutEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

function ScrollToTop() {
  const location = useLocation()
  const previousPath = useRef(null)

  // Layout effect: the page is already in place when it is first painted (no flash of the top)
  useLayoutEffect(() => {
    // Coming from another page: jump straight there. A smooth scroll would start from
    // the top and race through the whole page before reaching the section.
    const behavior = previousPath.current === location.pathname ? 'smooth' : 'instant'
    previousPath.current = location.pathname

    if (location.hash) {
      const element = document.getElementById(location.hash.replace('#', ''))
      if (element) {
        element.scrollIntoView({ behavior })
        return
      }
    }
    window.scrollTo(0, 0)
  }, [location.pathname, location.hash])

  return null
}

export default ScrollToTop
