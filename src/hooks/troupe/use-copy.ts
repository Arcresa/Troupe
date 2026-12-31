"use client"

import * as React from "react"
import { announce } from "@/hooks/troupe/use-announce"

export function useCopy(what = "Copied") {
  const [copied, setCopied] = React.useState(false)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      announce(what)
    } catch {
      announce("Copying was blocked by the browser")
    }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), 1800)
  }
  return { copied, copy }
}
