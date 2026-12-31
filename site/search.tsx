import * as React from "react"
import { Search as SearchIcon } from "lucide-react"
import { Button } from "@/components/troupe/button"
import type { CommandItem } from "@/components/troupe/command"
import { CommandDialog } from "@/components/troupe/command-dialog"
import { IconButton } from "@/components/troupe/icon-button"
import { Kbd } from "@/components/troupe/kbd"
import { NAV } from "./places"
import { CATEGORIES, go, ITEMS, PAGES, PARTS } from "./lib"

const ABOUT: Record<string, string> = { home: "One screen, taken apart", pages: "Whole pages, ready to fill", table: "The kit on one drafting table", components: "Browse everything", blocks: "Whole screens", avatars: "Design a form and see its nine states", artworks: "Make a picture, and see every illustration", motion: "Curves, speeds and small moments", pattern: "The rules, the states and which piece to use", install: "Add it to a project" }
const INDEX: CommandItem[] = [
  ...NAV.map(([value, label, icon]) => ({ value, label, icon, description: ABOUT[value], group: "Go to" })),
  ...CATEGORIES.flatMap(([id, title]) => PAGES.filter((n) => ITEMS[n].category === id).map((n) => ({ value: `components-${n}`, label: ITEMS[n].title, description: ITEMS[n].description, group: title, keywords: `${n} ${PARTS[n].map((p) => p.name).join(" ")}` }))),
]

/** Jump to any page, with the kit's own command dialog. */
export function Search({ wide }: { wide?: boolean }) {
  const [open, setOpen] = React.useState(false)
  return (
    <>
      {wide ? <Button variant="outline" aria-keyshortcuts="Control+K Meta+K" onClick={() => setOpen(true)} className="justify-start px-2.5 text-quiet"><SearchIcon /><span className="flex-1 text-start">Search</span><Kbd aria-hidden className="h-5">Ctrl K</Kbd></Button> : <IconButton label="Search" size="icon" side="right" className="mx-auto" onClick={() => setOpen(true)}><SearchIcon /></IconButton>}
      <CommandDialog label="Search pages and components" placeholder="Search pages and components" hotkey="k" items={INDEX} limit={40} open={open} onOpenChange={setOpen} onSelect={go} empty="Nothing matches. Try “tool”, “voice” or “state”." />
    </>
  )
}
