"use client"

import * as React from "react"
import { useFlip } from "@/hooks/troupe/use-flip"
import { useLeaving } from "@/hooks/troupe/use-leaving"
import { Pencil, Trash2 } from "lucide-react"
import { announce, useAnnounce } from "@/hooks/troupe/use-announce"
import { useAgentScope } from "@/components/troupe/agent-scope"
import { Button } from "@/components/troupe/button"
import { Input } from "@/components/troupe/input"
import { Textarea } from "@/components/troupe/textarea"
import { IconButton } from "@/components/troupe/icon-button"
import { AlertDialog, AlertDialogContent, AlertDialogTrigger } from "@/components/troupe/alert-dialog"
import { cn } from "@/lib/utils"

export interface MemoryItem {
  id: string
  /** One fact, in a sentence. */
  text: string
  /** Where it came from: "You said so on 12 March". */
  source?: string
  /** The agent worked it out by itself and it still needs a yes. */
  unconfirmed?: boolean
}
export interface AgentMemoryProps extends Omit<React.ComponentProps<"section">, "onChange"> {
  items: MemoryItem[]
  onItemsChange: (items: MemoryItem[]) => void
  title?: string
}
/** What an agent remembers between conversations. Everything in it can be read, corrected and forgotten. */
export function AgentMemory({ items, onItemsChange, title, className, ...props }: AgentMemoryProps) {
  useAnnounce()
  const id = React.useId()
  const { agent } = useAgentScope()
  const [q, setQ] = React.useState("")
  const [edit, setEdit] = React.useState<{ id: string; text: string } | null>(null)
  const head = React.useRef<HTMLHeadingElement>(null)
  const back = () => head.current?.focus()
  const shown = items.filter((i) => i.text.toLowerCase().includes(q.trim().toLowerCase())).sort((a, b) => Number(!!b.unconfirmed) - Number(!!a.unconfirmed))
  const rows = useLeaving(shown, (i) => i.id)
  const list = useFlip<HTMLUListElement>(rows.map((r) => r.item.id).join())
  const save = () => {
    const text = edit!.text.trim()
    if (text) (onItemsChange(items.map((i) => (i.id === edit!.id ? { ...i, text, unconfirmed: false, source: "You corrected this" } : i))), announce("Corrected"))
    setEdit(null)
    back()
  }
  return (
    <section aria-labelledby={id} data-slot="agent-memory" className={cn("wrap-anywhere grid min-w-0 gap-3 text-sm", className)} {...props}>
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h3 ref={head} tabIndex={-1} id={id} className="font-heading text-lg font-semibold outline-none">{title ?? `What ${agent?.name ?? "it"} remembers`}</h3>
        {items.length > 0 && <AlertDialog><AlertDialogTrigger asChild><Button size="sm" variant="ghost">Forget everything</Button></AlertDialogTrigger><AlertDialogContent title={`Forget all ${items.length} things?`} description={`${agent?.name ?? "The agent"} starts from nothing in every new conversation. This can't be undone.`} confirm="Forget everything" cancel="Keep them" onConfirm={() => (onItemsChange([]), announce("Everything forgotten"))} /></AlertDialog>}
      </header>
      {items.length > 8 && <Input type="search" aria-label="Search what it remembers" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} />}
      {rows.length ? (
        <ul ref={list} role="list" className="grid border-t border-border">
          {rows.map(({ item: i, leaving }) => (
            <li key={i.id} data-flip={i.id} inert={leaving} className={cn("flex items-start gap-2 border-b border-border py-3", leaving && "tp-leave")}>
              {edit?.id === i.id ? (
                <form className="grid flex-1 gap-2" onSubmit={(e) => (e.preventDefault(), save())}><Textarea autoFocus rows={2} aria-label="Correct this" value={edit.text} onChange={(e) => setEdit({ ...edit, text: e.target.value })} /><span className="flex gap-1.5"><Button size="sm" type="submit">Save</Button><Button size="sm" variant="ghost" onClick={() => (setEdit(null), back())}>Cancel</Button></span></form>
              ) : (
                <>
                  <div className="grid min-w-0 flex-1 gap-1"><p className="wrap-anywhere">{i.text}</p>{i.source && <p className="text-[13px] wrap-anywhere text-quiet">{i.source}</p>}
                    {i.unconfirmed && <span className="flex flex-wrap items-center gap-2 pt-1 text-warning">Is this right?<Button size="sm" variant="outline" className="text-foreground" aria-label={`Yes, remember it: ${i.text}`} onClick={() => (onItemsChange(items.map((x) => (x.id === i.id ? { ...x, unconfirmed: false } : x))), announce("Kept"), back())}>Yes, remember it</Button></span>}
                  </div>
                  <IconButton label={`Correct: ${i.text}`} onClick={() => setEdit({ id: i.id, text: i.text })}><Pencil /></IconButton>
                  <IconButton label={`Forget: ${i.text}`} onClick={() => (onItemsChange(items.filter((x) => x.id !== i.id)), announce("Forgotten"), back())}><Trash2 /></IconButton>
                </>
              )}
            </li>
          ))}
        </ul>
      ) : <p className="border-y border-border py-6 text-center text-quiet">{q ? `Nothing about “${q}”.` : "Nothing yet. What you tell it to remember will be here."}</p>}
    </section>
  )
}
