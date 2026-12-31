"use client"

import * as React from "react"
import { CommandList, type CommandListProps } from "@/components/troupe/command"
import { Dialog, DialogContent } from "@/components/troupe/dialog"
import { Kbd } from "@/components/troupe/kbd"

export interface CommandDialogProps extends Omit<CommandListProps, "autoFocus" | "selected" | "className"> {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Opens with Ctrl or ⌘ and this key, from anywhere on the page. */
  hotkey?: string
}

/** Everything the product can do, one search away. */
export function CommandDialog({ open, onOpenChange, hotkey, onSelect, ...props }: CommandDialogProps) {
  const toggle = React.useRef(() => {})
  toggle.current = () => onOpenChange(!open)
  React.useEffect(() => {
    if (!hotkey) return
    const key = (e: KeyboardEvent) => e.key.toLowerCase() === hotkey && (e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && (e.preventDefault(), toggle.current())
    window.addEventListener("keydown", key)
    return () => window.removeEventListener("keydown", key)
  }, [hotkey])
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={props.label} hideTitle className="top-[12dvh] max-h-[min(34rem,76dvh)] max-w-xl translate-y-0 gap-0 overflow-hidden p-0 [&>[data-slot=button]]:end-2.5 [&>[data-slot=button]]:top-3">
        <CommandList autoFocus {...props} onSelect={(v) => (onOpenChange(false), onSelect(v))} className="flex-1 [&>[data-slot=command-search]]:pe-13" />
        <p aria-hidden className="flex shrink-0 items-center gap-5 border-t border-border px-3 py-2 text-[13px] text-quiet max-sm:hidden pointer-coarse:hidden">
          <span className="flex items-center gap-1.5"><Kbd>↑</Kbd><Kbd>↓</Kbd>Move</span>
          <span className="flex items-center gap-1.5"><Kbd>↵</Kbd>Open</span>
          <span className="flex items-center gap-1.5"><Kbd>Esc</Kbd>Close</span>
        </p>
      </DialogContent>
    </Dialog>
  )
}
