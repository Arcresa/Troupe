"use client"

import * as React from "react"

/**
 * Radix gives focus back to the trigger only. A dialog opened from code has none, and people would lose their place.
 * Render `remember` first inside the content, and pass `giveBack` as onCloseAutoFocus.
 */
export function useReturnFocus(also?: (e: Event) => void) {
  const from = React.useRef<HTMLElement | null>(null)
  const giveBack = (e: Event) => {
    also?.(e)
    if (e.defaultPrevented) return
    // Someone has already moved on: another page, another field. Leave them there.
    const now = document.activeElement
    if (now && now !== document.body && !(e.target as HTMLElement | null)?.contains(now)) return e.preventDefault()
    if (!from.current?.isConnected || from.current === document.body) return
    e.preventDefault()
    from.current.focus()
  }
  return { giveBack, remember: React.createElement(Remember, { from }) }
}
/** Notes who had focus before anything inside could take it. */
function Remember({ from }: { from: React.RefObject<HTMLElement | null> }) {
  React.useState(() => void (from.current = document.activeElement as HTMLElement | null))
  return null
}
