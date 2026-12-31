import * as React from "react"
import { Tooltip as T } from "radix-ui"
import { Kbd } from "@/components/troupe/kbd"
import { usePortal } from "@/components/troupe/portal-scope"
import { cn } from "@/lib/utils"

const Provided = React.createContext(false)
/** Put it round a toolbar or a page: once one tooltip has opened, its neighbours follow without the wait. */
export function TooltipProvider({ delayDuration = 250, skipDelayDuration = 400, ...props }: React.ComponentProps<typeof T.Provider>) {
  return <Provided.Provider value><T.Provider delayDuration={delayDuration} skipDelayDuration={skipDelayDuration} {...props} /></Provided.Provider>
}
/** Works with or without a provider higher up. */
export function Tooltip(props: React.ComponentProps<typeof T.Root>) {
  const root = <T.Root {...props} />
  return React.useContext(Provided) ? root : <TooltipProvider>{root}</TooltipProvider>
}
export const TooltipTrigger = T.Trigger
export interface TooltipContentProps extends React.ComponentProps<typeof T.Content> {
  /** Shown after the text, such as "V" or "⌘K". */
  shortcut?: string
  /** A picture above the text, of what the tool does. Say the same in the words: screen readers get only those. */
  picture?: React.ReactNode
}
/** A short note at the end of a leader line, as on a drawing. For a name, a shortcut or one sentence; never for anything people must read. */
export function TooltipContent({ className, sideOffset = 3, shortcut, picture, children, ...props }: TooltipContentProps) {
  return (
    <T.Portal container={usePortal()}>
      <T.Content
        data-slot="tooltip"
        sideOffset={sideOffset}
        collisionBoundary={usePortal()} collisionPadding={8}
        className={cn("tp-float z-50 max-w-72 bg-primary text-[13px] leading-snug text-balance text-primary-foreground [--tp-origin:var(--radix-tooltip-content-transform-origin)]", picture ? "w-56" : "px-2.5 py-1.5", className)}
        {...props}
      >
        {picture ? <><span aria-hidden className="block overflow-hidden border border-primary bg-background text-foreground">{picture}</span><span className="flex items-start justify-between gap-3 px-2.5 py-2"><span className="min-w-0">{children}</span>{shortcut && <Kbd plain className="shrink-0 font-sans opacity-70">{shortcut}</Kbd>}</span></> : <>{children}{shortcut && <Kbd plain className="ms-2 font-sans opacity-70">{shortcut}</Kbd>}</>}
        {/* The leader: a hairline that ends in a square dot on the thing itself. */}
        <T.Arrow width={5} height={9} asChild><svg viewBox="0 0 5 9" className="fill-primary"><path d="M2 0h1v5h2v4H0V5h2Z" /></svg></T.Arrow>
      </T.Content>
    </T.Portal>
  )
}
