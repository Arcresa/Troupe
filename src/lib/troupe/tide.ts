import { BAYER, toColour, type Colour } from "@/lib/troupe/dither"

/**
 * The tide: neighbouring colours that cross a surface in contour lines, like the levels on a map.
 * It marks the moment when something changes, and is gone a second later.
 */
export type TideStop = { x: number; y: number }

/** A smooth hilly surface that never repeats, from 0 to 1. The same place always has the same height. */
function hills(x: number, y: number, z: number) {
  return 0.5 + 0.24 * Math.sin(x * 1.7 + z + 1.3 * Math.sin(y * 0.9 - z * 0.6)) + 0.16 * Math.sin(y * 2.3 - z * 1.1 + 1.7 * Math.sin(x * 0.7 + z * 0.4)) + 0.1 * Math.sin((x + y) * 3.1 + z * 0.8)
}

export interface TideFrame {
  width: number
  height: number
  /** One number for each cell: 0 is nothing, anything else a step on the way from the first colour to the last. */
  cells: Uint8Array
}
const empty = (width: number, height: number): TideFrame => ({ width, height, cells: new Uint8Array(width * height) })

/** Steps between the first colour and the last. Every dot has one of them, so the colours flow without a single gradient. */
const SHADES = 28
/** There and back again, so that the last colour never meets the first. */
function hue(place: number, grain: number) {
  const at = ((place % 2) + 2) % 2
  return 1 + Math.max(0, Math.min(SHADES - 1, Math.floor((at > 1 ? 2 - at : at) * (SHADES - 1) + grain * 2.4)))
}

/** One picture of the tide on its way. `t` runs from 0 to 1, and it starts at `from`, in cells. */
export function crossing(width: number, height: number, t: number, from: TideStop): TideFrame {
  const frame = empty(width, height)
  const reach = Math.max(Math.hypot(from.x, from.y), Math.hypot(width - from.x, from.y), Math.hypot(from.x, height - from.y), Math.hypot(width - from.x, height - from.y))
  const front = frontOf(t)
  const edge = Math.max(3, Math.min(width, height) * 0.16)
  // What stays behind along the edges, and drains away.
  const rest = t < 0.35 ? 0 : Math.max(0, 1 - (t - 0.35) / 0.65)
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const far = Math.hypot(x - from.x, y - from.y) / reach
      const land = hills(x / 24, y / 24, 2.6)
      const behind = front - far - (land - 0.5) * 0.3
      const grain = BAYER[(y % 8) * 8 + (x % 8)]
      let full = 0
      if (behind > 0) {
        // Dense where it arrives, thinner after it, with a denser line on every level of the map.
        full = behind < 0.16 ? 1.05 : Math.max(0, 1 - (behind - 0.16) / 0.42)
        const level = (((land + far * 1.2) * 6) % 1 + 1) % 1
        full *= level < 0.26 ? 1.15 : 0.66
      } else if (behind > -0.12) full = (1 + behind / 0.12) * 0.5
      if (rest && behind > 0.3) full = Math.max(full, (1 - Math.min(x, y, width - 1 - x, height - 1 - y) / edge) * rest * (0.35 + land * 0.75))
      if (full > grain) frame.cells[y * width + x] = hue(land * 0.75 + far * 0.8 - t * 0.35 + 0.1, grain)
    }
  return frame
}
/** Only the edge of the wave: a narrow band of dots that passes and leaves nothing behind it. For cards, rows and answers. */
export function line(width: number, height: number, t: number, from: TideStop): TideFrame {
  const frame = empty(width, height)
  const reach = Math.max(Math.hypot(from.x, from.y), Math.hypot(width - from.x, from.y), Math.hypot(from.x, height - from.y), Math.hypot(width - from.x, height - from.y))
  const front = lineAt(t)
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const far = Math.hypot(x - from.x, y - from.y) / reach
      const land = hills(x / 24, y / 24, 2.6)
      const behind = front - far - (land - 0.5) * 0.12
      if (behind < -0.04 || behind > LINE) continue
      const full = behind < 0 ? 0.3 : (1 - behind / LINE) * 0.8
      const grain = BAYER[(y % 8) * 8 + (x % 8)]
      if (full > grain) frame.cells[y * width + x] = hue(land * 0.75 + far * 0.8 + 0.1, grain)
    }
  return frame
}
const LINE = 0.18
/** Where the narrow band has come to. It has left the last corner when `t` is 1. */
export const lineAt = (t: number) => (1 - (1 - t) ** 1.5) * 1.3

/** How far the front has come, as a share of the way to the furthest corner. It slows down as it arrives, and then runs on until the last of it is out. */
export const frontOf = (t: number) => (1 - (1 - Math.min(1, t / 0.72)) ** 2) * 1.2 + Math.max(0, t - 0.6) * 1.4

export type TideShape = "edges" | "center" | "bottom" | "top" | "all"
/** One picture of water that stays: round the edges of something, in its middle, or all over it. `level` is how high it stands. */
export function pool(width: number, height: number, time: number, shape: TideShape, level: number): TideFrame {
  const frame = empty(width, height)
  const band = Math.max(3, Math.min(16, Math.min(width, height) * 0.42))
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const land = hills(x / 26, y / 26, time)
      const [across, down] = [(x + 0.5) / width, (y + 0.5) / height]
      const near =
        shape === "edges" ? 1 - Math.min(x, y, width - 1 - x, height - 1 - y) / band
        : shape === "center" ? 1.15 - Math.hypot((across - 0.5) * 2, (down - 0.5) * 2)
        : shape === "bottom" ? down * 1.5 - 0.5
        : shape === "top" ? 1 - down * 1.5
        : 0.62
      if (near <= 0) continue
      const line = ((land * 6 + time * 0.3) % 1) < 0.24 ? 0.24 : 0
      const full = near * (land * 1.25 - 0.12 + line) * level * 1.35
      const grain = BAYER[(y % 8) * 8 + (x % 8)]
      if (full > grain) frame.cells[y * width + x] = hue(land * 0.7 + across * 0.75 + down * 0.25 + time * 0.06, grain)
    }
  return frame
}

/** The colours of an agent from its custom properties: contrast, own, near and far, with everything between them. */
export function tideColours(css: CSSStyleDeclaration): Colour[] {
  const four = ["--tone-pop", "--tone-body", "--tone-near", "--tone-far"].map((name, i) => toColour(css.getPropertyValue(name).trim() || ["#FFD65A", "#F0573A", "#EB4E77", "#8D66EE"][i]))
  return Array.from({ length: SHADES }, (_, i) => {
    // The contrast is only a glint at the end. Most of the way belongs to the agent and its neighbours.
    const at = (i / (SHADES - 1)) * 3
    const [from, to, part] = [four[Math.floor(at)], four[Math.min(3, Math.floor(at) + 1)], at % 1]
    // Mixed as light, so that the way between two strong colours stays bright.
    return from.map((v, c) => Math.round(Math.sqrt(v * v * (1 - part) + to[c] * to[c] * part))) as Colour
  })
}

/** Puts a picture on a canvas that is one pixel for each cell. */
export function paintTide(canvas: HTMLCanvasElement, { width, height, cells }: TideFrame, colours: Colour[]) {
  if (canvas.width !== width) canvas.width = width
  if (canvas.height !== height) canvas.height = height
  const image = new ImageData(width, height)
  for (let i = 0; i < cells.length; i++) if (cells[i]) image.data.set([...colours[cells[i] - 1], 255], i * 4)
  canvas.getContext("2d")!.putImageData(image, 0, 0)
}
