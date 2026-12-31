import * as React from "react"
import { ARTWORKS, type ArtworkKind, ILLUSTRATIONS, type IllustrationName } from "@/lib/troupe/art"
import { TONE_NAMES } from "@/lib/troupe/tones"
import { AgentScope } from "@/components/troupe/agent-scope"
import { Artwork } from "@/components/troupe/artwork"
import { ArtworkStudio } from "@/components/troupe/artwork-studio"
import { Button, focusRing } from "@/components/troupe/button"
import { CopyButton } from "@/components/troupe/copy-button"
import { Illustration, illustrationToSvg } from "@/components/troupe/illustration"
import { cast } from "../../stories/cast"
import { saveFile, Sheet, Sheets, Specimen } from "../lib"
import { cn } from "@/lib/utils"

const WORDS = ["Harbour", "Quarry", "Low tide", "Winter", "Lena", "Brick", "Orchard", "Ferry"]
const WALL = Array.from({ length: 24 }, (_, i) => ({ kind: ARTWORKS[(i * 3 + Math.floor(i / 8)) % ARTWORKS.length] as ArtworkKind, seed: `${WORDS[i % WORDS.length]}${i >= 8 ? ` ${1 + Math.floor(i / 8)}` : ""}`, tone: TONE_NAMES[(i * 5 + 2) % TONE_NAMES.length] as string }))

/** One illustration, large, with what is needed to take it along. */
function Drawer() {
  const [name, set] = React.useState<IllustrationName>("search")
  const at = ILLUSTRATIONS.indexOf(name)
  const agent = cast[at % cast.length]
  return (
    <AgentScope agent={agent} className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
      <div className="grid content-start gap-3">
        <Illustration key={name} name={name} size={420} rise className="w-full!" label={name} />
        <div className="flex flex-wrap items-center gap-2"><CopyButton words variant="outline" label="Copy the code" value={`<Illustration name="${name}" size={200} rise />`} /><CopyButton words variant="outline" label="Copy as SVG" value={() => illustrationToSvg(name, { title: name })} /></div>
      </div>
      <ul role="list" className="grid grid-cols-4 content-start gap-1.5">
        {ILLUSTRATIONS.map((n, i) => <li key={n}><AgentScope agent={cast[i % cast.length]}><Button variant="bare" aria-pressed={n === name} onClick={() => set(n)} className={cn("tp-press block w-full rounded-sm text-start text-[13px]", focusRing, n === name && "outline-2 outline-offset-2 outline-foreground")}><Illustration name={n} size={150} className="w-full!" /><span className="block pt-1 first-letter:uppercase">{n}</span></Button></AgentScope></li>)}
      </ul>
    </AgentScope>
  )
}

export function Artworks() {
  const [start, setStart] = React.useState({ kind: "arches" as ArtworkKind, seed: "Harbour", tone: "signal" })
  const take = (a: typeof start) => { setStart(a); document.getElementById("s-make-one")?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" }) }
  return (
    <Sheets title="Artworks" intro="Pictures grown from a word, and small objects for the moments between. All of them are drawn by the kit, in square dots.">
      <Sheet title="Make one" plain><ArtworkStudio key={`${start.kind}${start.seed}${start.tone}`} defaultValue={start} onSaveFile={saveFile} /></Sheet>
      <Sheet title="Take one from the wall" text="Press a picture to go on with it." dark>
        <ul role="list" className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 xl:grid-cols-6">{WALL.map((a) => <li key={a.seed}><Button variant="bare" aria-label={`${a.kind}, ${a.seed}, in ${a.tone}`} onClick={() => take(a)} className={cn("tp-press block w-full", focusRing)}><Artwork {...a} ratio={4 / 5} cells={110} /></Button></li>)}</ul>
      </Sheet>
      <Sheet title="Sixteen small objects" text="For an empty page, a finished job or a mistake."><Drawer /></Sheet>
      <Sheet title="Taken apart"><Specimen of="art/Apart" /></Sheet>
      <Sheet title="Words in dots"><Specimen of="art/Board" /></Sheet>
      <Sheet title="Twelve patterns"><Specimen of="art/Sampler" /></Sheet>
      <Sheet title="Ten ways to wait"><Specimen of="art/Rounds" /></Sheet>
    </Sheets>
  )
}
