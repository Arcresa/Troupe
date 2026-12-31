/** Pictures made of dots, drawn with the ordinary drawing commands of a canvas. */
export interface DotShape {
  /** Cells across. */
  cells: number
  /** One number for each cell: 0 is the ground, 1 to 3 run from dark to light, 4 is the contrasting colour. */
  levels: Uint8Array
}
/** What each level looks like while drawing. Anything half there is left out. */
export const DOT_INK = { shade: "#550000", body: "#aa0000", tile: "#ff0000", pop: "#00ff00" } as const

/** Draws once on a canvas nobody sees, and reads the dots from it. One unit is one dot. */
export function drawDots(cells: number, rows: number, draw: (c: CanvasRenderingContext2D) => void): DotShape {
  const levels = new Uint8Array(cells * rows)
  if (typeof document === "undefined") return { cells, levels }
  const canvas = Object.assign(document.createElement("canvas"), { width: cells, height: rows })
  const c = canvas.getContext("2d", { willReadFrequently: true })
  if (!c) return { cells, levels }
  c.imageSmoothingEnabled = false
  draw(c)
  const { data } = c.getImageData(0, 0, cells, rows)
  for (let k = 0; k < levels.length; k++) {
    const [r, g, , a] = [data[k * 4], data[k * 4 + 1], 0, data[k * 4 + 3]]
    levels[k] = a < 128 ? 0 : g > 128 ? 4 : r > 212 ? 3 : r > 127 ? 2 : 1
  }
  return { cells, levels }
}
/** Puts a small picture into a larger one, for a form that stands beside something else. */
export function placeDots(into: DotShape, what: DotShape, left: number, top: number): DotShape {
  const [rows, levels] = [into.levels.length / into.cells, into.levels.slice()]
  const high = what.levels.length / what.cells
  for (let y = 0; y < high; y++) for (let x = 0; x < what.cells; x++) {
    const v = what.levels[y * what.cells + x]
    const [px, py] = [x + left, y + top]
    if (v && px >= 0 && py >= 0 && px < into.cells && py < rows) levels[py * into.cells + px] = v
  }
  return { cells: into.cells, levels }
}
