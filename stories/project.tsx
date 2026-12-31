import type { DesignOption } from "@/components/troupe/design-options"
import type { Redline } from "@/components/troupe/drawing-review"

/* The project every story shares: a library on a quay, before and after a new height limit. Heights are drawn, not to scale. */
const inside = (x: number, y: number, cx: number, cy: number, w: number, d: number) => Math.abs(x - cx) < w && Math.abs(y - cy) < d

/** Four wings round a garden. The low wing opens to the quay. */
export const court = (x: number, y: number) => {
  if (!inside(x, y, 0, 0, 0.84, 0.74)) return 0
  if (inside(x, y, 0.04, 0.02, 0.4, 0.32)) return inside(x, y, 0.04, 0.02, 0.1, 0.1) ? 0.14 : 0.02
  if (y > 0.34) return Math.abs(x) < 0.2 ? 0 : 0.36
  return x < -0.36 ? 0.72 : 0.52
}
/** Reading rooms that step down to the water. */
export const terraces = (x: number, y: number) => (inside(x, y, 0, 0, 0.84, 0.76) ? 0.14 + Math.floor((0.76 - y) / 0.254) * 0.11 + (x < -0.5 && y < 0.1 ? 0.12 : 0) : 0)
/** Three stacks on a shared base. */
export const towers = (x: number, y: number) => (inside(x, y, -0.48, -0.28, 0.26, 0.34) ? 0.74 : inside(x, y, 0.14, 0.14, 0.24, 0.4) ? 0.7 : inside(x, y, 0.64, -0.34, 0.18, 0.3) ? 0.74 : inside(x, y, 0, 0, 0.86, 0.72) ? 0.12 : 0)

export const options: DesignOption[] = [
  { value: "court", name: "Courtyard", massing: court, note: "Four wings round a garden, open to the quay.", recommended: true, facts: [{ label: "Floor area", value: "6,240 m²", meets: true }, { label: "Height", value: "14.6 m", meets: true }, { label: "Rooms with daylight", value: "78%", meets: true }] },
  { value: "terraces", name: "Terraces", massing: terraces, note: "Reading rooms that step down to the water.", facts: [{ label: "Floor area", value: "6,050 m²", meets: false }, { label: "Height", value: "13.8 m", meets: true }, { label: "Rooms with daylight", value: "84%", meets: true }] },
  { value: "towers", name: "Towers", massing: towers, note: "Three book stacks on a shared base.", facts: [{ label: "Floor area", value: "6,410 m²", meets: true }, { label: "Height", value: "15.0 m", meets: true }, { label: "Rooms with daylight", value: "61%", meets: false }] },
]

export const redlines: Redline[] = [
  { id: "r1", at: [8.5, 58, 13, 21], title: "Stair 2 is 1.1 m wide", note: "This stair serves 240 people, which needs 1.4 m. Moving the store wall by 30 cm is enough." },
  { id: "r2", at: [44, 72, 14, 13], title: "The main door opens inwards", note: "Doors on an escape route should open outwards." },
  { id: "r3", at: [69, 14, 22, 26], title: "No window in the workshop", note: "The brief asks for daylight in every room people work in. The north wall is free." },
]

/** Ground floor of the courtyard option, drawn like a sheet. `fixed` is the next revision, with every remark answered. */
export function PlanDrawing({ fixed }: { fixed?: boolean }) {
  const wall = { fill: "none", stroke: "#0e0e0d", strokeWidth: 5, strokeLinejoin: "miter" as const }
  const thin = { fill: "none", stroke: "#0e0e0d", strokeWidth: 1 }
  const name = { fontSize: 12, fill: "#0e0e0d", textAnchor: "middle" as const }
  return (
    <svg viewBox="0 0 640 440" role="img" aria-label="Ground floor plan: a reading hall, a workshop, a café, a store and two stairs round a garden, with the main door to the south" className="block h-auto w-full" fontFamily="inherit">
      <g stroke="#b9b9b3" strokeDasharray="10 4 2 4">{[60, 190, 320, 450, 580].map((x) => <path key={x} d={`M${x} 30V400`} />)}{[70, 150, 270, 370].map((y) => <path key={y} d={`M34 ${y}H606`} />)}</g>
      <g fill="#fff" stroke="#0e0e0d">{[60, 190, 320, 450, 580].map((x) => <circle key={x} cx={x} cy={20} r={10} />)}</g>
      <g {...name} fontSize={11}>{["A", "B", "C", "D", "E"].map((l, i) => <text key={l} x={60 + i * 130} y={24}>{l}</text>)}</g>
      <path {...wall} d="M285 370H60V70H580V370H355M190 150H450V270H190ZM190 70V150M190 270V370M450 70V150M450 270V370M60 250H190M450 250H580" />
      <g {...thin}>
        {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${66 + i * 8} 262V${fixed ? 362 : 340}`} />)}
        {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${506 + i * 8} 262V340`} />)}
        <path d={`M66 ${fixed ? 312 : 301}H138M506 301H578`} />
        <path d={fixed ? "M285 370V405A35 35 0 0 0 320 370M355 370V405A35 35 0 0 1 320 370" : "M285 370V335A35 35 0 0 1 320 370M355 370V335A35 35 0 0 0 320 370"} />
        <path d="M80 70v5h90v-5M210 70v5h100v-5M330 70v5h100v-5" strokeWidth="3" stroke="#fff" />
        {fixed && <path d="M465 70v5h100v-5" strokeWidth="3" stroke="#fff" />}
        {[[240, 210], [290, 190], [360, 225], [400, 195]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r={15} /><path d={`M${x - 4} ${y}h8M${x} ${y - 4}v8`} /></g>)}
        <path d="M60 410H580M60 404v12M190 404v12M320 404v12M450 404v12M580 404v12" />
      </g>
      <g {...name}><text x={125} y={160}>Café</text><text x={320} y={112}>Reading hall</text><text x={515} y={160}>Workshop</text><text x={320} y={258}>Garden</text><text x={320} y={312}>Entrance</text><text x={164} y={320}>Store</text></g>
      <g {...name} fontSize={11}>{[125, 255, 385, 515].map((x) => <text key={x} x={x} y={428}>9.0 m</text>)}</g>
    </svg>
  )
}
