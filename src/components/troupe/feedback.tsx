"use client"

import * as React from "react"
import { Button } from "@/components/troupe/button"
import { Checkbox } from "@/components/troupe/checkbox"
import { Label } from "@/components/troupe/label"
import { Textarea } from "@/components/troupe/textarea"
import { cn } from "@/lib/utils"

export interface FeedbackProps extends Omit<React.ComponentProps<"form">, "onSubmit"> {
  title?: string
  /** Things that go wrong often, in the reader's words. */
  reasons?: { value: string; label: string }[]
  onSend: (feedback: { reasons: string[]; text: string }) => void
  onCancel?: () => void
  /** Set after sending. Says what happens with it. */
  sent?: string | null
}
const REASONS = [{ value: "wrong", label: "Something is wrong" }, { value: "missing", label: "Something is missing" }, { value: "ignored", label: "It ignored what I asked" }, { value: "long", label: "Too long" }]
/** After a thumbs down: what was wrong, in two presses. Everything in it is optional. */
export function Feedback({ title = "What went wrong?", reasons = REASONS, onSend, onCancel, sent, className, ...props }: FeedbackProps) {
  const id = React.useId()
  const [picked, setPicked] = React.useState<string[]>([])
  const [text, setText] = React.useState("")
  const receipt = React.useRef<HTMLParagraphElement>(null)
  const was = React.useRef(sent)
  React.useEffect(() => {
    if (sent && !was.current) receipt.current?.focus()
    was.current = sent
  }, [sent])
  if (sent) return <p ref={receipt} tabIndex={-1} data-slot="feedback" className={cn("wrap-anywhere text-sm text-quiet outline-none", className)}>{sent}</p>
  return (
    <form aria-labelledby={id} data-slot="feedback" onSubmit={(e) => (e.preventDefault(), onSend({ reasons: picked, text: text.trim() }))} className={cn("relative grid min-w-0 gap-3 overflow-x-clip rounded-xl bg-muted p-4 text-sm", className)} {...props}>
      <h4 id={id} className="font-semibold">{title}</h4>
      <div className="grid gap-x-4 gap-y-1 sm:grid-cols-2">{reasons.map((r) => <Label key={r.value} className="flex min-h-8 items-center gap-2.5 text-[length:inherit] font-normal"><Checkbox checked={picked.includes(r.value)} onCheckedChange={(v) => setPicked(v ? [...picked, r.value] : picked.filter((p) => p !== r.value))} />{r.label}</Label>)}</div>
      <Textarea rows={2} aria-label="Anything else" placeholder="Anything else" value={text} onChange={(e) => setText(e.target.value)} />
      <div className="flex gap-2"><Button size="sm" type="submit">Send</Button>{onCancel && <Button size="sm" variant="ghost" onClick={onCancel}>Not now</Button>}</div>
    </form>
  )
}
