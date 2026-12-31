"use client"

import * as React from "react"
import { ArrowDown } from "lucide-react"
import { useStickToBottom } from "@/hooks/troupe/use-stick-to-bottom"
import { useAnnounce } from "@/hooks/troupe/use-announce"
import { Arrivals } from "@/components/troupe/arrivals"
import { Button } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

export interface ConversationProps extends React.ComponentProps<"div"> {
  label?: string
  /** Pass the chat status and the start, end and failure of each reply are announced. */
  status?: "submitted" | "streaming" | "ready" | "error"
  agentName?: string
}

/**
 * The scrolling history. It is a log with announcements turned off: a live log would
 * read a streaming reply in fragments. Status goes through useAnnounce instead.
 */
export function Conversation({ label = "Conversation", status, agentName = "The agent", className, children, ...props }: ConversationProps) {
  const { scroller, content, atBottom, toBottom } = useStickToBottom<HTMLDivElement>()
  const announce = useAnnounce()
  // Starts at "ready", so the first message is announced even though the history mounts with it.
  const before = React.useRef<ConversationProps["status"]>("ready")
  React.useEffect(() => {
    const was = before.current
    before.current = status
    if (!status || was === status) return
    if (status === "submitted") announce(`Message sent. ${agentName} is replying`)
    if (status === "ready" && (was === "streaming" || was === "submitted")) announce(`${agentName} has replied`)
    if (status === "error") announce(`${agentName} could not reply`)
  }, [status, agentName, announce])

  return (
    <div data-slot="conversation" className={cn("relative flex min-h-0 flex-1 flex-col", className)} {...props}>
      <div ref={scroller} role="log" aria-live="off" aria-label={label} tabIndex={0} className="min-h-0 flex-1 overflow-y-auto outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">
        <div ref={content} className="mx-auto grid w-full max-w-3xl grid-cols-[minmax(0,1fr)] gap-7 px-4 py-6"><Arrivals>{children}</Arrivals></div>
      </div>
      {!atBottom && (
        <Button variant="outline" size="sm" onClick={() => toBottom()} className="tp-arrive absolute bottom-3 left-1/2 -translate-x-1/2 border-transparent shadow-float">
          <ArrowDown /> Latest
        </Button>
      )}
    </div>
  )
}
