"use client"

import * as React from "react"
import { ArrowLeft, ArrowRight, ExternalLink, Monitor, RotateCw, Smartphone, Tablet } from "lucide-react"
import { Disclosure, DisclosureContent, DisclosureTrigger } from "@/components/troupe/disclosure"
import { IconButton } from "@/components/troupe/icon-button"
import { InputGroup, InputGroupInput } from "@/components/troupe/input-group"
import { Segmented } from "@/components/troupe/segmented"
import { Shimmer } from "@/components/troupe/shimmer"
import { cn } from "@/lib/utils"

export interface WebPreviewProps extends Omit<React.ComponentProps<"section">, "children" | "onError"> {
  /** Names the page. */
  title: string
  url?: string
  /** The page itself as text, when it has no address yet. */
  html?: string
  /** Lines the page wrote to its console. */
  logs?: { level: "log" | "warn" | "error"; text: string }[]
  /** What the page may do. Scripts only, unless you say more. */
  sandbox?: string
  height?: number
}
const WIDE = { phone: 375, tablet: 768, wide: undefined } as const
/** The page an agent is building, running apart from yours, at the width of a phone, a tablet or a desk. */
export function WebPreview({ title, url = "", html, logs = [], sandbox = "allow-scripts", height = 420, className, ...props }: WebPreviewProps) {
  const [past, setPast] = React.useState([url])
  const [at, setAt] = React.useState(0)
  const [text, setText] = React.useState(url)
  const [size, setSize] = React.useState<keyof typeof WIDE>("wide")
  const [take, setTake] = React.useState(0)
  const [loading, setLoading] = React.useState(true)
  const now = past[at] ?? ""
  const visit = (n: number, list = past) => (setPast(list), setAt(n), setText(list[n]), setLoading(true))
  const go = () => {
    const to = /^https?:\/\//i.test(text) ? text : `https://${text}`
    if (URL.canParse(to)) visit(at + 1, [...past.slice(0, at + 1), to])
  }
  const bad = logs.filter((l) => l.level === "error").length
  return (
    <section aria-label={title} data-slot="web-preview" className={cn("flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-muted", className)} {...props}>
      <div className="flex flex-wrap items-center gap-1 p-2">
        <IconButton label="Back" disabled={at === 0} onClick={() => visit(at - 1)}><ArrowLeft className="rtl:rotate-180" /></IconButton>
        <IconButton label="Forward" disabled={at >= past.length - 1} onClick={() => visit(at + 1)}><ArrowRight className="rtl:rotate-180" /></IconButton>
        <IconButton label="Load again" onClick={() => (setTake(take + 1), setLoading(true))}><RotateCw key={take} className={take ? "tp-land" : undefined} /></IconButton>
        <form className="min-w-0 flex-[1_1_10rem]" onSubmit={(e) => (e.preventDefault(), go())}><InputGroup className="min-h-8"><InputGroupInput aria-label="Address" value={text} readOnly={html !== undefined} placeholder={html !== undefined ? "Not online yet" : "https://"} onChange={(e) => setText(e.target.value)} className="min-h-7 text-[13px]" />{loading && <Shimmer className="shrink-0 text-[13px] text-quiet">Loading</Shimmer>}</InputGroup></form>
        <Segmented label="Width" value={size} onValueChange={(v) => setSize(v as keyof typeof WIDE)} options={[{ value: "phone", label: "Phone", icon: <Smartphone /> }, { value: "tablet", label: "Tablet", icon: <Tablet /> }, { value: "wide", label: "Wide", icon: <Monitor /> }]} className="max-md:hidden [&>button]:px-2.5 [&>button]:text-[13px]" />
        {now && html === undefined && <IconButton label="Open in a new tab" onClick={() => window.open(now, "_blank", "noopener")}><ExternalLink /></IconButton>}
      </div>
      <div className="flex justify-center overflow-x-auto border-t border-border" style={{ height }}>
        <iframe key={`${now}${take}`} title={title} src={html === undefined ? now || undefined : undefined} srcDoc={html} sandbox={sandbox} onLoad={() => setLoading(false)} className="h-full shrink-0 bg-white transition-[width] duration-300 ease-(--tp-out) motion-reduce:transition-none" style={{ width: WIDE[size] ?? "100%" }} />
      </div>
      {logs.length > 0 && (
        <Disclosure className="border-t border-border bg-background">
          <DisclosureTrigger className="px-4 py-2.5"><span>Console</span><span className={bad ? "text-alarm" : "text-quiet"}>{bad ? `${bad} ${bad === 1 ? "problem" : "problems"}` : `${logs.length} ${logs.length === 1 ? "line" : "lines"}`}</span></DisclosureTrigger>
          <DisclosureContent><ol role="list" dir="ltr" className="grid gap-1 px-4 pb-3 text-start font-mono text-[13px]">{logs.map((l, i) => <li key={i} className={cn("wrap-anywhere", l.level === "error" ? "text-alarm" : l.level === "warn" ? "text-warning" : "text-quiet")}><span className="sr-only">{l.level}: </span>{l.text}</li>)}</ol></DisclosureContent>
        </Disclosure>
      )}
    </section>
  )
}
