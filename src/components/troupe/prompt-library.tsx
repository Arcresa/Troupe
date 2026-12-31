"use client"

import * as React from "react"
import { Search } from "lucide-react"
import { Button } from "@/components/troupe/button"
import { Field } from "@/components/troupe/field"
import { Input } from "@/components/troupe/input"
import { InputGroup, InputGroupInput, InputGroupText } from "@/components/troupe/input-group"
import { ScrollArea } from "@/components/troupe/scroll-area"
import { cn } from "@/lib/utils"
import { focusRing } from "@/components/troupe/button"

export interface SavedPrompt {
  id: string
  title: string
  /** Words in curly brackets are asked for: "Check {sheet} for {what}". */
  text: string
  /** What it belongs to. Also a way to narrow the list. */
  topic?: string
  /** Suggestions for the words in brackets. */
  examples?: Record<string, string>
}
export interface PromptLibraryProps extends Omit<React.ComponentProps<"section">, "onSelect"> {
  /** Names the list. */
  label: string
  /** In the order of the list. Topics are taken from them. */
  prompts: SavedPrompt[]
  /** Called with the finished words. */
  onUse: (text: string, prompt: SavedPrompt) => void
  /** Words on the button that uses it. */
  action?: string
  /** The one that is open at first. */
  defaultValue?: string
}
const gaps = (text: string) => [...new Set([...text.matchAll(/\{([^{}]+)\}/g)].map((m) => m[1]))]

/** Prompts worth keeping. Find one, fill in what changes, and use it. */
export function PromptLibrary({ label, prompts, onUse, action = "Use this", defaultValue, className, ...props }: PromptLibraryProps) {
  const [find, setFind] = React.useState("")
  const [id, setId] = React.useState(defaultValue ?? prompts[0]?.id)
  const [filled, setFilled] = React.useState<Record<string, string>>({})
  const [asked, setAsked] = React.useState(false)
  const id0 = React.useId()
  const hits = prompts.filter((p) => find.toLowerCase().split(/\s+/).every((w) => `${p.title} ${p.topic ?? ""} ${p.text}`.toLowerCase().includes(w)))
  const on = hits.find((p) => p.id === id) ?? hits[0]
  const topics = [...new Set(hits.map((p) => p.topic ?? ""))]
  const open = on ? gaps(on.text) : []
  const missing = open.filter((g) => !filled[g]?.trim())
  const use = () => {
    if (!on) return
    setAsked(true)
    if (missing.length) return document.getElementById(`${id0}${open.indexOf(missing[0])}`)?.focus()
    onUse(on.text.replace(/\{([^{}]+)\}/g, (_, g: string) => filled[g].trim()), on)
  }
  return (
    <section aria-label={label} data-slot="prompt-library" className={cn("@container min-w-0 rounded-lg border border-border text-sm", className)} {...props}>
      <div className="grid @2xl:h-[26rem] @2xl:grid-cols-[17rem_minmax(0,1fr)]">
        <div className="grid min-h-0 grid-rows-[auto_minmax(0,1fr)] border-border max-@2xl:border-b @2xl:border-e">
          <div className="p-2.5"><InputGroup><InputGroupText><Search aria-hidden className="size-4" /></InputGroupText><InputGroupInput type="search" aria-label={`Search ${label}`} placeholder="Search" value={find} onChange={(e) => setFind(e.target.value)} /></InputGroup></div>
          <ScrollArea label={label} className="min-h-0 max-@2xl:max-h-56">
            <div className="grid gap-3 px-2.5 pb-2.5">
              {topics.map((t) => (
                <div key={t} role="group" aria-label={t || label}>
                  {t && <p className="px-2 pb-1 text-[13px] text-quiet">{t}</p>}
                  {hits.filter((p) => (p.topic ?? "") === t).map((p) => <Button key={p.id} variant="bare" aria-pressed={p === on} onClick={() => (setId(p.id), setAsked(false))} className={cn("block w-full rounded-md px-2 py-2 text-start transition-colors hover:bg-muted", focusRing, p === on && "bg-primary text-primary-foreground hover:bg-primary")}>{p.title}</Button>)}
                </div>
              ))}
              {!hits.length && <p role="status" className="px-2 py-4 text-quiet">Nothing has these words in it.</p>}
            </div>
          </ScrollArea>
        </div>
        {on && (
          <div className="grid min-h-0 min-w-0 grid-rows-[minmax(0,1fr)_auto]">
            <ScrollArea label={on.title} className="min-h-0">
              <div className="grid content-start gap-5 p-4">
                <h3 className="font-heading text-lg font-semibold">{on.title}</h3>
                <p className="max-w-prose text-base leading-relaxed text-pretty whitespace-pre-wrap">
                  {on.text.split(/(\{[^{}]+\})/).map((bit, i) => { const g = /^\{(.+)\}$/.exec(bit)?.[1]; return g ? <mark key={i} className={cn("rounded-sm px-1 text-inherit", filled[g]?.trim() ? "bg-agent-soft font-medium" : "bg-transparent outline-1 outline-dashed outline-input")}>{filled[g]?.trim() || g}</mark> : bit })}
                </p>
                {open.length > 0 && <div className="grid gap-3 @4xl:grid-cols-2">{open.map((g, i) => <Field key={`${on.id}${g}`} label={g[0].toUpperCase() + g.slice(1)} error={asked && !filled[g]?.trim() ? "Say what goes here" : undefined}>{(c) => <Input {...c} id={`${id0}${i}`} aria-label={g} placeholder={on.examples?.[g]} value={filled[g] ?? ""} onChange={(e) => setFilled({ ...filled, [g]: e.target.value })} onKeyDown={(e) => e.key === "Enter" && !e.nativeEvent.isComposing && (e.preventDefault(), use())} />}</Field>)}</div>}
              </div>
            </ScrollArea>
            <div className="flex items-center justify-end gap-3 border-t border-border p-2.5"><Button onClick={use}>{action}</Button></div>
          </div>
        )}
      </div>
    </section>
  )
}
