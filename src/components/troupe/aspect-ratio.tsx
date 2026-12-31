import * as React from "react"
import { cn } from "@/lib/utils"

/** Keeps the place for a picture before the picture is there, so that nothing jumps. */
export function AspectRatio({ ratio = 4 / 3, className, style, ...props }: React.ComponentProps<"div"> & { /** Width divided by height. */ ratio?: number }) {
  return <div data-slot="aspect-ratio" style={{ aspectRatio: ratio, ...style }} className={cn("relative w-full overflow-hidden [&>img]:size-full [&>img]:object-cover", className)} {...props} />
}
