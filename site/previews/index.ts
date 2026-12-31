import { DOCS } from "../content"
import { storyTitle } from "../lib"
import { BASES } from "../play/bases"
import { partsOf, propsOf } from "../play/inspector"
import type { Twist } from "../play/tuned"
import { USED } from "../uses"
import { type Look, partFor, twistsOf } from "./kit"

const files = import.meta.glob<{ default: Record<string, Look[]> }>("./looks-*.ts*", { eager: true })
/** Written for each component, in the order they are shown. */
export const LOOKS: Record<string, Look[]> = Object.assign({}, ...Object.values(files).map((f) => f.default))

export interface Shown extends Look { of: string; id: string; twists: { twist?: Twist; name?: string }[] }
const slug = (s: string) => `x-${s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`

/** Every preview of a component, ready to be drawn. */
export function previewsOf(name: string): Shown[] {
  const doc = DOCS[name]
  const demos = [...new Set([...(USED[name] && BASES[name] ? [USED[name]] : []), ...(BASES[name] ? [`play/${name}`] : []), ...doc.demos])]
  const looks = LOOKS[name] ?? demos.map((of) => ({ title: storyTitle(of), about: "", of }))
  const start = BASES[name] ? `play/${name}` : doc.demos[0]
  return looks.map((l) => {
    const part = partFor(l, partsOf(name).map((p) => [p, propsOf(name, p).map((q) => q.name)]))
    return { ...l, of: l.of ?? start, id: slug(l.title), twists: twistsOf(l, part) }
  })
}
