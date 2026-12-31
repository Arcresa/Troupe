"use client"

import * as React from "react"
import { announce, useAnnounce } from "@/hooks/troupe/use-announce"
import { Textarea } from "@/components/troupe/textarea"
import { Kbd } from "@/components/troupe/kbd"
import { cn } from "@/lib/utils"

export interface SlashCommand {
  /** What is typed after the slash: "check". */
  name: string
  /** What it does. */
  about: string
  icon?: React.ReactNode
  /** What it wants to know, shown after the name: "sheet". */
  wants?: string
}
export interface SlashInputProps extends Omit<React.ComponentProps<"div">, "onSubmit" | "defaultValue"> {
  /** Names the box. */
  label: string
  /** What the list offers. */
  commands: SlashCommand[]
  /** Called on Enter with the command, when there is one, and the words after it. */
  onSubmit: (message: { command?: string; text: string }) => void
  placeholder?: string
  /** What it says to begin with. A slash alone opens the list. */
  defaultValue?: string
}

/** A box where / opens a list of things to do. The chosen command stands out from the words. */
export function SlashInput({ label, commands, onSubmit, placeholder = "Write, or type / for commands", defaultValue = "", className, ...props }: SlashInputProps) {
  useAnnounce()
  const id = React.useId()
  const box = React.useRef<HTMLTextAreaElement>(null)
  const [text, setText] = React.useState(defaultValue)
  const [shut, setShut] = React.useState(false)
  const [on, setOn] = React.useState(0)
  const word = /^\/([\w-]*)$/.exec(text)?.[1]
  const hits = word === undefined || shut ? [] : commands.filter((c) => `${c.name} ${c.about}`.toLowerCase().includes(word.toLowerCase())).sort((a, b) => Number(b.name.startsWith(word.toLowerCase())) - Number(a.name.startsWith(word.toLowerCase()))).slice(0, 7)
  const open = hits.length > 0
  const [, name, rest] = /^\/([\w-]+)(?:\s+([\s\S]*))?$/.exec(text) ?? []
  const command = commands.find((c) => c.name === name)
  React.useEffect(() => void (open && announce(`${hits.length} commands. Arrow keys to choose, Enter to take one`)), [open]) // eslint-disable-line react-hooks/exhaustive-deps
  const take = (c: SlashCommand) => { setText(`/${c.name} `); setOn(0); requestAnimationFrame(() => box.current?.focus()) }
  return (
    <div data-slot="slash-input" className={cn("relative min-w-0 text-sm", className)} {...props}>
      {open && (
        <ul id={`${id}l`} role="listbox" aria-label="Commands" data-state="open" className="tp-float absolute inset-x-0 bottom-full z-20 mb-1.5 rounded-lg bg-popover p-1.5 text-popover-foreground shadow-float [--tp-origin:bottom_left]">
          {hits.map((c, i) => (
            <li key={c.name} id={`${id}${i}`} role="option" aria-selected={i === on} onPointerDown={(e) => (e.preventDefault(), take(c))} onPointerMove={() => i !== on && setOn(i)} className={cn("flex min-h-10 cursor-default items-center gap-3 rounded-sm px-2.5 [&_svg]:size-4", i === on && "bg-accent forced-colors:outline-2")}>
              {c.icon && <span aria-hidden className="text-quiet">{c.icon}</span>}<span className="font-medium">/{c.name}{c.wants && <span className="font-normal text-quiet"> {c.wants}</span>}</span><span className="min-w-0 flex-1 truncate text-end text-[13px] text-quiet">{c.about}</span>
            </li>
          ))}
        </ul>
      )}
      <Textarea
        ref={box} rows={2} aria-label={label} placeholder={placeholder} value={text} className={cn("min-h-[2lh] pb-9", command && "[text-indent:0]")}
        aria-autocomplete="list" aria-controls={open ? `${id}l` : undefined} aria-activedescendant={open ? `${id}${on}` : undefined}
        onChange={(e) => (setText(e.target.value), setShut(false), setOn(0))}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return
          if (open) {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") return (e.preventDefault(), setOn((on + (e.key === "ArrowDown" ? 1 : -1) + hits.length) % hits.length))
            if (e.key === "Enter" || e.key === "Tab") return (e.preventDefault(), take(hits[on]))
            if (e.key === "Escape") return (e.preventDefault(), e.stopPropagation(), setShut(true))
          }
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault()
            if (!text.trim()) return
            onSubmit(command ? { command: command.name, text: (rest ?? "").trim() } : { text: text.trim() })
            setText("")
          }
        }}
      />
      <p className="pointer-events-none absolute inset-x-3 bottom-2.5 flex items-center justify-between gap-3 text-[13px] text-quiet">
        <span className="truncate">{command && <span className="tp-arrive bg-foreground px-1.5 py-0.5 font-medium text-background">{command.about}</span>}</span>
        <span aria-hidden className="flex shrink-0 items-center gap-1.5"><Kbd>/</Kbd> commands <Kbd>↵</Kbd> send</span>
      </p>
    </div>
  )
}
