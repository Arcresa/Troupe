import * as React from "react"
import { ChapterNav } from "@/components/troupe/chapter-nav"
import { ScrollArea } from "@/components/troupe/scroll-area"
import { useWide } from "../lib"
import { Answers } from "../home/answers"
import { Asks } from "../home/asks"
import { Cover } from "../home/cover"
import { Everything } from "../home/everything"
import { Forms } from "../home/forms"
import { House } from "../home/house"
import { Pictures } from "../home/pictures"
import { Screen } from "../home/screen"
import { CHAPTERS, StoryProvider } from "../home/story"
import { Ways } from "../home/ways"
import { Work } from "../home/work"
import "../start.css"

const wanted = () => { const [page, chapter] = location.hash.slice(1).split("/"); return page === "home" || !page ? (chapter ?? "") : null }
/** One long story in eleven chapters. The bar says where people are, and takes them anywhere in it. */
export function Start() {
  const wide = useWide()
  const pane = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    // Every chapter has an address, so it can be sent to somebody.
    const open = () => {
      const chapter = wanted()
      if (chapter === null) return
      if (chapter) document.getElementById(`in-${chapter}`)?.scrollIntoView({ block: "start", behavior: "instant" })
      else (pane.current ?? window).scrollTo({ top: 0, behavior: "instant" })
    }
    const t = wanted() ? [60, 400].map((ms) => setTimeout(open, ms)) : []
    window.addEventListener("hashchange", open)
    return () => (t.forEach(clearTimeout), window.removeEventListener("hashchange", open))
  }, [])
  const story = <><Cover pane={pane} /><Forms /><Answers /><Pictures /><Work pane={pane} /><Asks /><House /><Ways /><Screen pane={pane} /><Everything /></>
  const bar = <ChapterNav key={String(wide)} chapters={CHAPTERS} scroller={wide ? pane : undefined} href={(id) => `#home/${id.slice(3)}`} onChapterChange={(id) => wanted() !== null && history.replaceState(null, "", id === "in-start" ? "#home" : `#home/${id.slice(3)}`)} className={wide ? "pointer-events-auto w-[min(46rem,100%)]" : undefined} />
  return (
    <StoryProvider>
      {wide ? (
        <div className="relative h-full">
          <ScrollArea label="The kit" viewportRef={pane} hints={false} className="h-full bg-background" viewportClassName="@container-size">{story}</ScrollArea>
          <div className="pointer-events-none absolute inset-x-0 bottom-5 z-30 flex justify-center px-8">{bar}</div>
        </div>
      ) : <div><div className="sticky top-0 z-30">{bar}</div><div className="-mt-[58px]">{story}</div></div>}
    </StoryProvider>
  )
}
