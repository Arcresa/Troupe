"use client"

import * as React from "react"
import { ScrollArea as S } from "radix-ui"
import { focusRing } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

export interface ScrollAreaProps extends Omit<React.ComponentProps<typeof S.Root>, "type" | "onScroll"> {
  /** Names what scrolls. The area can be reached by keyboard while there is something to scroll. */
  label: string
  orientation?: "vertical" | "horizontal" | "both"
  /** auto shows the bars whenever there is more. hover and scroll show them only then. */
  bars?: "auto" | "always" | "hover" | "scroll"
  /** Dots at the edges where more is hidden. */
  hints?: boolean
  /** Keeps it reachable by keyboard with nothing to scroll, for an area that answers to keys of its own. */
  keepFocusable?: boolean
  /** The element that really scrolls. */
  viewportRef?: React.Ref<HTMLDivElement>
  onScroll?: React.UIEventHandler<HTMLDivElement>
  viewportClassName?: string
  /** Gives what scrolls another role, such as a listbox whose keys are handled by the box above it. It is then not a stop for the Tab key. */
  viewportProps?: React.ComponentProps<"div">
}
/** Rows of dots, thinner and thinner, cut out of the background. Fewer above and below, where they would cover lines of text. */
const EDGE: Record<string, string> = {
  top: "inset-x-0 top-0 flex-col h-3", bottom: "inset-x-0 bottom-0 flex-col-reverse h-3",
  left: "inset-y-0 left-0 flex-row w-[18px]", right: "inset-y-0 right-0 flex-row-reverse w-[18px]",
}
function Hint({ side, on }: { side: keyof typeof EDGE; on: boolean }) {
  return (
    <span aria-hidden data-on={on} className={cn("pointer-events-none absolute z-1 flex transition-opacity duration-150 data-[on=false]:opacity-0 forced-colors:hidden", EDGE[side])}>
      {(side === "top" || side === "bottom" ? [2, 1] : [3, 2, 1]).map((n) => <span key={n} className="min-h-0 min-w-0 flex-1 bg-(--scroll-edge,var(--background))" style={{ maskImage: `var(--tp-dots-${n})` }} />)}
    </span>
  )
}

/** Scrolls like any page: wheel, touch, keys and a bar to drag. The bar is a square block on a line of dots, and looks the same in every browser. */
export function ScrollArea({ label, orientation = "vertical", bars = "auto", hints = true, keepFocusable, viewportRef, onScroll, viewportClassName, viewportProps, className, children, ...props }: ScrollAreaProps) {
  const own = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(viewportRef, () => own.current!)
  const [more, setMore] = React.useState({ top: false, bottom: false, left: false, right: false })
  const [reach, setReach] = React.useState(false)
  const measure = React.useCallback(() => {
    const el = own.current
    if (!el) return
    const [x, w] = [Math.abs(el.scrollLeft), el.scrollWidth - el.clientWidth]
    const [y, h] = [el.scrollTop, el.scrollHeight - el.clientHeight]
    const rtl = getComputedStyle(el).direction === "rtl"
    const [start, end] = [x > 1, x < w - 1]
    const next = { top: y > 1, bottom: y < h - 1, left: rtl ? end : start, right: rtl ? start : end }
    setMore((m) => (Object.keys(next).every((k) => m[k as keyof typeof m] === next[k as keyof typeof m]) ? m : next))
    // Someone who is on it now must not lose their place because it stopped having something to scroll.
    setReach(w > 1 || h > 1 || document.activeElement === el)
  }, [])
  React.useEffect(() => {
    const el = own.current!
    const watch = new ResizeObserver(measure)
    watch.observe(el)
    if (el.firstElementChild) watch.observe(el.firstElementChild)
    return () => watch.disconnect()
  }, [measure])
  const bar = (o: "vertical" | "horizontal") => (
    <S.Scrollbar orientation={o} className={cn("group/bar relative z-2 flex touch-none p-[3px] select-none", o === "vertical" ? "w-3.5" : "h-3.5 flex-col")}>
      <span aria-hidden className={cn("absolute bg-input/70 [mask:var(--tp-dots-1)] forced-colors:hidden", o === "vertical" ? "inset-y-1 left-1 w-1.5" : "inset-x-1 top-1 h-1.5")} />
      <S.Thumb className={cn("relative flex-1 bg-input transition-colors duration-100 group-hover/bar:bg-foreground forced-colors:bg-[ButtonText]", "before:absolute before:top-1/2 before:left-1/2 before:size-full before:min-h-6 before:min-w-6 before:-translate-x-1/2 before:-translate-y-1/2")} />
    </S.Scrollbar>
  )
  const down = orientation !== "horizontal"
  const across = orientation !== "vertical"
  return (
    <S.Root type={bars} data-slot="scroll-area" className={cn("relative min-h-0 min-w-0 overflow-hidden", className)} {...props}>
      <S.Viewport
        ref={own} role="region" aria-label={label} tabIndex={!viewportProps?.role && (reach || keepFocusable) ? 0 : undefined} {...viewportProps} onScroll={(e) => (measure(), onScroll?.(e))}
        // At its end the wheel goes on to the page. Only a list that floats over the page keeps it, so that the page behind stays where it is.
        // Radix lays the content out as a table, which stops long lines from wrapping. Only sideways scrolling needs that.
        className={cn("size-full max-h-[inherit] rounded-[inherit]", across && "overscroll-x-contain", reach && "[[data-radix-popper-content-wrapper]_&]:overscroll-contain", !across && "[&>div]:block! [&>div]:min-w-0!", focusRing, "focus-visible:-outline-offset-2", viewportClassName)}
      >
        {children}
      </S.Viewport>
      {hints && <>{down && <><Hint side="top" on={more.top} /><Hint side="bottom" on={more.bottom} /></>}{across && <><Hint side="left" on={more.left} /><Hint side="right" on={more.right} /></>}</>}
      {down && bar("vertical")}
      {across && bar("horizontal")}
      {down && across && <S.Corner />}
    </S.Root>
  )
}
