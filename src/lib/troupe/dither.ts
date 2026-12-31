/**
 * Dither engine. Draws small sun-lit volumes as pixels, with no 3D library.
 *
 * A volume is a height field: how tall it is at each point of its site. That is enough
 * for towers, stairs, courtyards and domes, and a real sun position gives real shadows.
 * The picture is a grid of brightness values, turned into a few flat colours with an
 * ordered (Bayer) threshold map. No gradients anywhere.
 */

/** A square grid of heights. Points outside the volume are 0. */
export interface Volume {
  size: number
  heights: Float32Array
}
export function volumeFrom(size: number, height: (x: number, y: number) => number): Volume {
  const heights = new Float32Array(size * size)
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) heights[j * size + i] = Math.max(0, height(((i + 0.5) / size) * 2 - 1, ((j + 0.5) / size) * 2 - 1))
  return { size, heights }
}

/** How far a volume reaches from the middle, and how tall it is. */
export function extentOf({ size, heights }: Volume): [reach: number, peak: number] {
  let [reach, peak] = [0, 0]
  for (let k = 0; k < heights.length; k++) {
    if (!heights[k]) continue
    reach = Math.max(reach, Math.hypot(((k % size) + 0.5) / size - 0.5, (Math.floor(k / size) + 0.5) / size - 0.5) * 2)
    peak = Math.max(peak, heights[k])
  }
  return [reach, peak]
}

export interface View {
  /** Turn of the volume in degrees. */
  turn?: number
  /** Time of day from 6 to 18. The sun rises on the right and sets on the left. */
  hour?: number
  /** Show the plot it stands on, so that shadows have somewhere to fall. */
  site?: boolean
  /** Draw the edges, like a line drawing laid over the model. */
  lines?: boolean
  /** Fill the picture with this volume: its reach from the middle and its full height. */
  fit?: [reach: number, peak: number]
  /** Nothing but edges. */
  wire?: boolean
}
export interface Picture {
  width: number
  height: number
  /** Brightness from 0 to 1 for each cell. -1 means empty paper. */
  light: Float32Array
  /** Which square of the volume each cell shows, or -1. */
  places?: Int32Array
}

/** Nothing is taller than this. A site is 2 wide. */
export const TALLEST = 1.2

/** Looks at a volume from above, at 35 degrees, with parallel lines. */
export function render({ size, heights }: Volume, width: number, height: number, { turn = 0, hour = 14, site, lines, wire, fit }: View = {}): Picture {
  const yaw = ((45 + turn) * Math.PI) / 180
  const pitch = (35 * Math.PI) / 180
  const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)]
  // The sun travels with the view, so the lit side stays readable at any turn.
  const day = ((hour - 6) / 12) * Math.PI
  let [sx, sn, sz] = [-sy * Math.cos(day) * 0.8 + cy * 0.36, cy * Math.cos(day) * 0.8 + sy * 0.36, Math.max(0.14, Math.sin(day) * 0.95)]
  const long = Math.hypot(sx, sn, sz)
  sx /= long
  sn /= long
  sz /= long

  let peak = 0
  for (let i = 0; i < heights.length; i++) if (heights[i] > peak) peak = heights[i]
  const half = size / 2
  const [reach, tall] = fit ?? [site ? Math.SQRT2 : 1.2, TALLEST]
  const zoom = Math.max((reach * 2) / width, (reach * 2 * sp + tall * cp) / height) * (site ? 1.04 : 1.2)
  // One step crosses about one square of the grid.
  const step = 1.7 / size
  const [dx, dy, dz] = [-cy * cp * step, -sy * cp * step, -sp * step]
  const light = new Float32Array(width * height).fill(-1)
  const face = lines || wire ? new Int32Array(width * height) : null
  const places = new Int32Array(width * height).fill(-1)
  const at = (i: number, j: number) => (i < 0 || j < 0 || i >= size || j >= size ? 0 : heights[j * size + i])

  for (let v = 0; v < height; v++)
    for (let u = 0; u < width; u++) {
      const px = (u - width / 2 + 0.5) * zoom
      const py = -(v - height / 2 + 0.5) * zoom + (tall * cp) / 2
      const back = (peak + 0.01 - py * cp) / sp
      let x = -sy * px - cy * sp * py + cy * cp * back
      let y = cy * px - sy * sp * py + sy * cp * back
      let z = peak + 0.01
      let hit = -1
      for (; z > -step; x += dx, y += dy, z += dz) {
        const [i, j] = [((x + 1) * half) | 0, ((y + 1) * half) | 0]
        if (x < -1 || y < -1 || i >= size || j >= size) continue
        const h = heights[j * size + i]
        if (h > 0 ? z <= h : site && z <= 0.004) {
          hit = h
          break
        }
      }
      if (hit < 0) continue
      const [i, j] = [((x + 1) * half) | 0, ((y + 1) * half) | 0]
      let nx = at(i - 1, j) - at(i + 1, j)
      let ny = at(i, j - 1) - at(i, j + 1)
      // Near the top of a wall we are looking at the roof, not at the wall.
      if (hit - z < step * 0.8 && Math.abs(nx) + Math.abs(ny) > 7 / size) nx = ny = 0
      const nz = 4 / size
      const len = Math.hypot(nx, ny, nz)
      let l = Math.max(0, (nx * sx + ny * sn + nz * sz) / len)
      if (l > 0) {
        // Walk towards the sun. Anything in the way casts a shadow.
        const stride = 2.6 / size
        let [qx, qy, qz] = [x + (nx / len) * stride, y + (ny / len) * stride, Math.max(z, hit) + 0.015]
        for (; qz < peak; ) {
          qx += sx * stride
          qy += sn * stride
          qz += sz * stride
          if (qx < -1 || qy < -1 || qx >= 1 || qy >= 1) break
          if (heights[(((qy + 1) * half) | 0) * size + (((qx + 1) * half) | 0)] > qz) {
            l *= 0.1
            break
          }
        }
      }
      const k = v * width + u
      places[k] = j * size + i
      // Roofs come out light, lit walls in the middle, and the plot stays back.
      light[k] = hit > 0 ? 0.08 + Math.min(0.9, 1.25 * l ** 1.5) : 0.02 + l * 0.32
      if (face) face[k] = (Math.round(hit * 32) + 1) * 4 + (nz / len > 0.55 ? 0 : (nx * -sy + ny * cy > 0 ? 1 : 2))
    }
  if (face) {
    if (wire) for (let k = 0; k < light.length; k++) if (light[k] >= 0) light[k] = 0
    for (let v = 0; v < height; v++)
      for (let u = 0; u < width; u++) {
        const k = v * width + u
        const here = face[k]
        if (!here) continue
        const near = [u ? face[k - 1] : 0, v ? face[k - width] : 0, u < width - 1 ? face[k + 1] : 0, v < height - 1 ? face[k + width] : 0]
        // The outline, and the rim of every roof.
        if (near.some((n) => !n) || (here % 4 === 0 && [near[0], near[1]].some((n) => n % 4 !== 0 || Math.abs(n - here) > 11)) || (wire && here % 4 !== near[0] % 4)) light[k] = 1
      }
  }
  return { width, height, light, places }
}

/* -------------------------------------------------------------- dither --- */

/** An 8 by 8 Bayer map, built by its own recursive rule. Values lie between 0 and 1. */
export const BAYER: readonly number[] = (() => {
  let m = [[0]]
  for (let n = 1; n < 8; n *= 2) m = Array.from({ length: n * 2 }, (_, y) => Array.from({ length: n * 2 }, (_, x) => 4 * m[y % n][x % n] + [[0, 2], [3, 1]][y < n ? 0 : 1][x < n ? 0 : 1]))
  return m.flat().map((v) => (v + 0.5) / 64)
})()

/** Which colour each cell gets: 0 is empty, 1 to `levels` run from dark to light. */
export function toLevels({ width, height, light }: Picture, levels: number): Uint8Array {
  const out = new Uint8Array(width * height)
  for (let v = 0; v < height; v++)
    for (let u = 0; u < width; u++) {
      const k = v * width + u
      if (light[k] < 0) continue
      const value = light[k] * levels
      out[k] = Math.min(levels, Math.floor(value) + (value % 1 > BAYER[(v % 8) * 8 + (u % 8)] ? 1 : 0))
    }
  return out
}

/** Averages blocks of cells, for the steps between one picture and the next. */
export function mosaic(levels: Uint8Array, width: number, height: number, block: number): Uint8Array {
  const out = new Uint8Array(levels.length)
  const [ox, oy] = [Math.floor((width % block) / 2), Math.floor((height % block) / 2)]
  for (let v = oy - block; v < height; v += block)
    for (let u = ox - block; u < width; u += block) {
      let [sum, n] = [0, 0]
      for (let y = Math.max(0, v); y < Math.min(height, v + block); y++) for (let x = Math.max(0, u); x < Math.min(width, u + block); x++) (sum += levels[y * width + x]), n++
      const value = Math.round(sum / (n || 1))
      for (let y = Math.max(0, v); y < Math.min(height, v + block); y++) for (let x = Math.max(0, u); x < Math.min(width, u + block); x++) out[y * width + x] = value
    }
  return out
}

/** Moves from one picture to another cell by cell, in the order of the threshold map. */
export function dissolve(from: Uint8Array, to: Uint8Array, width: number, amount: number): Uint8Array {
  return to.map((v, k) => (BAYER[(Math.floor(k / width) % 8) * 8 + ((k % width) % 8)] < amount ? v : from[k]))
}

export type Colour = [red: number, green: number, blue: number]
export function toColour(hex: string): Colour {
  const n = parseInt(hex.trim().slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
/** Flat pixels, ready for putImageData. */
export function toPixels(levels: Uint8Array, colours: Colour[]): Uint8ClampedArray<ArrayBuffer> {
  const out = new Uint8ClampedArray(levels.length * 4)
  for (let k = 0; k < levels.length; k++) {
    if (!levels[k]) continue
    const c = colours[levels[k] - 1]
    out[k * 4] = c[0]
    out[k * 4 + 1] = c[1]
    out[k * 4 + 2] = c[2]
    out[k * 4 + 3] = 255
  }
  return out
}
