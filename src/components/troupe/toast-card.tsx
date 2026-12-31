"use client"

import * as React from "react"
import { Check, CircleAlert, X } from "lucide-react"
import { Button } from "@/components/troupe/button"
import { IconButton } from "@/components/troupe/icon-button"
import { cn } from "@/lib/utils"

export interface ToastOptions {
  /** What happened, in a few words. */
  title: string
  detail?: string
  kind?: "done" | "problem"
  /** One shortcut, for something that can also be done elsewhere on the page. */
  action?: { label: string; onClick: () => void }
  /** Seconds until the action is no longer possible. The time left is shown. When it runs out, the message goes. */
  expires?: number
}

export interface ToastCardProps extends Omit<React.ComponentProps<"div">, "title">, Pick<ToastOptions, "title" | "detail" | "kind" | "action"> {
  /** Seconds left for the action. */
  left?: number
  onClose?: () => void
}

/** One message, for places that show messages in the page and not over it. */
export function ToastCard({ title, detail, kind, action, left, onClose, className, ...props }: ToastCardProps) {
  const Icon = kind === "problem" ? CircleAlert : Check
  return (
    <div data-slot="toast" className={cn("flex items-start gap-3 rounded-lg bg-popover p-3 ps-4 text-sm text-popover-foreground shadow-float", className)} {...props}>
      <Icon aria-hidden className={cn("mt-1 size-4 shrink-0", kind === "problem" ? "text-alarm" : "text-success")} />
      <div className="grid min-w-0 flex-1 gap-0.5 py-0.5">
        <p className="font-medium wrap-anywhere">{title}</p>
        {detail && <p className="wrap-anywhere text-quiet">{detail}</p>}
      </div>
      {action && <Button size="sm" variant="outline" onClick={action.onClick}>{action.label}{left !== undefined && <span className="text-quiet tabular-nums"><span className="sr-only">, </span>{left}s</span>}</Button>}
      {onClose && <IconButton label="Close message" onClick={onClose}><X /></IconButton>}
    </div>
  )
}
