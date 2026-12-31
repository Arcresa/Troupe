"use client"

import { History } from "lucide-react"
import { AlertDialog, AlertDialogContent, AlertDialogTrigger } from "@/components/troupe/alert-dialog"
import { Button } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

/** A point you can return to. Says what will be lost before it goes back. */
export function Checkpoint({ label, time, loses, onRestore, className }: { label: string; time?: string; loses: string; onRestore: () => void; className?: string }) {
  return (
    <div data-slot="checkpoint" className={cn("wrap-anywhere flex min-w-0 items-center gap-3 text-[13px] text-quiet before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border", className)}>
      <History aria-hidden className="size-4 shrink-0" />
      <span className="min-w-0 truncate"><span className="font-medium text-foreground">{label}</span>{time && ` at ${time}`}</span>
      <AlertDialog>
        <AlertDialogTrigger asChild><Button variant="outline" size="sm" className="h-7 px-3">Go back here</Button></AlertDialogTrigger>
        <AlertDialogContent title={`Go back to "${label}"?`} description={loses} confirm="Go back" cancel="Stay here" onConfirm={onRestore} />
      </AlertDialog>
    </div>
  )
}
