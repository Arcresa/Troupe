"use client"

import * as React from "react"

/**
 * One slow clock for everything on the page that is drawn in dots.
 * Movement is stepped on purpose: ten or so pictures a second, each one sharp.
 */
interface Actor {
  due: number
  act: (now: number) => number
}
const actors = new Set<Actor>()
let timer: ReturnType<typeof setTimeout> | undefined
function tick() {
  const now = performance.now()
  let next = Infinity
  // A little slack lets neighbours share one wake-up.
  for (const a of actors) {
    if (a.due <= now + 6) a.due = now + a.act(now)
    next = Math.min(next, a.due)
  }
  timer = next < Infinity ? setTimeout(tick, Math.max(16, next - now)) : undefined
}
function join(act: Actor["act"]) {
  const actor = { due: 0, act }
  actors.add(actor)
  clearTimeout(timer)
  timer = setTimeout(tick, 0)
  return () => void actors.delete(actor)
}

/** True when the reader or their system asked for stillness. */
export function isStill() {
  return document.documentElement.getAttribute("data-motion") === "off" || window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

/**
 * Calls `draw` in steps while the element is on screen. `draw` returns the milliseconds
 * until its next picture, or 0 to rest until something changes. When nothing may move it is
 * called once, with `still` set.
 */
export function useSteps(host: React.RefObject<HTMLElement | null>, draw: (still: boolean, now: number) => number, deps: React.DependencyList) {
  const latest = React.useRef(draw)
  latest.current = draw
  const wake = React.useRef<() => void>(() => {})
  React.useEffect(() => {
    const el = host.current
    if (!el) return
    let leave: (() => void) | null = null
    let visible = false
    const stop = () => (leave?.(), (leave = null))
    const refresh = () => {
      stop()
      if (isStill()) latest.current(true, 0)
      else if (visible)
        leave = join((now) => {
          const wait = latest.current(false, now)
          if (!wait) stop()
          return wait || Infinity
        })
    }
    wake.current = refresh
    // A busy page can hand over several changes at once. Only the last one is still true.
    const seen = new IntersectionObserver((all) => ((visible = all.at(-1)!.isIntersecting), refresh()), { rootMargin: "80px" })
    seen.observe(el)
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)")
    calm.addEventListener("change", refresh)
    // A change of theme can change the colours, so it is worth a new picture.
    const page = new MutationObserver(refresh)
    page.observe(document.documentElement, { attributeFilter: ["data-motion", "class", "data-theme"] })
    return () => {
      stop()
      seen.disconnect()
      page.disconnect()
      calm.removeEventListener("change", refresh)
    }
  }, [host])
  // eslint-disable-next-line react-hooks/exhaustive-deps
  React.useEffect(() => wake.current(), deps)
}
