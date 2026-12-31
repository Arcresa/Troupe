"use client"

import * as React from "react"
import { useFlip } from "@/hooks/troupe/use-flip"
import { useLeaving } from "@/hooks/troupe/use-leaving"
import { announce, useAnnounce } from "@/hooks/troupe/use-announce"
import { ToastCard, type ToastOptions } from "@/components/troupe/toast-card"
import { cn } from "@/lib/utils"

interface Item extends ToastOptions { id: number; until?: number }

let items: Item[] = []

let next = 0

const listeners = new Set<() => void>()

const set = (to: Item[]) => ((items = to), listeners.forEach((l) => l()))

export function dismissToast(id: number) {
  set(items.filter((i) => i.id !== id))
}

/** Says that something happened. It stays until it is closed, unless its action expires. Returns an id. */
export function toast(options: ToastOptions): number {
  const id = ++next
  set([...items.slice(-3), { ...options, id, until: options.expires ? Date.now() + options.expires * 1000 : undefined }])
  announce([options.title, options.detail, options.action && "Actions available"].filter(Boolean).join(". "))
  return id
}

const subscribe = (l: () => void) => (listeners.add(l), () => void listeners.delete(l))

const NONE: Item[] = []

function Row({ item, leaving }: { item: Item; leaving: boolean }) {
  const [left, setLeft] = React.useState(item.expires ?? 0)
  const held = React.useRef(false)
  const until = React.useRef(item.until)
  React.useEffect(() => {
    if (!until.current) return
    const t = setInterval(() => {
      // While someone is reading it or has focus in it, the clock stands still.
      if (held.current) return void (until.current! += 250)
      const s = Math.ceil((until.current! - Date.now()) / 1000)
      if (s <= 0) dismissToast(item.id)
      else setLeft(s)
    }, 250)
    return () => clearInterval(t)
  }, [item.id])
  const li = React.useRef<HTMLLIElement>(null)
  const close = () => {
    const other = [...(li.current?.parentElement?.children ?? [])].find((c) => c !== li.current && !c.hasAttribute("inert"))
    const back = li.current?.closest<HTMLElement>("[data-slot=toaster]")?.dataset.from
    dismissToast(item.id)
    if (other) other.querySelector<HTMLElement>("button")?.focus()
    else if (back) document.getElementById(back)?.focus()
  }
  const hold = (on: boolean) => () => void (held.current = on)
  return (
    <li ref={li} data-flip={item.id} inert={leaving} onPointerEnter={hold(true)} onPointerLeave={hold(false)} onFocus={hold(true)} onBlur={hold(false)} className={cn(leaving ? "tp-leave" : "tp-arrive pointer-events-auto")}>
      <ToastCard title={item.title} detail={item.detail} kind={item.kind} left={item.expires ? left : undefined} onClose={close} action={item.action && { label: item.action.label, onClick: () => (item.action!.onClick(), close()) }} />
    </li>
  )
}

/** Holds the messages. Put it on the page once. */
export function Toaster({ label = "Messages", className }: { /** Names the region. */ label?: string; className?: string }) {
  useAnnounce()
  const shown = React.useSyncExternalStore(subscribe, () => items, () => NONE)
  const box = React.useRef<HTMLDivElement>(null)
  const rows = useLeaving(shown, (i) => i.id)
  const list = useFlip<HTMLOListElement>(rows.length)
  const any = rows.length > 0
  React.useEffect(() => {
    const el = box.current
    if (!el || typeof el.showPopover !== "function") return
    // The top layer, so that nothing on the page can cover it.
    if (any && !el.matches(":popover-open")) {
      const from = document.activeElement as HTMLElement | null
      if (from && from !== document.body) el.dataset.from = from.id ||= `tp-from-${++next}`
      el.showPopover()
    } else if (!any && el.matches(":popover-open")) el.hidePopover()
  }, [any])
  return (
    <div ref={box} popover="manual" role="region" aria-label={label} data-slot="toaster" className={cn("pointer-events-none fixed inset-auto end-3 bottom-3 z-50 m-0 w-[min(24rem,calc(100vw-1.5rem))] overflow-visible border-0 bg-transparent p-0", !any && "hidden", className)}>
      <ol ref={list} role="list" className="grid gap-2">{rows.map((r) => <Row key={r.item.id} {...r} />)}</ol>
    </div>
  )
}
