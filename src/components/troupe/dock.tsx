"use client"

import * as React from "react"
import { useSlide } from "@/hooks/troupe/use-slide"
import { focusRing } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

export interface DockProps extends React.ComponentProps<"div"> {
  /** At the start: a logo or an agent. */
  brand?: React.ReactNode
}
/** One dark bar that floats over the work and holds what a header would. */
export function Dock({ brand, className, children, ...props }: DockProps) {
  return <div data-slot="dock" className={cn("dark flex w-fit max-w-full items-center gap-1 border border-border bg-background p-1.5 text-foreground shadow-[0_18px_40px_-12px_rgb(0_0_0/0.45)]", className)} {...props}>{brand}{children}</div>
}
export interface DockNavProps extends React.ComponentProps<"nav"> {
  /** Names the navigation. */
  label: string
  items: { label: string; href: string; current?: boolean }[]
}
/** Links with a marker that slides to where people are, and leans towards where they point. */
export function DockNav({ label, items, className, ...props }: DockNavProps) {
  const [over, setOver] = React.useState<string | null>(null)
  const { list, style } = useSlide<HTMLElement>(over ? "[data-over]" : "[aria-current]", `${over}${items.find((i) => i.current)?.href}`)
  return (
    <nav ref={list} aria-label={label} data-slot="dock-nav" onPointerLeave={() => setOver(null)} className={cn("relative flex", className)} {...props}>
      <span aria-hidden style={style} className="pointer-events-none absolute top-0 left-0 bg-secondary motion-reduce:transition-none!" />
      {items.map((i) => <a key={i.href} href={i.href} aria-current={i.current ? "page" : undefined} data-over={over === i.href || undefined} onPointerEnter={(e) => e.pointerType === "mouse" && setOver(i.href)} className={cn("relative flex h-10 items-center px-2.5 text-sm font-medium text-quiet transition-colors duration-150 hover:text-foreground aria-[current]:text-foreground lg:px-3.5", i.current && over && "underline decoration-1 underline-offset-8", focusRing, "focus-visible:-outline-offset-2")}>{i.label}</a>)}
    </nav>
  )
}
