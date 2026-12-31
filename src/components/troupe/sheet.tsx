"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Dialog as D } from "radix-ui"
import { X } from "lucide-react"
import { useReturnFocus } from "@/hooks/troupe/use-return-focus"
import { Button } from "@/components/troupe/button"
import { usePortal } from "@/components/troupe/portal-scope"
import { cn } from "@/lib/utils"

export const Sheet = D.Root
export const SheetTrigger = D.Trigger
export const SheetClose = D.Close

const box = cva("tp-sheet fixed z-50 flex flex-col gap-4 overflow-y-auto rounded-xl bg-popover p-6 text-popover-foreground shadow-float outline-none", {
  variants: {
    side: {
      start: "inset-y-2 start-2 w-[min(22rem,88vw)] [--tp-from:-40px_0] rtl:[--tp-from:40px_0]",
      end: "inset-y-2 end-2 w-[min(26rem,92vw)] [--tp-from:40px_0] rtl:[--tp-from:-40px_0]",
      top: "inset-x-2 top-2 max-h-[85dvh] [--tp-from:0_-40px]",
      bottom: "inset-x-2 bottom-2 max-h-[85dvh]",
    },
  },
  defaultVariants: { side: "end" },
})
export interface SheetContentProps extends Omit<React.ComponentProps<typeof D.Content>, "title">, VariantProps<typeof box> {
  /** Required: names the sheet. */
  title: string
  description?: string
  /** Keeps the title for screen readers only. */
  hideTitle?: boolean
}
/** Slides in from an edge and keeps the page behind it in sight. */
export function SheetContent({ className, side, title, description, hideTitle, children, onCloseAutoFocus, ...props }: SheetContentProps) {
  const { giveBack, remember } = useReturnFocus(onCloseAutoFocus)
  return (
    <D.Portal container={usePortal()}>
      <D.Overlay className="tp-scrim fixed inset-0 z-50 bg-black/40" />
      <D.Content data-slot="sheet" onCloseAutoFocus={giveBack} className={cn(box({ side }), className)} {...(description ? {} : { "aria-describedby": undefined })} {...props}>
        {remember}
        <div className={cn("grid gap-1 pe-8", hideTitle && "sr-only")}>
          <D.Title className="font-heading text-xl font-semibold">{title}</D.Title>
          {description && <D.Description className="text-sm text-quiet">{description}</D.Description>}
        </div>
        {children}
        <D.Close asChild><Button aria-label="Close" variant="ghost" size="icon-sm" className="absolute end-3 top-3"><X /></Button></D.Close>
      </D.Content>
    </D.Portal>
  )
}
