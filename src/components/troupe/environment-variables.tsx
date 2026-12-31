"use client"

import * as React from "react"
import { Check, Copy, Eye, EyeOff } from "lucide-react"
import { useCopy } from "@/hooks/troupe/use-copy"
import { IconButton } from "@/components/troupe/icon-button"
import { Badge } from "@/components/troupe/badge"
import { Swap } from "@/components/troupe/swap"
import { cn } from "@/lib/utils"

export interface EnvVariable {
  name: string
  /** Leave out what the browser must not see. */
  value?: string
  required?: boolean
  note?: string
}
/** What a project needs to be told before it runs. Values stay covered until someone uncovers one, and copying works without showing it. */
export function EnvironmentVariables({ items, title = "Environment variables", className, ...props }: Omit<React.ComponentProps<"section">, "title"> & { items: EnvVariable[]; title?: string }) {
  const id = React.useId()
  const missing = items.filter((i) => i.required && !i.value).length
  return (
    <section aria-labelledby={id} data-slot="environment-variables" className={cn("min-w-0 rounded-lg border border-border bg-card text-sm text-card-foreground", className)} {...props}>
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"><h3 id={id} className="font-medium">{title}</h3>{missing > 0 && <Badge variant="warning">{missing} missing</Badge>}</div>
      <ul role="list" className="divide-y divide-border border-t border-border">{items.map((i) => <Row key={i.name} item={i} />)}</ul>
    </section>
  )
}
function Row({ item }: { item: EnvVariable }) {
  const [shown, show] = React.useState(false)
  const { copied, copy } = useCopy(`Copied ${item.name}`)
  return (
    <li className="flex min-h-12 flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2">
      <span className="grid min-w-0 flex-[1_1_12rem]"><code className="font-mono text-[13px] font-medium wrap-anywhere">{item.name}</code>{item.note && <span className="text-[13px] text-quiet">{item.note}</span>}</span>
      {item.value === undefined || item.value === "" ? <span className={cn("text-[13px]", item.required ? "text-warning" : "text-quiet")}>{item.required ? "Not set, and needed" : "Not set"}</span> : (
        <span className="flex min-w-0 items-center gap-0.5">
          {shown ? <code className="min-w-0 font-mono text-[13px] wrap-anywhere">{item.value}</code> : <span className="font-mono text-[13px] text-quiet"><span className="sr-only">Covered</span><span aria-hidden className="tp-dots inline-block h-3 w-24 align-middle" /></span>}
          <IconButton label={shown ? `Cover ${item.name}` : `Show ${item.name}`} onClick={() => show(!shown)}><Swap on={shown}>{[<Eye key="a" />, <EyeOff key="b" />]}</Swap></IconButton>
          <IconButton label={copied ? "Copied" : `Copy ${item.name}`} onClick={() => copy(item.value!)}><Swap on={copied}>{[<Copy key="a" />, <Check key="b" />]}</Swap></IconButton>
        </span>
      )}
    </li>
  )
}
