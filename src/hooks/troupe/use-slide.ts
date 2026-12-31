"use client"

import * as React from "react"

/**
 * One marker that slides between options, so the eye can follow a choice from old to new.
 * Give the returned ref to the list, and render `marker` inside it.
 */
export function useSlide<T extends HTMLElement>(selector: string, dependency: unknown) {
  const list = React.useRef<T>(null)
  const [box, setBox] = React.useState<{ x: number; y: number; w: number; h: number } | null>(null)
  const [ready, setReady] = React.useState(false)

  React.useLayoutEffect(() => {
    const el = list.current
    if (!el) return
    const measure = () => {
      const on = el.querySelector<HTMLElement>(selector)
      setBox(on ? { x: on.offsetLeft, y: on.offsetTop, w: on.offsetWidth, h: on.offsetHeight } : null)
    }
    measure()
    // The first placement is not a move. Only later ones should slide.
    const frame = requestAnimationFrame(() => setReady(true))
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    // Uncontrolled lists change without a render of ours.
    const mo = new MutationObserver(measure)
    mo.observe(el, { subtree: true, attributeFilter: ["data-state"] })
    return () => {
      cancelAnimationFrame(frame)
      ro.disconnect()
      mo.disconnect()
    }
  }, [selector, dependency])

  const style: React.CSSProperties = box
    ? {
        width: box.w,
        height: box.h,
        transform: `translate(${box.x}px, ${box.y}px)`,
        transition: ready ? "transform 360ms var(--tp-settle), width 360ms var(--tp-settle), height 360ms var(--tp-settle)" : undefined,
      }
    : { opacity: 0 }
  return { list, style }
}
