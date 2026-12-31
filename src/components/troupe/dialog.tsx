"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Dialog as D } from "radix-ui"
import { X } from "lucide-react"
import { useReturnFocus } from "@/hooks/troupe/use-return-focus"
import { Button } from "@/components/troupe/button"
import { usePortal } from "@/components/troupe/portal-scope"
import { cn } from "@/lib/utils"

export const Dialog = D.Root
export const DialogTrigger = D.Trigger
export const DialogClose = D.Close

const box = cva("tp-float tp-pop fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col gap-4 overflow-y-auto rounded-xl bg-popover p-6 text-popover-foreground shadow-float outline-none", {
  variants: { size: { sm: "max-w-sm", md: "max-w-lg", lg: "max-w-3xl", full: "h-[calc(100dvh-2rem)] max-w-[calc(100%-2rem)]" } },
  defaultVariants: { size: "md" },
})
export interface DialogContentProps extends Omit<React.ComponentProps<typeof D.Content>, "title">, VariantProps<typeof box> {
  /** Required: a dialog without a name is lost on screen reader users. */
  title: string
  description?: string
  /** Keeps the title for screen readers only. */
  hideTitle?: boolean
}
/** One thing to deal with before going on. */
export function DialogContent({ className, size, title, description, hideTitle, children, onCloseAutoFocus, ...props }: DialogContentProps) {
  const { giveBack, remember } = useReturnFocus(onCloseAutoFocus)
  return (
    <D.Portal container={usePortal()}>
      <D.Overlay className="tp-scrim fixed inset-0 z-50 bg-black/40" />
      <D.Content data-slot="dialog" onCloseAutoFocus={giveBack} className={cn(box({ size }), className)} {...(description ? {} : { "aria-describedby": undefined })} {...props}>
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
