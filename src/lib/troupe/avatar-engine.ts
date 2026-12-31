import type { AgentState } from "@/lib/troupe/agent"
import { extentOf, render, TALLEST, toLevels, volumeFrom, type Picture, type View, type Volume } from "@/lib/troupe/dither"
import { isHex, resolveTone, TONE_NAMES } from "@/lib/troupe/tones"

/**
 * Troupe avatar engine. No React, no DOM, no dependencies.
 *
 * An agent is a form: a small volume in light and shadow, grown from its name.
 *
 *   recipeFromSeed("nadia")            same seed, same form, forever
 *   encodeRecipe(recipe)               "vault.signal.3.2.5.1.0", short enough for a database column
 *   avatarLevels(recipe, { cells })    the dithered picture as a grid of small numbers
 *   avatarToSvg(recipe, { state })     a standalone SVG string for emails, favicons and servers
 *
 * A form is chosen once. State never changes what it is, only its light, its turn and how much of it stands.
 */

/** What the form is made of. */
export const AVATAR_STYLES = ["blocks", "terraces", "vaults", "stairs", "shell", "fins"] as const
export type AvatarStyle = (typeof AVATAR_STYLES)[number]
export const AVATAR_STYLE_NAMES: Record<AvatarStyle, string> = { blocks: "Blocks", terraces: "Terraces", vaults: "Vaults", stairs: "Stairs", shell: "Shell", fins: "Fins" }

export const AVATAR_FRAMES = ["tile", "circle", "none"] as const
export type AvatarFrame = (typeof AVATAR_FRAMES)[number]

/** Values are numbered so they can grow. Never reorder or remove one: saved codes point at them. */
export const AVATAR_PARTS = {
  plan: ["Square", "Circle", "Cross", "Octagon", "Slab", "Corner", "Ring", "T-shape"],
  profile: ["Level", "Rising", "Peak", "Valley", "Ridge", "Diagonal", "Wave", "Skyline"],
  modules: ["Two", "Three", "Four", "Five", "Six", "Seven"],
  cut: ["Whole", "Courtyard", "Missing corner", "Passage", "Slot", "Split level"],
  facing: ["North", "East", "South", "West"],
} as const
export const AVATAR_PART_NAMES = { plan: "Plan", profile: "Profile", modules: "Modules", cut: "Cut", facing: "Facing" } as const

export type AvatarPart = keyof typeof AVATAR_PARTS
export const AVATAR_PART_KEYS = Object.keys(AVATAR_PARTS) as AvatarPart[]

export interface AvatarRecipe extends Record<AvatarPart, number> {
  style: AvatarStyle
  /** A tone name, or a six-digit hex brand colour. */
  tone: string
}

/* ---------------------------------------------------------------- seeds -- */

function hash(text: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193)
  h ^= h >>> 16
  h = Math.imul(h, 0x85ebca6b)
  h ^= h >>> 13
  h = Math.imul(h, 0xc2b2ae35)
  return (h ^ (h >>> 16)) >>> 0
}

/** Each part draws from its own salted hash, so a new part never reshuffles existing forms. */
const pick = (seed: string, salt: string, n: number) => hash(`${salt}/${seed}`) % n

export function recipeFromSeed(seed: string, fixed: Partial<AvatarRecipe> = {}): AvatarRecipe {
  const parts = Object.fromEntries(AVATAR_PART_KEYS.map((key) => [key, pick(seed, key, AVATAR_PARTS[key].length)])) as Record<AvatarPart, number>
  return {
    style: AVATAR_STYLES[pick(seed, "style", AVATAR_STYLES.length)],
    tone: TONE_NAMES[pick(seed, "tone", TONE_NAMES.length)],
    ...parts,
    ...fixed,
  }
}

export function encodeRecipe(r: AvatarRecipe): string {
  return [r.style, r.tone.replace("#", "x"), ...AVATAR_PART_KEYS.map((k) => r[k])].join(".")
}

export function decodeRecipe(code: string): AvatarRecipe | null {
  const [style, rawTone, ...nums] = code.trim().split(".")
  if (!AVATAR_STYLES.includes(style as AvatarStyle) || nums.length !== AVATAR_PART_KEYS.length) return null
  const tone = /^x[0-9a-f]{6}$/i.test(rawTone) ? `#${rawTone.slice(1)}` : rawTone
  if (!isHex(tone) && !(TONE_NAMES as string[]).includes(tone)) return null
  const parts = {} as Record<AvatarPart, number>
  for (const [i, key] of AVATAR_PART_KEYS.entries()) {
    const n = Number(nums[i])
    if (!/^\d+$/.test(nums[i]) || n >= AVATAR_PARTS[key].length) return null
    parts[key] = n
  }
  return { style: style as AvatarStyle, tone, ...parts }
}

/** Accepts a saved code or any other string, which is then used as a seed. */
export function resolveRecipe(codeOrSeed: string): AvatarRecipe {
  return decodeRecipe(codeOrSeed) ?? recipeFromSeed(codeOrSeed)
}

/* ----------------------------------------------------------------- form -- */

const REACH = 0.84
const PLANS: ((x: number, y: number) => boolean)[] = [
  (x, y) => Math.max(Math.abs(x), Math.abs(y)) < 0.78,
  (x, y) => Math.hypot(x, y) < REACH,
  (x, y) => (Math.abs(x) < 0.32 && Math.abs(y) < REACH) || (Math.abs(y) < 0.32 && Math.abs(x) < REACH),
  (x, y) => Math.max(Math.abs(x), Math.abs(y)) < 0.8 && Math.abs(x) + Math.abs(y) < 1.13,
  (x, y) => Math.abs(x) < REACH && Math.abs(y) < 0.44,
  (x, y) => Math.max(Math.abs(x), Math.abs(y)) < 0.8 && !(x > -0.08 && y > -0.08),
  (x, y) => Math.hypot(x, y) < REACH && Math.hypot(x, y) > 0.38,
  (x, y) => (y < -0.2 && y > -0.8 && Math.abs(x) < 0.8) || (Math.abs(x) < 0.3 && Math.abs(y) < 0.8),
]
const noise = (seed: number, i: number, j: number) => (hash(`${seed}/${i}/${j}`) % 1000) / 1000
const PROFILES: ((x: number, y: number, seed: number) => number)[] = [
  () => 0.6,
  (x) => 0.5 + x * 0.56,
  (x, y) => 1 - Math.max(Math.abs(x), Math.abs(y)) * 0.95,
  (x, y) => 0.16 + Math.max(Math.abs(x), Math.abs(y)) * 0.95,
  (_, y) => 1 - Math.abs(y) * 1.05,
  (x, y) => 0.5 + (x + y) * 0.36,
  (x, y) => 0.55 + 0.42 * Math.sin(x * 3.4 + 0.5) * Math.cos(y * 2),
  (x, y, seed) => 0.16 + noise(seed, Math.floor((x + 1) * 2.5), Math.floor((y + 1) * 2.5)) ** 1.4 * 0.95,
]
const CUTS: ((x: number, y: number, h: number) => number)[] = [
  (_x, _y, h) => h,
  (x, y, h) => (Math.max(Math.abs(x), Math.abs(y)) < 0.27 ? 0.05 : h),
  (x, y, h) => (x > 0.22 && y > 0.22 ? 0 : h),
  (_x, y, h) => (Math.abs(y) < 0.15 ? 0.05 : h),
  (x, _y, h) => (Math.abs(x - 0.2) < 0.08 ? 0 : h),
  (x, _y, h) => (x < 0 ? h * 0.55 : h),
]

/** Moves a volume so that its footprint sits in the middle of the grid, and it turns about its own centre. */
function centre({ size, heights }: Volume) {
  let [x0, x1, y0, y1] = [size, 0, size, 0]
  heights.forEach((h, k) => {
    if (!h) return
    const [x, y] = [k % size, Math.floor(k / size)]
    ;[x0, x1, y0, y1] = [Math.min(x0, x), Math.max(x1, x), Math.min(y0, y), Math.max(y1, y)]
  })
  const [dx, dy] = [Math.round((size - 1 - x0 - x1) / 2), Math.round((size - 1 - y0 - y1) / 2)]
  if (!dx && !dy) return
  const from = heights.slice()
  heights.fill(0)
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) heights[(y + dy) * size + x + dx] = from[y * size + x]
}

const built = new Map<string, Volume>()
/** The form itself, as a height field. Kept, because one form is drawn many times. */
export function avatarVolume(recipe: AvatarRecipe, size = 72): Volume {
  const key = `${size}/${encodeRecipe({ ...recipe, tone: "" })}`
  const old = built.get(key)
  if (old) return old
  const { style } = recipe
  const n = recipe.modules + 2
  const seed = recipe.plan * 64 + recipe.cut * 8 + recipe.modules
  const profile = (x: number, y: number) => Math.min(1.12, Math.max(0.14, PROFILES[recipe.profile](x, y, seed)))
  /** The middle and the inner position of the module that a point falls in. */
  const module = (v: number, count = n): [middle: number, inner: number] => {
    const i = Math.floor(((v + REACH) / (REACH * 2)) * count)
    const middle = ((i + 0.5) / count) * REACH * 2 - REACH
    return [middle, ((v - middle) / REACH) * count]
  }
  const element = (x: number, y: number): number => {
    if (style === "blocks") {
      const [[mx, ix], [my, iy]] = [module(x), module(y)]
      return Math.max(Math.abs(ix), Math.abs(iy)) > 0.8 ? 0.05 : profile(mx, my)
    }
    if (style === "terraces") {
      // Whole floors only, so every edge is a storey.
      const floors = n + 1
      return (Math.floor(profile(x, y) * floors) + 0.6) / floors
    }
    if (style === "vaults") {
      const [[mx, ix], [my, iy]] = [module(x, Math.min(n, 5) - 1), module(y, Math.min(n, 5) - 1)]
      const span = 0.78 / (Math.min(n, 5) - 1)
      const r = Math.hypot(ix, iy)
      const wall = profile(mx, my) * 0.55
      return r < 0.94 ? wall + Math.sqrt(1 - (r / 0.94) ** 2) * span * 1.05 : wall * 0.92
    }
    if (style === "stairs") {
      const steps = n * 3
      const turn = (Math.atan2(y, x) / (Math.PI * 2) + 1) % 1
      const up = (Math.floor(turn * steps) + 1) / steps
      if (Math.hypot(x, y) < 0.14) return 1.12
      return 0.06 + up * (0.55 + profile(0.4, 0.4) * 0.5)
    }
    if (style === "shell") return 0.14 + profile(x, y) * 0.52 + (0.5 + 0.5 * Math.sin(x * (n - 0.5) * 1.5 + y * 1.2)) * 0.36
    const [mx, ix] = module(x, n + 1)
    return Math.abs(ix) > 0.46 ? 0.05 : profile(mx, y)
  }
  const spin = [[1, 0], [0, 1], [-1, 0], [0, -1]][recipe.facing]
  const volume = volumeFrom(size, (gx, gy) => {
    const [x, y] = [gx * spin[0] - gy * spin[1], gx * spin[1] + gy * spin[0]]
    return PLANS[recipe.plan](x, y) ? Math.min(TALLEST, CUTS[recipe.cut](x, y, element(x, y))) : 0
  })
  centre(volume)
  if (built.size > 400) built.clear()
  built.set(key, volume)
  return volume
}

/* ---------------------------------------------------------- performance -- */

export interface Pose extends View {
  /** How much of the height stands, from 0 to 1. */
  standing?: number
  /** Heights ripple outwards from the middle: where the wave is, and how strong. */
  ripple?: [at: number, strength: number]
  /** Loudness from 0 to 1. The form moves like a level meter. */
  level?: number
  /** Cuts the form in two and slides the upper part aside. */
  slip?: number
}
export interface Performance {
  /** Number of frames before it repeats. 1 means it holds still. */
  frames: number
  /** Milliseconds per frame. Movement is stepped on purpose, like a turntable. */
  pace: number
  pose: (frame: number) => Pose
  /** The frame to hold when nothing may move. */
  rest: number
}

/** What each state does to a form. Every one also reads as a still picture. */
export const PERFORMANCES: Record<AgentState, Performance> = {
  // Stands still in afternoon light.
  idle: { frames: 1, pace: 0, rest: 0, pose: () => ({ hour: 14.5 }) },
  // Sound arrives: a wave runs through it.
  listening: { frames: 14, pace: 90, rest: 4, pose: (f) => ({ hour: 14, ripple: [f / 14, 0.3] }) },
  // Turned over and looked at from every side.
  thinking: { frames: 36, pace: 90, rest: 3, pose: (f) => ({ hour: 14.5, turn: f * 10 }) },
  // Built up storey by storey.
  working: { frames: 18, pace: 100, rest: 8, pose: (f) => ({ hour: 13, standing: Math.min(1, 0.12 + f / 13) }) },
  // Rises and falls with the voice.
  speaking: { frames: 16, pace: 80, rest: 3, pose: (f) => ({ hour: 14, level: 0.5 + 0.5 * Math.sin((f / 16) * Math.PI * 4 + 0.4) * Math.cos((f / 16) * Math.PI * 2 + 1) }) },
  // The sun stops low. Long shadows, and a frame around it that asks for you.
  waiting: { frames: 1, pace: 0, rest: 0, pose: () => ({ hour: 16.6 }) },
  // Full noon light. Nothing hidden.
  done: { frames: 1, pace: 0, rest: 0, pose: () => ({ hour: 11.4 }) },
  // Out of line.
  error: { frames: 1, pace: 0, rest: 0, pose: () => ({ hour: 14.5, slip: 0.2 }) },
  // Only the drawing is left.
  offline: { frames: 1, pace: 0, rest: 0, pose: () => ({ wire: true }) },
}

function shaped(volume: Volume, { standing, ripple, level }: Pose): Volume {
  if (standing === undefined && !ripple && level === undefined) return volume
  const { size, heights } = volume
  const out = new Float32Array(heights.length)
  const [, peak] = extentOf(volume)
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      const k = j * size + i
      let h = heights[k]
      if (!h) continue
      if (standing !== undefined) h = Math.min(h, Math.max(0.05, standing * peak))
      if (ripple) {
        const r = Math.hypot(i / size - 0.5, j / size - 0.5) * 1.5
        h = Math.max(0.05, h * (0.82 + ripple[1] * Math.sin((r - ripple[0]) * Math.PI * 2)))
      }
      // Bands across the form answer the voice by different amounts, as in a level meter.
      if (level !== undefined) h = Math.max(0.05, h * (0.42 + level * (0.4 + 0.5 * Math.abs(Math.sin(Math.floor((i / size) * 7) * 2.3 + 1)))))
      out[k] = Math.round(h * 40) / 40
    }
  return { size, heights: out }
}

export interface AvatarPicture { cells: number; levels: Uint8Array }

/** The dithered picture: a square grid where 0 is empty and 1 to 3 run from dark to light. */
export function avatarLevels(recipe: AvatarRecipe, { cells, pose = {} }: { cells: number; pose?: Pose }): AvatarPicture {
  const whole = avatarVolume(recipe, cells < 40 ? 44 : cells < 90 ? 72 : 104)
  const volume = shaped(whole, pose)
  const picture: Picture = render(volume, cells, cells, { ...pose, fit: extentOf(whole), lines: cells >= 56 || pose.wire })
  if (pose.slip) {
    const { light } = picture
    const cut = Math.floor(cells * 0.5)
    const by = Math.max(1, Math.round(cells * pose.slip * 0.6))
    for (let v = 0; v < cut; v++) {
      const row = light.slice(v * cells, (v + 1) * cells)
      for (let u = 0; u < cells; u++) light[v * cells + u] = u >= by ? row[u - by] : -1
    }
    light.fill(-1, (cut - 1) * cells, cut * cells)
  }
  return { cells, levels: toLevels(picture, 3) }
}

/* ------------------------------------------------------------- outside --- */

export interface AvatarOptions {
  state?: AgentState
  frame?: AvatarFrame
  /** Pixels across. More cells, finer drawing, larger file. */
  cells?: number
  title?: string
  size?: number
  /** Plays the state as a stepped loop, in plain SVG. A form at rest goes round on a turntable. */
  animated?: boolean
}

/** The near-black that every form stands in front of. */
export const NIGHT = "#0E0E0D"

/** The colours of a form, from dark to light. */
export function avatarColours(tone: string, state?: AgentState): [string, string, string] {
  const t = resolveTone(state === "offline" ? "concrete" : tone)
  return [t.shade, t.body, t.tile]
}

function levelsToPaths({ cells, levels }: AvatarPicture, colours: string[]): string {
  return colours
    .map((fill, c) => {
      let d = ""
      for (let v = 0; v < cells; v++)
        for (let u = 0; u < cells; u++) {
          let run = 0
          while (u + run < cells && levels[v * cells + u + run] === c + 1) run++
          if (run) d += `M${u} ${v}h${run}v1h-${run}z`
          u += run
        }
      return d && `<path fill="${fill}" d="${d}"/>`
    })
    .join("")
}

/** A standalone SVG. Crisp at any size, because every cell is a square. */
export function avatarToSvg(recipe: AvatarRecipe, { state = "idle", frame = "tile", cells = 64, title, size, animated }: AvatarOptions = {}): string {
  const own = PERFORMANCES[state]
  const act: Performance = animated && own.frames === 1 ? { ...PERFORMANCES.thinking, pose: (f) => ({ ...own.pose(0), turn: f * 10 }), rest: 0 } : own
  const colours = avatarColours(recipe.tone, state)
  const draw = (f: number) => levelsToPaths(avatarLevels(recipe, { cells, pose: act.pose(f) }), colours)
  let body = draw(act.rest)
  if (animated) {
    const step = act.frames > 20 ? 2 : 1
    const n = Math.floor(act.frames / step)
    const seconds = (act.frames * act.pace) / 1000
    body = Array.from({ length: n }, (_, i) => {
      const values = Array.from({ length: n }, (_, k) => (k === i ? "inline" : "none")).join(";")
      return `<g display="${i ? "none" : "inline"}">${draw(i * step)}<animate attributeName="display" values="${values}" dur="${seconds}s" repeatCount="indefinite" calcMode="discrete"/></g>`
    }).join("")
  }
  const ground = frame === "tile" ? `<rect width="${cells}" height="${cells}" fill="${NIGHT}"/>` : frame === "circle" ? `<circle cx="${cells / 2}" cy="${cells / 2}" r="${cells / 2}" fill="${NIGHT}"/>` : ""
  const label = title ? ` role="img" aria-label="${title.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;")}"` : ""
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${cells} ${cells}"${size ? ` width="${size}" height="${size}"` : ""}${label} shape-rendering="crispEdges">${ground}${body}</svg>`
}
