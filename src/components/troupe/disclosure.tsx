"use client"

import * as React from "react"
import { Collapsible as C } from "radix-ui"
import { ChevronRight } from "lucide-react"
import { focusRing } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

const Empty = React.createContext(false)

export interface DisclosureProps extends React.ComponentProps<typeof C.Root> {
  /** Nothing is folded away. The row stays, as plain words: no arrow, nothing to press, nothing that opens. */
  empty?: boolean
}
export function Disclosure({ empty = false, ...props }: DisclosureProps) {
  return <Empty.Provider value={empty}><C.Root {...props} /></Empty.Provider>
}

const row = "flex w-full items-center gap-2.5 rounded-lg text-start text-sm"
/** The one way anything in Troupe opens: a full-width row, chevron at the end that turns down. Write `enabled:hover:` for a hover, so that a row that can't open does not answer. */
export function DisclosureTrigger({ className, children, ...props }: Omit<React.ComponentProps<typeof C.Trigger>, "asChild">) {
  if (React.useContext(Empty)) return <div data-slot="disclosure-trigger" data-empty="" className={cn(row, className)}>{children}</div>
  return (
    <C.Trigger data-slot="disclosure-trigger" className={cn("group/disclosure", row, focusRing, className)} {...props}>
      {children}
      <ChevronRight aria-hidden className="ms-auto size-4 shrink-0 text-quiet transition-transform duration-200 ease-(--tp-out) motion-reduce:transition-none group-data-[state=open]/disclosure:rotate-90 rtl:rotate-180 rtl:group-data-[state=open]/disclosure:rotate-90" />
    </C.Trigger>
  )
}
/** What is folded away. `className` goes on the content itself, so its padding folds with it. */
export function DisclosureContent({ className, children, ...props }: Omit<React.ComponentProps<typeof C.Content>, "asChild">) {
  if (React.useContext(Empty)) return null
  return (
    <C.Content data-slot="disclosure-content" className="tp-fold" {...props}>
      <div><div className={className}>{children}</div></div>
    </C.Content>
  )
}
