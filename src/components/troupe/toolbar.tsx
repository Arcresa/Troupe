"use client"

import * as React from "react"
import { Toolbar as T } from "radix-ui"
import { buttonVariants } from "@/components/troupe/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/troupe/tooltip"
import { cn } from "@/lib/utils"

/** A row of tools with one tab stop. Arrow keys move along it. */
export function Toolbar({ className, label, ...props }: React.ComponentProps<typeof T.Root> & { label: string }) {
  return <TooltipProvider><T.Root aria-label={label} data-slot="toolbar" className={cn("flex w-fit max-w-full flex-wrap items-center gap-0.5 rounded-lg border border-border bg-background p-1 data-[orientation=vertical]:flex-col", className)} {...props} /></TooltipProvider>
}
interface Named {
  /** Names the tool and shows as its tooltip. */
  label: string
  /** Shown after the name in the tooltip. */
  shortcut?: string
}
function Tip({ label, shortcut, children }: Named & { children: React.ReactNode }) {
  return <Tooltip><TooltipTrigger asChild>{children}</TooltipTrigger><TooltipContent shortcut={shortcut}>{label}</TooltipContent></Tooltip>
}
const look = cn(buttonVariants({ variant: "ghost", size: "icon-sm" }), "data-[state=on]:bg-primary data-[state=on]:text-primary-foreground")

export function ToolbarButton({ label, shortcut, className, ...props }: React.ComponentProps<typeof T.Button> & Named) {
  return <Tip label={label} shortcut={shortcut}><T.Button aria-label={label} aria-keyshortcuts={shortcut} className={cn(look, className)} {...props} /></Tip>
}
/** One tool of several is in hand. Pressing it again keeps it. */
export function ToolbarChoice({ label, value, onValueChange, className, ...props }: { /** Names the group. */ label: string; value: string; onValueChange: (value: string) => void; className?: string; children: React.ReactNode }) {
  return <T.ToggleGroup type="single" aria-label={label} value={value} onValueChange={(v) => v && onValueChange(v)} className={cn("flex gap-0.5 in-data-[orientation=vertical]:flex-col", className)} {...props} />
}
export function ToolbarItem({ label, shortcut, className, ...props }: React.ComponentProps<typeof T.ToggleItem> & Named) {
  return <Tip label={label} shortcut={shortcut}><T.ToggleItem aria-label={label} aria-keyshortcuts={shortcut} className={cn(look, className)} {...props} /></Tip>
}
export function ToolbarSeparator({ className, ...props }: React.ComponentProps<typeof T.Separator>) {
  return <T.Separator className={cn("mx-1 h-5 w-px bg-border data-[orientation=horizontal]:mx-0 data-[orientation=horizontal]:my-1 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-5", className)} {...props} />
}
