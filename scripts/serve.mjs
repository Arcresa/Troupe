import { createServer } from "node:http"
import { readFile } from "node:fs/promises"
import path from "node:path"

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".woff2": "font/woff2" }

/** Serves a folder on a free port. Returns { url, close }. */
export function serve(root) {
  const base = path.resolve(root)
  const server = createServer(async (req, res) => {
    const name = decodeURIComponent(new URL(req.url, "http://x").pathname)
    const file = path.join(base, name.endsWith("/") ? `${name}index.html` : name)
    if (!file.startsWith(base)) return res.writeHead(403).end()
    try {
      const body = await readFile(file)
      res.writeHead(200, { "content-type": TYPES[path.extname(file)] ?? "application/octet-stream" }).end(body)
    } catch {
      res.writeHead(404).end("Not found")
    }
  })
  return new Promise((ok) => server.listen(0, "127.0.0.1", () => ok({ url: `http://127.0.0.1:${server.address().port}`, close: () => server.close() })))
}
