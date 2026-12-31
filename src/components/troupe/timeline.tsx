import * as React from "react"
import type { AgentState } from "@/lib/troupe/agent"
import { StateMark } from "@/components/troupe/state-mark"
import { cn } from "@/lib/utils"

export interface TimelineItem {
  id: string
  title: string
  /** When it was or will be, in words: "14 March". */
  when: string
  detail?: React.ReactNode
  /** Where it stands. Without one it is a plain mark. */
  state?: AgentState
}
export interface TimelineProps extends Omit<React.ComponentProps<"ol">, "children"> {
  /** Names the list. */
  label: string
  /** From the first to the last. */
  items: TimelineItem[]
  /** Downwards, or from left to right where there is room for it. */
  orientation?: "vertical" | "horizontal"
  /** Puts the dates in a column of their own. */
  dates?: "beside" | "above"
}

/** What happened and what comes next, in order. The line is solid up to where things stand now, and dashed after it. */
export function Timeline({ label, items, orientation = "vertical", dates = "beside", className, ...props }: TimelineProps) {
  const across = orientation === "horizontal"
  const last = items.map((i) => !!i.state && i.state !== "idle" && i.state !== "offline").lastIndexOf(true)
  return (
    <div className={cn("@container min-w-0", className)}>
      <ol aria-label={label} data-slot="timeline" className={cn("grid text-sm", across && "@2xl:auto-cols-fr @2xl:grid-flow-col")} {...props}>
        {items.map((item, i) => {
          const solid = last < 0 || i < last
          const end = i === items.length - 1
          return (
            <li key={item.id} aria-current={item.state === "working" ? "step" : undefined} className={cn("tp-cascade grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-3.5", dates === "beside" && !across && "@md:grid-cols-[7rem_1.25rem_minmax(0,1fr)]", across && "@2xl:grid-cols-1 @2xl:content-start @2xl:pe-6")} style={{ "--i": i } as React.CSSProperties}>
              {dates === "beside" && !across && <span className="hidden pt-px text-end text-quiet tabular-nums @md:block">{item.when}</span>}
              <span aria-hidden className={cn("relative flex justify-center pt-1", across && "@2xl:justify-start @2xl:pt-0 @2xl:pb-3")}>
                {!end && <span className={cn("absolute top-6 bottom-0 w-px", solid ? "bg-foreground" : "[background:repeating-linear-gradient(var(--input)_0_4px,transparent_4px_8px)]", across && cn("@2xl:start-6 @2xl:-end-4 @2xl:top-1.5 @2xl:bottom-auto @2xl:h-px @2xl:w-auto", !solid && "@2xl:[background:repeating-linear-gradient(90deg,var(--input)_0_4px,transparent_4px_8px)]"))} />}
                {item.state ? <StateMark state={item.state} className="size-3.5" /> : <span className="mt-0.5 size-2.5 bg-foreground" />}
              </span>
              <div className={cn("min-w-0", end ? "pb-0" : "pb-7", across && "@2xl:pb-0")}>
                <p className="font-medium text-pretty">{item.title}</p>
                <p className={cn("text-quiet tabular-nums", dates === "beside" && !across && "@md:sr-only")}>{item.when}</p>
                {item.detail && <div className="mt-1 max-w-prose text-pretty text-muted-foreground">{item.detail}</div>}
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
