"use client"

import * as React from "react"

const calm = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

/**
 * Keeps what was just removed for a moment, so that people see it go.
 * Give anything that is `leaving` the class tp-leave and the inert attribute.
 */
export function useLeaving<T>(items: readonly T[], id: (item: T) => string | number, ms = 130): { item: T; leaving: boolean }[] {
  const last = React.useRef<{ item: T; key: string | number }[]>([])
  const gone = React.useRef(new Map<string | number, { item: T; after?: string | number }>())
  const [, again] = React.useReducer((n: number) => n + 1, 0)
  const keys = new Set(items.map(id))
  // Worked out while drawing, so that a row never disappears for one picture and comes back.
  for (const [i, old] of last.current.entries()) if (!keys.has(old.key) && !gone.current.has(old.key) && !calm()) gone.current.set(old.key, { item: old.item, after: last.current[i - 1]?.key })
  for (const k of keys) gone.current.delete(k)
  const out: { item: T; leaving: boolean; key: string | number }[] = items.map((item) => ({ item, leaving: false, key: id(item) }))
  for (const [key, { item, after }] of gone.current) out.splice(out.findIndex((o) => o.key === after) + 1, 0, { item, leaving: true, key })
  React.useEffect(() => {
    last.current = items.map((item) => ({ item, key: id(item) }))
    if (!gone.current.size) return
    const leaving = [...gone.current.keys()]
    const t = setTimeout(() => (leaving.forEach((k) => gone.current.delete(k)), again()), ms)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, ms])
  return out
}
