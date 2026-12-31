"use client"

import * as React from "react"

export type ThemeChoice = "system" | "light" | "dark"
const KEY = "color-scheme"
const system = () => (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
const listeners = new Set<() => void>()
let choice: ThemeChoice | null = null

function stored(): ThemeChoice {
  try {
    const v = localStorage.getItem(KEY)
    return v === "light" || v === "dark" ? v : "system"
  } catch {
    return "system"
  }
}
const current = () => (choice ??= stored())
export const isDark = () => document.documentElement.classList.contains("dark")

function apply(to: ThemeChoice) {
  const dark = (to === "system" ? system() : to) === "dark"
  document.documentElement.classList.toggle("dark", dark)
  document.documentElement.style.colorScheme = dark ? "dark" : "light"
  listeners.forEach((l) => l())
}
/** Sets the theme and remembers it. Following the system is remembered as nothing at all. */
export function setTheme(to: ThemeChoice) {
  choice = to
  try {
    if (to === "system") localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, to)
  } catch {
    // A page without storage still changes; it only forgets.
  }
  apply(to)
}
/** The opposite of what is on screen. When that is what the system wants anyway, the page goes back to following it. */
export function flipTheme() {
  const to = isDark() ? "light" : "dark"
  setTheme(to === system() ? "system" : to)
}
/**
 * Lets the new theme spread from a point, as square dots. Falls back to a plain change.
 * Pass what changes the page; it runs at once where there is no View Transition or no wish for motion.
 */
export function spread(change: () => void, from?: { x: number; y: number }) {
  if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return change()
  const { x, y } = from ?? { x: innerWidth / 2, y: innerHeight / 2 }
  const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  const root = document.documentElement
  root.dataset.spread = ""
  const move = document.startViewTransition(change)
  void move.ready.then(() => {
    // In steps, like everything else here that changes.
    root.animate({ clipPath: [0, 1].map((f) => `polygon(${[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => `${x + a * far * f}px ${y + b * far * f}px`).join(",")})`) }, { duration: 420, easing: "steps(16)", pseudoElement: "::view-transition-new(root)" })
  }).catch(() => {})
  void move.finished.finally(() => delete root.dataset.spread)
}

function subscribe(l: () => void) {
  listeners.add(l)
  // A choice made earlier counts from the first button on the page. To avoid a flash, set the class in the head as well.
  if (listeners.size === 1 && current() !== "system" && isDark() !== (current() === "dark")) queueMicrotask(() => apply(current()))
  const media = window.matchMedia("(prefers-color-scheme: dark)")
  const follow = () => current() === "system" && apply("system")
  const other = (e: StorageEvent) => e.key === KEY && ((choice = stored()), apply(choice))
  // Something else on the page may own the theme. The button should still tell the truth.
  const watch = new MutationObserver(l)
  watch.observe(document.documentElement, { attributeFilter: ["class"] })
  media.addEventListener("change", follow)
  window.addEventListener("storage", other)
  return () => {
    listeners.delete(l)
    watch.disconnect()
    media.removeEventListener("change", follow)
    window.removeEventListener("storage", other)
  }
}
/** What was chosen, and whether the page is dark now. */
export function useTheme() {
  const dark = React.useSyncExternalStore(subscribe, isDark, () => false)
  const chosen = React.useSyncExternalStore(subscribe, current, () => "system" as const)
  return { dark, choice: chosen, setTheme, flipTheme }
}
