/**
 * Tones give each agent one colour family. The avatar uses all five values;
 * the interface around it uses body, tile and shade through CSS variables.
 *
 * Guarantees, enforced by tests/engine.test.ts:
 *   shade on white  ≥ 4.5   (text in light mode)
 *   tile on night   ≥ 7     (text in dark mode)
 *   ink on body     ≥ 3     (faces stay readable)
 */
export interface Tone {
  /** The side in full light, and coloured text on black. */
  tile: string
  /** The form itself. */
  body: string
  /** The side away from the light, and coloured text on white. */
  shade: string
  /** One contrasting accent, used in small amounts. */
  pop: string
  /** Eyes, mouths and outlines. */
  ink: string
}

export const TONES = {
  signal: { tile: "#FFC7B5", body: "#F0573A", shade: "#B5300F", pop: "#FFD65A", ink: "#3B0D04" },
  ochre: { tile: "#FFE49A", body: "#F7AE12", shade: "#8F5A00", pop: "#E2467A", ink: "#3D2600" },
  lime: { tile: "#EEF3A2", body: "#B2C91A", shade: "#5E6B00", pop: "#F0573A", ink: "#242900" },
  moss: { tile: "#D3E6AE", body: "#6FA52C", shade: "#3F6612", pop: "#FFC93C", ink: "#182B04" },
  verdigris: { tile: "#B4E9D4", body: "#1FA67F", shade: "#0A6A4F", pop: "#FF9A6E", ink: "#03281D" },
  glass: { tile: "#B0E4F2", body: "#1B9EC4", shade: "#07647F", pop: "#FFD65A", ink: "#022733" },
  cobalt: { tile: "#C2D3FF", body: "#4A74F5", shade: "#2145BD", pop: "#FFA94D", ink: "#0A1742" },
  iris: { tile: "#DACDFF", body: "#8D66EE", shade: "#5B35B3", pop: "#7BE0C3", ink: "#1D0C45" },
  orchid: { tile: "#F8C5EE", body: "#D052BB", shade: "#93267F", pop: "#FFE066", ink: "#3A0732" },
  rose: { tile: "#FFC4D2", body: "#EB4E77", shade: "#AB2148", pop: "#7ED8EC", ink: "#40061A" },
  timber: { tile: "#EAD4C1", body: "#A46C47", shade: "#6B4026", pop: "#F5B83D", ink: "#241004" },
  concrete: { tile: "#DAD7DF", body: "#827C90", shade: "#4A4556", pop: "#FF8A6B", ink: "#17141D" },
} satisfies Record<string, Tone>

export type ToneName = keyof typeof TONES
export const TONE_NAMES = Object.keys(TONES) as ToneName[]

/** Two neighbours of every tone. Together with the tone and its contrast they are the four colours of its tide. */
const NEIGHBOURS: Record<ToneName, [near: ToneName, far: ToneName]> = {
  signal: ["rose", "iris"], ochre: ["signal", "orchid"], lime: ["verdigris", "glass"], moss: ["lime", "verdigris"],
  verdigris: ["glass", "iris"], glass: ["cobalt", "verdigris"], cobalt: ["iris", "glass"], iris: ["orchid", "cobalt"],
  orchid: ["rose", "iris"], rose: ["signal", "orchid"], timber: ["ochre", "rose"], concrete: ["iris", "glass"],
}
/** Turns a colour round the wheel. */
function rotate(hex: string, by: number): string {
  const [r, g, b] = toRgb(hex).map((v) => v / 255)
  const [max, min] = [Math.max(r, g, b), Math.min(r, g, b)]
  const [l, d] = [(max + min) / 2, max - min]
  const sat = d ? d / (1 - Math.abs(2 * l - 1)) : 0
  const h = ((d ? (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4) : 0) * 60 + by + 360) % 360
  const c = (1 - Math.abs(2 * l - 1)) * Math.max(sat, 0.35)
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const [p, q, s] = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][Math.floor(h / 60)]
  return toHex([p, q, s].map((v) => (v + l - c / 2) * 255) as RGB)
}
/** The four colours of an agent's tide: its own, two neighbours and its contrast. */
export function spectrumOf(tone: string): [body: string, near: string, far: string, pop: string] {
  const t = resolveTone(tone)
  if (isHex(tone)) return [t.body, rotate(t.body, 28), rotate(t.body, -64), t.pop]
  const [near, far] = NEIGHBOURS[tone as ToneName] ?? NEIGHBOURS.concrete
  return [t.body, TONES[near].body, TONES[far].body, t.pop]
}

type RGB = [number, number, number]

function toRgb(hex: string): RGB {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
function toHex(rgb: RGB): string {
  return "#" + rgb.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0")).join("").toUpperCase()
}
function mix(a: string, b: string, amount: number): string {
  const [x, y] = [toRgb(a), toRgb(b)]
  return toHex(x.map((v, i) => v + (y[i] - v) * amount) as RGB)
}
function luminance(hex: string): number {
  const [r, g, b] = toRgb(hex).map((v) => {
    const c = v / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** WCAG contrast ratio between two hex colours. */
export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)]
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

/** Builds a full tone from one brand colour, keeping the same contrast guarantees. */
export function toneFromHex(hex: string): Tone {
  let body = hex.toUpperCase()
  while (contrast(body, "#120810") < 3.6) body = mix(body, "#FFFFFF", 0.08)
  let shade = mix(body, "#000000", 0.3)
  while (contrast(shade, "#FFFFFF") < 5.2) shade = mix(shade, "#000000", 0.08)
  const [r, g, b] = toRgb(body)
  // A light tint of the opposite colour: always visible on the body, never louder than it.
  const pop = mix(toHex([255 - r * 0.8, 255 - g * 0.8, 255 - b * 0.8]), "#FFFFFF", 0.25)
  return { tile: mix(body, "#FFFFFF", 0.72), body, shade, pop, ink: mix(shade, "#000000", 0.78) }
}

export function isHex(value: string): value is `#${string}` {
  return /^#[0-9a-f]{6}$/i.test(value)
}

export function resolveTone(tone: string): Tone {
  if (isHex(tone)) return toneFromHex(tone)
  return TONES[tone as ToneName] ?? TONES.concrete
}

/** Inline variables that hand an agent's colour to everything inside an AgentScope. */
export function toneVars(tone: string): Record<`--tone-${string}`, string> {
  const t = resolveTone(tone)
  const [, near, far] = spectrumOf(tone)
  return { "--tone-near": near, "--tone-far": far, "--tone-body": t.body, "--tone-tile": t.tile, "--tone-shade": t.shade, "--tone-ink": t.ink, "--tone-pop": t.pop }
}
