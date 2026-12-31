import { contrast, isHex } from "@/lib/troupe/tones"

/** Everything about the look that a team usually wants to make its own. */
export interface ThemeSettings {
  /** Buttons and other solid things. "ink" is black on white and white on black. */
  main: "ink" | `#${string}`
  /** Focus, selection and marks. */
  focus: `#${string}`
  /** The tint of every grey. */
  grey: keyof typeof GREYS
  /** Tints the page itself as well, so that white cards stand out on it. */
  paper: boolean
  /** Corners, in pixels. */
  radius: number
  font: keyof typeof FONTS
  heading: keyof typeof FONTS
  /** How close things stand, 1 being normal. */
  density: number
  /** Size of ordinary text, in pixels. */
  text: number
  pace: "quick" | "normal" | "calm" | "none"
}
/** How far each grey leans, in red, green and blue. */
export const GREYS = { concrete: [0, 0, -4], neutral: [0, 0, 0], sand: [4, 0, -9], steel: [-5, 0, 7], sage: [-4, 3, -4] } as const
export const FONTS = {
  mona: { name: "Mona Sans", stack: '"Mona Sans Variable", ui-sans-serif, system-ui, sans-serif' },
  hubot: { name: "Hubot Sans", stack: '"Hubot Sans Variable", ui-sans-serif, system-ui, sans-serif' },
  geist: { name: "Geist Mono", stack: '"Geist Mono Variable", ui-monospace, monospace' },
  system: { name: "The device's own", stack: "ui-sans-serif, system-ui, sans-serif" },
  serif: { name: "A book serif", stack: 'Charter, "Bitstream Charter", "Sitka Text", Cambria, Georgia, serif' },
} as const

export const DEFAULT_THEME: ThemeSettings = { main: "ink", focus: "#C8391A", grey: "concrete", paper: false, radius: 4, font: "mona", heading: "hubot", density: 1, text: 16, pace: "normal" }
export const THEMES: { id: string; name: string; settings: ThemeSettings }[] = [
  { id: "office", name: "Drawing office", settings: DEFAULT_THEME },
  { id: "blueprint", name: "Blueprint", settings: { ...DEFAULT_THEME, main: "#2145BD", focus: "#2145BD", grey: "steel", paper: true, radius: 0 } },
  { id: "timber", name: "Timber", settings: { ...DEFAULT_THEME, main: "#6B4026", focus: "#A3532A", grey: "sand", paper: true, radius: 8, heading: "serif" } },
  { id: "garden", name: "Garden", settings: { ...DEFAULT_THEME, main: "#0A6A4F", focus: "#0A6A4F", grey: "sage", radius: 14, heading: "mona" } },
  { id: "terminal", name: "Site office", settings: { ...DEFAULT_THEME, focus: "#8F5A00", grey: "neutral", radius: 0, font: "geist", heading: "geist", density: 0.92, text: 15 } },
  { id: "clay", name: "Model clay", settings: { ...DEFAULT_THEME, main: "#5B35B3", focus: "#5B35B3", grey: "neutral", radius: 18, heading: "mona", density: 1.08 } },
]

const hex = (rgb: number[]) => "#" + rgb.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("")
const channels = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const blend = (a: string, b: string, n: number) => { const [x, y] = [channels(a), channels(b)]; return hex(x.map((v, i) => v + (y[i] - v) * n)) }
/** Moves a colour towards black or white, a little at a time, until it stands out enough. */
function until(colour: string, on: string, ratio: number, towards: string) {
  let c = colour
  for (let i = 0; i < 40 && contrast(c, on) < ratio; i++) c = blend(c, towards, 0.06)
  return c
}
/** Black or white, whichever reads better on it. */
export const inkOn = (colour: string) => (contrast(colour, "#ffffff") >= contrast(colour, "#0e0e0d") ? "#ffffff" : "#0e0e0d")

type Vars = Record<string, string>
/** The settings as CSS variables. Colours that would be hard to read are moved until they are not. */
export function themeVars(s: ThemeSettings): { root: Vars; light: Vars; dark: Vars } {
  const lean = GREYS[s.grey]
  const grey = (v: number, by = 1) => hex(lean.map((l) => v + l * by))
  const page = s.paper ? grey(247, 1) : "#ffffff"
  const night = grey(14, 0.4)
  const light: Vars = {
    background: page, foreground: grey(14, 0.3), card: "#ffffff", "card-foreground": grey(14, 0.3), popover: "#ffffff", "popover-foreground": grey(14, 0.3),
    secondary: grey(s.paper ? 229 : 233), "secondary-foreground": grey(14, 0.3), muted: grey(s.paper ? 239 : 243), "muted-foreground": grey(94), accent: grey(s.paper ? 225 : 230), "accent-foreground": grey(14, 0.3), border: grey(s.paper ? 212 : 217), input: grey(130, 1.3),
  }
  const dark: Vars = {
    background: night, foreground: grey(241, 0.8), card: grey(25, 0.6), "card-foreground": grey(241, 0.8), popover: grey(28, 0.6), "popover-foreground": grey(241, 0.8),
    secondary: grey(40, 0.8), "secondary-foreground": grey(241, 0.8), muted: grey(21, 0.5), "muted-foreground": grey(165), accent: grey(44, 0.8), "accent-foreground": grey(241, 0.8), border: grey(47, 0.8), input: grey(122),
  }
  const main = s.main === "ink" || !isHex(s.main) ? null : s.main
  light.primary = main ? until(main, "#ffffff", 4.5, "#000000") : light.foreground
  light["primary-foreground"] = main ? inkOn(light.primary) : "#ffffff"
  dark.primary = main ? until(main, dark.background, 6, "#ffffff") : dark.foreground
  dark["primary-foreground"] = main ? inkOn(dark.primary) : dark.background
  light.ring = until(s.focus, light.muted, 3.2, "#000000")
  dark.ring = until(s.focus, dark.popover, 4, "#ffffff")
  const ms = { quick: 0.65, normal: 1, calm: 1.6, none: 0 }[s.pace]
  const root: Vars = {
    radius: `${s.radius / 16}rem`, "font-sans": FONTS[s.font].stack, "font-heading": FONTS[s.heading].stack, spacing: `${+(0.25 * s.density).toFixed(4)}rem`,
    "tp-fast": `${Math.round(130 * ms) || 1}ms`, "tp-base": `${Math.round(200 * ms) || 1}ms`, "tp-slow": `${Math.round(340 * ms) || 1}ms`,
  }
  return { root, light, dark }
}
/** A stylesheet to paste after your own. Only what differs from the house look when `full` is off. */
export function themeCss(s: ThemeSettings, full = true): string {
  const [v, d] = [themeVars(s), themeVars(DEFAULT_THEME)]
  const lines = (o: Vars, base: Vars) => Object.entries(o).filter(([k, x]) => full || base[k] !== x).map(([k, x]) => `  --${k}: ${x};`)
  const root = [...(full || s.text !== DEFAULT_THEME.text ? [`  font-size: ${(s.text / 16) * 100}%;`] : []), ...lines(v.root, d.root), ...lines(v.light, d.light)]
  const dark = lines(v.dark, d.dark)
  return [root.length && `:root {\n${root.join("\n")}\n}`, dark.length && `.dark {\n${dark.join("\n")}\n}`].filter(Boolean).join("\n") + "\n"
}
/** Puts the settings on the page, over its own theme. Returns what takes them off again. */
export function applyTheme(s: ThemeSettings, id = "troupe-theme-settings") {
  let sheet = document.getElementById(id) as HTMLStyleElement | null
  if (!sheet) {
    sheet = document.createElement("style")
    sheet.id = id
    document.head.append(sheet)
  }
  // Doubled, so that it wins over the project's own :root and .dark wherever they stand.
  sheet.textContent = themeCss(s, false).replace(/^:root/m, ":root:root").replace(/^\.dark/m, ".dark.dark")
  if (s.pace === "none") document.documentElement.setAttribute("data-motion", "off")
  else document.documentElement.removeAttribute("data-motion")
  return () => (sheet?.remove(), document.documentElement.removeAttribute("data-motion"))
}
