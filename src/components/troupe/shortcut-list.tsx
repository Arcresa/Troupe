"use client"

import * as React from "react"
import { Kbd } from "@/components/troupe/kbd"
import { cn } from "@/lib/utils"

export interface ShortcutGroup {
  title: string
  /** Keys that are pressed together go in one list: ["Mod", "K"]. "Mod" is ⌘ on a Mac and Ctrl elsewhere. */
  shortcuts: { keys: string[]; does: string }[]
}
export interface ShortcutListProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** In the order they should be read. */
  groups: ShortcutGroup[]
  /** Which keyboard to draw. Follows the reader's own when left out. */
  system?: "mac" | "other"
  /** Presses the keys in the list along with the reader, to try them out. */
  live?: boolean
}
const MAC: Record<string, [string, string]> = { Mod: ["⌘", "Command"], Shift: ["⇧", "Shift"], Alt: ["⌥", "Option"], Ctrl: ["⌃", "Control"], Enter: ["↵", "Return"], Escape: ["Esc", "Escape"] }
const PC: Record<string, [string, string]> = { Mod: ["Ctrl", "Control"], Enter: ["↵", "Enter"], Escape: ["Esc", "Escape"] }
const ANY: Record<string, [string, string]> = { ArrowUp: ["↑", "Up"], ArrowDown: ["↓", "Down"], ArrowLeft: ["←", "Left"], ArrowRight: ["→", "Right"], " ": ["Space", "Space"] }

/** Every shortcut, in groups. Press one while it is open, and its keys go down in the list. */
export function ShortcutList({ groups, system, live = true, className, ...props }: ShortcutListProps) {
  const [own, setOwn] = React.useState<"mac" | "other">("other")
  const [down, setDown] = React.useState<string[]>([])
  React.useEffect(() => setOwn(/Mac|iPhone|iPad/.test(navigator.userAgent) ? "mac" : "other"), [])
  const which = system ?? own
  React.useEffect(() => {
    if (!live) return setDown([])
    const name = (k: string) => (k === "Meta" && own === "mac" ? "Mod" : k === "Control" ? (own === "mac" ? "Ctrl" : "Mod") : k.length === 1 ? k.toUpperCase() : k)
    const press = (e: KeyboardEvent) => setDown((d) => (d.includes(name(e.key)) ? d : [...d, name(e.key)]))
    // A Mac doesn't say when a letter comes up while ⌘ is down.
    const lift = (e: KeyboardEvent) => setDown((d) => (e.key === "Meta" ? [] : d.filter((k) => k !== name(e.key))))
    const none = () => setDown([])
    addEventListener("keydown", press)
    addEventListener("keyup", lift)
    addEventListener("blur", none)
    return () => (removeEventListener("keydown", press), removeEventListener("keyup", lift), removeEventListener("blur", none))
  }, [live, own])
  const face = (k: string) => ANY[k] ?? (which === "mac" ? MAC : PC)[k] ?? [k, k]
  return (
    <div data-slot="shortcut-list" className={cn("@container min-w-0 text-sm", className)} {...props}>
      <div className="grid gap-x-10 gap-y-6 @2xl:grid-cols-2">
        {groups.map((g) => (
          <section key={g.title} aria-label={g.title}>
            <h3 className="pb-1.5 font-medium">{g.title}</h3>
            <dl>
              {g.shortcuts.map((s) => {
                const all = s.keys.every((k) => down.includes(k.length === 1 ? k.toUpperCase() : k)) && down.length === s.keys.length
                return (
                  <div key={s.does} className={cn("flex min-h-10 items-center justify-between gap-4 border-t border-border transition-colors", all && "bg-muted")}>
                    <dt className="order-2 flex shrink-0 gap-1"><span className="sr-only">{s.keys.map((k) => face(k)[1]).join(" and ")}</span>{s.keys.map((k) => <Kbd key={k} aria-hidden className={cn("min-w-6 justify-center transition-[translate,background-color,color] duration-75", down.includes(k.length === 1 ? k.toUpperCase() : k) && "translate-y-px bg-primary text-primary-foreground")}>{face(k)[0]}</Kbd>)}</dt>
                    <dd className="text-muted-foreground">{s.does}</dd>
                  </div>
                )
              })}
            </dl>
          </section>
        ))}
      </div>
    </div>
  )
}
