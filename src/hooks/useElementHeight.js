import { useLayoutEffect, useRef, useState } from 'react'

// Misura l'altezza di un elemento e la aggiorna quando cambia (ResizeObserver).
// Serve per gli header position: fixed, che escono dal flusso: un blocco "spacer"
// della stessa altezza tiene il loro posto.
export function useElementHeight() {
  const ref = useRef(null)
  const [height, setHeight] = useState(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => setHeight(el.getBoundingClientRect().height)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return [ref, height]
}
