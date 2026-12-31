"use client"

import * as React from "react"
import { Check, Copy, RotateCcw, ThumbsDown, ThumbsUp } from "lucide-react"
import { useCopy } from "@/hooks/troupe/use-copy"
import { IconButton } from "@/components/troupe/icon-button"
import { Swap } from "@/components/troupe/swap"
import { cn } from "@/lib/utils"

export interface MessageActionsProps extends React.ComponentProps<"div"> {
  /** Plain text to put on the clipboard. */
  text?: string
  onRetry?: () => void
  feedback?: "good" | "bad" | null
  onFeedback?: (value: "good" | "bad" | null) => void
}

export function MessageActions({ text, onRetry, feedback = null, onFeedback, className, children, ...props }: MessageActionsProps) {
  const { copied, copy } = useCopy("Reply copied")
  return (
    <div role="group" aria-label="Message actions" data-slot="message-actions" className={cn("-ms-2 flex flex-wrap items-center gap-0.5 text-quiet", className)} {...props}>
      {text && <IconButton label={copied ? "Copied" : "Copy reply"} onClick={() => copy(text)}><Swap on={copied}>{[<Copy key="a" />, <Check key="b" />]}</Swap></IconButton>}
      {onRetry && <IconButton label="Try again" onClick={onRetry}><RotateCcw /></IconButton>}
      {onFeedback && (
        <>
          <IconButton label="Good reply" aria-pressed={feedback === "good"} onClick={() => onFeedback(feedback === "good" ? null : "good")} className="aria-pressed:text-foreground aria-pressed:[&_svg]:fill-current"><ThumbsUp key={feedback === "good" ? "on" : "off"} className={feedback === "good" ? "tp-land" : undefined} /></IconButton>
          <IconButton label="Bad reply" aria-pressed={feedback === "bad"} onClick={() => onFeedback(feedback === "bad" ? null : "bad")} className="aria-pressed:text-foreground aria-pressed:[&_svg]:fill-current"><ThumbsDown key={feedback === "bad" ? "on" : "off"} className={feedback === "bad" ? "tp-land" : undefined} /></IconButton>
        </>
      )}
      {children}
    </div>
  )
}
