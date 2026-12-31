"use client"

import * as React from "react"
import { useArrival } from "@/components/troupe/arrivals"
import { cn } from "@/lib/utils"

export interface UserMessageProps extends React.ComponentProps<"article"> {
  /** Who wrote it, for the hidden heading. */
  name?: string
}

/** What a person said: a filled bubble at the end. New ones rise from the message box. */
export function UserMessage({ name = "You", className, children, ...props }: UserMessageProps) {
  const arrival = useArrival()
  return (
    <article data-slot="user-message" className={cn(arrival, "ms-auto max-w-[85%] rounded-xl bg-secondary px-4.5 py-2.5 text-[15px] leading-relaxed wrap-anywhere whitespace-pre-wrap text-secondary-foreground", className)} {...props}>
      <h3 className="sr-only">{name} said</h3>
      {children}
    </article>
  )
}
