"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

/** A box to type in with something in front or behind it: an icon, a unit, a button. All of it is one target. */
export function InputGroup({ className, onPointerDown, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      role="group" data-slot="input-group"
      onPointerDown={(e) => {
        onPointerDown?.(e)
        const on = e.target as HTMLElement
        if (on.closest("button, a, input, textarea, select")) return
        e.preventDefault()
        e.currentTarget.querySelector<HTMLElement>("input, textarea")?.focus()
      }}
      className={cn("flex min-h-10 w-full min-w-0 cursor-text items-center gap-2 rounded-lg border border-input/80 bg-background px-3 text-base transition-[border-color] duration-150 hover:border-input has-[:is(input,textarea):focus-visible]:outline-2 has-[:is(input,textarea):focus-visible]:outline-ring has-[[aria-invalid]]:border-2 has-[[aria-invalid]]:border-destructive has-[:disabled]:opacity-50 sm:text-sm has-[>button:last-child]:pe-1 has-[>button:first-child]:ps-1 forced-colors:has-[:is(input,textarea):focus-visible]:outline-[Highlight] [&_svg]:shrink-0", className)}
      {...props}
    />
  )
}
export function InputGroupInput({ className, ...props }: React.ComponentProps<"input">) {
  return <input data-slot="input-group-input" className={cn("h-full min-h-9 w-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-quiet", className)} {...props} />
}
/** Several lines, for a box that has buttons under it. It grows with what is written. */
export function InputGroupTextarea({ className, rows = 1, ...props }: React.ComponentProps<"textarea">) {
  return <textarea data-slot="input-group-textarea" rows={rows} className={cn("field-sizing-content w-full min-w-0 resize-none bg-transparent py-1.5 text-base leading-relaxed outline-none placeholder:text-quiet sm:text-sm", className)} {...props} />
}
/** Words or an icon beside the box. Not read out as part of the name, so say the same in the label if it matters. */
export function InputGroupText({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="input-group-text" className={cn("flex shrink-0 items-center gap-1.5 whitespace-nowrap text-quiet select-none [&_svg]:size-4", className)} {...props} />
}
