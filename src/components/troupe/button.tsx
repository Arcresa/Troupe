import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"
import { Spinner } from "@/components/troupe/spinner"
import { cn } from "@/lib/utils"

export const focusRing =
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring forced-colors:focus-visible:outline-[Highlight]"

export const buttonVariants = cva(
  cn(
    "tp-press inline-flex shrink-0 items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap select-none",
    "disabled:pointer-events-none disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
    focusRing
  ),
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-foreground hover:bg-primary/85",
        /** Speaks for the agent in scope. Use for its main action only. */
        agent: "bg-agent-solid text-agent-on-solid hover:bg-agent-solid/88",
        secondary: "bg-secondary text-secondary-foreground hover:bg-accent-foreground/14",
        outline: "border border-input/70 bg-background hover:border-input hover:bg-muted",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/85",
        link: "h-auto! rounded-sm px-0! underline decoration-1 underline-offset-4 hover:decoration-2",
      },
      size: {
        sm: "h-8 px-3.5 text-[13px]",
        md: "h-10 px-4.5",
        lg: "h-12 px-6 text-base",
        icon: "size-10",
        "icon-sm": "size-8",
        "icon-xs": "size-6 [&_svg:not([class*='size-'])]:size-3.5",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  }
)

export interface ButtonProps extends React.ComponentProps<"button">, Omit<VariantProps<typeof buttonVariants>, "variant"> {
  /** "bare" has no look of its own: for a whole row, a picture or a word that can be pressed. Style it with className, and add focusRing. */
  variant?: VariantProps<typeof buttonVariants>["variant"] | "bare"
  asChild?: boolean
  /** Work has started: the words give way to a mark, the button keeps its width and its focus, and more presses do nothing. */
  loading?: boolean
}

export function Button({ className, variant, size, asChild, type, loading, children, onClick, ...props }: ButtonProps) {
  const look = variant === "bare" ? className : cn(buttonVariants({ variant, size }), className)
  if (asChild) return <Slot.Root data-slot="button" className={look} onClick={onClick} {...props}>{children}</Slot.Root>
  return (
    <button data-slot="button" type={type ?? "button"} aria-busy={loading || undefined} aria-disabled={loading || undefined} onClick={loading ? (e) => e.preventDefault() : onClick} className={cn(look, loading && "relative")} {...props}>
      {loading ? <><span className="inline-flex items-center gap-2 opacity-0">{children}</span><Spinner label="" className="tp-land absolute" /></> : children}
    </button>
  )
}
