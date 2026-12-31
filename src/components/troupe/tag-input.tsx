"use client"

import * as React from "react"
import { X } from "lucide-react"
import { announce, useAnnounce } from "@/hooks/troupe/use-announce"
import { Button, focusRing } from "@/components/troupe/button"
import { InputGroupInput } from "@/components/troupe/input-group"
import { cn } from "@/lib/utils"

export interface TagInputProps extends Omit<React.ComponentProps<"input">, "value" | "onChange" | "defaultValue"> {
  value: string[]
  onValueChange: (tags: string[]) => void
  /** What one is called, for the names of the buttons: "skill". */
  noun?: string
  max?: number
}
/** Several short words in one box. Enter or a comma adds one, Backspace takes the last one back. */
export function TagInput({ value, onValueChange, noun = "tag", max, className, placeholder, id, ...props }: TagInputProps) {
  useAnnounce()
  const box = React.useRef<HTMLInputElement>(null)
  const [text, setText] = React.useState("")
  const full = max !== undefined && value.length >= max
  const add = (words: string) => {
    const next = [...value]
    for (const w of words.split(",").map((x) => x.trim()).filter(Boolean)) if (!next.some((t) => t.toLowerCase() === w.toLowerCase()) && (max === undefined || next.length < max)) next.push(w)
    if (next.length > value.length) (onValueChange(next), announce(`${next.slice(value.length).join(", ")} added`))
    setText("")
  }
  const drop = (t: string) => (onValueChange(value.filter((x) => x !== t)), announce(`${t} removed`), box.current?.focus())
  return (
    <div data-slot="tag-input" onPointerDown={(e) => e.target === e.currentTarget && (e.preventDefault(), box.current?.focus())} className={cn("flex min-h-10 w-full min-w-0 cursor-text flex-wrap items-center gap-1.5 rounded-lg border border-input/80 bg-background px-1.5 py-1.5 text-sm transition-colors duration-150 hover:border-input focus-within:outline-2 focus-within:outline-ring has-aria-invalid:border-2 has-aria-invalid:border-destructive", className)}>
      {value.map((t) => <span key={t} className="tp-arrive inline-flex min-h-7 max-w-full items-center gap-1 rounded-sm bg-secondary ps-2 text-[13px] font-medium"><span className="min-w-0 wrap-anywhere">{t}</span><Button variant="bare" aria-label={`Remove ${noun} ${t}`} onClick={() => drop(t)} className={cn("grid size-6 shrink-0 place-items-center rounded-sm text-quiet hover:text-foreground", focusRing)}><X aria-hidden className="size-3.5" /></Button></span>)}
      <InputGroupInput
        ref={box} id={id} value={text} readOnly={full} placeholder={value.length ? undefined : placeholder} autoComplete="off"
        onChange={(e) => (e.target.value.includes(",") ? add(e.target.value) : setText(e.target.value))}
        onBlur={() => text.trim() && add(text)}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return
          if (e.key === "Enter" && text.trim()) (e.preventDefault(), add(text))
          if (e.key === "Backspace" && !text && value.length) (e.preventDefault(), drop(value.at(-1)!))
        }}
        className="h-7 min-w-24 flex-1 bg-transparent px-1.5 text-base outline-none placeholder:text-quiet sm:text-sm min-h-0" {...props}
      />
    </div>
  )
}
