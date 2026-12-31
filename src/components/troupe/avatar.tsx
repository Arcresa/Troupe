"use client"

import * as React from "react"
import { Avatar as A } from "radix-ui"
import { cn } from "@/lib/utils"

export interface AvatarProps extends Omit<React.ComponentProps<typeof A.Root>, "children"> {
  name: string
  src?: string
  size?: number
  /** Set when the name is written beside it. */
  decorative?: boolean
  /** Whether the person is there now. Said in words as well. */
  online?: boolean
}
const initials = (name: string) => {
  const w = name.trim().split(/\s+/).filter(Boolean)
  return [w[0], w.length > 1 ? w.at(-1) : undefined].map((x) => (x ? [...x][0] : "")).join("").toUpperCase()
}
/** A person. People are round and have a photo or initials; agents are square and have a form. Nobody has to wonder which is which. */
export function Avatar({ name, src, size = 36, decorative, online, className, style, ...props }: AvatarProps) {
  const said = `${name}${online === undefined ? "" : online ? ", here now" : ", away"}`
  return (
    <A.Root data-slot="avatar" role={decorative ? undefined : "img"} aria-label={decorative ? undefined : said} aria-hidden={decorative || undefined} style={{ width: size, height: size, fontSize: size * 0.38, ...style }} className={cn("relative inline-grid shrink-0 place-items-center rounded-full", className)} {...props}>
      {src && <A.Image src={src} alt="" className="tp-word col-start-1 row-start-1 size-full rounded-full object-cover" />}
      <A.Fallback delayMs={src ? 300 : 0} className="col-start-1 row-start-1 grid size-full place-items-center rounded-full border border-border bg-secondary font-medium text-secondary-foreground">{initials(name)}</A.Fallback>
      {online !== undefined && <span className={cn("absolute end-0 bottom-0 size-[28%] min-h-2 min-w-2 border-2 border-background", online ? "bg-success" : "bg-input")} />}
    </A.Root>
  )
}
