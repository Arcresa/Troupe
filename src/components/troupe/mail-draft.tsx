"use client"

import * as React from "react"
import { Paperclip, Send } from "lucide-react"
import { Button } from "@/components/troupe/button"
import { InputGroupInput, InputGroupTextarea } from "@/components/troupe/input-group"
import { StateMark } from "@/components/troupe/state-mark"
import { Tide } from "@/components/troupe/tide"
import { cn } from "@/lib/utils"

export interface MailDraftValue { to: string; subject: string; body: string }
export interface MailDraftProps extends Omit<React.ComponentProps<"form">, "onChange" | "onSubmit" | "children"> {
  value: MailDraftValue
  /** Without it, the words can't be changed. */
  onValueChange?: (value: MailDraftValue) => void
  /** Names of files that go with it. */
  files?: string[]
  /** Other ways to say it: "Shorter", "Warmer". */
  rewrites?: string[]
  /** Called with one of them. Change the value when the new words are there. */
  onRewrite?: (how: string) => void
  /** A new version is being written. */
  busy?: boolean
  /** Called when somebody presses Send. */
  onSend: () => void
  /** When it left: "9:41". Turns the draft into a receipt. */
  sent?: string
  /** Lets it be taken back while that is still possible. */
  onUndo?: () => void
}

/** A letter an agent wrote for you. Every word can be changed, and nothing leaves before you send it. */
export function MailDraft({ value, onValueChange, files = [], rewrites = [], onRewrite, busy, onSend, sent, onUndo, className, ...props }: MailDraftProps) {
  const line = "min-h-10 w-full bg-transparent px-0"
  const id = React.useId()
  const ready = /\S+@\S+|\S/.test(value.to) && value.body.trim() !== "" && !busy
  const put = (part: Partial<MailDraftValue>) => onValueChange?.({ ...value, ...part })
  return (
    <Tide of={sent ? "sent" : "draft"}>
      {sent ? (
        <div data-slot="mail-draft" role="status" className={cn("flex flex-wrap items-center gap-3 rounded-lg border border-border bg-card p-4 text-sm text-card-foreground", className)}><StateMark state="done" /><p className="min-w-40 flex-1"><span className="font-medium">Sent to {value.to}</span><span className="block text-quiet">{value.subject}, {sent}</span></p>{onUndo && <Button size="sm" variant="outline" onClick={onUndo}>Take it back</Button>}</div>
      ) : (
        <form aria-label={`Letter to ${value.to || "nobody yet"}`} data-slot="mail-draft" onSubmit={(e) => (e.preventDefault(), ready && onSend())} className={cn("min-w-0 overflow-hidden rounded-lg border border-border bg-card text-sm text-card-foreground", className)} {...props}>
          <div className="px-4">
            {(["to", "subject"] as const).map((k) => <div key={k} className="grid grid-cols-[4.25rem_minmax(0,1fr)] items-center border-b border-border"><span id={`${id}${k}`} className="text-quiet">{k === "to" ? "To" : "Subject"}</span><InputGroupInput aria-labelledby={`${id}${k}`} readOnly={!onValueChange} value={value[k]} onChange={(e) => put({ [k]: e.target.value })} className={cn(line, "font-medium")} /></div>)}
          </div>
          <InputGroupTextarea aria-label="The letter" readOnly={!onValueChange || busy} value={value.body} onChange={(e) => put({ body: e.target.value })} className={cn("field-sizing-content min-h-32 w-full bg-transparent px-4 py-3 text-[15px] leading-relaxed", busy && "tp-dim")} />
          {files.length > 0 && <ul role="list" aria-label="Goes with it" className="flex flex-wrap gap-1.5 px-4 pb-3">{files.map((f) => <li key={f} className="flex items-center gap-1.5 rounded-sm bg-muted px-2 py-1 text-[13px]"><Paperclip aria-hidden className="size-3.5" />{f}</li>)}</ul>}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border p-2.5">
            <div role="group" aria-label="Say it differently" className="flex flex-wrap gap-1">{onRewrite && rewrites.map((r) => <Button key={r} size="sm" variant="ghost" disabled={busy} onClick={() => onRewrite(r)}>{r}</Button>)}</div>
            <Button type="submit" aria-disabled={!ready} className="ms-auto"><Send aria-hidden />Send</Button>
          </div>
        </form>
      )}
    </Tide>
  )
}
