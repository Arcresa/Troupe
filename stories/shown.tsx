import * as React from "react"
import { cn } from "@/lib/utils"
import { PortalScope } from "@/components/troupe/portal-scope"

/** On for pictures of a component: what is open stays open. */
export const Pinned = React.createContext(false)

/** Something that starts open, so that a page shows it and not only the button for it. After that it behaves as always. */
export function useShown(first = true) {
  const pinned = React.useContext(Pinned)
  const [open, set] = React.useState(first)
  return { open, onOpenChange: (o: boolean) => (pinned ? undefined : set(o)) }
}
/** A small stage. Whatever opens inside stays inside, and what is open at the start does not take the focus. */
export function Stage({ children, className }: { children: React.ReactNode; className?: string }) {
  const [settled, settle] = React.useState(false)
  React.useEffect(() => {
    const t = setTimeout(() => settle(true), 120)
    return () => clearTimeout(t)
  }, [])
  return <PortalScope inert={!settled} className={cn("overflow-hidden border border-border bg-muted [contain:layout] bg-[radial-gradient(var(--border)_1px,transparent_1.2px)] [background-size:16px_16px]", className)}>{children}</PortalScope>
}
