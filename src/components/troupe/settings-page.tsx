"use client"

import * as React from "react"
import { focusRing } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

export interface SettingsPageProps extends Omit<React.ComponentProps<"div">, "title"> {
  title?: string
  sections: { id: string; title: string; note?: string; content: React.ReactNode }[]
}
/** Settings on one page, with their names beside them. Nothing is hidden behind a tab, so the browser's own search finds everything. */
export function SettingsPage({ title = "Settings", sections, className, ...props }: SettingsPageProps) {
  const id = React.useId()
  const root = React.useRef<HTMLDivElement>(null)
  const [at, setAt] = React.useState(sections[0]?.id)
  React.useEffect(() => {
    const all = [...(root.current?.querySelectorAll<HTMLElement>("[data-settings]") ?? [])]
    const seen = new Map<string, boolean>()
    const io = new IntersectionObserver((list) => {
      list.forEach((e) => seen.set((e.target as HTMLElement).dataset.settings!, e.isIntersecting))
      const first = all.find((s) => seen.get(s.dataset.settings!))
      if (first) setAt(first.dataset.settings!)
    }, { rootMargin: "-10% 0px -55% 0px" })
    all.forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [sections.length])
  return (
    <div ref={root} data-slot="settings-page" className={cn("wrap-anywhere @container min-w-0 bg-background text-sm text-foreground", className)} {...props}>
      <div className="mx-auto grid max-w-6xl gap-x-14 gap-y-8 p-6 @3xl:grid-cols-[13rem_minmax(0,1fr)] @3xl:p-10">
        <div className="@3xl:sticky @3xl:top-8 @3xl:self-start"><h1 className="mb-5 font-heading text-3xl font-semibold">{title}</h1><nav aria-label={title}><ul role="list" className="flex flex-wrap gap-1 @3xl:grid">{sections.map((s) => <li key={s.id}><a href={`#${id}${s.id}`} aria-current={at === s.id ? "true" : undefined} onClick={(e) => { e.preventDefault(); const h = document.getElementById(`${id}${s.id}`); h?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" }); h?.focus({ preventScroll: true }); setAt(s.id) }} className={cn("block rounded-md border-s-2 border-transparent px-3 py-2 text-quiet hover:text-foreground aria-[current]:border-foreground aria-[current]:font-medium aria-[current]:text-foreground", focusRing)}>{s.title}</a></li>)}</ul></nav></div>
        <div className="grid min-w-0 gap-14">{sections.map((s) => <section key={s.id} data-settings={s.id} aria-labelledby={`${id}${s.id}`} className="grid min-w-0 gap-5"><div className="grid gap-1 border-t border-foreground pt-4"><h2 id={`${id}${s.id}`} tabIndex={-1} className="scroll-mt-8 font-heading text-xl font-semibold outline-none">{s.title}</h2>{s.note && <p className="max-w-[60ch] text-quiet">{s.note}</p>}</div>{s.content}</section>)}</div>
      </div>
    </div>
  )
}
