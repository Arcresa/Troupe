"use client"

import { AlertDialog as A } from "radix-ui"
import { Button } from "@/components/troupe/button"
import { usePortal } from "@/components/troupe/portal-scope"

export const AlertDialog = A.Root
export const AlertDialogTrigger = A.Trigger

export interface AlertDialogContentProps {
  /** The question, with the thing it is about: "Delete Suki?" */
  title: string
  /** What will happen, and whether it can be undone. */
  description: string
  /** The main button's words. Name the act: "Delete Suki". */
  confirm: string
  cancel?: string
  onConfirm: () => void
  /** Colours the confirm button as a warning. */
  destructive?: boolean
}
/** For actions that cannot be undone. Focus starts on the safe choice. */
export function AlertDialogContent({ title, description, confirm, cancel = "Cancel", onConfirm, destructive = true }: AlertDialogContentProps) {
  return (
    <A.Portal container={usePortal()}>
      <A.Overlay className="tp-scrim fixed inset-0 z-50 bg-black/40" />
      <A.Content data-slot="alert-dialog" className="tp-float tp-pop fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 flex-col gap-4 overflow-y-auto rounded-xl bg-popover p-6 text-popover-foreground shadow-float outline-none">
        <A.Title className="font-heading text-xl font-semibold">{title}</A.Title>
        <A.Description className="text-sm text-quiet">{description}</A.Description>
        <div className="flex flex-wrap justify-end gap-2">
          <A.Cancel asChild><Button variant="outline">{cancel}</Button></A.Cancel>
          <A.Action asChild><Button onClick={onConfirm} variant={destructive ? "destructive" : "primary"}>{confirm}</Button></A.Action>
        </div>
      </A.Content>
    </A.Portal>
  )
}
