import * as React from "react"
import { ArrowUpRight } from "lucide-react"
import { cn } from "@/lib/utils"

export interface BentoGridProps extends React.ComponentProps<"ul"> {
  /** Names what is shown together. */
  label: string
  /** Fields across, where there is room. */
  columns?: 2 | 3 | 4
  /** Height of one row in pixels. */
  row?: number
}
/** Things of different size and weight on one grid, packed without holes. */
export function BentoGrid({ label, columns = 3, row = 200, className, style, ...props }: BentoGridProps) {
  return (
    <div className="@container w-full min-w-0">
      <ul role="list" aria-label={label} data-slot="bento-grid" className={cn("grid auto-rows-[minmax(var(--bento-row),auto)] grid-flow-row-dense gap-2.5 @md:grid-cols-2", columns === 3 && "@3xl:grid-cols-3", columns === 4 && "@3xl:grid-cols-4", className)} style={{ "--bento-row": `${row}px`, ...style } as React.CSSProperties} {...props} />
    </div>
  )
}

export interface BentoItemProps extends Omit<React.ComponentProps<"li">, "title"> {
  title: string
  /** One sentence. */
  about?: string
  /** A picture, a chart or a live part. It takes all the room the words leave. */
  children?: React.ReactNode
  /** Fields across. */
  wide?: 1 | 2
  /** Rows down. */
  tall?: 1 | 2
  /** Makes the whole field a link. */
  href?: string
  /** The ground it stands on. */
  tone?: "plain" | "dark" | "agent"
  /** Puts the words on top. */
  words?: "top" | "bottom"
}
const TONE = { plain: "border border-border bg-card text-card-foreground", dark: "dark bg-[#0e0e0d] text-[#f3f1ec]", agent: "bg-agent-soft text-foreground" }
export function BentoItem({ title, about, children, wide = 1, tall = 1, href, tone = "plain", words = "bottom", className, ...props }: BentoItemProps) {
  return (
    <li data-slot="bento-item" className={cn("group/bento relative grid min-w-0 overflow-hidden rounded-lg text-sm", words === "top" ? "grid-rows-[auto_minmax(0,1fr)]" : "grid-rows-[minmax(0,1fr)_auto]", TONE[tone], wide === 2 && "@md:col-span-2", tall === 2 && "row-span-2", href && "has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ring", className)} {...props}>
      <div className={cn("relative min-h-0 min-w-0 overflow-hidden", words === "top" && "order-2")}>{children}</div>
      <div className="flex items-end justify-between gap-3 p-4">
        <div className="min-w-0"><h3 className="font-heading text-base leading-tight font-semibold">{href ? <a href={href} className="outline-none after:absolute after:inset-0">{title}</a> : title}</h3>{about && <p className="pt-1 text-pretty opacity-75">{about}</p>}</div>
        {href && <ArrowUpRight aria-hidden className="size-4 shrink-0 transition-transform duration-200 ease-(--tp-out) group-hover/bento:translate-x-0.5 group-hover/bento:-translate-y-0.5 motion-reduce:transition-none rtl:-scale-x-100" />}
      </div>
    </li>
  )
}
