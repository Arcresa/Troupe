import * as React from "react"
import { ArrowUpRight } from "lucide-react"
import { cn } from "@/lib/utils"

export interface LinkCardProps extends Omit<React.ComponentProps<"article">, "title" | "children"> {
  /** Where it goes. */
  href: string
  title: string
  description?: string
  /** Where it is from. Taken from the address when left out. */
  site?: string
  /** A picture of it, or anything drawn. */
  picture?: React.ReactNode | string
  /** The picture above the words, or beside them. */
  layout?: "beside" | "above"
}
const siteOf = (href: string) => { try { return new URL(href).hostname.replace(/^www\./, "") } catch { return "" } }

/** A page somewhere else, with enough of it to decide whether to go there. */
export function LinkCard({ href, title, description, site = siteOf(href), picture, layout = "beside", className, ...props }: LinkCardProps) {
  return (
    <article data-slot="link-card" className={cn("group/link relative grid min-w-0 overflow-hidden rounded-lg border border-border bg-card text-sm text-card-foreground transition-colors hover:border-foreground has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ring", picture && layout === "beside" && "grid-cols-[minmax(0,1fr)_34%]", className)} {...props}>
      <div className="grid content-center gap-1 p-4">
        <p className="flex items-center gap-1 text-[13px] text-quiet">{site}<ArrowUpRight aria-hidden className="size-3.5 transition-transform duration-200 ease-(--tp-out) group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 motion-reduce:transition-none rtl:-scale-x-100" /></p>
        <h4 className="line-clamp-2 font-heading text-base leading-snug font-semibold"><a href={href} target="_blank" rel="noreferrer" className="outline-none after:absolute after:inset-0">{title}<span className="sr-only"> (opens in a new tab)</span></a></h4>
        {description && <p className="line-clamp-2 text-muted-foreground">{description}</p>}
      </div>
      {picture && <div aria-hidden inert className={cn("relative min-h-28 overflow-hidden bg-muted", layout === "above" && "order-first aspect-video")}>{typeof picture === "string" ? <img src={picture} alt="" className="absolute inset-0 size-full object-cover" /> : <div className="absolute inset-0 *:h-full">{picture}</div>}</div>}
    </article>
  )
}
