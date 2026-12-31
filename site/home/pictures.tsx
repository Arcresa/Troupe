import * as React from "react"
import { ArrowRight } from "lucide-react"
import { AgentScope } from "@/components/troupe/agent-scope"
import { Artwork } from "@/components/troupe/artwork"
import { Button } from "@/components/troupe/button"
import { Illustration } from "@/components/troupe/illustration"
import { InputGroup, InputGroupInput } from "@/components/troupe/input-group"
import { cn } from "@/lib/utils"
import { cast } from "../../stories/cast"
import { tight, title } from "./story"

const WORDS = ["Harbour", "Quarry", "Low tide", "Winter", "Brick", "Orchard", "Ferry", "Salt"]
const FOUR = [["arches", "ochre"], ["waves", "glass"], ["tiles", "iris"], ["contours", "verdigris"]] as const
/** One word, five pictures at once. */
export function Pictures() {
  const [word, setWord] = React.useState("")
  const [seed, setSeed] = React.useState(WORDS[0])
  React.useEffect(() => {
    const t = setTimeout(() => setSeed(word.trim() || WORDS[0]), 220)
    return () => clearTimeout(t)
  }, [word])
  return (
    <section id="in-pictures" data-part="pictures" aria-labelledby="pictures-h" className="border-t border-border bg-background">
      <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-8 px-5 pt-16 pb-10 sm:px-10 sm:pt-24 sm:pb-14 xl:px-14">
        <h2 id="pictures-h" tabIndex={-1} className={cn(title, "max-w-[10ch] text-[clamp(2.75rem,7.6vw,7.5rem)]", tight)}>It draws what you say</h2>
        <InputGroup className="min-h-14 w-full max-w-md pe-1.5!"><InputGroupInput aria-label="Word for the pictures" value={word} onChange={(e) => setWord(e.target.value)} placeholder="Type a word" autoComplete="off" maxLength={40} className="text-lg" /><Button size="lg" className="h-11 px-5 text-sm" onClick={() => setWord(WORDS.filter((w) => w !== seed)[Math.floor(Math.random() * (WORDS.length - 1))])}>Surprise me</Button></InputGroup>
      </div>
      <div className="grid grid-cols-2 bg-[#0e0e0d] md:grid-cols-4">
        <Artwork kind="sun" seed={seed} tone="signal" ratio={1} cells={240} live className="col-span-2 row-span-2" label={`Five pictures grown from the word ${seed}`} />
        {FOUR.map(([kind, tone]) => <Artwork key={kind} kind={kind} seed={seed} tone={tone} ratio={1} cells={130} />)}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-6 bg-[#0e0e0d] px-5 py-6 text-[#f3f1ec] sm:px-10 xl:px-14">
        <div className="flex flex-wrap gap-x-4 gap-y-2">{(["search", "folder", "done", "talk", "key", "picture", "time", "steps"] as const).map((n, i) => <AgentScope key={n} agent={cast[i % cast.length]}><Illustration name={n} size={88} frame="none" /></AgentScope>)}</div>
        <Button asChild size="lg" className="dark bg-[#f3f1ec] text-[#0e0e0d] hover:bg-white"><a href="#artworks">Make a picture <ArrowRight aria-hidden className="rtl:rotate-180" /></a></Button>
      </div>
    </section>
  )
}
