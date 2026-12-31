"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { announce } from "@/hooks/troupe/use-announce"
import { IconButton } from "@/components/troupe/icon-button"
import { cn } from "@/lib/utils"

export interface MessageBranchProps extends Omit<React.ComponentProps<"div">, "onChange"> {
  /** Which answer is shown, from 1. */
  current: number
  count: number
  onCurrentChange: (current: number) => void
  /** What there are several of. */
  what?: string
}
/** Several answers to one message, one shown at a time. Nothing that was written is lost by asking again. */
export function MessageBranch({ current, count, onCurrentChange, what = "Answer", className, ...props }: MessageBranchProps) {
  if (count < 2) return null
  const go = (n: number) => (onCurrentChange(n), announce(`${what} ${n} of ${count}`))
  return (
    <div role="group" aria-label={`${what}s`} data-slot="message-branch" className={cn("inline-flex items-center text-[13px] text-quiet tabular-nums", className)} {...props}>
      <IconButton size="icon-xs" label={`${what} before`} aria-disabled={current <= 1} onClick={() => current > 1 && go(current - 1)}><ChevronLeft className="rtl:rotate-180" /></IconButton>
      <span className="min-w-10 text-center"><span className="sr-only">{what} </span>{current} of {count}</span>
      <IconButton size="icon-xs" label={`Next ${what.toLowerCase()}`} aria-disabled={current >= count} onClick={() => current < count && go(current + 1)}><ChevronRight className="rtl:rotate-180" /></IconButton>
    </div>
  )
}
