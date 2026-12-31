import { describe, expect, it } from "vitest"
import api from "../site/api.json"
import { LOOKS, previewsOf } from "../site/previews"
import { partsOf, propsOf } from "../site/play/inspector"

/** From HTML or Radix UI, so not in the part's own list. */
const NATIVE = ["children", "value", "defaultValue", "placeholder", "label", "variant", "defaultOpen", "type", "collapsible", "title", "actions", "id"]
const names = Object.keys(api.components)
describe("previews", () => {
  it("are written for every component, and for nothing else", () => {
    expect(names.filter((n) => !LOOKS[n])).toEqual([])
    expect(Object.keys(LOOKS).filter((n) => !names.includes(n))).toEqual([])
  })
  it("have a name of their own and a sentence", () => {
    for (const n of names) {
      const all = previewsOf(n)
      expect(new Set(all.map((l) => l.id)).size, n).toBe(all.length)
      for (const l of all) expect(l.about, `${n}: ${l.title}`).toMatch(/\.$/)
    }
  })
  it("only change props that exist", () => {
    const wrong = names.flatMap((n) => LOOKS[n].flatMap((l) => {
      const props = [...(l.each ? [l.each.prop] : []), ...(typeof l.set === "object" ? Object.keys(l.set) : [])]
      return partsOf(n).some((p) => props.every((k) => NATIVE.includes(k) || propsOf(n, p).some((q) => q.name === k))) || !props.length ? [] : [`${n}: ${l.title} (${props})`]
    }))
    expect(wrong).toEqual([])
  })
})
