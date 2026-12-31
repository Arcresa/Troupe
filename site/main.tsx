import * as React from "react"
import { createRoot } from "react-dom/client"
import { flushSync } from "react-dom"
import { cn } from "@/lib/utils"
import "../src/styles.css"
import { ITEMS, PAGES, useWide } from "./lib"
import { BottomBar, SideNav } from "./nav"
import { Artworks } from "./pages/artworks"
import { Avatars } from "./pages/avatars"
import { Apps, Blocks, Pages, Ways } from "./pages/blocks"
import { ComponentPage, FullScreen } from "./pages/component"
import { Components } from "./pages/components"
import { Install, Pattern } from "./pages/guide"
import { Start } from "./pages/start"
import { Table } from "./pages/table"
import { Motion } from "./pages/motion"

const VIEWS: Record<string, [title: string, View: React.ComponentType]> = { home: ["Troupe agent UI kit", Start], ways: ["Agent experiences", Ways], apps: ["Applications", Apps], pages: ["Pages", Pages], table: ["Drafting table", Table], avatars: ["Avatar studio", Avatars], components: ["Components", Components], blocks: ["Blocks", Blocks], artworks: ["Artworks", Artworks], motion: ["Motion", Motion], pattern: ["Design pattern", Pattern], install: ["Install", Install] }

function read() {
  // What follows a slash is a place on that page.
  const page = location.hash.slice(1).split("/")[0]
  if (VIEWS[page]) return page
  if (page.startsWith("full-") && PAGES.includes(page.slice(5))) return page
  return page.startsWith("components-") && PAGES.includes(page.slice(11)) ? page : "home"
}

/** Pages live behind the address's hash, so each one can be linked to and the back button works. */
function usePage() {
  const [page, setPage] = React.useState(read)
  const here = React.useRef(page)
  React.useEffect(() => {
    const change = () => {
      const next = read()
      // Another place on the same page is the page's own business.
      if (next === here.current) return
      here.current = next
      const show = () => flushSync(() => setPage(next))
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches
      const arrive = () => {
        window.scrollTo({ top: 0, behavior: "instant" })
        document.querySelector<HTMLElement>("main h1")?.focus({ preventScroll: true })
      }
      if (calm || !document.startViewTransition) (show(), arrive())
      else document.startViewTransition(() => (show(), arrive()))
    }
    window.addEventListener("hashchange", change)
    return () => window.removeEventListener("hashchange", change)
  }, [])
  React.useEffect(() => {
    document.title = page === "home" ? VIEWS.home[0] : `${/^(components|full)-/.test(page) ? ITEMS[page.replace(/^(components|full)-/, "")].title : VIEWS[page][0]} – Troupe`
  }, [page])
  return page
}

function Site() {
  const page = usePage()
  const wide = useWide()
  const View = VIEWS[page]?.[1]
  if (page.startsWith("full-")) return <main key={page}><FullScreen name={page.slice(5)} /></main>
  return (
    <>
      <a href={`#${page}`} onClick={(e) => (e.preventDefault(), document.querySelector<HTMLElement>("main h1")?.focus())} className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-50 focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground">Skip to content</a>
      <div className={cn(wide && "fixed inset-0 grid grid-cols-[auto_minmax(0,1fr)] grid-rows-[minmax(0,1fr)]")}>
        {wide && <SideNav page={page} />}
        <main className={cn(wide ? "relative min-h-0 min-w-0 overflow-hidden" : "min-h-dvh")} key={page}>{View ? <View /> : <ComponentPage name={page.slice(11)} />}</main>
      </div>
      {!wide && <BottomBar page={page} />}
    </>
  )
}
// One demo breaks on purpose, to show what its boundary does. That is not worth a line in the console.
createRoot(document.getElementById("root")!, { onCaughtError: (e) => String(e).includes("has no rows") || console.error(e) }).render(<Site />)
