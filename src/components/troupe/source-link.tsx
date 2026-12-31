"use client"

import { ExternalLink } from "lucide-react"
import { focusRing } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

export interface Source {
  title: string
  url: string
  /** The passage the claim rests on. */
  quote?: string
}

const host = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "")
  } catch {
    return url
  }
}

const safe = (url: string) => (/^https?:\/\//i.test(url) ? url : undefined)

export function SourceLink({ source }: { source: Source }) {
  return (
    <a href={safe(source.url)} target="_blank" rel="noreferrer" className={cn("group grid gap-0.5 rounded-md", focusRing)}>
      <span className="font-medium group-hover:underline">{source.title} <ExternalLink aria-hidden className="inline size-3.5 text-quiet" /><span className="sr-only"> (opens in a new tab)</span></span>
      <span className="text-[13px] text-quiet">{host(source.url)}</span>
    </a>
  )
}
