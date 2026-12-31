"use client"

import { focusRing } from "@/components/troupe/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/troupe/popover"
import { type Source, SourceLink } from "@/components/troupe/source-link"
import { cn } from "@/lib/utils"

/** A numbered marker inside a sentence. Opens on press, so it works by touch and keyboard, not only hover. */
export function Citation({ index, source }: { index: number; source: Source }) {
  return (
    <Popover>
      <PopoverTrigger aria-label={`Source ${index}: ${source.title}`} className={cn("mx-0.5 inline-grid h-5 min-w-5 -translate-y-0.5 place-items-center tp-press rounded-md bg-secondary px-1.5 align-middle text-[13px] leading-none font-medium text-foreground tabular-nums hover:bg-primary hover:text-primary-foreground", focusRing)}>{index}</PopoverTrigger>
      <PopoverContent aria-label={`Source ${index}`} className="grid gap-2 text-sm">
        <SourceLink source={source} />
        {source.quote && <blockquote className="border-s-2 border-input ps-3 text-quiet">{source.quote}</blockquote>}
      </PopoverContent>
    </Popover>
  )
}
