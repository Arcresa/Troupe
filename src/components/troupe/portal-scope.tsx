"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

const Scope = React.createContext<HTMLElement | null>(null)
/** Where floating parts should be put. Undefined means the page's body. */
export const usePortal = () => React.useContext(Scope) ?? undefined

/**
 * Keeps menus, tooltips and dialogs inside this element instead of at the end of the page.
 * Needed in full screen, where the browser shows one element and nothing that lies outside it, and in shadow roots.
 */
export function PortalScope({ className, children, ...props }: React.ComponentProps<"div">) {
  const [host, setHost] = React.useState<HTMLElement | null>(null)
  return <div ref={setHost} data-slot="portal-scope" className={cn("relative", className)} {...props}><Scope.Provider value={host}>{children}</Scope.Provider></div>
}
