"use client"

import * as React from "react"
import { Toggle as T } from "radix-ui"
import { buttonVariants } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

export interface ToggleProps extends React.ComponentProps<typeof T.Root> {
  size?: "sm" | "md" | "icon" | "icon-sm"
}
/** A button that stays down. Its words must not change with it: "Shadows" is on or off. With an icon alone, give it an aria-label. */
export function Toggle({ size = "sm", className, ...props }: ToggleProps) {
  return <T.Root data-slot="toggle" className={cn(buttonVariants({ variant: "outline", size }), "data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:text-primary-foreground forced-colors:data-[state=on]:outline-2", className)} {...props} />
}
