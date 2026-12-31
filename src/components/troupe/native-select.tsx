import * as React from "react"
import { ChevronDown } from "lucide-react"
import { inputStyles } from "@/components/troupe/input"
import { cn } from "@/lib/utils"

/** The browser's own list, which phones show best of all. For long, plain lists in forms. */
export function NativeSelect({ className, children, ...props }: React.ComponentProps<"select">) {
  return (
    <span data-slot="native-select" className={cn("relative block min-w-0", className)}>
      <select className={cn(inputStyles, "h-10 appearance-none pe-10")} {...props}>{children}</select>
      <ChevronDown aria-hidden className="pointer-events-none absolute inset-y-0 end-3 my-auto size-4 text-quiet" />
    </span>
  )
}
