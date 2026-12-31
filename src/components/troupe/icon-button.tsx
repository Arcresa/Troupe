import * as React from "react"
import { Button, type ButtonProps } from "@/components/troupe/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/troupe/tooltip"

export interface IconButtonProps extends Omit<ButtonProps, "children" | "aria-label"> {
  /** Required: names the button for screen readers and shows as its tooltip. */
  label: string
  /** Shown in the tooltip after the label, such as "⌘K". */
  shortcut?: string
  side?: React.ComponentProps<typeof TooltipContent>["side"]
  children: React.ReactNode
}

/** An icon on its own is a guess. This button cannot be made without a name. */
export function IconButton({ label, shortcut, side, variant = "ghost", size = "icon-sm", children, ...props }: IconButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button aria-label={label} aria-keyshortcuts={shortcut} variant={variant} size={size} {...props}>
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent side={side} shortcut={shortcut}>{label}</TooltipContent>
    </Tooltip>
  )
}
