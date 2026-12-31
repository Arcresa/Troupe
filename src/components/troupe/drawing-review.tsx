"use client"

import * as React from "react"
import { Check, X } from "lucide-react"
import { announce, useAnnounce } from "@/hooks/troupe/use-announce"
import { Button, focusRing } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

export interface Redline {
  id: string
  /** Where it sits on the sheet, in percent: from the left, from the top, width, height. */
  at: [x: number, y: number, width: number, height: number]
  title: string
  note?: React.ReactNode
  decision?: "accepted" | "dismissed" | null
}
export interface DrawingReviewProps extends React.ComponentProps<"section"> {
  /** The sheet's name: "A-201 Ground floor". */
  sheet: string
  /** The drawing: an SVG, an image or your own viewer. Give it its own text alternative. */
  drawing: React.ReactNode
  /** The remarks, in the order they should be read. */
  redlines: Redline[]
  /** Called with null when a remark is opened again. */
  onDecide: (id: string, decision: "accepted" | "dismissed" | null) => void
}

/** An agent's remarks on a drawing. Each one is a frame on the sheet and a line in the list, and both lead to each other. */
export function DrawingReview({ sheet, drawing, redlines, onDecide, className, ...props }: DrawingReviewProps) {
  useAnnounce()
  const id = React.useId()
  const [open, setOpen] = React.useState(redlines[0]?.id)
  const rows = React.useRef(new Map<string, HTMLElement>())
  const left = redlines.filter((r) => !r.decision).length
  const decide = (r: Redline, decision: "accepted" | "dismissed" | null) => {
    onDecide(r.id, decision)
    announce(decision ? `${r.title}: ${decision}` : `${r.title}: open again`)
    // The buttons that were pressed are gone, so the row takes over.
    requestAnimationFrame(() => rows.current.get(r.id)?.querySelector<HTMLElement>("button")?.focus())
  }
  return (
    <section aria-labelledby={id} data-slot="drawing-review" className={cn("@container min-w-0", className)} {...props}>
      <div className="grid min-w-0 gap-6 @3xl:grid-cols-[minmax(0,3fr)_minmax(16rem,2fr)]">
        <div className="min-w-0">
          <div className="relative border border-border bg-white text-[#0e0e0d] [--background:#fff]">
            {drawing}
            {redlines.map((r, i) => (
              <Button variant="bare"
                key={r.id}
                type="button"
                aria-label={`Remark ${i + 1}: ${r.title}`}
                aria-current={open === r.id || undefined}
                onClick={() => (setOpen(r.id), rows.current.get(r.id)?.scrollIntoView({ block: "nearest" }))}
                style={{ left: `${r.at[0]}%`, top: `${r.at[1]}%`, width: `${r.at[2]}%`, height: `${r.at[3]}%`, "--tp-frame": r.decision ? "#6b6b66" : "#c8391a" } as React.CSSProperties}
                className={cn("absolute min-h-6 min-w-6", open === r.id ? "tp-frame absolute" : "border border-(--tp-frame)", r.decision && open !== r.id && "border-dashed", focusRing, "focus-visible:outline-[#0e0e0d]")}
              >
                <span aria-hidden className="absolute -top-px -left-px grid h-5 min-w-5 place-items-center bg-(--tp-frame) px-1 text-xs font-semibold text-white">{r.decision === "accepted" ? <Check className="size-3.5" /> : r.decision === "dismissed" ? <X className="size-3.5" /> : i + 1}</span>
              </Button>
            ))}
          </div>
        </div>
        <div className="grid min-w-0 content-start gap-3">
          <div>
            <h3 id={id} className="text-base font-semibold">{sheet}</h3>
            <p className="text-sm text-quiet">{left ? `${left} of ${redlines.length} remarks open` : "Every remark is answered"}</p>
          </div>
          <ol role="list" className="grid border-t border-border">
            {redlines.map((r, i) => (
              <li key={r.id} ref={(el) => void (el ? rows.current.set(r.id, el) : rows.current.delete(r.id))} className="grid gap-2 border-b border-border py-3 text-sm">
                <Button variant="bare" aria-expanded={open === r.id} onClick={() => setOpen(r.id)} className={cn("flex min-h-6 items-start gap-2.5 text-start font-medium", focusRing)}>
                  <span aria-hidden className={cn("grid h-5 min-w-5 place-items-center text-xs font-semibold text-white", r.decision ? "bg-[#6b6b66]" : "bg-[#c8391a]")}>{i + 1}</span>
                  <span className={cn("min-w-0 flex-1", r.decision === "dismissed" && "text-quiet line-through")}>{r.title}</span>
                  {r.decision && <span className="text-quiet">{r.decision === "accepted" ? "Accepted" : "Dismissed"}</span>}
                </Button>
                {open === r.id && (
                  <div className="grid gap-3 ps-7.5">
                    {r.note && <div className="text-quiet">{r.note}</div>}
                    <div className="flex flex-wrap gap-2">
                      {r.decision ? (
                        <Button size="sm" variant="outline" onClick={() => decide(r, null)}>Open again</Button>
                      ) : (
                        <>
                          <Button size="sm" onClick={() => decide(r, "accepted")}>Accept</Button>
                          <Button size="sm" variant="outline" onClick={() => decide(r, "dismissed")}>Dismiss</Button>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
