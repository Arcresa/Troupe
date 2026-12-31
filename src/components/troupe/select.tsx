"use client"

import * as React from "react"
import { Select as S } from "radix-ui"
import { Check, ChevronDown } from "lucide-react"
import { focusRing } from "@/components/troupe/button"
import { usePortal } from "@/components/troupe/portal-scope"
import { cn } from "@/lib/utils"

export const Select = S.Root
export const SelectGroup = S.Group
export const SelectValue = S.Value

export function SelectTrigger({ className, children, variant = "outline", ...props }: React.ComponentProps<typeof S.Trigger> & { variant?: "outline" | "ghost" }) {
  return (
    <S.Trigger
      data-slot="select-trigger"
      className={cn(
        "group/select inline-flex h-10 items-center justify-between gap-2 tp-press rounded-lg px-3.5 text-sm whitespace-nowrap disabled:opacity-50 data-[placeholder]:text-quiet [&>span]:truncate",
        variant === "outline" ? "border border-input/80 bg-background hover:border-input" : "h-8 rounded-md px-2.5 text-[13px] font-medium text-quiet hover:bg-accent hover:text-foreground",
        focusRing,
        className
      )}
      {...props}
    >
      {children}
      <S.Icon asChild><ChevronDown className="size-4 shrink-0 opacity-70 transition-transform duration-200 group-data-[state=open]/select:rotate-180 motion-reduce:transition-none" /></S.Icon>
    </S.Trigger>
  )
}
export function SelectContent({ className, children, ...props }: React.ComponentProps<typeof S.Content>) {
  return (
    <S.Portal container={usePortal()}>
      <S.Content data-slot="select-content" position="popper" sideOffset={6} collisionBoundary={usePortal()} collisionPadding={8} className={cn("tp-float z-50 max-h-(--radix-select-content-available-height) min-w-(--radix-select-trigger-width) overflow-hidden rounded-lg bg-popover text-popover-foreground shadow-float [--tp-origin:var(--radix-select-content-transform-origin)]", className)} {...props}>
        <S.Viewport className="p-1.5">{children}</S.Viewport>
      </S.Content>
    </S.Portal>
  )
}
export function SelectLabel({ className, ...props }: React.ComponentProps<typeof S.Label>) {
  return <S.Label className={cn("px-2 py-1.5 text-[13px] text-quiet", className)} {...props} />
}
export function SelectItem({ className, children, description, ...props }: React.ComponentProps<typeof S.Item> & { description?: React.ReactNode }) {
  return (
    <S.Item className={cn("relative grid cursor-default gap-0.5 rounded-sm py-2 ps-8 pe-3 text-sm outline-none select-none data-[disabled]:opacity-50 data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground forced-colors:data-[highlighted]:outline-2", className)} {...props}>
      <S.ItemIndicator className="absolute start-2 top-2.5"><Check className="size-4" /></S.ItemIndicator>
      <S.ItemText>{children}</S.ItemText>
      {description && <span className="text-[13px] text-quiet">{description}</span>}
    </S.Item>
  )
}
