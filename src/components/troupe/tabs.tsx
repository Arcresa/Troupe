"use client"

import * as React from "react"
import { Tabs as T } from "radix-ui"
import { useSlide } from "@/hooks/troupe/use-slide"
import { focusRing } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

export function Tabs({ className, ...props }: React.ComponentProps<typeof T.Root>) {
  return <T.Root data-slot="tabs" className={cn("flex min-w-0 flex-col gap-3", className)} {...props} />
}
export function TabsList({ className, children, ...props }: React.ComponentProps<typeof T.List>) {
  const { list, style } = useSlide<HTMLDivElement>("[data-state=active]", children)
  return (
    <T.List ref={list} data-slot="tabs-list" className={cn("relative flex gap-0.5 overflow-x-auto border-b border-border [scrollbar-width:none]", className)} {...props}>
      {children}
      <span aria-hidden style={style} className="pointer-events-none absolute top-0 left-0 border-b-2 border-foreground motion-reduce:transition-none!" />
    </T.List>
  )
}
export function TabsTrigger({ className, ...props }: React.ComponentProps<typeof T.Trigger>) {
  return <T.Trigger className={cn("inline-flex h-10 shrink-0 items-center gap-2 rounded-md px-3 text-sm font-medium text-quiet transition-colors duration-150 hover:text-foreground data-[state=active]:text-foreground [&_svg]:size-4", focusRing, "focus-visible:-outline-offset-2", className)} {...props} />
}
export function TabsContent({ className, ...props }: React.ComponentProps<typeof T.Content>) {
  return <T.Content className={cn("tp-turn min-w-0 flex-1 rounded-md", focusRing, className)} {...props} />
}
