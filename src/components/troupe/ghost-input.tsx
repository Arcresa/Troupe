"use client"

import * as React from "react"
import { announce, useAnnounce } from "@/hooks/troupe/use-announce"
import { inputStyles } from "@/components/troupe/input"
import { InputGroupTextarea } from "@/components/troupe/input-group"
import { Kbd } from "@/components/troupe/kbd"
import { cn } from "@/lib/utils"

export interface GhostInputProps extends Omit<React.ComponentProps<"div">, "onChange"> {
  /** Names the box. */
  label: string
  value: string
  onValueChange: (value: string) => void
  /** Gives the words that could come next, or nothing. May take its time. */
  suggest: (text: string) => string | null | Promise<string | null>
  /** Milliseconds of rest before it asks. */
  wait?: number
  placeholder?: string
  /** Lines it shows. */
  rows?: number
}

/** A box that offers the rest of the sentence in grey. Tab takes it, or one word at a time with Ctrl and the right arrow. */
export function GhostInput({ label, value, onValueChange, suggest, wait = 260, placeholder, rows = 4, className, ...props }: GhostInputProps) {
  useAnnounce()
  const [ghost, setGhost] = React.useState("")
  const ask = React.useRef(suggest)
  ask.current = suggest
  const last = React.useRef(value)
  React.useEffect(() => {
    // What is left of an offer stays good while people type along with it.
    const typed = value.startsWith(last.current) ? value.slice(last.current.length) : null
    last.current = value
    if (typed && ghost.startsWith(typed)) { setGhost(ghost.slice(typed.length)); if (ghost.length > typed.length) return }
    else setGhost("")
    if (!value.trim()) return
    let old = false
    const t = setTimeout(async () => {
      const next = await ask.current(value)
      if (old || !next) return
      setGhost(next)
      announce(`Suggestion: ${next.trim()}. Tab to take it`)
    }, wait)
    return () => ((old = true), clearTimeout(t))
  }, [value, wait]) // eslint-disable-line react-hooks/exhaustive-deps
  const take = (part: string) => { last.current = value + part; setGhost(ghost.slice(part.length)); onValueChange(value + part) }
  return (
    <div data-slot="ghost-input" className={cn("relative min-w-0", className)} {...props}>
      <div className={cn(inputStyles, "grid h-auto px-0 py-0 focus-within:border-ring")}>
        <div aria-hidden className="pointer-events-none col-start-1 row-start-1 min-w-0 px-3 pt-2 pb-9 text-base leading-relaxed wrap-break-word whitespace-pre-wrap sm:text-sm" style={{ minHeight: `calc(${rows}lh + 2.75rem)` }}><span className="invisible">{value}</span><span className="tp-word text-quiet" key={ghost.length ? "on" : "off"}>{ghost}</span></div>
        <InputGroupTextarea
          aria-label={label} placeholder={placeholder} value={value} rows={rows} className="col-start-1 row-start-1 size-full resize-none bg-transparent px-3 pt-2 pb-9 wrap-break-word whitespace-pre-wrap"
          onChange={(e) => onValueChange(e.target.value)}
          onKeyDown={(e) => {
            if (!ghost || e.nativeEvent.isComposing || e.currentTarget.selectionStart !== value.length) return
            if (e.key === "Tab" && !e.shiftKey) (e.preventDefault(), take(ghost))
            else if (e.key === "ArrowRight" && (e.ctrlKey || e.altKey)) (e.preventDefault(), take(/^\s*\S+/.exec(ghost)?.[0] ?? ghost))
            else if (e.key === "Escape") (e.preventDefault(), setGhost(""))
          }}
        />
      </div>
      <p aria-hidden className={cn("pointer-events-none absolute end-3 bottom-2.5 flex items-center gap-1.5 text-[13px] text-quiet transition-opacity", !ghost && "opacity-0")}><Kbd>Tab</Kbd> take it <Kbd>Esc</Kbd> leave it</p>
    </div>
  )
}
