"use client"

import * as React from "react"

/** Follows new content only while the reader is already at the end. Scrolling up always wins. */
export function useStickToBottom<T extends HTMLElement>() {
  const scroller = React.useRef<T>(null)
  const content = React.useRef<HTMLDivElement>(null)
  const following = React.useRef(true)
  const [atBottom, setAtBottom] = React.useState(true)

  const toBottom = React.useCallback((smooth = true) => {
    const el = scroller.current
    if (!el) return
    following.current = true
    setAtBottom(true)
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    el.scrollTo({ top: el.scrollHeight, behavior: smooth && !calm ? "smooth" : "instant" })
  }, [])

  React.useEffect(() => {
    const el = scroller.current
    const inner = content.current
    if (!el || !inner) return
    let last = el.scrollTop
    const onScroll = () => {
      const near = el.scrollHeight - el.scrollTop - el.clientHeight < 48
      if (near) following.current = true
      else if (el.scrollTop < last) following.current = false
      last = el.scrollTop
      setAtBottom(near || following.current)
    }
    el.addEventListener("scroll", onScroll, { passive: true })
    const ro = new ResizeObserver(() => following.current && (el.scrollTop = el.scrollHeight))
    ro.observe(inner)
    ro.observe(el)
    return () => {
      el.removeEventListener("scroll", onScroll)
      ro.disconnect()
    }
  }, [])

  return { scroller, content, atBottom, toBottom }
}
