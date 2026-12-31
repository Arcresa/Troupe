"use client"

import * as React from "react"
import { RadioGroup as R } from "radix-ui"
import { Download, Shuffle } from "lucide-react"
import { ARTWORKS, type ArtworkKind } from "@/lib/troupe/art"
import { fileName, saveFile, svgToPng } from "@/lib/troupe/files"
import { resolveTone, TONE_NAMES, TONES } from "@/lib/troupe/tones"
import { announce, useAnnounce } from "@/hooks/troupe/use-announce"
import { AgentScope } from "@/components/troupe/agent-scope"
import { Artwork, artworkToSvg } from "@/components/troupe/artwork"
import { Button, focusRing } from "@/components/troupe/button"
import { Field } from "@/components/troupe/field"
import { Input } from "@/components/troupe/input"
import { Label } from "@/components/troupe/label"
import { Segmented } from "@/components/troupe/segmented"
import { Slider } from "@/components/troupe/slider"
import { Switch } from "@/components/troupe/switch"
import { cn } from "@/lib/utils"

export interface ArtworkChoice {
  kind: ArtworkKind
  seed: string
  tone: string
  /** Width divided by height. */
  ratio: number
  cells: number
}
export interface ArtworkStudioProps extends Omit<React.ComponentProps<"div">, "onChange" | "defaultValue"> {
  /** What it starts with. */
  defaultValue?: Partial<ArtworkChoice>
  /** Called with all five choices after every change. They are the whole picture, so save them and not the file. */
  onChange?: (artwork: ArtworkChoice) => void
  /** Takes over saving, where the page itself may not start a download. */
  onSaveFile?: (filename: string, data: Blob) => void | Promise<void>
}
const RATIOS = [["0.8", "Poster"], ["1", "Square"], ["1.3333", "Sheet"], ["2.3333", "Banner"]] as const
const WORDS = ["Harbour", "Quarry", "North light", "Low tide", "Two courtyards", "Lena", "Winter", "Brick", "A long wall", "Sunday", "Salt", "Orchard", "Ferry", "Attic", "Concrete"]
const swatch = cn("tp-press grid min-w-0 place-items-center rounded-lg border border-transparent p-1 hover:bg-muted data-[state=checked]:border-foreground data-[state=checked]:bg-muted", focusRing)

/** Make a picture for a cover, a poster or a profile. Five choices are the whole of it. */
export function ArtworkStudio({ defaultValue, onChange, onSaveFile = saveFile, className, ...props }: ArtworkStudioProps) {
  useAnnounce()
  const [art, setArt] = React.useState<ArtworkChoice>({ kind: "sun", seed: "Harbour", tone: "signal", ratio: 0.8, cells: 200, ...defaultValue })
  const [live, setLive] = React.useState(false)
  const [round, setRound] = React.useState(0)
  const put = (next: Partial<ArtworkChoice>) => { const all = { ...art, ...next }; setArt(all); onChange?.(all) }
  const shuffle = () => {
    const pick = <T,>(all: readonly T[], not: T) => { const rest = all.filter((x) => x !== not); return rest[Math.floor(Math.random() * rest.length)] }
    const next = { kind: pick(ARTWORKS, art.kind), seed: pick(WORDS, art.seed), tone: pick<string>(TONE_NAMES, art.tone) }
    put(next)
    setRound(round + 1)
    announce(`${next.kind}, grown from ${next.seed}, in ${next.tone}`)
  }
  const svg = () => artworkToSvg(art.kind, { ...art, title: art.seed })
  const file = `${art.kind}-${fileName(art.seed, "artwork")}`
  const [width, height] = art.ratio >= 1 ? [2400, Math.round(2400 / art.ratio)] : [Math.round(2400 * art.ratio), 2400]
  return (
    <AgentScope tone={art.tone} data-slot="artwork-studio" className={cn("@container min-w-0", className)} {...props}>
      <div className="grid min-w-0 gap-6 @3xl:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] @3xl:gap-8">
        <div className="grid min-h-72 min-w-0 place-items-center bg-muted p-4 @3xl:h-[36rem] @3xl:p-8">
          <Artwork {...art} live={live} label={`${art.kind}, grown from ${art.seed}`} className="max-h-full" style={{ maxWidth: `min(100%, calc(31rem * ${art.ratio}))` }} />
        </div>
        <div className="grid min-w-0 content-start gap-5">
          <Field label="Grow from a word" hint="The same word always gives the same picture.">{(c) => <Input {...c} value={art.seed} autoComplete="off" onChange={(e) => put({ seed: e.target.value })} />}</Field>
          <fieldset className="min-w-0">
            <legend className="mb-2 text-sm font-medium">Kind</legend>
            <R.Root aria-label="Kind" value={art.kind} onValueChange={(kind) => put({ kind: kind as ArtworkKind })} className="grid grid-cols-4 gap-1">
              {ARTWORKS.map((kind) => <R.Item key={kind} value={kind} className={cn(swatch, "gap-1.5 pb-1.5 text-[13px]")}><Artwork kind={kind} seed={art.seed} ratio={4 / 3} cells={84} /><span className="first-letter:uppercase">{kind}</span></R.Item>)}
            </R.Root>
          </fieldset>
          <fieldset className="min-w-0">
            <legend className="mb-2 text-sm font-medium">Colour</legend>
            <R.Root aria-label="Colour" value={art.tone} onValueChange={(tone) => put({ tone })} className="flex flex-wrap gap-0.5">
              {TONE_NAMES.map((t) => <R.Item key={t} value={t} aria-label={t} title={t} className={cn(swatch, "size-10")}><span className="grid size-7 grid-cols-2 overflow-hidden rounded-md forced-color-adjust-none"><span style={{ background: TONES[t].body }} /><span style={{ background: resolveTone(t).pop }} /></span></R.Item>)}
            </R.Root>
          </fieldset>
          <div className="grid justify-items-start gap-2"><span aria-hidden className="text-sm font-medium">Format</span><Segmented label="Format" value={RATIOS.find(([r]) => Math.abs(+r - art.ratio) < 0.01)?.[0] ?? ""} onValueChange={(r) => put({ ratio: +r })} options={RATIOS.map(([value, label]) => ({ value, label }))} /></div>
          <div className="grid gap-2 text-sm"><span aria-hidden className="font-medium">Size of the dots</span><Slider label="Size of the dots" min={80} max={320} step={20} value={[400 - art.cells]} onValueChange={([v]) => put({ cells: 400 - v })} formatValue={(v) => `${400 - v} across`} /></div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="agent" onClick={shuffle}><Shuffle key={round} aria-hidden className={round ? "tp-land" : undefined} /> Shuffle</Button>
            <Button variant="outline" onClick={() => onSaveFile(`${file}.svg`, new Blob([svg()], { type: "image/svg+xml" }))}><Download aria-hidden /> Save SVG</Button>
            <Button variant="outline" onClick={async () => onSaveFile(`${file}.png`, await svgToPng(svg(), width, height))}><Download aria-hidden /> Save PNG</Button>
            <Label className="ms-auto flex items-center gap-2.5"><Switch checked={live} onCheckedChange={setLive} />Let it move</Label>
          </div>
        </div>
      </div>
    </AgentScope>
  )
}
