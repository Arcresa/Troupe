"use client"

import * as React from "react"
import { Switch as S } from "radix-ui"
import { focusRing } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

/** The thumb stretches towards where it is going while it is held. */
export function Switch({ className, ...props }: React.ComponentProps<typeof S.Root>) {
  return (
    <S.Root
      data-slot="switch"
      className={cn("group/switch inline-flex h-6 w-10 shrink-0 items-center rounded-md border border-input bg-secondary p-0.5 transition-colors duration-200 data-[state=checked]:border-primary data-[state=checked]:bg-primary disabled:opacity-50", focusRing, className)}
      {...props}
    >
      <S.Thumb className="block h-4.5 w-4.5 rounded-sm border border-input bg-background transition-[translate,width] duration-300 ease-(--tp-settle) group-active/switch:w-5.5 data-[state=checked]:translate-x-4 data-[state=checked]:border-transparent group-active/switch:data-[state=checked]:translate-x-3 motion-reduce:transition-none rtl:data-[state=checked]:-translate-x-4 forced-colors:bg-[CanvasText]" />
    </S.Root>
  )
}
