import { describe, expect, it } from "vitest"
import { AGENT_STATES, mostUrgent, stateFromChatStatus, TOOL_STATE_TO_AGENT } from "@/lib/troupe/agent"
import { AVATAR_PART_KEYS, AVATAR_PARTS, AVATAR_STYLES, avatarLevels, avatarToSvg, avatarVolume, PERFORMANCES, decodeRecipe, encodeRecipe, recipeFromSeed, resolveRecipe } from "@/lib/troupe/avatar-engine"
import { BAYER, dissolve, mosaic, render, toLevels, volumeFrom } from "@/lib/troupe/dither"
import { matchItems } from "@/components/troupe/command"
import { readNumber } from "@/components/troupe/number-field"
import { groupBy } from "@/lib/troupe/group"
import { checkSurface } from "@/components/troupe/surface"
import { DEFAULT_THEME, THEMES, themeCss, themeVars } from "@/lib/troupe/theme"
import { pageNumbers } from "@/components/troupe/pagination"
import { fromHsv, toHsv } from "@/components/troupe/color-picker"
import { isBreaking } from "@/components/troupe/package-info"
import { contrast, resolveTone, TONE_NAMES, toneFromHex } from "@/lib/troupe/tones"

describe("identity", () => {
  it("gives the same seed the same form, forever", () => {
    // Saved agents depend on these exact codes. If this fails, forms have changed for real users.
    expect(["nadia", "omar", "agent-1"].map((s) => encodeRecipe(recipeFromSeed(s)))).toMatchInlineSnapshot(`
      [
        "blocks.lime.1.6.3.2.2",
        "terraces.timber.7.6.1.2.0",
        "shell.moss.0.2.1.5.1",
      ]
    `)
  })
  it("round-trips every code, including brand colours", () => {
    for (let i = 0; i < 500; i++) {
      const r = recipeFromSeed(`s${i}`, i % 3 ? {} : { tone: "#1F6FEB" })
      expect(decodeRecipe(encodeRecipe(r))).toEqual(r)
    }
  })
  it("treats broken codes as seeds", () => {
    for (const bad of ["blocks.signal.99.0.0.0.0", "blocks.signal.1.2", "blocks.nocolour.0.0.0.0.0", "blocks.signal.-1.0.0.0.0", "blocks.signal.1e0.0.0.0.0", ""]) {
      expect(decodeRecipe(bad)).toBeNull()
      expect(AVATAR_STYLES).toContain(resolveRecipe(bad).style)
    }
  })
  it("spreads seeds evenly over styles, tones and parts", () => {
    const all = Array.from({ length: 6000 }, (_, i) => recipeFromSeed(`agent-${i}`))
    for (const key of ["style", "tone", ...AVATAR_PART_KEYS] as const) {
      const counts = [...groupBy(all, (r) => String(r[key])).values()].map((g) => g.length)
      const n = key === "style" ? AVATAR_STYLES.length : key === "tone" ? TONE_NAMES.length : AVATAR_PARTS[key].length
      expect(counts).toHaveLength(n)
      for (const c of counts) expect(Math.abs(c / (6000 / n) - 1)).toBeLessThan(0.2)
    }
  })
  it("keeps locked parts when the seed changes", () => {
    expect(recipeFromSeed("anything", { style: "vaults", plan: 3 })).toMatchObject({ style: "vaults", plan: 3 })
  })
})

describe("drawing", () => {
  it("draws every style in every state without broken numbers", () => {
    for (const style of AVATAR_STYLES)
      for (const state of AGENT_STATES)
        for (let i = 0; i < 12; i++) expect(avatarToSvg(recipeFromSeed(`${i}`, { style }), { state, cells: 48 })).not.toMatch(/NaN|undefined|Infinity|null/)
  })
  it("looks different in every state", () => {
    for (const style of AVATAR_STYLES) expect(new Set(AGENT_STATES.map((state) => avatarToSvg(recipeFromSeed("x", { style }), { state }))).size).toBe(AGENT_STATES.length)
  })
  it("always leaves something to see, and stays inside its tile", () => {
    for (let i = 0; i < 400; i++) {
      const { cells, levels } = avatarLevels(recipeFromSeed(`f${i}`), { cells: 40 })
      const inked = levels.filter(Boolean).length / levels.length
      expect(inked).toBeGreaterThan(0.08)
      expect(inked).toBeLessThan(0.85)
      for (let u = 0; u < cells; u++) for (const k of [u, (cells - 1) * cells + u, u * cells, u * cells + cells - 1]) expect(levels[k]).toBe(0)
    }
  })
  it("gives different agents different forms", () => {
    const seen = new Set(Array.from({ length: 300 }, (_, i) => avatarLevels(recipeFromSeed(`d${i}`), { cells: 40 }).levels.join("")))
    expect(seen.size).toBeGreaterThan(290)
  })
  it("escapes titles", () => {
    expect(avatarToSvg(recipeFromSeed("x"), { title: `"><script>alert(1)</script>` })).not.toContain("<script>")
  })
})

describe("performance", () => {
  it("moves only while something is going on", () => {
    for (const state of AGENT_STATES) expect(PERFORMANCES[state].frames > 1).toBe(["listening", "thinking", "working", "speaking"].includes(state))
  })
  it("changes the picture on every step of a loop", () => {
    const r = recipeFromSeed("loop", { style: "blocks", plan: 0, profile: 7, modules: 2, cut: 0 })
    for (const state of ["listening", "thinking", "working", "speaking"] as const) {
      const { frames, pose } = PERFORMANCES[state]
      expect(new Set(Array.from({ length: frames }, (_, f) => avatarLevels(r, { cells: 40, pose: pose(f) }).levels.join(""))).size).toBeGreaterThan(frames * 0.6)
    }
  })
  it("exports a loop as plain SVG", () => {
    const svg = avatarToSvg(recipeFromSeed("rec"), { state: "working", animated: true })
    expect(svg.match(/<animate /g)!.length).toBe(18)
    expect(svg.length).toBeLessThan(500_000)
  })
})

describe("dither", () => {
  it("uses every threshold once", () => expect(new Set(BAYER).size).toBe(64))
  it("keeps the average brightness of a flat surface", () => {
    for (const l of [0.1, 0.35, 0.5, 0.8]) {
      const levels = toLevels({ width: 64, height: 64, light: new Float32Array(4096).fill(l) }, 1)
      expect(levels.reduce((a, b) => a + b, 0) / 4096).toBeCloseTo(l, 1)
    }
  })
  it("casts longer shadows when the sun is low", () => {
    const post = volumeFrom(72, (x, y) => (Math.hypot(x, y) < 0.16 ? 0.8 : 0))
    const dark = (hour: number) => render(post, 80, 80, { hour, site: true }).light.filter((l) => l >= 0 && l < 0.2).length
    expect(dark(17)).toBeGreaterThan(dark(12) * 1.5)
  })
  it("dissolves completely", () => {
    const [a, b] = [new Uint8Array(256).fill(1), new Uint8Array(256).fill(3)]
    expect([...new Set(dissolve(a, b, 16, 0))]).toEqual([1])
    expect([...new Set(dissolve(a, b, 16, 1))]).toEqual([3])
  })
  it("leaves no gaps in a mosaic", () => {
    const levels = avatarLevels(recipeFromSeed("m"), { cells: 50 }).levels
    expect(mosaic(levels, 50, 50, 7)).toHaveLength(2500)
  })
  it("turns forms about their own centre", () => {
    for (let i = 0; i < 40; i++) {
      const { size, heights } = avatarVolume(recipeFromSeed(`c${i}`))
      const xs = [...heights.keys()].filter((k) => heights[k]).map((k) => k % size)
      expect(Math.abs(Math.min(...xs) + Math.max(...xs) - (size - 1))).toBeLessThanOrEqual(1)
    }
  })
})

describe("colour", () => {
  const white = "#FFFFFF"
  const night = "#0E0E0D"
  const check = (t: ReturnType<typeof resolveTone>) => {
    expect(contrast(t.shade, white)).toBeGreaterThanOrEqual(5)
    expect(contrast(t.tile, night)).toBeGreaterThanOrEqual(7)
    expect(contrast(t.ink, t.body)).toBeGreaterThanOrEqual(3)
  }
  it.each(TONE_NAMES)("%s keeps its contrast promises", (name) => check(resolveTone(name)))
  it("keeps the same promises for any brand colour", () => {
    for (let i = 0; i < 4096; i += 7) check(toneFromHex(`#${(i * 4111).toString(16).padStart(6, "0").slice(-6)}`))
    for (const hex of ["#000000", "#FFFFFF", "#FFFF00", "#0000FF"]) check(toneFromHex(hex))
  })
})

describe("states", () => {
  it("puts the state that needs a person first", () => {
    expect(mostUrgent(["done", "working", "waiting"])).toBe("waiting")
    expect(mostUrgent([])).toBe("idle")
  })
  it("maps AI SDK states", () => {
    expect(TOOL_STATE_TO_AGENT["approval-requested"]).toBe("waiting")
    expect(stateFromChatStatus("submitted")).toBe("thinking")
  })
})

describe("reading what people type", () => {
  it.each([["1,200.5", 1200.5], ["1.200,5", 1200.5], ["1200,5", 1200.5], ["1,200", 1200], ["12,5", 12.5], ["3 200", 3200], ["14.6 m", 14.6], ["6,200 m²", 6200], ["−4", -4], ["٣٫٥", 3.5], ["١٢", 12], [".5", 0.5], ["", null], ["abc", null], ["1.2.3", null], ["-", null]])("%s", (text, n) => expect(readNumber(text)).toBe(n))
  it("finds commands without accents, in any order of words", () => {
    const items = [{ value: "a", label: "Façade" }, { value: "b", label: "Open the ground floor", keywords: "plan" }, { value: "c", label: "Ground water" }]
    expect(matchItems(items, "facade").map((i) => i.value)).toEqual(["a"])
    expect(matchItems(items, "floor open").map((i) => i.value)).toEqual(["b"])
    expect(matchItems(items, "ground").map((i) => i.value)).toEqual(["c", "b"])
    expect(matchItems(items, "  ")).toHaveLength(3)
  })
})

describe("interfaces described by an agent", () => {
  const ok = { root: "a", nodes: [{ id: "a", type: "column", children: ["b"] }, { id: "b", type: "text", props: { text: { $: "words.0" } } }], data: { words: ["Hello"] } }
  it("accepts a good description, data included", () => expect(checkSurface(ok)).toEqual([]))
  it("says what is wrong in words a model can act on", () => {
    const bad = { root: "zzz", nodes: [{ id: "a", type: "hologram", children: ["gone"] }, { id: "a", type: "heading" }] }
    const said = checkSurface(bad).join("\n")
    for (const part of ['root "zzz"', "same id", '"hologram" is not in the catalog', 'child "gone"', '"text" must be a string']) expect(said).toContain(part)
  })
  it("never reads inherited names as pieces or data", () => {
    expect(checkSurface({ root: "a", nodes: [{ id: "a", type: "constructor" }] })[0]).toContain("not in the catalog")
    expect(checkSurface({ root: "a", nodes: [{ id: "a", type: "text", props: { text: { $: "constructor.name" } } }], data: {} })[0]).toContain("must be a string")
  })
  it("survives nonsense", () => {
    for (const x of [null, undefined, {}, { root: 1 }, { root: "a", nodes: "no" }]) expect(() => checkSurface(x as never)).not.toThrow()
  })
})

describe("theme settings", () => {
  const odd = ["#FFFF00", "#00FF88", "#101010", "#FFFFFF", "#FF00AA", "#7F7F7F"].map((c) => ({ ...DEFAULT_THEME, main: c as `#${string}`, focus: c as `#${string}` }))
  for (const s of [...THEMES.map((t) => t.settings), ...odd])
    it(`stay readable with ${s.main}, ${s.focus} and ${s.grey}`, () => {
      for (const v of [themeVars(s).light, themeVars(s).dark]) {
        expect(contrast(v.primary, v["primary-foreground"])).toBeGreaterThanOrEqual(4.5)
        expect(contrast(v.primary, v.background)).toBeGreaterThanOrEqual(4)
        expect(contrast(v.ring, v.background)).toBeGreaterThanOrEqual(3)
        expect(contrast(v.ring, v.muted)).toBeGreaterThanOrEqual(3)
        expect(contrast(v.input, v.background)).toBeGreaterThanOrEqual(3)
        for (const on of ["background", "muted", "secondary", "card"]) expect(contrast(v["muted-foreground"], v[on])).toBeGreaterThanOrEqual(4.5)
      }
    })
  it("write only what was changed, when asked", () => {
    expect(themeCss(DEFAULT_THEME, false).trim()).toBe("")
    expect(themeCss({ ...DEFAULT_THEME, radius: 12 }, false)).toBe(":root {\n  --radius: 0.75rem;\n}\n")
    expect(themeCss(DEFAULT_THEME)).toContain(".dark {")
  })
})
describe("small helpers of the new parts", () => {
  it("page numbers leave out no single page", () => {
    expect(pageNumbers(7, 18)).toEqual([1, 2, 0, 6, 7, 8, 0, 17, 18])
    expect(pageNumbers(1, 3)).toEqual([1, 2, 3])
    expect(pageNumbers(4, 8)).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
  })
  it("colours survive the way through hue, strength and light", () => {
    for (const c of ["#C8391A", "#0E0E0D", "#FFFFFF", "#2145BD", "#B2C91A"]) expect(fromHsv(toHsv(c))).toBe(c)
  })
  it("a new first number may break things", () => {
    expect(isBreaking("2.4.1", "3.0.0")).toBe(true)
    expect(isBreaking("^2.4.1", "2.9.0")).toBe(false)
  })
})
