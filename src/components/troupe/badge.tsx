import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva("inline-flex w-fit max-w-full shrink-0 items-center gap-1.5 rounded-md px-2.5 py-0.5 text-[13px] leading-5 font-medium whitespace-nowrap [&_svg]:size-3.5", {
  variants: {
    variant: {
      neutral: "bg-secondary text-secondary-foreground",
      outline: "border border-border text-quiet",
      agent: "bg-agent-soft text-agent-ink",
      success: "bg-success/12 text-success",
      warning: "bg-warning/12 text-warning",
      destructive: "border border-destructive/50 bg-background text-alarm",
    },
  },
  defaultVariants: { variant: "neutral" },
})

export function Badge({ className, variant, ...props }: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />
}
