"use client"

import * as React from "react"
import { ScrollRegion } from "@/components/troupe/scroll-region"
import { StateMark } from "@/components/troupe/state-mark"
import { cn } from "@/lib/utils"

export interface TerminalProps extends Omit<React.ComponentProps<"figure">, "children"> {
  command: string
  output?: string
  /** Leave out while it runs. */
  exitCode?: number
}

export function Terminal({ command, output = "", exitCode, className, ...props }: TerminalProps) {
  const running = exitCode === undefined
  return (
    <figure data-slot="terminal" dir="ltr" className={cn("dark min-w-0 overflow-hidden rounded-xl bg-background text-start text-foreground inset-ring inset-ring-border", running && "tp-live", className)} {...props}>
      <figcaption className="flex items-center gap-2.5 px-4 py-2.5 text-[13px]">
        <StateMark state={running ? "working" : exitCode === 0 ? "done" : "error"} className={running ? "text-foreground" : undefined} />
        <code className="min-w-0 flex-1 truncate font-mono">{command}</code>
        <span className="shrink-0 text-quiet">{running ? "Running" : exitCode === 0 ? "Finished" : `Failed, exit code ${exitCode}`}</span>
      </figcaption>
      {output && (
        <ScrollRegion label={`Output of ${command}`} className="max-h-64 rounded-t-none border-t border-border">
          <pre className="w-max min-w-full p-3 font-mono text-[13px] leading-relaxed">{output}</pre>
        </ScrollRegion>
      )}
    </figure>
  )
}
