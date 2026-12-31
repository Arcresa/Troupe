"use client"

import * as React from "react"
import { type Agent, AGENT_STATE_INFO, type AgentState } from "@/lib/troupe/agent"
import { avatarColours, type AvatarFrame, avatarLevels, type AvatarRecipe, encodeRecipe, PERFORMANCES, resolveRecipe } from "@/lib/troupe/avatar-engine"
import { dissolve, mosaic, toColour, toPixels } from "@/lib/troupe/dither"
import { useSteps } from "@/hooks/troupe/use-steps"
import { cn } from "@/lib/utils"

/** Pictures that have been drawn once. Loops repeat, so most frames come from here. */
const drawn = new Map<string, Uint8Array>()

function picture(code: string, cells: number, state: AgentState, frame: number, level?: number): Uint8Array {
  const key = `${code}/${cells}/${state}/${level === undefined ? frame : `l${Math.round(level * 12)}`}`
  let levels = drawn.get(key)
  if (!levels) {
    const pose = level === undefined ? PERFORMANCES[state].pose(frame) : { hour: 14, level: Math.round(level * 12) / 12 }
    levels = avatarLevels(resolveRecipe(code), { cells, pose }).levels
    if (drawn.size > 1500) drawn.clear()
    drawn.set(key, levels)
  }
  return levels
}

/** Small avatars draw one cell per pixel. Large ones have larger cells, so the dots stay part of the look. */
export const cellsFor = (size: number) => (size <= 40 ? size : size <= 80 ? Math.round(size / 1.5) : size <= 200 ? Math.round(size / 2) : Math.min(128, Math.round(size / 3)))

/** How a new form replaces the old one: through coarser and coarser blocks, then back. */
const MORPH = [3, 6, 12, -12, -6, -3]

export interface AgentAvatarProps extends Omit<React.ComponentProps<"span">, "children"> {
  /** The agent to draw. Its saved avatar code wins; otherwise its id is the seed. */
  agent?: Pick<Agent, "id" | "name" | "avatar">
  /** Draw this exact recipe instead, as the studio does. */
  recipe?: AvatarRecipe
  state?: AgentState
  size?: number
  frame?: AvatarFrame
  /** Live loudness from 0 to 1 while speaking. The form rises and falls with the voice. */
  level?: number
  /** Turn the form by moving the pointer across it. For a large avatar that is the subject of the page. */
  interactive?: boolean
  /** Set when the name is written right beside the avatar, so it is not read twice. */
  decorative?: boolean
}

export function AgentAvatar({ agent, recipe: given, state = "idle", size = 40, frame = "tile", level, decorative, interactive, className, style, ...props }: AgentAvatarProps) {
  const host = React.useRef<HTMLSpanElement>(null)
  const canvas = React.useRef<HTMLCanvasElement>(null)
  const code = encodeRecipe(given ?? resolveRecipe(agent?.avatar ?? agent?.id ?? "agent"))
  const cells = cellsFor(size)
  const shown = React.useRef<{ code: string; state: AgentState; cells: number; levels: Uint8Array } | null>(null)
  const change = React.useRef<{ from: Uint8Array; step: number; morph: boolean } | null>(null)
  const began = React.useRef(0)
  const turned = React.useRef<number | null>(null)

  const put = (levels: Uint8Array) => {
    const context = canvas.current?.getContext("2d")
    if (!context) return
    const colours = avatarColours(resolveRecipe(code).tone, state).map(toColour)
    context.putImageData(new ImageData(toPixels(levels, colours), cells, cells), 0, 0)
  }
  // The first picture is there before the browser paints.
  React.useLayoutEffect(() => {
    if (shown.current) return
    const levels = picture(code, cells, state, PERFORMANCES[state].rest)
    shown.current = { code, state, cells, levels }
    put(levels)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useSteps(
    host,
    (still, now) => {
      const act = PERFORMANCES[state]
      const was = shown.current
      if (was && was.cells === cells && !still && (was.code !== code || was.state !== state)) {
        change.current = { from: was.levels, step: 0, morph: was.code !== code }
        began.current = now
      }
      let levels: Uint8Array
      let wait = act.pace
      if (turned.current !== null && !still) {
        levels = avatarLevels(resolveRecipe(code), { cells, pose: { ...act.pose(act.rest), turn: turned.current } }).levels
        wait = 0
      } else if (level !== undefined && state === "speaking") (levels = picture(code, cells, state, 0, level)), (wait = 0)
      else levels = picture(code, cells, state, still ? act.rest : act.frames > 1 ? Math.floor((now - began.current) / act.pace) % act.frames : 0)
      shown.current = { code, state, cells, levels }
      const c = change.current
      if (c && !still) {
        // Another form comes through a mosaic. The same form in another state dissolves, dot by dot.
        const last = c.morph ? MORPH.length : 5
        if (c.step >= last || c.from.length !== levels.length) change.current = null
        else {
          const block = c.morph ? MORPH[c.step] : 0
          put(c.morph ? mosaic(block > 0 ? c.from : levels, cells, cells, Math.max(2, Math.round((Math.abs(block) * cells) / 80))) : dissolve(c.from, levels, cells, (c.step + 1) / 6))
          c.step++
          return 50
        }
      }
      put(levels)
      return wait
    },
    [code, state, cells, level]
  )

  // Under the pointer the form becomes a model on a turntable.
  const redraw = React.useRef<() => void>(() => {})
  redraw.current = () => {
    if (turned.current === null || !shown.current) return
    const act = PERFORMANCES[state]
    put(avatarLevels(resolveRecipe(code), { cells, pose: { ...act.pose(act.rest), turn: turned.current } }).levels)
  }
  React.useEffect(() => {
    const el = host.current
    if (!el || !interactive) return
    const move = (e: PointerEvent) => {
      const box = el.getBoundingClientRect()
      const to = Math.round((((e.clientX - box.left) / box.width - 0.5) * 180) / 9) * 9
      if (to === turned.current) return
      turned.current = to
      redraw.current()
    }
    const leave = () => {
      turned.current = null
      const act = PERFORMANCES[state]
      put(picture(code, cells, state, act.rest))
    }
    el.addEventListener("pointermove", move)
    el.addEventListener("pointerleave", leave)
    return () => {
      el.removeEventListener("pointermove", move)
      el.removeEventListener("pointerleave", leave)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [interactive, code, cells, state])

  return (
    <span
      ref={host}
      data-slot="agent-avatar"
      data-state={state}
      data-frame={frame}
      className={cn("relative inline-block shrink-0 select-none", frame === "tile" && "bg-[#0e0e0d]", frame === "circle" && "overflow-hidden rounded-full bg-[#0e0e0d]", className)}
      style={{ width: size, height: size, ...style }}
      {...(decorative ? { "aria-hidden": true } : { role: "img", "aria-label": `${agent?.name ?? "Agent"} ${AGENT_STATE_INFO[state].spoken}` })}
      {...props}
    >
      <canvas ref={canvas} width={cells} height={cells} className="block h-auto w-full [image-rendering:pixelated] forced-color-adjust-none" />
      {state === "waiting" && size >= 32 && <span className="tp-frame absolute inset-[calc(4px+2%)] tp-blink [--tp-frame:#fff] [--tp-handle:#0e0e0d]" />}
    </span>
  )
}
