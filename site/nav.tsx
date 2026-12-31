import * as React from "react"
import { CodeXml, Menu as MenuIcon, Palette } from "lucide-react"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { Button, focusRing } from "@/components/troupe/button"
import { Dock } from "@/components/troupe/dock"
import { Drawer, DrawerContent, DrawerTrigger } from "@/components/troupe/drawer"
import { IconButton } from "@/components/troupe/icon-button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/troupe/sheet"
import { Sidebar, SidebarGroup, SidebarItem } from "@/components/troupe/sidebar"
import { ThemeCustomizer } from "@/components/troupe/theme-customizer"
import { ThemeToggle } from "@/components/troupe/theme-toggle"
import { cn } from "@/lib/utils"
import { nadia } from "../stories/cast"
import { CATEGORIES, ITEMS, PAGES, useRoomy } from "./lib"
import { setLook, useLook } from "./look"
import { NAV } from "./places"
import { GITHUB } from "./repo"
import { Search } from "./search"

/** The whole preview takes on what is chosen here, at once. It stays open while people look round. */
export function Look({ children }: { children: React.ReactNode }) {
  const look = useLook()
  return (
    <Sheet modal={false}>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent title="Make it yours" description="The whole kit changes with it. Copy the result when you like it." onInteractOutside={(e) => e.preventDefault()} className="w-[min(23rem,calc(100vw-1rem))]"><ThemeCustomizer value={look} onValueChange={setLook} /></SheetContent>
    </Sheet>
  )
}
const Logo = ({ short }: { short?: boolean }) => <a href="#home" aria-label="Troupe, back to the start" className={cn("flex h-10 items-center gap-2.5 font-heading text-lg font-semibold", focusRing)}><AgentAvatar agent={nadia} size={34} decorative />{!short && "Troupe"}</a>

/** Pages first, then every component under its group. The group people are in is open. */
function Lists({ page, inDrawer }: { page: string; inDrawer?: boolean }) {
  const name = page.slice(11)
  const here = page.startsWith("components-") ? ITEMS[name].category : null
  const [open, setOpen] = React.useState<string[]>(here ? [here] : [])
  React.useEffect(() => {
    if (here) setOpen((o) => (o.includes(here) ? o : [...o, here]))
  }, [here])
  return (
    <>
      <SidebarGroup title={inDrawer ? "Pages" : undefined}>{NAV.map(([p, label, icon]) => <SidebarItem key={p} label={label} icon={icon} href={`#${p}`} current={page === p} />)}<SidebarItem label="GitHub" icon={<CodeXml />} href={GITHUB} /></SidebarGroup>
      <div className="grid gap-0.5">
        <p className={cn("px-2.5 pb-1 text-[13px] text-quiet", !inDrawer && "in-data-collapsed:sr-only")}>Components</p>
        {CATEGORIES.map(([id, title]) => {
          const list = PAGES.filter((n) => ITEMS[n].category === id)
          return <SidebarGroup key={id} title={title} count={list.length} open={open.includes(id)} onOpenChange={(o) => setOpen((v) => (o ? [...v, id] : v.filter((x) => x !== id)))}>{list.map((n) => <SidebarItem key={n} label={ITEMS[n].title} href={`#components-${n}`} current={n === name} />)}</SidebarGroup>
        })}
      </div>
    </>
  )
}

/** The way round, always on the left. */
export function SideNav({ page }: { page: string }) {
  const [chosen, setThin] = React.useState<boolean | null>(null)
  // A part needs the room more than the menu does, where there is little of it.
  const roomy = useRoomy()
  const thin = chosen ?? (page === "home" || (!roomy && page.startsWith("components-")))
  const box = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    // Once the group has unfolded, the current name is brought into sight.
    const t = setTimeout(() => box.current?.querySelector("[aria-current=page]")?.scrollIntoView({ block: page.startsWith("components-") ? "center" : "nearest" }), 320)
    return () => clearTimeout(t)
  }, [page])
  return (
    <div ref={box} className="h-dvh min-h-0">
      <Sidebar
        label="Preview" collapsed={thin} onCollapsedChange={setThin} header={<Logo />} pinned={<Search wide={!thin} />}
        footer={<div className="flex items-center gap-1"><Look><Button variant="outline" size="sm" className="flex-1"><Palette /> Change the look</Button></Look><ThemeToggle side="top" /></div>}
        footerNarrow={<><Look><IconButton label="Change the look" side="right"><Palette /></IconButton></Look><ThemeToggle side="right" /></>}
      >
        <Lists page={page} />
      </Sidebar>
    </div>
  )
}

/** On a phone the same things are at the bottom, near the thumb. */
export function BottomBar({ page }: { page: string }) {
  const [menu, setMenu] = React.useState(false)
  React.useEffect(() => setMenu(false), [page])
  return (
    <header className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center p-3">
      <Dock className="pointer-events-auto" brand={<span className="pe-1"><Logo /></span>}>
        <Search />
        <Look><IconButton side="top" size="icon" label="Change the look"><Palette /></IconButton></Look>
        <ThemeToggle side="top" size="icon" />
        <Drawer open={menu} onOpenChange={setMenu}>
          <DrawerTrigger asChild><IconButton side="top" label="Open menu" size="icon"><MenuIcon /></IconButton></DrawerTrigger>
          <DrawerContent title="Troupe"><nav aria-label="Pages and components" className="grid gap-5"><Lists page={page} inDrawer /></nav></DrawerContent>
        </Drawer>
      </Dock>
    </header>
  )
}
