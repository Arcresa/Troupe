import * as React from "react"
import { applyTheme, DEFAULT_THEME, type ThemeSettings } from "@/lib/troupe/theme"

const KEY = "troupe-look"
let look: ThemeSettings = DEFAULT_THEME
try {
  look = { ...DEFAULT_THEME, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") }
} catch {
  // Without storage it lasts until the page is loaded again.
}
const watchers = new Set<() => void>()
if (typeof document !== "undefined") applyTheme(look)
/** The whole preview takes on what is chosen, at once and everywhere. */
export function setLook(next: ThemeSettings) {
  look = next
  applyTheme(next)
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // As above.
  }
  watchers.forEach((w) => w())
}
export const useLook = () => React.useSyncExternalStore((w) => (watchers.add(w), () => void watchers.delete(w)), () => look)
