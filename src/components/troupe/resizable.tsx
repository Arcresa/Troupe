"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

export interface ResizableProps extends Omit<React.ComponentProps<"div">, "children" | "onResize"> {
  /** Two parts. Put another Resizable inside one of them for three. */
  children: [React.ReactNode, React.ReactNode]
  /** Names the line between them: "Width of the file list". */
  label: string
  orientation?: "horizontal" | "vertical"
  /** Share of the first part, in percent. */
  defaultSize?: number
  min?: number
  max?: number
  onSizeChange?: (size: number) => void
}
/** Two parts with a line between them to move. Drag it, use the arrow keys, or press it twice to put it back. */
export function Resizable({ children, label, orientation = "horizontal", defaultSize = 50, min = 15, max = 85, onSizeChange, className, ...props }: ResizableProps) {
  const box = React.useRef<HTMLDivElement>(null)
  const [size, setSize] = React.useState(defaultSize)
  const [held, setHeld] = React.useState(false)
  const across = orientation === "horizontal"
  const id = React.useId()
  const set = (n: number) => {
    const to = Math.round(Math.max(min, Math.min(max, n)) * 10) / 10
    setSize(to)
    onSizeChange?.(to)
  }
  const rtl = () => across && getComputedStyle(box.current!).direction === "rtl"
  return (
    <div ref={box} data-slot="resizable" className={cn("flex size-full min-h-0 min-w-0", !across && "flex-col", held && "select-none", className)} {...props}>
      <div id={id} className={cn("min-h-0 min-w-0 shrink-0 overflow-auto", !held && "transition-[flex-basis] duration-150 ease-out motion-reduce:transition-none")} style={{ flexBasis: `calc(${size}% - 0.5px)` }}>{children[0]}</div>
      <div
        role="separator" tabIndex={0} aria-label={label} aria-controls={id} aria-orientation={across ? "vertical" : "horizontal"} aria-valuenow={Math.round(size)} aria-valuemin={min} aria-valuemax={max}
        onDoubleClick={() => set(defaultSize)}
        onPointerDown={(e) => (setHeld(true), e.currentTarget.setPointerCapture(e.pointerId))}
        onPointerMove={(e) => {
          if (!held) return
          const r = box.current!.getBoundingClientRect()
          const share = across ? (e.clientX - r.left) / r.width : (e.clientY - r.top) / r.height
          set((rtl() ? 1 - share : share) * 100)
        }}
        onPointerUp={() => setHeld(false)} onPointerCancel={() => setHeld(false)}
        onKeyDown={(e) => {
          const by = e.shiftKey ? 10 : 2
          const way = rtl() ? -1 : 1
          const to = { [across ? "ArrowLeft" : "ArrowUp"]: size - by * way, [across ? "ArrowRight" : "ArrowDown"]: size + by * way, Home: min, End: max, Enter: defaultSize }[e.key]
          if (to !== undefined) (e.preventDefault(), set(to))
        }}
        className={cn("group/line relative z-1 shrink-0 touch-none bg-border outline-none focus-visible:bg-ring", held && "bg-ring", across ? "w-px cursor-col-resize before:absolute before:inset-y-0 before:-inset-x-3" : "h-px cursor-row-resize before:absolute before:inset-x-0 before:-inset-y-3")}
      >
        <span aria-hidden className={cn("absolute top-1/2 left-1/2 -translate-1/2 border border-input bg-background transition-[scale,background-color] duration-150 group-hover/line:scale-125 group-focus-visible/line:border-ring group-focus-visible/line:bg-ring motion-reduce:transition-none", held && "border-ring bg-ring", across ? "h-5 w-2" : "h-2 w-5")} />
      </div>
      <div className="min-h-0 min-w-0 flex-1 overflow-auto">{children[1]}</div>
    </div>
  )
}
