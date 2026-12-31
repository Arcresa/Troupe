"use client"

import * as React from "react"
import { Button } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

export interface SelectionMenuProps extends React.ComponentProps<"div"> {
  /** What can be done with the words that are marked. */
  actions: { id: string; label: string; icon?: React.ReactNode }[]
  /** Called with the action and the marked words. */
  onAction: (id: string, text: string) => void
  /** Names the small bar. */
  label?: string
  /** Fewest letters that open it. */
  least?: number
}

/** Mark some words, and what can be done with them comes up beside them. */
export function SelectionMenu({ actions, onAction, label = "With the marked words", least = 3, className, children, ...props }: SelectionMenuProps) {
  const host = React.useRef<HTMLDivElement>(null)
  const bar = React.useRef<HTMLDivElement>(null)
  const [mark, setMark] = React.useState<{ text: string; x: number; y: number; under: boolean } | null>(null)
  React.useEffect(() => {
    let down = false
    const look = () => {
      const el = host.current
      const now = getSelection()
      if (!el || down || bar.current?.contains(document.activeElement)) return
      const text = now?.toString().trim() ?? ""
      if (!now?.rangeCount || text.length < least || !el.contains(now.getRangeAt(0).commonAncestorContainer)) return setMark(null)
      const lines = [...now.getRangeAt(0).getClientRects()].filter((r) => r.width > 1)
      if (!lines.length) return setMark(null)
      const box = el.getBoundingClientRect()
      const scale = el.offsetWidth / box.width || 1
      // Above the first line, or under the last one when there is no room above.
      const under = lines[0].top < 56
      const at = under ? lines.at(-1)! : lines[0]
      setMark({ text, x: (at.left + at.width / 2 - box.left) * scale, y: ((under ? at.bottom : at.top) - box.top) * scale, under })
    }
    const press = (e: PointerEvent) => { if (!bar.current?.contains(e.target as Node)) down = true }
    const lift = () => { down = false; setTimeout(look) }
    document.addEventListener("selectionchange", look)
    document.addEventListener("pointerdown", press)
    document.addEventListener("pointerup", lift)
    return () => (document.removeEventListener("selectionchange", look), document.removeEventListener("pointerdown", press), document.removeEventListener("pointerup", lift))
  }, [least])
  return (
    <div ref={host} data-slot="selection-menu" className={cn("relative", className)} onKeyDown={(e) => e.key === "Escape" && mark && (getSelection()?.removeAllRanges(), setMark(null))} {...props}>
      {children}
      {mark && (
        <div
          ref={bar} role="toolbar" aria-label={label} data-state="open" onPointerDown={(e) => e.preventDefault()}
          className={cn("tp-float absolute z-30 flex w-max max-w-full -translate-x-1/2 gap-0.5 rounded-md bg-primary p-1 text-primary-foreground shadow-float [--tp-origin:50%_100%]", mark.under ? "mt-2" : "-mt-2 -translate-y-full")}
          style={{ left: `clamp(7rem, ${mark.x}px, calc(100% - 7rem))`, top: mark.y }}
        >
          {actions.map((a) => <Button key={a.id} variant="ghost" size="sm" className="h-8 px-2.5 text-inherit hover:bg-primary-foreground/15 hover:text-inherit" onClick={() => (onAction(a.id, mark.text), getSelection()?.removeAllRanges(), setMark(null))}>{a.icon}{a.label}</Button>)}
        </div>
      )}
    </div>
  )
}
