"use client"

import * as React from "react"

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

/**
 * When a list is reordered or something leaves it, the rest glide to their new places.
 * Mark each item with data-flip={id}.
 */
export function useFlip<T extends HTMLElement>(dependency: unknown) {
  const list = React.useRef<T>(null)
  const before = React.useRef(new Map<string, [number, number]>())
  React.useLayoutEffect(() => {
    const el = list.current
    if (!el) return
    const now = new Map<string, [number, number]>()
    for (const item of el.querySelectorAll<HTMLElement>("[data-flip]")) {
      const id = item.dataset.flip!
      const [x, y] = [item.offsetLeft, item.offsetTop]
      now.set(id, [x, y])
      const was = before.current.get(id)
      if (!was || (was[0] === x && was[1] === y) || calm()) continue
      const far = Math.hypot(was[0] - x, was[1] - y)
      item.animate([{ transform: `translate(${was[0] - x}px, ${was[1] - y}px)` }, { transform: "none" }], { duration: Math.min(420, 200 + far * 0.4), easing: "cubic-bezier(0.22, 1, 0.36, 1)" })
    }
    before.current = now
  }, [dependency])
  return list
}
