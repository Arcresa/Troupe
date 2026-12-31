import * as React from "react"
import { ArrowRight, Package } from "lucide-react"
import { Badge } from "@/components/troupe/badge"
import { cn } from "@/lib/utils"

export interface PackageInfoProps extends Omit<React.ComponentProps<"div">, "children"> {
  name: string
  /** The version in use. */
  from?: string
  /** The version it would become. */
  to?: string
  change: "added" | "updated" | "removed"
  description?: string
  /** What else to know: "MIT", "12 kB", "No known problems". */
  facts?: string[]
  /** Something to look into before saying yes. */
  warning?: string
}
/** The first number of a version changes when old code may stop working. */
export const isBreaking = (from?: string, to?: string) => Boolean(from && to && from.replace(/^\D+/, "").split(".")[0] !== to.replace(/^\D+/, "").split(".")[0])
/** A package an agent wants to add, update or take out. Says plainly when an update may break something. */
export function PackageInfo({ name, from, to, change, description, facts, warning, className, ...props }: PackageInfoProps) {
  const breaking = change === "updated" && isBreaking(from, to)
  return (
    <div data-slot="package-info" className={cn("flex min-w-0 items-start gap-3 rounded-lg border border-border bg-card p-4 text-sm text-card-foreground", className)} {...props}>
      <Package aria-hidden className="mt-0.5 size-4.5 shrink-0 text-quiet" />
      <div className="grid min-w-0 flex-1 gap-1.5">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1"><span className="font-mono font-medium wrap-anywhere">{name}</span><span dir="ltr" className="inline-flex items-center gap-1.5 font-mono text-[13px] text-quiet">{from}{from && to && <><ArrowRight aria-hidden className="size-3.5" /><span className="sr-only">to</span></>}{to && <span className="text-foreground">{to}</span>}</span><Badge variant={breaking ? "warning" : change === "removed" ? "destructive" : change === "added" ? "success" : "neutral"}>{breaking ? "May break things" : change === "added" ? "New" : change === "removed" ? "Goes" : "Update"}</Badge></p>
        {description && <p className="wrap-anywhere text-quiet">{description}</p>}
        {facts && <ul role="list" className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-quiet">{facts.map((f) => <li key={f}>{f}</li>)}</ul>}
        {warning && <p className="text-[13px] text-warning">{warning}</p>}
      </div>
    </div>
  )
}
