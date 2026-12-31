import { ScrollArea } from "@/components/troupe/scroll-area"
import { Segmented } from "@/components/troupe/segmented"
import { cn } from "@/lib/utils"
import { h1, ITEMS, PAGES, useWide } from "../lib"
import { ScreenCard, SCREENS } from "./component"

const KINDS: Record<string, [title: string, about: string]> = {
  ways: ["Agent experiences", "Ways of working with an agent that are not a chat. Open one, then press, pull, write and take over."],
  apps: ["Applications", "Whole applications for running agents: watch them, set them up, answer them, count them. All of it works, with sample data."],
  pages: ["Pages", "Full pages for a studio that works with agents. Fill them with your own data, or borrow an idea."],
  blocks: ["Blocks", "Whole screens, built only from the kit's own parts. They take your data and callbacks, and never fetch anything."],
}

/** Everything of one kind at a glance, as real pictures. Each opens on a page of its own. */
function Gallery({ kind }: { kind: string }) {
  const wide = useWide()
  const [title, about] = KINDS[kind]
  const list = (k: string) => PAGES.filter((n) => ITEMS[n].category === k)
  const body = (
    <div className={cn("mx-auto grid max-w-[110rem] grid-cols-[minmax(0,1fr)] gap-10", wide ? "px-8 pt-10 pb-24" : "px-4 pt-10 pb-32 sm:px-6")}>
      <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div className="grid gap-3"><h1 tabIndex={-1} className={h1}>{title}</h1><p className="max-w-[56ch] text-pretty text-quiet">{about}</p></div>
        <Segmented label="Kind of screen" value={kind} onValueChange={(k) => (location.hash = k)} options={SCREENS.map((k) => ({ value: k, label: `${KINDS[k][0]} ${list(k).length}` }))} />
      </header>
      <ul role="list" className="grid gap-x-7 gap-y-12 md:grid-cols-2 min-[1700px]:grid-cols-3">{list(kind).map((n) => <ScreenCard key={n} name={n} />)}</ul>
    </div>
  )
  return wide ? <ScrollArea label={title} hints={false} className="h-full bg-background">{body}</ScrollArea> : body
}

export const Blocks = () => <Gallery kind="blocks" />
export const Apps = () => <Gallery kind="apps" />
export const Pages = () => <Gallery kind="pages" />
export const Ways = () => <Gallery kind="ways" />
