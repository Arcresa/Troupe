"use client"

import * as React from "react"
import { dissolve } from "@/lib/troupe/dither"
import { useSteps } from "@/hooks/troupe/use-steps"
import { cn } from "@/lib/utils"

export interface DotTextProps extends Omit<React.ComponentProps<"span">, "children"> {
  /** The words. In any script: they are drawn with the page's own typeface. */
  children: string
  /** How many dots tall the line is. */
  rows?: number
  /** Width of one dot in pixels. The line shrinks when there is no room for it. */
  dot?: number
  /** How heavy the letters are. */
  weight?: number
  /** Shows the dots that are off as well, as on a departure board. */
  board?: boolean
}
interface Drawn { cells: number; on: Uint8Array }

function drawText(text: string, rows: number, weight: number, family: string, rtl: boolean): Drawn {
  const paper = document.createElement("canvas")
  const pen = paper.getContext("2d", { willReadFrequently: true })!
  // Drawn four times as large, then counted: a dot is on when nearly half of it is covered.
  const scale = 4
  const font = `${weight} ${rows * scale * 0.86}px ${family}`
  pen.font = font
  const cells = Math.max(1, Math.ceil(pen.measureText(text || " ").width / scale) + 2)
  paper.width = cells * scale
  paper.height = rows * scale
  pen.font = font
  pen.direction = rtl ? "rtl" : "ltr"
  pen.textAlign = "center"
  pen.textBaseline = "middle"
  pen.fillText(text, paper.width / 2, paper.height * 0.53)
  const { data } = pen.getImageData(0, 0, paper.width, paper.height)
  const on = new Uint8Array(cells * rows)
  for (let v = 0; v < rows; v++)
    for (let u = 0; u < cells; u++) {
      let sum = 0
      for (let y = 0; y < scale; y++) for (let x = 0; x < scale; x++) sum += data[((v * scale + y) * paper.width + u * scale + x) * 4 + 3]
      on[v * cells + u] = sum > 255 * scale * scale * 0.44 ? 1 : 0
    }
  return { cells, on }
}

/** Words on a board of dots. When they change, the old ones dissolve into the new ones. */
export function DotText({ children, rows = 18, dot = 6, weight = 650, board, className, style, ...props }: DotTextProps) {
  const host = React.useRef<HTMLSpanElement>(null)
  const canvas = React.useRef<HTMLCanvasElement>(null)
  const [cells, setCells] = React.useState(children.length * Math.round(rows * 0.55))
  const shown = React.useRef<{ key: string; drawn: Drawn; step: number } | null>(null)
  const [ready, setReady] = React.useState(false)
  // The typeface may arrive after the first picture.
  React.useEffect(() => void document.fonts?.ready.then(() => setReady(true)), [])
  const key = `${children}/${rows}/${weight}/${ready}`
  useSteps(
    host,
    (still) => {
      const el = canvas.current
      if (!el || !host.current) return 0
      const css = getComputedStyle(host.current)
      const now = drawText(children, rows, weight, css.fontFamily, css.direction === "rtl")
      const old = shown.current
      let grid = now.on
      let next = 0
      if (old && old.key !== key && !still) {
        const amount = ++old.step / 7
        // Both lines stand in the middle, so that letters which stay where they are don't move.
        const from = new Uint8Array(now.on.length)
        const shift = Math.round((now.cells - old.drawn.cells) / 2)
        if (old.drawn.on.length / old.drawn.cells === rows) for (let v = 0; v < rows; v++) for (let u = 0; u < now.cells; u++) from[v * now.cells + u] = u - shift >= 0 && u - shift < old.drawn.cells ? old.drawn.on[v * old.drawn.cells + u - shift] : 0
        grid = dissolve(from, now.on, now.cells, amount)
        next = amount < 1 ? 55 : 0
        if (amount >= 1) shown.current = { key, drawn: now, step: 0 }
      } else shown.current = { key, drawn: now, step: 0 }
      setCells(now.cells)
      // Three pixels for each dot leave a line of space between them.
      el.width = now.cells * 4
      el.height = rows * 4
      const pen = el.getContext("2d")!
      pen.fillStyle = css.color
      for (let k = 0; k < grid.length; k++) {
        if (!grid[k] && !board) continue
        pen.globalAlpha = grid[k] ? 1 : 0.13
        pen.fillRect((k % now.cells) * 4, Math.floor(k / now.cells) * 4, 3, 3)
      }
      return next
    },
    [key, board]
  )
  return (
    <span ref={host} role="img" aria-label={children} data-slot="dot-text" className={cn("inline-block max-w-full align-middle", className)} style={{ width: cells * dot, ...style }} {...props}>
      <canvas ref={canvas} className="block h-auto w-full" />
    </span>
  )
}
