"use client"

import * as React from "react"
import { Check, X } from "lucide-react"
import { announce } from "@/hooks/troupe/use-announce"
import { Button } from "@/components/troupe/button"
import { ScrollRegion } from "@/components/troupe/scroll-region"
import { cn } from "@/lib/utils"

export interface DiffProps extends Omit<React.ComponentProps<"figure">, "children"> {
  file: string
  /** Unified diff body: lines that start with "+", "-", " " or "@@". */
  patch: string
  decision?: "kept" | "undone" | null
  onDecide?: (decision: "kept" | "undone") => void
}

/** A change to a file. The sign carries the meaning; the colour repeats it. */
export function Diff({ file, patch, decision, onDecide, className, ...props }: DiffProps) {
  const lines = patch.replace(/\n$/, "").split("\n")
  const added = lines.filter((l) => l.startsWith("+")).length
  const removed = lines.filter((l) => l.startsWith("-")).length
  const decide = (d: "kept" | "undone") => (onDecide?.(d), announce(`Changes to ${file} ${d}`))
  return (
    <figure data-slot="diff" dir="ltr" className={cn("min-w-0 overflow-hidden rounded-xl bg-muted p-1 text-start", className)} {...props}>
      <figcaption className="flex min-h-10 flex-wrap items-center gap-x-3 gap-y-1 py-1 ps-3 pe-1 text-[13px]">
        <span className="min-w-0 flex-1 truncate font-medium">{file}</span>
        <span className="tabular-nums"><span className="text-success">+{added}<span className="sr-only"> added,</span></span> <span className="text-alarm">−{removed}<span className="sr-only"> removed</span></span></span>
        {decision ? <span className="pe-2 font-medium text-quiet">{decision === "kept" ? "Kept" : "Undone"}</span> : onDecide && (
          <span className="flex gap-1">
            <Button size="sm" variant="ghost" onClick={() => decide("undone")}><X /> Undo</Button>
            <Button size="sm" variant="secondary" onClick={() => decide("kept")}><Check /> Keep</Button>
          </span>
        )}
      </figcaption>
      <ScrollRegion label={`Changes to ${file}`} className={cn("max-h-80 rounded-lg border border-border bg-card", decision === "undone" && "tp-dim")}>
        <pre className="w-max min-w-full py-2 font-mono [font-variant-ligatures:none] text-[13px] leading-relaxed">
          {lines.map((l, i) => {
            const kind = l[0]
            if (l.startsWith("@@")) return <div key={i} className="px-3 text-quiet">{l}</div>
            return (
              <div key={i} className={cn("grid grid-cols-[1.75rem_1fr] pe-3", kind === "+" && "bg-success/12", kind === "-" && "bg-destructive/10")}>
                <span aria-hidden className={cn("text-center font-semibold select-none", kind === "+" ? "text-success" : "text-alarm")}>{kind === "+" ? "+" : kind === "-" ? "−" : ""}</span>
                <span>{(kind === "+" || kind === "-") && <span className="sr-only">{kind === "+" ? "added: " : "removed: "}</span>}{l.slice(1) || " "}</span>
              </div>
            )
          })}
        </pre>
      </ScrollRegion>
    </figure>
  )
}
