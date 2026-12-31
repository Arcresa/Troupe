/**
 * Pictures made of dots: small illustrations and whole artworks.
 *
 * Everything here is worked out from a name or a seed, so nothing has to be downloaded,
 * and the same words always give the same picture.
 */
import { extentOf, type Picture, render, toLevels, type Volume, volumeFrom } from "@/lib/troupe/dither"

/* -------------------------------------------------------------- chance --- */

/** Numbers that look like chance, but are always the same for the same words. */
export function chance(seed: string): () => number {
  let a = 1779033703 ^ seed.length
  for (const c of seed) a = Math.imul(a ^ c.charCodeAt(0), 3432918353), (a = (a << 13) | (a >>> 19))
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
/** Soft hills between 0 and 1. */
function hills(seed: string): (x: number, y: number) => number {
  const next = chance(seed)
  const grid = Float32Array.from({ length: 4096 }, next)
  const at = (i: number, j: number) => grid[(((j % 64) + 64) % 64) * 64 + (((i % 64) + 64) % 64)]
  const ease = (t: number) => t * t * (3 - 2 * t)
  const one = (x: number, y: number) => {
    const [i, j] = [Math.floor(x), Math.floor(y)]
    const [u, v] = [ease(x - i), ease(y - j)]
    return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v
  }
  return (x, y) => one(x, y) * 0.62 + one(x * 2.1 + 9, y * 2.1 + 4) * 0.27 + one(x * 4.3 + 21, y * 4.3 + 17) * 0.11
}

/* ------------------------------------------------------- illustrations --- */

type Shape = (x: number, y: number) => number
const box = (cx: number, cy: number, w: number, h: number, r = 0): Shape => (x, y) => {
  const [a, b] = [Math.abs(x - cx) - w + r, Math.abs(y - cy) - h + r]
  return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r
}
const disc = (cx: number, cy: number, r: number): Shape => (x, y) => Math.hypot(x - cx, y - cy) - r
const ring = (cx: number, cy: number, r: number, w: number): Shape => (x, y) => Math.abs(Math.hypot(x - cx, y - cy) - r) - w
const line = (ax: number, ay: number, bx: number, by: number, w: number): Shape => (x, y) => {
  const [dx, dy] = [bx - ax, by - ay]
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)))
  return Math.hypot(x - ax - dx * t, y - ay - dy * t) - w
}
const below = (s: Shape, edge: number): Shape => (x, y) => Math.max(s(x, y), y - edge)
/** Shapes with their heights. Where they meet, the taller one shows. */
const stack = (...of: [height: number, shape: Shape][]) => (x: number, y: number) => of.reduce((h, [z, s]) => (s(x, y) < 0 ? Math.max(h, z) : h), 0)

/** An object, and what is written on it in the contrasting colour. x runs from left to right, y from the back (-1) to the front (1). */
type Thing = [body: Shape, sign?: Shape]
const OBJECTS = {
  search: [stack([0.26, ring(-0.14, -0.16, 0.5, 0.085)], [0.26, line(0.27, 0.27, 0.72, 0.74, 0.115)]), stack([0.1, disc(-0.14, -0.16, 0.42)])],
  mail: [stack([0.16, box(0, 0, 0.82, 0.56, 0.05)], [0.28, line(-0.76, -0.48, 0, 0.12, 0.05)], [0.28, line(0.76, -0.48, 0, 0.12, 0.05)], [0.28, line(-0.76, -0.5, 0.76, -0.5, 0.05)]), stack([0.34, disc(0, 0.12, 0.15)])],
  done: [stack([0.14, disc(0, 0, 0.82)]), stack([0.32, line(-0.4, 0.04, -0.1, 0.36, 0.115)], [0.32, line(-0.1, 0.36, 0.44, -0.34, 0.115)])],
  problem: [stack([0.16, (x, y) => Math.max(y - 0.7, Math.abs(x) * 0.92 - (y + 0.9) * 0.56)]), stack([0.34, line(0, -0.24, 0, 0.18, 0.1)], [0.34, disc(0, 0.48, 0.11)])],
  locked: [stack([0.22, box(0, 0.3, 0.56, 0.42, 0.06)], [0.16, below(ring(0, -0.36, 0.33, 0.085), -0.36)], [0.16, line(-0.33, -0.36, -0.33, 0, 0.085)], [0.16, line(0.33, -0.36, 0.33, 0, 0.085)]), stack([0.36, disc(0, 0.22, 0.12)], [0.36, line(0, 0.24, 0, 0.5, 0.055)])],
  upload: [stack([0.16, line(-0.66, 0.36, -0.66, 0.7, 0.09)], [0.16, line(0.66, 0.36, 0.66, 0.7, 0.09)], [0.16, line(-0.66, 0.7, 0.66, 0.7, 0.09)]), stack([0.3, line(0, -0.62, 0, 0.34, 0.12)], [0.3, line(0, -0.66, -0.38, -0.26, 0.12)], [0.3, line(0, -0.66, 0.38, -0.26, 0.12)])],
  talk: [stack([0.2, box(-0.2, -0.26, 0.6, 0.38, 0.12)], [0.2, (x, y) => Math.max(-0.66 - x, x + 0.34 + (y - 0.1) * 0.9, 0.06 - y)], [0.3, box(0.4, 0.46, 0.42, 0.24, 0.1)]), stack([0.34, disc(-0.5, -0.26, 0.085)], [0.34, disc(-0.2, -0.26, 0.085)], [0.34, disc(0.1, -0.26, 0.085)])],
  time: [stack([0.12, disc(0, 0, 0.78)], [0.24, ring(0, 0, 0.78, 0.07)]), stack([0.26, line(0, 0, 0, -0.5, 0.06)], [0.26, line(0, 0, 0.34, 0.22, 0.06)], [0.3, disc(0, 0, 0.1)])],
  chart: [stack([0.06, box(0, 0, 0.84, 0.5, 0.02)], [0.3, box(-0.56, 0, 0.16, 0.26)], [0.52, box(-0.14, 0, 0.16, 0.26)], [0.42, box(0.28, 0, 0.16, 0.26)]), stack([0.86, box(0.66, 0, 0.14, 0.26)])],
  picture: [stack([0.1, box(0, 0, 0.76, 0.6)], [0.22, (x, y) => Math.max(box(0, 0, 0.8, 0.64)(x, y), -box(0, 0, 0.7, 0.54)(x, y))], [0.24, (x, y) => Math.max(y - 0.5, Math.abs(x + 0.24) * 0.9 - (y + 0.26) * 0.62)], [0.18, (x, y) => Math.max(y - 0.5, Math.abs(x - 0.32) * 0.9 - (y - 0.02) * 0.76)]), stack([0.16, disc(0.34, -0.24, 0.14)])],
  folder: [stack([0.1, box(0, 0.04, 0.8, 0.54, 0.04)], [0.1, box(-0.46, -0.56, 0.3, 0.1, 0.04)], [0.28, box(0, 0.3, 0.8, 0.3, 0.04)]), stack([0.19, box(0.04, -0.12, 0.66, 0.24, 0.02)])],
  key: [stack([0.26, ring(-0.42, 0, 0.29, 0.1)], [0.26, line(-0.06, 0, 0.8, 0, 0.09)], [0.26, line(0.5, 0, 0.5, 0.26, 0.08)], [0.26, line(0.74, 0, 0.74, 0.32, 0.08)])],
  offline: [stack([0.36, box(-0.62, 0, 0.26, 0.34)], [0.26, box(-0.28, 0, 0.1, 0.34)], [0.12, box(-0.12, 0.06, 0.07, 0.2)], [0.36, box(0.62, 0, 0.26, 0.34)], [0.22, box(0.3, 0, 0.08, 0.34)], [0.1, box(0.14, -0.1, 0.06, 0.14)]), stack([0.52, box(-0.62, -0.3, 0.26, 0.04)], [0.52, box(0.62, -0.3, 0.26, 0.04)])],
  empty: [stack([0.05, box(0, 0, 0.8, 0.62)], [0.4, box(-0.74, -0.56, 0.05, 0.05)], [0.4, box(0.74, -0.56, 0.05, 0.05)], [0.4, box(-0.74, 0.56, 0.05, 0.05)], [0.4, box(0.74, 0.56, 0.05, 0.05)]), stack([0.26, box(0.1, 0, 0.16, 0.16)])],
  steps: [stack(...Array.from({ length: 6 }, (_, i): [number, Shape] => [0.1 + i * 0.13, box(-0.66 + i * 0.26, 0, 0.13, 0.4)])), stack([1.1, box(0.66, -0.3, 0.03, 0.03)], [1.1, box(0.5, -0.3, 0.16, 0.03)])],
  tools: [stack([0.24, line(-0.6, 0.62, 0.34, -0.32, 0.1)], [0.3, (x, y) => Math.max(ring(0.48, -0.46, 0.22, 0.11)(x, y), -box(0.7, -0.7, 0.18, 0.18)(x, y))]), stack([0.16, line(-0.4, -0.46, 0.62, 0.56, 0.07)], [0.3, line(-0.7, -0.4, -0.38, -0.72, 0.1)])],
} satisfies Record<string, Thing>
export type IllustrationName = keyof typeof OBJECTS
export const ILLUSTRATIONS = Object.keys(OBJECTS) as IllustrationName[]

const built = new Map<string, Volume>()
const signs = new Map<string, Volume>()
/** An object lying on a table: 1 to 3 run from dark to light, 4 is the contrasting colour. `standing` lets it rise. */
export function illustrationLevels(name: IllustrationName, cells: number, { turn = -31, hour = 10, standing = 1 }: { turn?: number; hour?: number; standing?: number } = {}): Uint8Array {
  const size = cells < 70 ? 96 : 150
  const key = `${name}${size}`
  const [body, sign] = OBJECTS[name] as Thing
  let whole = built.get(key)
  let marked = signs.get(key)
  if (!whole || !marked) {
    marked = volumeFrom(size, (back, side) => sign?.(side, back) ?? 0)
    whole = volumeFrom(size, (back, side) => Math.max(body(side, back), sign?.(side, back) ?? 0))
    built.set(key, whole)
    signs.set(key, marked)
  }
  const [reach, peak] = extentOf(whole)
  const volume = standing < 1 ? { size, heights: whole.heights.map((h) => (h ? Math.min(h, Math.max(0.03, standing * peak)) : 0)) } : whole
  const picture = render(volume, cells, Math.round(cells * 0.75), { turn, hour, lines: cells >= 56, fit: [Math.max(0.9, reach * 0.96), peak * 0.9] })
  return toLevels(picture, 3).map((l, k) => (l === 3 && marked.heights[picture.places![k]] >= whole.heights[picture.places![k]] - 0.001 && marked.heights[picture.places![k]] > 0 ? 4 : l))
}

/* ------------------------------------------------------------ artworks --- */

/** How light each point is, from 0 to 1. Below 0 nothing is drawn, and 2 is the one contrasting colour. */
type Light = (x: number, y: number) => number
type Maker = (seed: string, ratio: number, time: number) => Light
const mix = (a: number, b: number, t: number) => a + (b - a) * Math.max(0, Math.min(1, t))
const wrap = (n: number) => n - Math.floor(n)

const MAKERS = {
  /** A low sun behind slats, over water. */
  sun: (seed, ratio, time) => {
    const r = chance(seed)
    const [cx, cy, size, sea] = [ratio * (0.32 + r() * 0.36), 0.36 + r() * 0.12, 0.2 + r() * 0.12, 0.6 + r() * 0.08]
    const [slats, tilt] = [9 + Math.floor(r() * 6), r() * 0.05]
    const rise = hills(seed)
    return (x, y) => {
      const d = Math.hypot(x - cx, y - cy)
      if (y > sea) {
        const deep = (y - sea) / (1 - sea)
        const near = Math.abs(x - cx) < size * (0.35 + deep * 0.95) + 0.03 * Math.sin(y * 90 + time * 2)
        const wave = Math.sin((y - sea) * (150 - deep * 90) + Math.sin(x * 9 + time) * 1.4)
        return near && wave > 0.1 ? 2 : 0.05 + (wave > 0.72 ? 0.26 : 0) + deep * 0.1
      }
      const land = sea - 0.03 - rise(x * 2.4, 3) * 0.13
      if (y > land) return 0.12 + (y - land) * 1.1
      if (d < size) return wrap((y - cy) * slats * 1.6) < mix(0.02, 0.62, (y - cy + size) / (size * 2)) ? -1 : 2
      return mix(0.02, 0.62, y / sea) * mix(1, 0.42, (d - size) * 1.6) + tilt
    }
  },
  /** A map of hills, as lines of equal height. */
  contours: (seed, _ratio, time) => {
    const h = hills(seed)
    const next = chance(seed)
    const [steps, scale, peak] = [11 + Math.floor(next() * 6), 2.2 + next() * 1.2, next()]
    return (x, y) => {
      const at = (a: number, b: number) => h(a * scale + 3, b * scale + peak * 9) + 0.02 * Math.sin(time + a * 3)
      const v = at(x, y)
      const slope = Math.hypot(at(x + 0.004, y) - v, at(x, y + 0.004) - v) / 0.004
      const k = v * steps
      const edge = Math.abs(wrap(k + 0.5) - 0.5) / (slope * steps + 0.001)
      const main = Math.round(k) % 4 === 0
      if (edge < (main ? 0.0065 : 0.0032)) return main ? 0.98 : 0.7
      return v > 0.7 ? 2 * Number(v > 0.745) || 0.5 : mix(-0.1, 0.4, (v - 0.2) * 1.4)
    }
  },
  /** Rows of arches, with the light from one side. */
  arches: (seed, ratio, time) => {
    const r = chance(seed)
    const cols = 3 + Math.floor(r() * 4)
    const rows = 2 + Math.floor(r() * 2)
    const [side, lit, moon] = [r() < 0.5 ? 1 : -1, Math.floor(r() * cols * rows), 0.18 + r() * 0.1]
    return (x, y) => {
      const [u, v] = [(x / ratio) * cols, y * rows]
      const [i, j] = [Math.floor(u), Math.floor(v)]
      const [a, b] = [(u - i - 0.5) * (ratio / cols), (v - j) / rows]
      const [w, top] = [(ratio / cols) * 0.36, 0.13 + w0(ratio, cols)]
      const inside = b > top ? Math.abs(a) < w : Math.hypot(a, b - top) < w
      const floor = b > (1 / rows) * 0.93
      if (floor) return 0.88
      if (!inside) return 0.52 + 0.16 * side * Math.sign(a) * Number(Math.abs(a) > w && Math.abs(a) < w * 1.14) + (b < 0.018 ? 0.3 : 0)
      const depth = 0.24 * w * side
      const wall = b > top ? Math.abs(a - depth) > w : Math.hypot(a - depth, b - top) > w
      if (wall) return a * side < 0 ? 0.96 : 0.16
      const slant = (b - top) * 0.55 + a * side
      if (i + j * cols === lit && Math.hypot(a, b - top - 0.02) < w * moon * 2.4 + 0.004 * Math.sin(time)) return 2
      return slant > 0.06 && b > top + 0.05 ? 0.42 : mix(0.02, 0.24, b * rows)
    }
  },
  /** Square tiles, each with a simple form. */
  tiles: (seed, ratio, time) => {
    const r = chance(seed)
    const rows = 4 + Math.floor(r() * 3)
    const cols = Math.max(1, Math.round(rows * ratio))
    const all = Array.from({ length: rows * cols }, () => [Math.floor(r() * 8), Math.floor(r() * 4), r(), r()])
    return (x, y) => {
      const [u, v] = [(x / ratio) * cols, y * rows]
      const [i, j] = [Math.min(cols - 1, Math.floor(u)), Math.min(rows - 1, Math.floor(v))]
      const [form, turned, a, b] = all[j * cols + i]
      const quarter = (turned + (time && a > 0.86 ? Math.floor(time / 2 + b * 4) : 0)) % 4
      let [p, q] = [u - i, v - j]
      for (let n = 0; n < quarter; n++) [p, q] = [q, 1 - p]
      const [low, high] = [0.04 + a * 0.3, b > 0.84 ? 2 : 0.55 + b * 0.5]
      const on = form === 0 ? Math.hypot(p, q) < 1 : form === 1 ? Math.hypot(p - 0.5, q) < 0.5 : form === 2 ? wrap(Math.hypot(p, q) * 3) < 0.5 && Math.hypot(p, q) < 1 : form === 3 ? wrap((p + q) * 3) < 0.5 : form === 4 ? p > q : form === 5 ? Math.hypot(p - 0.5, q - 0.5) < 0.3 : form === 6 ? wrap(p * 4) < 0.5 : Math.hypot(p, q) < 0.5 || Math.hypot(1 - p, 1 - q) < 0.5
      return on ? (high === 2 ? 2 : high * mix(1, 0.62, q)) : low
    }
  },
  /** Bands of water, each one nearer. */
  waves: (seed, ratio, time) => {
    const r = chance(seed)
    const bands = Array.from({ length: 9 }, (_, i) => ({ y: 0.2 + i * 0.095 + r() * 0.03, a: 0.02 + r() * 0.035, f: 2.5 + r() * 4, p: r() * 7, k: r() }))
    const [cx, cy, size] = [ratio * (0.24 + r() * 0.5), 0.17 + r() * 0.05, 0.075 + r() * 0.04]
    return (x, y) => {
      let here = -1
      let top = 0
      for (const [i, b] of bands.entries()) {
        const edge = b.y + b.a * Math.sin(x * b.f + b.p + time * (0.4 + b.k * 0.5)) + b.a * 0.5 * Math.sin(x * b.f * 2.3 + b.p * 2)
        if (y > edge) [here, top] = [i, edge]
      }
      if (here < 0) return Math.hypot(x - cx, y - cy) < size ? 2 : mix(0.02, 0.2, y * 3)
      return Math.max(0.03, mix(0.98 - here * 0.035, 0.04, (y - top) * (9 - here * 0.35)))
    }
  },
  /** Bands that go over and under each other. */
  weave: (seed, _ratio, time) => {
    const r = chance(seed)
    const n = 5 + Math.floor(r() * 5)
    const [gap, turn, every] = [0.1 + r() * 0.16, r() < 0.5 ? Math.PI / 4 : 0, 2 + Math.floor(r() * 2)]
    const [c, s] = [Math.cos(turn), Math.sin(turn)]
    const marked = Math.floor(r() * n)
    return (x, y) => {
      const [u, v] = [(x * c - y * s) * n + 40 + time * 0.1, (x * s + y * c) * n + 40]
      const [i, j] = [Math.floor(u), Math.floor(v)]
      const [p, q] = [u - i - 0.5, v - j - 0.5]
      const half = 0.5 - gap / 2
      const [warp, weft] = [Math.abs(p) < half, Math.abs(q) < half]
      const over = (i + j) % every === 0
      if (!warp && !weft) return -1
      const up = warp && (over || !weft)
      const along = up ? q : p
      const across = up ? p : q
      const hidden = up ? !over && !weft : over && !warp
      const round = 0.9 - Math.abs(across) * 0.8 - (over === up ? Math.abs(along) * 0.35 : 0)
      if ((up ? i : j) % n === marked && up) return round > 0.62 ? 2 : 0.3
      return hidden ? 0.12 : up ? round : round * 0.52
    }
  },
} satisfies Record<string, Maker>
const w0 = (ratio: number, cols: number) => (ratio / cols) * 0.36

export const ARTWORKS = ["sun", "contours", "arches", "tiles", "waves", "weave", "city", "terrain"] as const
export type ArtworkKind = (typeof ARTWORKS)[number]

function solid(kind: "city" | "terrain", seed: string): Volume {
  const key = `${kind}/${seed}`
  let v = built.get(key)
  if (v) return v
  const r = chance(seed)
  const h = hills(seed)
  const n = 9 + Math.floor(r() * 4)
  const blocks = Array.from({ length: n * n }, () => [r(), r(), r()])
  const river = r() * 0.8 - 0.4
  const bend = 1 + r() * 2
  v = volumeFrom(kind === "city" ? 168 : 132, (x, y) => {
    if (kind === "terrain") {
      const away = Math.max(Math.abs(x), Math.abs(y))
      const t = Math.max(0, h((x + 1) * 1.25, (y + 1) * 1.25) - 0.28) * 1.5
      return away > 0.97 ? 0 : 0.05 + Math.round(t * (1.16 - away * 0.5) * 9) / 9
    }
    if (Math.abs(x - river - 0.22 * Math.sin(y * bend)) < 0.085) return 0
    const [u, w] = [((x + 1) / 2) * n, ((y + 1) / 2) * n]
    const [i, j] = [Math.min(n - 1, Math.floor(u)), Math.min(n - 1, Math.floor(w))]
    const [p, q] = [u - i, w - j]
    const [tall, cut, form] = blocks[j * n + i]
    if (Math.min(p, q) < 0.11 || Math.max(p, q) > 0.89) return 0
    const middle = 1.15 - Math.hypot(x, y) * 0.72
    const height = 0.08 + tall ** 2.2 * 0.9 * middle
    if (form < 0.16) return 0.03
    if (form < 0.3) return Math.min(p, q) > 0.36 && Math.max(p, q) < 0.64 ? 0.02 : Math.min(height, 0.34)
    if (form < 0.46) return p + q < 0.9 + cut * 0.3 ? height : height * 0.55
    if (form < 0.58) return Math.hypot(p - 0.5, q - 0.5) < 0.36 ? height : 0.03
    return Math.max(Math.abs(p - 0.5), Math.abs(q - 0.5)) < 0.24 ? height : height * 0.62
  })
  if (built.size > 60) built.clear()
  built.set(key, v)
  return v
}

export interface ArtworkOptions {
  seed: string
  /** Cells across. */
  cells: number
  /** Width divided by height. */
  ratio?: number
  /** Seconds since it began. Moves what moves in the picture. */
  time?: number
}
/** The picture as a grid: 0 is the ground, 1 to 3 run from dark to light, and 4 is the contrasting colour. */
export function artworkLevels(kind: ArtworkKind, { seed, cells, ratio = 4 / 3, time = 0 }: ArtworkOptions): { cells: number; rows: number; levels: Uint8Array } {
  const rows = Math.max(1, Math.round(cells / ratio))
  if (kind === "city" || kind === "terrain") {
    // Seen closer than it fits, so that it runs over the edges.
    const picture = render(solid(kind, seed), cells, rows, { site: true, lines: cells >= 90, turn: time * 3, hour: 9 + (chance(seed)() * 7), fit: [Math.min(1.02, 0.62 + 0.3 / ratio), 0.5] })
    if (kind === "city") return { cells, rows, levels: toLevels(picture, 3) }
    // Hills grow lighter as they rise, and what lies low is under water.
    const { heights } = solid(kind, seed)
    const high = (k: number) => heights[picture.places![k]] ?? 0
    for (let k = 0; k < picture.light.length; k++) if (picture.light[k] > 0) picture.light[k] *= 0.3 + high(k) * 1.15
    return { cells, rows, levels: toLevels(picture, 3).map((l, k) => (l && picture.places![k] >= 0 && high(k) > 0 && high(k) < 0.1 && picture.light[k] > 0.12 ? 4 : l)) }
  }
  const light = (MAKERS[kind] as Maker)(seed, ratio, time)
  const picture: Picture = { width: cells, height: rows, light: new Float32Array(cells * rows) }
  const marked: number[] = []
  for (let v = 0; v < rows; v++)
    for (let u = 0; u < cells; u++) {
      const l = light(((u + 0.5) / cells) * ratio, (v + 0.5) / rows)
      picture.light[v * cells + u] = l === 2 ? 0 : l < 0 ? -1 : Math.min(1, l)
      if (l === 2) marked.push(v * cells + u)
    }
  const levels = toLevels(picture, 3)
  for (const k of marked) levels[k] = 4
  return { cells, rows, levels }
}

/** Any grid of dots as a standalone SVG. Crisp at every size. */
export function levelsToSvg(levels: Uint8Array, cells: number, colours: string[], { ground, title, width }: { ground?: string; title?: string; width?: number } = {}): string {
  const rows = levels.length / cells
  const paths = colours.map((fill, c) => {
    let d = ""
    for (let v = 0; v < rows; v++)
      for (let u = 0; u < cells; u++) {
        let run = 0
        while (u + run < cells && levels[v * cells + u + run] === c + 1) run++
        if (run) d += `M${u} ${v}h${run}v1h-${run}z`
        u += run
      }
    return d && `<path fill="${fill}" d="${d}"/>`
  })
  const label = title ? ` role="img" aria-label="${title.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;")}"` : ""
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${cells} ${rows}"${width ? ` width="${width}" height="${Math.round((width * rows) / cells)}"` : ""}${label} shape-rendering="crispEdges">${ground ? `<rect width="${cells}" height="${rows}" fill="${ground}"/>` : ""}${paths.join("")}</svg>`
}
