"use client"

import * as React from "react"
import { Check, Copy } from "lucide-react"
import { useCopy } from "@/hooks/troupe/use-copy"
import { Avatar } from "@/components/troupe/avatar"
import { Disclosure, DisclosureContent, DisclosureTrigger } from "@/components/troupe/disclosure"
import { IconButton } from "@/components/troupe/icon-button"
import { Swap } from "@/components/troupe/swap"
import { cn } from "@/lib/utils"

export interface CommitProps extends Omit<React.ComponentProps<"article">, "children"> {
  hash: string
  message: string
  author: string
  /** At the start, in place of the person's initials: an AgentAvatar, for one. */
  picture?: React.ReactNode
  /** As people say it: "2 hours ago". */
  when: string
  files?: { path: string; added?: number; removed?: number; kind?: "added" | "changed" | "removed" | "renamed" }[]
}
const LETTER = { added: ["A", "text-success"], changed: ["M", "text-warning"], removed: ["D", "text-alarm"], renamed: ["R", "text-quiet"] } as const
/** One saved step in a project's history: what changed, by whom, and in which files. */
export function Commit({ hash, message, author, picture, when, files = [], className, ...props }: CommitProps) {
  const { copied, copy } = useCopy(`Copied ${hash}`)
  const [plus, minus] = [files.reduce((n, f) => n + (f.added ?? 0), 0), files.reduce((n, f) => n + (f.removed ?? 0), 0)]
  return (
    <article data-slot="commit" className={cn("min-w-0 rounded-lg border border-border bg-card text-sm text-card-foreground", className)} {...props}>
      <div className="flex items-start gap-3 p-3.5">
        {picture ?? <Avatar name={author} size={32} decorative />}
        <div className="grid min-w-0 flex-1 gap-0.5"><h3 className="font-medium wrap-anywhere">{message}</h3><p className="text-[13px] text-quiet">{author}, {when}</p></div>
        <span className="flex shrink-0 items-center"><code className="font-mono text-[13px] text-quiet">{hash.slice(0, 7)}</code><IconButton label={copied ? "Copied" : `Copy ${hash.slice(0, 7)}`} onClick={() => copy(hash)}><Swap on={copied}>{[<Copy key="a" />, <Check key="b" />]}</Swap></IconButton></span>
      </div>
      {files.length > 0 && (
        <Disclosure className="border-t border-border">
          <DisclosureTrigger className="px-3.5 py-2.5"><span>{files.length} {files.length === 1 ? "file" : "files"}</span><span className="tabular-nums"><span className="text-success">+{plus}</span> <span className="text-alarm">−{minus}</span></span></DisclosureTrigger>
          <DisclosureContent><ul role="list" dir="ltr" className="grid gap-1 px-3.5 pb-3 text-start">{files.map((f) => { const [l, tint] = LETTER[f.kind ?? "changed"]; return <li key={f.path} className="flex items-baseline gap-2.5 font-mono text-[13px]"><span className={cn("font-semibold", tint)}><span aria-hidden>{l}</span><span className="sr-only">{f.kind ?? "changed"}: </span></span><span className="min-w-0 flex-1 wrap-anywhere">{f.path}</span><span className="shrink-0 text-quiet tabular-nums">{f.added ? `+${f.added}` : ""} {f.removed ? `−${f.removed}` : ""}</span></li> })}</ul></DisclosureContent>
        </Disclosure>
      )}
    </article>
  )
}
