import * as React from "react"
import { CopyButton } from "@/components/troupe/copy-button"
import { cn } from "@/lib/utils"

export interface Fact {
  label: string
  value: React.ReactNode
  /** Gives it a button that copies these words. */
  copy?: string
}
export interface DescriptionListProps extends Omit<React.ComponentProps<"dl">, "children"> {
  /** In the order they should be read. */
  items: Fact[]
  /** Names beside what they name, above it, or in a grid of small blocks. */
  layout?: "beside" | "above" | "grid"
  /** A line between two rows. */
  lines?: boolean
}

/** Names and what they stand for: the facts about a project, a run or a person. */
export function DescriptionList({ items, layout = "beside", lines = true, className, ...props }: DescriptionListProps) {
  return (
    <div className={cn("@container min-w-0", className)}>
      <dl data-slot="description-list" className={cn("text-sm", layout === "grid" ? "grid grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))] gap-x-6 gap-y-4" : "grid")} {...props}>
        {items.map((f) => (
          <div key={f.label} className={cn("min-w-0", layout !== "grid" && "py-2.5", lines && (layout === "grid" ? "border-t border-border pt-2.5" : "border-t border-border last:border-b"), layout === "beside" && "@sm:grid @sm:grid-cols-[minmax(7rem,30%)_minmax(0,1fr)] @sm:items-baseline @sm:gap-4")}>
            <dt className="text-quiet">{f.label}</dt>
            <dd className={cn("flex min-w-0 items-center justify-between gap-2 font-medium text-pretty", layout === "grid" && "text-base")}><span className="min-w-0 wrap-break-word">{f.value}</span>{f.copy && <CopyButton value={f.copy} label={`Copy ${f.label.toLowerCase()}`} className="-my-1.5 shrink-0" />}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
