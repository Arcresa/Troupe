"use client"

import * as React from "react"
import { Accordion as A } from "radix-ui"
import { focusRing } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

/** Several answers under each other. `type="single"` keeps one open at a time. */
export function Accordion({ className, ...props }: React.ComponentProps<typeof A.Root>) {
  return <A.Root data-slot="accordion" className={cn("divide-y divide-border border-y border-border", className)} {...props} />
}
export interface AccordionItemProps extends Omit<React.ComponentProps<typeof A.Item>, "title"> {
  title: React.ReactNode
  /** Level of the heading, so that the page keeps a true outline. */
  level?: 2 | 3 | 4
}
/** A question and what is under it. The plus turns into a minus as it opens. With nothing under it, it is a plain heading. */
export function AccordionItem({ title, level = 3, className, children, ...props }: AccordionItemProps) {
  const H = `h${level}` as const
  if (React.Children.toArray(children).length === 0) return <div data-slot="accordion-item" className={cn("min-w-0", className)}><H className="py-4 font-medium wrap-anywhere">{title}</H></div>
  return (
    <A.Item data-slot="accordion-item" className={cn("min-w-0", className)} {...props}>
      <A.Header asChild>
        <H>
          <A.Trigger className={cn("group/item flex w-full items-center gap-4 py-4 text-start font-medium wrap-anywhere", focusRing)}>
            <span className="min-w-0 flex-1">{title}</span>
            <svg viewBox="0 0 16 16" aria-hidden className="size-4 shrink-0 text-quiet transition-colors group-hover/item:text-foreground" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M2.5 8h11" />
              <path d="M8 2.5v11" className="origin-center transition-transform duration-200 ease-(--tp-out) group-data-[state=open]/item:rotate-90 motion-reduce:transition-none" />
            </svg>
          </A.Trigger>
        </H>
      </A.Header>
      <A.Content className="tp-fold"><div><div className="pe-8 pb-5 text-sm text-quiet">{children}</div></div></A.Content>
    </A.Item>
  )
}
