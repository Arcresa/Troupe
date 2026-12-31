import { describe, expect, it } from "vitest"
import { crossing, line, pool } from "@/lib/troupe/tide"
import { spectrumOf, TONE_NAMES } from "@/lib/troupe/tones"
import { readyMath } from "@/components/troupe/rich-response"
import { sheetFromCsv, sheetToCsv } from "@/components/troupe/sheet-preview"

describe("mathematics in Markdown", () => {
  it("leaves prices alone", () => {
    for (const t of ["It costs $5 and $6.", "From $4,200 to $4,900 a month", "US$ 40 or 50$"]) expect(readyMath(t)).toBe(t)
  })
  it("understands every common way to write a formula", () => {
    expect(readyMath("for $n = 180$ people")).toBe("for $$n = 180$$ people")
    expect(readyMath("for \\(n^2\\) people")).toBe("for $$n^2$$ people")
    expect(readyMath("so \\[a + b\\] holds")).toContain("$$\na + b\n$$")
    expect(readyMath("$$\nx\n$$")).toBe("$$\nx\n$$")
  })
  it("never touches code", () => {
    expect(readyMath("`echo $HOME $PATH`")).toBe("`echo $HOME $PATH`")
    expect(readyMath("```sh\necho $a$b$\n```")).toBe("```sh\necho $a$b$\n```")
  })
})
describe("sheets from text", () => {
  it("reads quotes, breaks and other marks", () => {
    expect(sheetFromCsv('Room,Note\nHall,"large, light"\nStore,"said ""no"""').rows).toEqual([["Room", "Note"], ["Hall", "large, light"], ["Store", 'said "no"']])
    expect(sheetFromCsv("a;b\n1;2").rows).toEqual([["a", "b"], [1, 2]])
    expect(sheetFromCsv("a,b\r\n1,2\r\n").rows).toEqual([["a", "b"], [1, 2]])
  })
  it("keeps codes with a leading zero as text", () => expect(sheetFromCsv("code\n007").rows[1]).toEqual(["007"]))
  it("comes back as it went in", () => { const t = 'a,b\n"x, y",3\n"""q""",4'; expect(sheetToCsv(sheetFromCsv(t))).toBe(t) })
})
describe("the tide", () => {
  it("begins with nothing, fills, and drains completely", () => {
    const full = (t: number) => crossing(80, 50, t, { x: 40, y: 50 }).cells.filter(Boolean).length / 4000
    expect(full(0)).toBeLessThan(0.02)
    expect(full(0.4)).toBeGreaterThan(0.35)
    expect(full(1)).toBe(0)
  })
  it("passes as a narrow line without filling the surface", () => {
    const full = (t: number) => line(80, 50, t, { x: 0, y: 25 }).cells.filter(Boolean).length / 4000
    expect(Math.max(...[0.1, 0.25, 0.4, 0.6, 0.8].map(full))).toBeLessThan(0.16)
    expect(full(0.3)).toBeGreaterThan(0.01)
    expect(full(1)).toBe(0)
  })
  it("has a level at which it is empty", () => expect(pool(60, 40, 3, "edges", 0).cells.some(Boolean)).toBe(false))
  it("gives every tone four colours, and a brand colour too", () => {
    for (const t of [...TONE_NAMES, "#1F6FEB"]) expect(new Set(spectrumOf(t)).size).toBe(4)
    expect(spectrumOf("#1F6FEB").every((c) => /^#[0-9A-F]{6}$/.test(c))).toBe(true)
  })
})
