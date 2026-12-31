"use client"

import * as React from "react"
import { Button } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

export interface StackTraceProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** The error as it was thrown, message first. */
  trace: string
  /** Opens a file at a line. */
  onOpen?: (file: string, line: number) => void
}

const FRAME = /^\s*at\s+(?:(.+?)\s+\()?(.+?):(\d+)(?::\d+)?\)?$/

/** An error and where it came from. Frames from other people's packages are folded away. */
export function StackTrace({ trace, onOpen, className, ...props }: StackTraceProps) {
  const lines = trace.trim().split("\n")
  const start = lines.findIndex((l) => FRAME.test(l))
  const message = (start < 0 ? lines : lines.slice(0, start)).join("\n")
  const frames = (start < 0 ? [] : lines.slice(start)).flatMap((l) => {
    const m = l.match(FRAME)
    return m ? [{ fn: m[1] ?? "(anonymous)", file: m[2], line: Number(m[3]), foreign: /node_modules|^node:|<anonymous>/.test(m[2]) }] : []
  })
  const [all, setAll] = React.useState(false)
  const own = frames.filter((f) => !f.foreign)
  const shown = all || !own.length ? frames : own
  return (
    <div dir="ltr" data-slot="stack-trace" className={cn("wrap-anywhere grid min-w-0 gap-2 text-start font-mono text-[13px]", className)} {...props}>
      <p className="wrap-anywhere whitespace-pre-wrap text-alarm">{message}</p>
      {shown.length > 0 && (
        <ol role="list" className="grid gap-1">
          {shown.map((f, i) => <li key={i} className={cn("break-all", f.foreign && "text-quiet")}>{f.fn} <span className="text-quiet">in</span> {onOpen && !f.foreign ? <Button variant="bare" onClick={() => onOpen(f.file, f.line)} className="min-h-6 underline underline-offset-3 focus-visible:outline-2 focus-visible:outline-ring">{f.file}:{f.line}</Button> : <span>{f.file}:{f.line}</span>}</li>)}
        </ol>
      )}
      {own.length > 0 && own.length < frames.length && <Button size="sm" variant="ghost" onClick={() => setAll(!all)} className="w-fit font-sans">{all ? "Hide other packages" : `Show ${frames.length - own.length} more from other packages`}</Button>}
    </div>
  )
}
