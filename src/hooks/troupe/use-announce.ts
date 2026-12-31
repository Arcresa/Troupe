"use client"

import * as React from "react"

/**
 * One polite status region for the whole page, created before it is needed.
 *
 * Streaming text never goes in here. Screen readers get short facts instead:
 * a reply started, a reply is ready, an agent needs a decision. The words
 * themselves stay in the conversation, to be read at the reader's own pace.
 */
let region: HTMLElement | null = null
let queue: string[] = []
let timer: ReturnType<typeof setTimeout> | undefined

function ensureRegion() {
  if (region?.isConnected) return region
  region = document.createElement("div")
  region.setAttribute("role", "status")
  region.setAttribute("aria-live", "polite")
  region.setAttribute("aria-atomic", "true")
  region.setAttribute("data-troupe-announcer", "")
  region.style.cssText = "position:fixed;inset-block-start:0;inset-inline-start:0;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap"
  document.body.append(region)
  return region
}

export function announce(message: string) {
  const el = ensureRegion()
  if (!queue.includes(message)) queue.push(message)
  clearTimeout(timer)
  el.textContent = ""
  // Clearing first makes a repeated message count as a change.
  timer = setTimeout(() => {
    el.textContent = queue.join(". ")
    queue = []
  }, 120)
}

export function useAnnounce() {
  React.useEffect(() => {
    ensureRegion()
  }, [])
  return announce
}
