import * as React from "react"
import type { Mentionable } from "@/components/troupe/mention-input"
import { AgentScope } from "@/components/troupe/agent-scope"
import { cn } from "@/lib/utils"

export interface PresentPerson extends Mentionable {
  /** Where their pointer is, in percent from the left and the top. */
  at: [x: number, y: number]
  /** What they are doing, for an agent: "Measuring". */
  doing?: string
}
export interface PresenceProps extends React.ComponentProps<"div"> {
  people: PresentPerson[]
}
/** Shows who else is looking at the same thing, and where. People have arrows, agents have the crosshair of a drawing tool. */
export function Presence({ people, className, children, ...props }: PresenceProps) {
  return (
    <div data-slot="presence" className={cn("relative", className)} {...props}>
      {children}
      <p className="sr-only">{people.length ? `Also here: ${people.map((p) => p.name + (p.doing ? `, ${p.doing.toLowerCase()}` : "")).join("; ")}` : "Nobody else is here"}</p>
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        {people.map((p) => {
          const mark = (
            <span className="absolute top-0 left-0 size-0 transition-[left,top] duration-700 ease-(--tp-out) motion-reduce:transition-none" style={{ left: `${p.at[0]}%`, top: `${p.at[1]}%` }}>
              {p.agent
                ? <svg width="25" height="25" viewBox="0 0 25 25" className="absolute -top-3 -left-3 text-agent-ink"><path d="M12.5 0v9M12.5 16v9M0 12.5h9M16 12.5h9M10 10h5v5h-5z" stroke="var(--background)" strokeWidth="5" /><path d="M12.5 0v9M12.5 16v9M0 12.5h9M16 12.5h9" stroke="currentColor" strokeWidth="1.8" /><path d="M10 10h5v5h-5z" fill="currentColor" /></svg>
                : <svg width="18" height="20" viewBox="0 0 18 20" className="absolute top-0 left-0 text-foreground"><path d="M1 1l5 16 3.4-6.6L16.5 8z" fill="currentColor" stroke="var(--background)" strokeWidth="1.5" strokeLinejoin="round" /></svg>}
              <span className={cn("absolute top-4 flex w-max max-w-48 flex-col px-2 py-1 text-[13px] leading-tight font-medium", p.at[0] > 66 ? "right-3.5" : "left-3.5", p.agent ? "bg-agent-solid text-agent-on-solid" : "bg-primary text-primary-foreground")}>{p.name}{p.doing && <span className="font-normal opacity-85">{p.doing}</span>}</span>
            </span>
          )
          return p.agent ? <AgentScope key={p.id} agent={p.agent} asChild>{mark}</AgentScope> : <React.Fragment key={p.id}>{mark}</React.Fragment>
        })}
      </div>
    </div>
  )
}
