/** Hands a file to the person. */
export function saveFile(filename: string, data: Blob) {
  const url = URL.createObjectURL(data)
  Object.assign(document.createElement("a"), { href: url, download: filename }).click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** Turns an SVG into a PNG of this size, in the browser. */
export async function svgToPng(svg: string, width: number, height = width): Promise<Blob> {
  const img = new Image(width, height)
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  await img.decode()
  const canvas = Object.assign(document.createElement("canvas"), { width, height })
  canvas.getContext("2d")!.drawImage(img, 0, 0, width, height)
  return new Promise((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error("PNG export failed"))), "image/png"))
}

/** A name that is safe to give to a file. */
export const fileName = (words: string, otherwise: string) => words.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || otherwise
