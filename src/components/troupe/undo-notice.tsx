"use client"

import * as React from "react"
import { Check, Undo2 } from "lucide-react"
import { announce, useAnnounce } from "@/hooks/troupe/use-announce"
import { Button } from "@/components/troupe/button"
import { ProgressRing } from "@/components/troupe/progress-ring"
import { cn } from "@/lib/utils"

export interface UndoNoticeProps extends Omit<React.ComponentProps<"div">, "title"> {
  /** What was done, said as done: "Sent to 3 consultants". */
  title: string
  /** What taking it back means: "Nobody has opened it yet". */
  detail?: string
  /** Seconds in which it can still be taken back. */
  seconds?: number
  /** Takes it back. */
  onUndo: () => void
  /** Called once the time is over. */
  onKept?: () => void
  /** The words on the button. */
  undoLabel?: string
}
/** Something is done, and can still be taken back. The time stands still while somebody is looking at it. */
export function UndoNotice({ title, detail, seconds = 10, onUndo, onKept, undoLabel = "Take it back", className, ...props }: UndoNoticeProps) {
  useAnnounce()
  const [left, setLeft] = React.useState(seconds)
  const [end, setEnd] = React.useState<"back" | "kept" | null>(null)
  const [still, setStill] = React.useState(false)
  const tell = React.useRef(onKept)
  tell.current = onKept
  React.useEffect(() => announce(`${title}. ${undoLabel} within ${seconds} seconds`), [title, undoLabel, seconds])
  React.useEffect(() => {
    if (still || end) return
    if (left <= 0) return setEnd("kept"), tell.current?.()
    const t = setTimeout(() => setLeft((n) => n - 1), 1000)
    return () => clearTimeout(t)
  }, [left, still, end])
  return (
    <div
      data-slot="undo-notice" data-end={end ?? undefined}
      className={cn("wrap-anywhere flex min-h-16 min-w-0 items-center gap-3.5 rounded-lg border border-border bg-card px-4 py-3 text-sm text-card-foreground", end === "back" && "border-dashed border-input", className)}
      onPointerEnter={() => setStill(true)} onPointerLeave={() => setStill(false)} onFocus={() => setStill(true)} onBlur={() => setStill(false)} {...props}
    >
      <span aria-hidden className="grid size-9 shrink-0 place-items-center">
        {end ? <span key={end} className="tp-land grid size-7 place-items-center bg-foreground text-background">{end === "kept" ? <Check className="size-4" /> : <Undo2 className="size-4" />}</span> : <ProgressRing label="" value={left} max={seconds} size={36} dots={12}><span className="text-[13px] font-medium tabular-nums">{left}</span></ProgressRing>}
      </span>
      <span className="grid min-w-0 flex-1 gap-0.5"><span className={cn("font-medium", end === "back" && "text-quiet line-through")}>{title}</span>{end !== "kept" && detail && <span className="text-[13px] text-quiet">{end === "back" ? "Taken back" : detail}</span>}</span>
      {!end && <Button variant="outline" size="sm" onClick={() => (setEnd("back"), announce("Taken back"), onUndo())}>{undoLabel}</Button>}
    </div>
  )
}
