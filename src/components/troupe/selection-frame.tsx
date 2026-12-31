import * as React from "react"
import { cn } from "@/lib/utils"

export interface SelectionFrameProps extends React.ComponentProps<"div"> {
  /** Written on the frame's upper edge, like the name of a layer. */
  label?: React.ReactNode
  /** Written under the frame's lower corner, like a dimension: "14.6 m". */
  note?: React.ReactNode
  /** The edge marches, because work is going on inside. */
  live?: boolean
}

/**
 * The selection box every drawing tool has: a hairline and four handles.
 * In this kit it always means the same thing: this is the thing we are talking about.
 */
export function SelectionFrame({ label, note, live, className, children, ...props }: SelectionFrameProps) {
  return (
    <div data-slot="selection-frame" className={cn("relative", live ? "tp-live" : "tp-frame", className)} {...props}>
      {label && <span className="absolute start-0 bottom-full mb-1.5 max-w-full truncate bg-background px-1 py-0.5 text-[13px] leading-none font-medium text-agent-ink">{label}</span>}
      {children}
      {note && <span className="absolute end-0 top-full mt-1.5 max-w-full truncate bg-background px-1 py-0.5 text-[13px] leading-none text-agent-ink tabular-nums">{note}</span>}
    </div>
  )
}
