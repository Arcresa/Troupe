"use client"

import * as React from "react"
import type { Agent } from "@/lib/troupe/agent"
import { announce, useAnnounce } from "@/hooks/troupe/use-announce"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { Avatar } from "@/components/troupe/avatar"
import { Button } from "@/components/troupe/button"
import { Textarea } from "@/components/troupe/textarea"
import { cn } from "@/lib/utils"

/** Someone who can be called: a person, or an agent when `agent` is given. */
export interface Mentionable { id: string; name: string; /** What they do, shown beside the name. */ role?: string; agent?: Agent; src?: string }
export interface MentionInputProps extends Omit<React.ComponentProps<"form">, "onSubmit"> {
  /** Names the box: "Reply". */
  label: string
  people: Mentionable[]
  /** Called with the words and with everyone they call by name. */
  onSubmit: (message: { text: string; mentions: string[] }) => void
  placeholder?: string
  submitLabel?: string
  rows?: number
}
/** A picture for either kind: agents are square forms, people are round. */
export const MentionPicture = ({ who, size = 28 }: { who: Mentionable; size?: number }) => (who.agent ? <AgentAvatar agent={who.agent} size={size} decorative /> : <Avatar name={who.name} src={who.src} size={size} decorative />)

/** A box to write in. Type @ to call a person or an agent by name. */
export function MentionInput({ label, people, onSubmit, placeholder = "Write, or type @ to call someone", submitLabel = "Send", rows = 2, className, ...props }: MentionInputProps) {
  useAnnounce()
  const id = React.useId()
  const box = React.useRef<HTMLTextAreaElement>(null)
  const [text, setText] = React.useState("")
  const [call, setCall] = React.useState<{ at: number; word: string } | null>(null)
  const [on, setOn] = React.useState(0)
  const found = call ? people.filter((p) => p.name.toLowerCase().startsWith(call.word.toLowerCase()) || p.role?.toLowerCase().includes(call.word.toLowerCase())).slice(0, 6) : []
  const open = found.length > 0
  const look = (value: string, caret: number) => {
    // The @ has to stand at the start of a word, so that addresses don't open the list.
    const m = /(^|\s)@([\p{L}\d]*)$/u.exec(value.slice(0, caret))
    setCall(m ? { at: caret - m[2].length - 1, word: m[2] } : null)
    setOn(0)
  }
  React.useEffect(() => void (open && announce(`${found.length} names. Arrow keys to choose, Enter to take one`)), [open]) // eslint-disable-line react-hooks/exhaustive-deps
  const take = (p: Mentionable) => {
    const next = `${text.slice(0, call!.at)}@${p.name} ${text.slice(call!.at + call!.word.length + 1)}`
    const caret = call!.at + p.name.length + 2
    setText(next)
    setCall(null)
    requestAnimationFrame(() => (box.current?.focus(), box.current?.setSelectionRange(caret, caret)))
  }
  const send = () => {
    if (!text.trim()) return
    onSubmit({ text: text.trim(), mentions: people.filter((p) => new RegExp(`(^|\\s)@${p.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\d])`, "u").test(text)).map((p) => p.id) })
    setText("")
    setCall(null)
  }
  return (
    <form data-slot="mention-input" className={cn("relative grid min-w-0 gap-2 text-sm", className)} onSubmit={(e) => (e.preventDefault(), send())} {...props}>
      <div className="relative">
        <Textarea
          ref={box} rows={rows} aria-label={label} placeholder={placeholder} value={text} className="min-h-[2lh]"
          aria-autocomplete="list" aria-controls={open ? `${id}l` : undefined} aria-activedescendant={open ? `${id}${on}` : undefined}
          onChange={(e) => (setText(e.target.value), look(e.target.value, e.target.selectionStart))}
          onClick={(e) => look(text, e.currentTarget.selectionStart)}
          onBlur={() => setCall(null)}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return
            if (open) {
              if (e.key === "ArrowDown" || e.key === "ArrowUp") return (e.preventDefault(), setOn((on + (e.key === "ArrowDown" ? 1 : -1) + found.length) % found.length))
              if (e.key === "Enter" || e.key === "Tab") return (e.preventDefault(), take(found[on]))
              if (e.key === "Escape") return (e.preventDefault(), e.stopPropagation(), setCall(null))
            }
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) (e.preventDefault(), send())
          }}
        />
        {open && (
          <ul id={`${id}l`} role="listbox" aria-label="People and agents" data-state="open" className="tp-float absolute inset-x-0 top-full z-20 mt-1 max-w-xs rounded-lg bg-popover p-1.5 text-popover-foreground shadow-float [--tp-origin:top_left]">
            {found.map((p, i) => (
              <li key={p.id} id={`${id}${i}`} role="option" aria-selected={i === on} onPointerDown={(e) => (e.preventDefault(), take(p))} onPointerMove={() => i !== on && setOn(i)} className={cn("flex min-h-10 cursor-default items-center gap-2.5 rounded-sm px-2", i === on && "bg-accent forced-colors:outline-2")}>
                <MentionPicture who={p} /><span className="grid min-w-0"><span className="truncate font-medium">{p.name}</span>{p.role && <span className="truncate text-[13px] text-quiet">{p.role}</span>}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <Button type="submit" size="sm" aria-disabled={!text.trim()} className="justify-self-start">{submitLabel}</Button>
    </form>
  )
}
