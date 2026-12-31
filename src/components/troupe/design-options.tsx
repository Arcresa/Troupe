"use client"

import * as React from "react"
import { RadioGroup as R } from "radix-ui"
import { Check, X } from "lucide-react"
import { useAgentScope } from "@/components/troupe/agent-scope"
import { Badge } from "@/components/troupe/badge"
import { focusRing } from "@/components/troupe/button"
import { type Massing, MassingModel } from "@/components/troupe/massing-model"
import { cn } from "@/lib/utils"

export interface DesignOption {
  value: string
  name: string
  massing: Massing
  /** One line on what makes it different. */
  note?: string
  /** What was measured. `meets` says whether it keeps to the brief; leave it out when there is no target. */
  facts: { label: string; value: string; meets?: boolean }[]
  /** The agent's own choice. One at most. */
  recommended?: boolean
}
export interface DesignOptionsProps extends Omit<React.ComponentProps<typeof R.Root>, "aria-label" | "children"> {
  label: string
  /** Two or three compare best. */
  options: DesignOption[]
}

/** Design options side by side, each measured against the brief. The agent suggests, a person chooses. */
export function DesignOptions({ label, options, className, ...props }: DesignOptionsProps) {
  const { agent } = useAgentScope()
  const id = React.useId()
  return (
    <div className="@container min-w-0">
      <R.Root aria-label={label} data-slot="design-options" className={cn("relative grid gap-x-5 gap-y-7 p-1 @lg:grid-cols-2 @3xl:grid-cols-3", className)} {...props}>
        {options.map((o) => (
          <R.Item key={o.value} value={o.value} aria-labelledby={`${id}${o.value}-n`} aria-describedby={`${id}${o.value}-d`} className={cn("group relative grid min-w-0 grid-cols-[8.5rem_minmax(0,1fr)] content-start gap-x-4 gap-y-2 text-start @lg:flex @lg:flex-col @lg:gap-3 text-sm", focusRing, "focus-visible:outline-offset-8")}>
            <span aria-hidden className="row-span-2 block w-full self-start tp-frame [--tp-frame:transparent] [--tp-handle:transparent] group-data-[state=checked]:[--tp-frame:var(--agent-ink)] group-data-[state=checked]:[--tp-handle:var(--background)]">
              <MassingModel massing={o.massing} label="" cells={104} />
            </span>
            <span className="flex w-full flex-wrap items-center gap-2">
              <span id={`${id}${o.value}-n`} className="min-w-0 font-heading text-base font-semibold wrap-anywhere">{o.name}</span>
              {o.recommended && <Badge variant="agent"><span className="truncate">{agent ? `${agent.name}'s pick` : "Suggested"}</span></Badge>}
            </span>
            <span id={`${id}${o.value}-d`} className="grid w-full gap-1.5">
              {o.note && <span className="text-quiet wrap-anywhere">{o.note}</span>}
              {o.facts.map((f) => (
                <span key={f.label} className="flex items-center justify-between gap-3 border-t border-border pt-1.5">
                  <span className="min-w-0 text-quiet wrap-anywhere">{f.label}<span className="sr-only">: </span></span>
                  <span className="flex max-w-[65%] shrink-0 items-center gap-1.5 font-medium [&>svg]:shrink-0 [&>:first-child]:min-w-0">
                    <span className="wrap-anywhere">{f.value}</span>
                    {f.meets !== undefined && (f.meets ? <Check aria-hidden className="size-4 text-success" /> : <X aria-hidden className="size-4 text-alarm" />)}
                    {f.meets !== undefined && <span className="sr-only">{f.meets ? ", meets the brief." : ", misses the brief."}</span>}
                  </span>
                </span>
              ))}
            </span>
          </R.Item>
        ))}
      </R.Root>
    </div>
  )
}
