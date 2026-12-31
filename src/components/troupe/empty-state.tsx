import * as React from "react"
import type { NoticeProps } from "@/components/troupe/notice"
import { cn } from "@/lib/utils"

/** Nothing here yet. Says what will appear, and offers the first step. */
export function EmptyState({ picture, title, children, actions, className, ...props }: Omit<NoticeProps, "kind"> & { picture?: React.ReactNode }) {
  return (
    <div data-slot="empty-state" className={cn("wrap-anywhere grid place-items-center gap-4 px-4 py-10 text-center", className)} {...props}>
      {picture}
      <div className="grid max-w-md gap-1.5">
        <h2 className="font-heading text-2xl font-semibold text-balance">{title}</h2>
        {children && <div className="text-quiet text-pretty">{children}</div>}
      </div>
      {actions}
    </div>
  )
}
