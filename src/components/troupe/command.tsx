"use client"

import * as React from "react"
import { Check, Search } from "lucide-react"
import { groupBy } from "@/lib/troupe/group"
import { InputGroup, InputGroupInput, InputGroupText } from "@/components/troupe/input-group"
import { Item } from "@/components/troupe/item"
import { Kbd } from "@/components/troupe/kbd"
import { ScrollArea } from "@/components/troupe/scroll-area"
import { Spinner } from "@/components/troupe/spinner"
import { cn } from "@/lib/utils"

export interface CommandItem {
  value: string
  label: string
  /** A second line. It is searched too. */
  description?: string
  /** Items with the same group stand together under its name. */
  group?: string
  icon?: React.ReactNode
  shortcut?: string
  /** Anything more at the end of the row. */
  note?: React.ReactNode
  /** Other words people may type for it. */
  keywords?: string
  disabled?: boolean
}

const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()

/** Every typed word must be found. Labels that start with the first word come first. */
export function matchItems(items: readonly CommandItem[], query: string): CommandItem[] {
  const words = plain(query).split(/\s+/).filter(Boolean)
  if (!words.length) return [...items]
  const score = (i: CommandItem) => (plain(i.label).startsWith(words[0]) ? 0 : plain(i.label).includes(words[0]) ? 1 : 2)
  return items.filter((i) => words.every((w) => plain(`${i.label} ${i.description ?? ""} ${i.keywords ?? ""} ${i.group ?? ""}`).includes(w))).sort((a, b) => score(a) - score(b))
}

export interface CommandListProps {
  items: readonly CommandItem[]
  onSelect: (value: string) => void
  /** Names the search box. */
  label: string
  placeholder?: string
  /** Marks what is already chosen. */
  selected?: readonly string[]
  /** Shown when nothing matches. Suggest what to try. */
  empty?: React.ReactNode
  /** At most this many results are drawn. */
  limit?: number
  /** Results are still on their way. */
  loading?: boolean
  /** Called as the text changes, for searching on a server. The list is then shown as given. */
  onQueryChange?: (query: string) => void
  autoFocus?: boolean
  className?: string
}

/** A search box with its results. Focus stays in the box while the arrow keys move through the list. */
export function CommandList({ items, onSelect, label, placeholder = "Search", selected, empty = "Nothing matches. Try another word.", limit = 80, loading, onQueryChange, autoFocus, className }: CommandListProps) {
  const id = React.useId()
  const [q, setQ] = React.useState("")
  const [at, setAt] = React.useState<string | null>(null)
  const list = React.useRef<HTMLDivElement>(null)
  const found = (onQueryChange ? [...items] : matchItems(items, q)).slice(0, limit)
  const groups = [...groupBy(found, (i) => i.group ?? "")]
  const order = groups.flatMap(([, g]) => g).filter((i) => !i.disabled)
  const active = order.find((i) => i.value === at) ?? order[0]
  const move = (to: number) => {
    const n = order[(to + order.length) % order.length]
    if (!n) return
    setAt(n.value)
    requestAnimationFrame(() => list.current?.querySelector("[aria-selected=true]")?.scrollIntoView({ block: "nearest" }))
  }
  const here = active ? order.indexOf(active) : 0
  const optionId = (i: CommandItem) => `${id}-${i.value.replace(/\W/g, "_")}`
  return (
    <div data-slot="command" className={cn("grid min-h-0 min-w-0 grid-rows-[auto_minmax(0,1fr)]", className)}>
      <div data-slot="command-search" className="border-b border-border p-2">
        <InputGroup>
          <InputGroupText aria-hidden>{loading ? <Spinner label="" /> : <Search />}</InputGroupText>
          <InputGroupInput
            autoFocus={autoFocus} role="combobox" aria-label={label} aria-expanded="true" aria-controls={`${id}-list`} aria-autocomplete="list" aria-activedescendant={active ? optionId(active) : undefined}
            autoComplete="off" spellCheck={false} placeholder={placeholder} value={q}
            onChange={(e) => (setQ(e.target.value), setAt(null), onQueryChange?.(e.target.value))}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return
              const to = { ArrowDown: here + 1, ArrowUp: here - 1, PageDown: Math.min(here + 8, order.length - 1), PageUp: Math.max(here - 8, 0) }[e.key]
              if (to !== undefined) (e.preventDefault(), move(to))
              if (e.key === "Enter" && active) (e.preventDefault(), onSelect(active.value))
            }}
          />
        </InputGroup>
      </div>
      <ScrollArea
        label={label} viewportRef={list} className={cn("flex flex-col [--scroll-edge:var(--popover)]", !found.length && "hidden")} viewportClassName="h-auto min-h-0 flex-1 p-1.5"
        viewportProps={{ id: `${id}-list`, role: "listbox", "aria-busy": loading || undefined, "aria-multiselectable": selected ? true : undefined }}
      >
        {groups.map(([group, g]) => (
          <div key={group} role="group" aria-label={group || label}>
            {group && <div aria-hidden className="px-2.5 pt-2.5 pb-1 text-[13px] text-quiet">{group}</div>}
            {g.map((i) => (
              <Item
                key={i.value} id={optionId(i)} role="option" aria-selected={i === active} aria-disabled={i.disabled || undefined} aria-checked={selected ? selected.includes(i.value) : undefined}
                onPointerMove={() => !i.disabled && at !== i.value && setAt(i.value)} onPointerDown={(e) => e.preventDefault()} onClick={() => !i.disabled && onSelect(i.value)}
                media={(selected || i.icon) && <span className="flex items-center gap-3 [&_svg]:size-4">{selected && <Check aria-hidden className={cn(!selected.includes(i.value) && "invisible")} />}{i.icon}</span>}
                title={i.label} description={i.description} actions={(i.note || i.shortcut) && <>{i.note}{i.shortcut && <Kbd aria-hidden>{i.shortcut}</Kbd>}</>}
                className={cn("min-h-10 cursor-default rounded-md px-2.5 py-1.5", i === active && "bg-accent forced-colors:outline-1", i.disabled && "opacity-50")}
              />
            ))}
          </div>
        ))}
      </ScrollArea>
      {!found.length && <div role="status" className="px-4 py-6 text-center text-sm text-quiet">{loading ? "Searching" : empty}</div>}
    </div>
  )
}
