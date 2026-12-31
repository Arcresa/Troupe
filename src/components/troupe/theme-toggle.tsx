"use client"

import * as React from "react"
import { spread, useTheme } from "@/hooks/troupe/use-theme"
import { IconButton, type IconButtonProps } from "@/components/troupe/icon-button"
import { cn } from "@/lib/utils"

const SUN = ["....#....", ".#.....#.", "...###...", "..#####..", "#.#####.#", "..#####..", "...###...", ".#.....#.", "....#...."]
const MOON = ["...####..", "..###....", ".###.....", ".###.....", ".###.....", ".####...#", "..######.", "...####..", "........."]
/** The order in which dots change places, taken from the same pattern as every other picture in the kit. */
const ORDER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

/** The sun of a drawing, which turns into a moon square by square. */
export function SunMoon({ dark, size = 18, className, ...props }: Omit<React.ComponentProps<"svg">, "children"> & { dark: boolean; size?: number }) {
  return (
    <svg viewBox="0 0 9 9" width={size} height={size} aria-hidden shapeRendering="crispEdges" className={cn("shrink-0", className)} {...props}>
      {SUN.flatMap((row, y) => [...row].map((_, x) => {
        const [a, b] = [SUN[y][x] === "#", MOON[y][x] === "#"]
        return (a || b) && <rect key={`${x}${y}`} x={x} y={y} width="1" height="1" fill="currentColor" style={{ opacity: (dark ? b : a) ? 1 : 0, transition: `opacity 1ms ${ORDER[(y % 4) * 4 + (x % 4)] * 18}ms` }} />
      }))}
    </svg>
  )
}

export interface ThemeToggleProps extends Omit<IconButtonProps, "label" | "children" | "onClick"> {
  /** What the button says in each case. */
  labels?: { toDark: string; toLight: string }
  /** Lets the new theme spread over the page from the button. */
  spreads?: boolean
}
/** Light or dark in one press. When the choice is what the system wants anyway, the page goes back to following the system. */
export function ThemeToggle({ labels = { toDark: "Use the dark theme", toLight: "Use the light theme" }, spreads = true, ...props }: ThemeToggleProps) {
  const { dark, flipTheme } = useTheme()
  return (
    <IconButton
      data-slot="theme-toggle" label={dark ? labels.toLight : labels.toDark}
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        if (spreads) spread(flipTheme, { x: r.left + r.width / 2, y: r.top + r.height / 2 })
        else flipTheme()
      }}
      {...props}
    >
      <SunMoon dark={dark} />
    </IconButton>
  )
}
