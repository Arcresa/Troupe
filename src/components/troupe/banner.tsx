import * as React from "react"
import { X } from "lucide-react"
import { IconButton } from "@/components/troupe/icon-button"
import { Pattern, type PatternName } from "@/components/troupe/pattern"
import { cn } from "@/lib/utils"

export interface BannerProps extends Omit<React.ComponentProps<"section">, "title"> {
  /** The news in one short sentence. */
  title: string
  /** One more sentence. It gives way first when there is little room. */
  children?: React.ReactNode
  /** One button or link. */
  action?: React.ReactNode
  /** Shows a button to close it. */
  onDismiss?: () => void
  /** How loud it is. */
  kind?: "plain" | "strong" | "agent"
  /** A drawing-office pattern behind the words. */
  pattern?: "none" | PatternName
}
const LOOK = {
  plain: { box: "border-b border-border bg-background", lines: "text-border" },
  strong: { box: "bg-primary text-primary-foreground", lines: "text-primary-foreground/15" },
  agent: { box: "bg-agent-soft text-foreground", lines: "text-agent-line" },
}

/** News across the whole width, at the top of a page. For things that concern everyone, not for something that went wrong. */
export function Banner({ title, children, action, onDismiss, kind = "strong", pattern = "none", className, ...props }: BannerProps) {
  return (
    <section aria-label={title} data-slot="banner" className={cn("@container relative overflow-hidden text-sm", LOOK[kind].box, className)} {...props}>
      {pattern !== "none" && <Pattern name={pattern} className={cn("[mask-image:linear-gradient(90deg,#000,transparent_18%_82%,#000)]", LOOK[kind].lines)} />}
      <div className={cn("relative flex min-h-11 flex-wrap items-center justify-center gap-x-4 gap-y-1 px-4 py-1.5", onDismiss && "pe-12")}>
        <p><span className="font-medium">{title}</span>{children && <span className="ms-2 hidden opacity-80 @2xl:inline">{children}</span>}</p>
        {action}
      </div>
      {onDismiss && <IconButton label="Close this message" side="bottom" onClick={onDismiss} className="absolute end-1.5 top-1.5 hover:bg-current/10 hover:text-current"><X aria-hidden /></IconButton>}
    </section>
  )
}
