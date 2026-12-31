"use client"

import * as React from "react"

/** True from the moment the element is first on screen. For drawings that should be watched while they appear. */
export function useSeen<T extends Element>(margin = "-10% 0px") {
  const ref = React.useRef<T>(null)
  const [seen, setSeen] = React.useState(false)
  React.useEffect(() => {
    if (!ref.current || seen) return
    const io = new IntersectionObserver((all) => all.some((e) => e.isIntersecting) && setSeen(true), { rootMargin: margin })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [seen, margin])
  return { ref, seen }
}
