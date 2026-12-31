"use client"

import * as React from "react"
import { Check, Copy } from "lucide-react"
import { useCopy } from "@/hooks/troupe/use-copy"
import { IconButton } from "@/components/troupe/icon-button"
import { Segmented } from "@/components/troupe/segmented"
import { Swap } from "@/components/troupe/swap"
import { cn } from "@/lib/utils"

export interface SnippetProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** One line, or the same line for several programs: `{ npm: "npm i …", pnpm: "pnpm add …" }`. */
  command: string | Record<string, string>
  label?: string
}
/** One line to copy: a command, an address, a key. For more than a line, use CodeBlock. */
export function Snippet({ command, label = "Command", className, ...props }: SnippetProps) {
  const kinds = typeof command === "string" ? null : Object.keys(command)
  const [kind, setKind] = React.useState(kinds?.[0] ?? "")
  const text = typeof command === "string" ? command : (command[kind] ?? "")
  const { copied, copy } = useCopy(`Copied ${label.toLowerCase()}`)
  return (
    <div data-slot="snippet" className={cn("grid min-w-0 gap-1.5", className)} {...props}>
      {kinds && <Segmented label={`${label} for`} value={kind} onValueChange={setKind} options={kinds.map((k) => ({ value: k, label: k }))} className="w-fit" />}
      <div dir="ltr" className="flex min-h-10 min-w-0 items-center gap-2 rounded-lg border border-border bg-muted ps-3.5 pe-1 text-start">
        <code tabIndex={0} role="group" aria-label={label} className="min-w-0 flex-1 overflow-x-auto py-2 font-mono text-[13px] whitespace-nowrap outline-ring [scrollbar-width:none] focus-visible:outline-2">{text}</code>
        <IconButton label={copied ? "Copied" : `Copy ${label.toLowerCase()}`} onClick={() => copy(text)}><Swap on={copied}>{[<Copy key="a" />, <Check key="b" />]}</Swap></IconButton>
      </div>
    </div>
  )
}
