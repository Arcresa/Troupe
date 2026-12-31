/** Stand-ins for files a real project has: a site photo and a voice memo, both made here so that nothing is fetched. */
const svg = (body: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="960" height="640" viewBox="0 0 960 640">${body}</svg>`)}`
export const quay = svg(`<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f6d95"/><stop offset=".6" stop-color="#e2b98f"/><stop offset="1" stop-color="#f7e3c4"/></linearGradient><linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c89f7c"/><stop offset="1" stop-color="#24394a"/></linearGradient><linearGradient id="a" x1="0" x2="1"><stop offset="0" stop-color="#e8d5bd"/><stop offset="1" stop-color="#8a6b57"/></linearGradient><linearGradient id="b" x1="0" x2="1"><stop offset="0" stop-color="#6b4a3c"/><stop offset="1" stop-color="#2d211d"/></linearGradient></defs><path fill="url(#s)" d="M0 0h960v430H0z"/><circle cx="700" cy="250" r="54" fill="#fff3d6"/><path fill="url(#b)" d="M0 250h150v180H0zM150 200h90v230h-90z"/><path fill="url(#a)" d="M240 270h210v160H240z"/><path fill="#5a4235" d="M240 270h210v14H240zM262 306h34v44h-34zM318 306h34v44h-34zM374 306h34v44h-34z"/><path fill="url(#b)" d="M450 160h110v270H450z"/><path fill="#d9a878" d="M466 184h18v24h-18zM498 184h18v24h-18zM530 184h16v24h-16zM466 232h18v24h-18zM498 232h18v24h-18zM530 232h16v24h-16zM466 280h18v24h-18zM530 280h16v24h-16z"/><path fill="url(#a)" d="M560 320h180v110H560z"/><path fill="url(#b)" d="M740 290h220v140H740z"/><path fill="url(#w)" d="M0 430h960v210H0z"/><path stroke="#f7e3c4" stroke-width="5" opacity=".55" d="M640 470h120M610 510h180M660 552h90M590 598h230M90 486h120M280 540h150"/><path fill="#1c2b36" d="M80 560l40-150 6 0 30 150zM40 560h170l-26 30H70z"/>`)

/** A quiet hum that rises and falls like speech. */
let memo: string | undefined
export const peaks = Array.from({ length: 112 }, (_, i) => Math.min(1, Math.abs(Math.sin(i / 3.1) * Math.sin(i / 9.7)) * 1.1 + (i % 28 < 3 ? 0 : 0.12)))
export function voiceMemo() {
  if (memo) return memo
  const [rate, seconds] = [8000, 14]
  const n = rate * seconds
  const bytes = new Uint8Array(44 + n)
  const v = new DataView(bytes.buffer)
  const text = (at: number, t: string) => [...t].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)))
  text(0, "RIFF"), v.setUint32(4, 36 + n, true), text(8, "WAVEfmt "), v.setUint32(16, 16, true), v.setUint16(20, 1, true), v.setUint16(22, 1, true), v.setUint32(24, rate, true), v.setUint32(28, rate, true), v.setUint16(32, 1, true), v.setUint16(34, 8, true), text(36, "data"), v.setUint32(40, n, true)
  for (let i = 0; i < n; i++) {
    const loud = peaks[Math.min(peaks.length - 1, Math.floor((i / n) * peaks.length))] * 26
    bytes[44 + i] = 128 + loud * (Math.sin((i / rate) * 2 * Math.PI * 150) * 0.7 + Math.sin((i / rate) * 2 * Math.PI * 310) * 0.3)
  }
  let s = ""
  for (const b of bytes) s += String.fromCharCode(b)
  return (memo = `data:audio/wav;base64,${btoa(s)}`)
}
