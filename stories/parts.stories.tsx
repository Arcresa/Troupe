import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Bell, Copy, Expand, Hand, Layers, Lock, MousePointer2, Pause, Play, Ruler, Scissors, Share, Square, Sun, Trash2, Waves } from "lucide-react"
import { AGENT_STATE_INFO, AGENT_STATES } from "@/lib/troupe/agent"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { StateMark } from "@/components/troupe/state-mark"
import { BackgroundRuns } from "@/components/troupe/background-runs"
import { Badge } from "@/components/troupe/badge"
import { Boundary } from "@/components/troupe/boundary"
import { Button } from "@/components/troupe/button"
import { Checkbox } from "@/components/troupe/checkbox"
import { RadioCard } from "@/components/troupe/radio-card"
import { RadioGroup } from "@/components/troupe/radio-group"
import { Segmented } from "@/components/troupe/segmented"
import { Switch } from "@/components/troupe/switch"
import { Composer } from "@/components/troupe/composer"
import { Disclosure, DisclosureContent, DisclosureTrigger } from "@/components/troupe/disclosure"
import { Card } from "@/components/troupe/card"
import { Kbd } from "@/components/troupe/kbd"
import { Progress } from "@/components/troupe/progress"
import { Separator } from "@/components/troupe/separator"
import { Skeleton } from "@/components/troupe/skeleton"
import { type Board, DraftingTable } from "@/components/troupe/drafting-table"
import { Input } from "@/components/troupe/input"
import { Label } from "@/components/troupe/label"
import { IconButton } from "@/components/troupe/icon-button"
import { MassingModel } from "@/components/troupe/massing-model"
import { SunStudy } from "@/components/troupe/sun-study"
import { Menu, MenuContent, MenuItem, MenuLabel, MenuSeparator, MenuShortcut, MenuTrigger } from "@/components/troupe/menu"
import { UserMessage } from "@/components/troupe/user-message"
import { Arrivals } from "@/components/troupe/arrivals"
import { Roll } from "@/components/troupe/roll"
import { Swap } from "@/components/troupe/swap"
import { AlertDialog, AlertDialogContent, AlertDialogTrigger } from "@/components/troupe/alert-dialog"
import { Dialog, DialogContent, DialogTrigger } from "@/components/troupe/dialog"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/troupe/hover-card"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/troupe/popover"
import { PortalScope } from "@/components/troupe/portal-scope"
import { Queue } from "@/components/troupe/queue"
import { Sheet, SheetContent, SheetTrigger } from "@/components/troupe/sheet"
import { ScrollArea } from "@/components/troupe/scroll-area"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/troupe/select"
import { Slider } from "@/components/troupe/slider"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/troupe/tabs"
import { ToastCard } from "@/components/troupe/toast-card"
import { Toolbar, ToolbarButton, ToolbarChoice, ToolbarItem, ToolbarSeparator } from "@/components/troupe/toolbar"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/troupe/tooltip"
import { VoiceBar } from "@/components/troupe/voice-bar"
import { VoiceLevels } from "@/components/troupe/voice-levels"
import { cast, nadia, omar, pixel, suki, vera } from "./cast"
import { court, options, PlanDrawing, terraces, towers } from "./project"
import { Stage, useShown } from "./shown"
import { runs, sheets } from "./studio-data"

const meta: Meta = { title: "Parts in use" }
export default meta
type S = StoryObj

/* --------------------------------------------------------------- tooltip --- */

const NOTES = [
  { side: "top", at: "top-[22%] left-[43%]", name: "Tower, 14.6 m", more: "0.4 m under the limit" },
  { side: "right", at: "top-[46%] left-[78%]", name: "Reading hall", more: "Faces the water" },
  { side: "bottom", at: "top-[72%] left-[52%]", name: "Main door", more: "Opens to the quay" },
  { side: "left", at: "top-[48%] left-[18%]", name: "West wing", more: "Workshops and store" },
] as const
/** A note at the end of a leader line, on any side. It turns round when there is no room. */
export const Notes: S = {
  render: function N() {
    const box = React.useRef<HTMLDivElement>(null)
    // Notes to the sides need a wide drawing. A narrow one has room above and below only.
    const [narrow, set] = React.useState(false)
    React.useEffect(() => {
      const watch = new ResizeObserver(([e]) => set((e.target.closest("[data-slot=portal-scope]") as HTMLElement).offsetWidth < 560))
      watch.observe(box.current!)
      return () => watch.disconnect()
    }, [])
    return (
    <Stage className="grid h-[26rem] place-items-center">
      <AgentScope agent={nadia} className="contents">
        <div ref={box} className="relative w-80 max-w-[60%]">
          <MassingModel massing={court} label="Courtyard" site={false} cells={96} className="bg-transparent" />
          {NOTES.filter((n) => !narrow || n.side === "top" || n.side === "bottom").map((n) => (
            <Tooltip key={n.name} open>
              <TooltipTrigger asChild><Button variant="bare" aria-label={n.name} className={`absolute size-6 -translate-1/2 ${n.at} grid place-items-center outline-offset-0 outline-ring focus-visible:outline-2`}><span className="size-2 border border-foreground bg-background" /></Button></TooltipTrigger>
              <TooltipContent side={n.side} sideOffset={n.side === "top" ? 24 : 14}><span className="block font-medium">{n.name}</span><span className="block opacity-75">{n.more}</span></TooltipContent>
            </Tooltip>
          ))}
        </div>
      </AgentScope>
    </Stage>
    )
  },
}
const TOOLS = [
  { label: "Cut a section", key: "X", icon: <Scissors />, says: "Draw a line and see the building behind it.", picture: <MassingModel massing={(x: number, y: number) => (y > 0.05 ? 0 : court(x, y))} label="" cells={80} site={false} /> },
  { label: "Move the sun", key: "S", icon: <Sun />, says: "Shadows follow the real position for the day.", picture: <MassingModel massing={court} label="" cells={80} hour={17.4} /> },
  { label: "Split into layers", key: "L", icon: <Layers />, says: "Lift the floors apart to look between them.", picture: <MassingModel massing={terraces} label="" cells={80} site={false} /> },
]
/** Point at a tool, or reach it with the Tab key. A picture says what the tool does faster than a sentence. */
export const WithPictures: S = {
  render: function P() {
    const { open } = useShown()
    return (
      <Stage className="flex h-[27rem] items-end justify-center pb-10">
        <div className="flex gap-1 border border-border bg-background p-1">
          {TOOLS.map((t, i) => (
            <Tooltip key={t.label} defaultOpen={i === 1 && open}>
              <TooltipTrigger asChild><Button size="icon" variant="ghost" aria-label={t.label} aria-keyshortcuts={t.key}>{t.icon}</Button></TooltipTrigger>
              <TooltipContent picture={<AgentScope agent={nadia}>{t.picture}</AgentScope>} shortcut={t.key}><span className="font-medium">{t.label}</span><span className="block opacity-75">{t.says}</span></TooltipContent>
            </Tooltip>
          ))}
        </div>
      </Stage>
    )
  },
}
/** The jobs a tooltip is good at: a full name, a reason, and a short form written out. */
export const GoodReasons: S = {
  render: () => (
    <div className="grid max-w-xl grid-cols-[minmax(0,1fr)] gap-px bg-border text-sm [&>*]:bg-background [&>*]:p-4">
      <div className="flex items-center justify-between gap-4"><Tooltip><TooltipTrigger asChild><Button variant="bare" className="min-w-0 truncate rounded-sm text-start underline decoration-dotted underline-offset-4 outline-ring focus-visible:outline-2">harbour-library-ground-floor-revision-D-for-fire-safety.pdf</Button></TooltipTrigger><TooltipContent className="wrap-anywhere">harbour-library-ground-floor-revision-D-for-fire-safety.pdf</TooltipContent></Tooltip><span className="shrink-0 text-quiet">The whole name</span></div>
      <div className="flex items-center justify-between gap-4"><Tooltip><TooltipTrigger asChild><Button size="sm" aria-disabled className="aria-disabled:opacity-60">Issue the set</Button></TooltipTrigger><TooltipContent>Two sheets still have open remarks.</TooltipContent></Tooltip><span className="text-quiet">Why it can't be used yet</span></div>
      <div className="flex items-center justify-between gap-4"><Tooltip><TooltipTrigger asChild><Button variant="bare" className="rounded-sm underline decoration-dotted underline-offset-4 outline-ring focus-visible:outline-2">BCF</Button></TooltipTrigger><TooltipContent>BIM Collaboration Format, for passing issues between programs</TooltipContent></Tooltip><span className="text-quiet">A short form, written out</span></div>
    </div>
  ),
}

/* --------------------------------------------------------------- buttons --- */

export const IconButtons: S = {
  render: function I() {
    const [play, set] = React.useState(true)
    const [lock, setLock] = React.useState(true)
    return (
      <div className="grid max-w-xl gap-8">
        <div className="flex flex-wrap items-center gap-4"><Tooltip open><TooltipTrigger asChild><Button size="icon" variant="outline" aria-label="Copy the link" aria-keyshortcuts="Control+C"><Copy /></Button></TooltipTrigger><TooltipContent side="right" shortcut="Ctrl C">Copy the link</TooltipContent></Tooltip></div>
        <div className="flex flex-wrap items-center gap-2"><IconButton label="Share" size="icon"><Share /></IconButton><IconButton label="Notifications" size="icon" variant="outline"><Bell /></IconButton><IconButton label="Cut a section" size="icon" variant="secondary"><Scissors /></IconButton><IconButton label="Full screen" size="icon" variant="primary"><Expand /></IconButton><IconButton label="Delete" size="icon" variant="destructive"><Trash2 /></IconButton><AgentScope agent={nadia}><IconButton label="Ask Nadia" size="icon" variant="agent"><Waves /></IconButton></AgentScope><IconButton label="Measure" size="icon" variant="outline" disabled><Ruler /></IconButton></div>
        <div className="flex flex-wrap items-center gap-2"><IconButton label={play ? "Pause the study" : "Play the study"} variant="outline" size="icon" onClick={() => set(!play)}><Swap on={play}>{[<Play key="a" />, <Pause key="b" />]}</Swap></IconButton><IconButton label="Lock the form" aria-pressed={lock} variant="outline" size="icon" className="aria-pressed:bg-primary aria-pressed:text-primary-foreground" onClick={() => setLock(!lock)}><Lock /></IconButton><span className="text-sm text-quiet">One changes its icon, one stays pressed.</span></div>
      </div>
    )
  },
}
export const BadgesInPlace: S = {
  render: () => (
    <AgentScope agent={nadia} className="grid max-w-xl gap-6">
      <div className="flex flex-wrap gap-2"><Badge>Draft</Badge><Badge variant="outline">Option B</Badge><Badge variant="agent">Nadia's pick</Badge><Badge variant="success">Worked</Badge><Badge variant="warning">Blocked</Badge><Badge variant="destructive">Failed</Badge></div>
      <ul role="list" className="grid border border-border text-sm">{sheets.slice(0, 4).map((s, i) => <li key={s.id} className="flex items-center justify-between gap-4 border-border px-4 py-2.5 not-first:border-t"><span className="min-w-0 truncate"><span className="me-3 text-quiet tabular-nums">{s.number}</span>{s.title}</span><Badge variant={(["success", "agent", "warning", "neutral"] as const)[i]}>{["Checked", "Nadia is on it", "Out of date", "Draft"][i]}</Badge></li>)}</ul>
    </AgentScope>
  ),
}
export const EveryChoice: S = {
  render: function C() {
    const [t, set] = React.useState("ask")
    return (
      <div className="grid max-w-2xl gap-x-10 gap-y-7 sm:grid-cols-2">
        <fieldset className="grid content-start gap-3"><legend className="pb-3 text-sm font-medium">Show on the sheet</legend><Label className="flex items-center gap-2.5"><Checkbox defaultChecked /> Walls and doors</Label><Label className="flex items-center gap-2.5"><Checkbox checked="indeterminate" /> Some of the furniture</Label><Label className="flex items-center gap-2.5"><Checkbox /> Planting</Label></fieldset>
        <div className="grid content-start gap-3"><p className="pb-0.5 text-sm font-medium">While you are away</p><Label className="flex items-center justify-between gap-2.5">Tell me when it is done <Switch defaultChecked /></Label><Label className="flex items-center justify-between gap-2.5">Carry on at night <Switch /></Label><Label className="flex items-center justify-between gap-2.5 opacity-60">Spend without asking <Switch disabled /></Label></div>
        <RadioGroup defaultValue="a" aria-label="How often" className="grid gap-2 sm:col-span-2 sm:grid-cols-2"><RadioCard value="a" label="Every day" description="A short summary at 8:00" /><RadioCard value="b" label="Only when it needs me" description="Nothing else, ever" /></RadioGroup>
        <Segmented label="Permission" value={t} onValueChange={set} options={[{ value: "off", label: "Off" }, { value: "ask", label: "Ask first" }, { value: "allow", label: "Allow" }]} />
      </div>
    )
  },
}
export const Sliders: S = {
  render: function L() {
    const [limit, set] = React.useState(20)
    const [span, setSpan] = React.useState([9, 14.6])
    return (
      <div className="grid max-w-md gap-8">
        <div className="grid gap-2"><div className="flex justify-between text-sm"><span className="font-medium" aria-hidden>Spending limit</span><span className="tabular-nums">${limit} per day</span></div><Slider label="Spending limit" value={[limit]} max={100} onValueChange={([n]) => set(n)} formatValue={(v) => `$${v} per day`} /></div>
        <div className="grid gap-2"><div className="flex justify-between text-sm"><span className="font-medium" aria-hidden>Heights to test</span><span className="tabular-nums">{span[0]} to {span[1]} m</span></div><Slider label="Heights to test" value={span} min={3} max={18} step={0.2} minStepsBetweenThumbs={1} onValueChange={setSpan} formatValue={(v) => `${v} metres`} /></div>
        <div className="grid gap-2"><div className="flex justify-between text-sm text-quiet"><span className="font-medium" aria-hidden>Detail</span><span>Fixed by the template</span></div><Slider label="Detail" defaultValue={[60]} disabled /></div>
      </div>
    )
  },
}
export const SunSlider: S = { render: () => <AgentScope agent={suki} className="max-w-sm"><SunStudy massing={court} name="Courtyard" defaultHour={15} /></AgentScope> }
export const SelectLooks: S = {
  render: () => (
    <div className="grid max-w-xl gap-6 sm:grid-cols-2">
      <div className="grid gap-1.5"><span aria-hidden className="text-sm font-medium">Units</span><Select defaultValue="m"><SelectTrigger aria-label="Units"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="m">Metres</SelectItem><SelectItem value="mm">Millimetres</SelectItem><SelectItem value="ft">Feet and inches</SelectItem></SelectContent></Select></div>
      <div className="grid gap-1.5"><span aria-hidden className="text-sm font-medium">Sheet size</span><Select><SelectTrigger aria-label="Sheet size"><SelectValue placeholder="Choose a size" /></SelectTrigger><SelectContent>{["A0", "A1", "A2", "A3"].map((a) => <SelectItem key={a} value={a}>{a}</SelectItem>)}</SelectContent></Select></div>
      <div className="grid gap-1.5"><span aria-hidden className="text-sm font-medium">Scale</span><Select disabled defaultValue="50"><SelectTrigger aria-label="Scale"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="50">1:50</SelectItem></SelectContent></Select></div>
      <div className="flex items-end gap-1 border-b border-border pb-1 text-sm">Send to<Select defaultValue="fire"><SelectTrigger variant="ghost" aria-label="Send to"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="fire">Fire safety</SelectItem><SelectItem value="day">Daylight</SelectItem><SelectItem value="str">Structure</SelectItem></SelectContent></Select></div>
    </div>
  ),
}
export const TabbedModel: S = {
  render: () => (
    <Tabs defaultValue="court" className="max-w-lg">
      <TabsList aria-label="Massing options">{options.map((o) => <TabsTrigger key={o.value} value={o.value}>{o.name}</TabsTrigger>)}<TabsTrigger value="all">All 9 tests</TabsTrigger></TabsList>
      {options.map((o) => <TabsContent key={o.value} value={o.value}><AgentScope agent={suki} className="grid gap-4 sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"><MassingModel massing={o.massing} label={`${o.name} option`} cells={96} /><dl className="grid content-center gap-3 text-sm">{o.facts?.map((f) => <div key={f.label}><dt className="text-quiet">{f.label}</dt><dd className="text-lg font-semibold">{f.value}</dd></div>)}</dl></AgentScope></TabsContent>)}
      <TabsContent value="all" className="py-6 text-sm text-quiet">Six of the nine were too tall or too small. They stay in the run's record.</TabsContent>
    </Tabs>
  ),
}
/** More tabs than room: they scroll sideways, and arrow keys bring the next one into view. */
export const ManyTabs: S = { render: () => <Tabs defaultValue="1" className="max-w-sm"><TabsList aria-label="Open sheets">{sheets.map((s) => <TabsTrigger key={s.id} value={s.id}>{s.number}</TabsTrigger>)}</TabsList>{sheets.map((s) => <TabsContent key={s.id} value={s.id} className="py-2 text-sm">{s.title}</TabsContent>)}</Tabs> }
export const Questions: S = {
  render: () => (
    <div className="max-w-lg divide-y divide-border border-y border-border">
      {[["What will this run cost?", "Usually under a dollar. You can set a daily limit, and it stops when it gets there."], ["Can it change the model?", "Only after you have seen the change. Anything permanent asks twice."], ["What happens at night?", "Nothing, unless you turn on a schedule."]].map(([q, a], i) => (
        <Disclosure key={q} defaultOpen={i === 0}><DisclosureTrigger className="py-4 text-base font-medium">{q}</DisclosureTrigger><DisclosureContent><p className="pb-5 text-sm text-quiet">{a}</p></DisclosureContent></Disclosure>
      ))}
    </div>
  ),
}
/** The small parts that hold others together. */
export const SmallParts: S = {
  render: () => (
    <div className="grid max-w-2xl gap-6 sm:grid-cols-2">
      <Card className="grid content-start gap-4 p-5"><Progress label="Testing options" value={64} /><Progress label="Connecting" /><Separator /><p className="text-sm text-quiet">One knows how far it is. One only knows that it is busy.</p></Card>
      <Card className="grid content-start gap-2.5 p-5"><Skeleton className="h-20" /><Skeleton className="w-2/3" /><Skeleton className="w-1/2" /></Card>
      <Card className="flex flex-wrap items-center gap-2 p-5 text-sm sm:col-span-2">Press <Kbd>Ctrl</Kbd><Kbd>K</Kbd> to search, <Kbd>V</Kbd> to select, <Kbd>H</Kbd> to move the sheet.</Card>
    </div>
  ),
}

/* ----------------------------------------------------- things that open --- */

const Picture = ({ children, className }: { children?: React.ReactNode; className?: string }) => <AgentScope agent={nadia} className={className}><MassingModel massing={court} label="Courtyard" cells={96} site={false} className="w-full" />{children}</AgentScope>
export const MenuOpen: S = {
  render: function M() {
    const shown = useShown()
    const [did, say] = React.useState("")
    return (
      <Stage className="grid h-[23rem] justify-items-center pt-8 sm:h-96">
        <div className="grid justify-items-center gap-3"><Menu modal={false} {...shown}><MenuTrigger asChild><Button variant="outline">Courtyard option</Button></MenuTrigger><MenuContent align="center" className="w-60" onInteractOutside={(e) => e.preventDefault()}><MenuLabel>Option 1 of 3</MenuLabel><MenuItem onSelect={() => say("Rename")}><Square />Rename<MenuShortcut>F2</MenuShortcut></MenuItem><MenuItem onSelect={() => say("Duplicate")}><Copy />Duplicate<MenuShortcut>Ctrl D</MenuShortcut></MenuItem><MenuItem onSelect={() => say("Share")}><Share />Share</MenuItem><MenuItem disabled><Lock />Lock (Nadia is working)</MenuItem><MenuSeparator /><MenuItem destructive onSelect={() => say("Delete")}><Trash2 />Delete</MenuItem></MenuContent></Menu><p role="status" className="text-sm text-quiet">{did && !shown.open && `You chose “${did}”`}</p></div>
      </Stage>
    )
  },
}
export const DialogOpen: S = {
  render: function D() {
    const shown = useShown()
    return (
      <Stage className="grid h-[26rem] place-items-center">
        <Dialog modal={false} {...shown}>
          <DialogTrigger asChild><Button variant="outline">Share the comparison</Button></DialogTrigger>
          <DialogContent title="Share this comparison" description="Anyone at Halden can open it." onOpenAutoFocus={(e) => e.preventDefault()} onInteractOutside={(e) => e.preventDefault()}><div className="flex gap-2"><Input aria-label="Link" readOnly defaultValue="halden.example/c/214" /><Button>Copy</Button></div><Label className="flex items-center gap-2.5 text-sm"><Checkbox defaultChecked /> Let them comment</Label></DialogContent>
        </Dialog>
      </Stage>
    )
  },
}
export const SheetOpen: S = {
  render: function D() {
    const shown = useShown()
    return (
      <Stage className="grid h-[26rem] place-items-center">
        <Sheet modal={false} {...shown}>
          <SheetTrigger asChild><Button variant="outline">Show the details</Button></SheetTrigger>
          <SheetContent side="end" title="Courtyard" description="Option 1 of 3" onOpenAutoFocus={(e) => e.preventDefault()} onInteractOutside={(e) => e.preventDefault()} className="w-[min(19rem,88%)]"><Picture /><dl className="grid grid-cols-2 gap-3 text-sm">{options[0].facts?.slice(0, 2).map((f) => <div key={f.label}><dt className="text-quiet">{f.label}</dt><dd className="font-semibold">{f.value}</dd></div>)}</dl></SheetContent>
        </Sheet>
      </Stage>
    )
  },
}
/** A popover opens on a press and can hold controls. A hover card only adds detail to a name. */
export const PopoverAndCard: S = {
  render: function P() {
    const pop = useShown()
    return (
      <Stage className="grid min-h-[24rem] content-start justify-items-center gap-x-6 gap-y-64 px-4 py-8 sm:grid-cols-2 sm:gap-y-6">
        <Popover {...pop}><PopoverTrigger asChild><Button variant="outline">Sun and shadow</Button></PopoverTrigger><PopoverContent aria-label="Sun and shadow" onOpenAutoFocus={(e) => e.preventDefault()} onInteractOutside={(e) => e.preventDefault()} className="grid w-64 gap-3 text-sm"><Label className="flex items-center justify-between gap-2">Cast shadows <Switch defaultChecked /></Label><Slider label="Hour" defaultValue={[15]} min={6} max={20} formatValue={(v) => `${v}:00`} /><p className="text-quiet">21 March, 15:00</p></PopoverContent></Popover>
        <HoverCard open><HoverCardTrigger asChild><Button variant="link">Vera</Button></HoverCardTrigger><HoverCardContent className="flex w-64 items-center gap-3"><AgentAvatar agent={vera} size={56} decorative /><span className="grid"><span className="font-medium">Vera</span><span className="text-quiet">Checks the building code. Last ran at 7:30.</span></span></HoverCardContent></HoverCard>
      </Stage>
    )
  },
}
export const AskFirst: S = { render: () => <div className="flex flex-wrap gap-2"><AlertDialog><AlertDialogTrigger asChild><Button variant="outline">Delete Suki</Button></AlertDialogTrigger><AlertDialogContent title="Delete Suki?" description="Her instructions and history go with her. This can't be undone." confirm="Delete Suki" cancel="Keep her" onConfirm={() => {}} /></AlertDialog></div> }
export const ToastLooks: S = {
  render: () => (
    <Stage className="grid min-h-72 content-center justify-items-center gap-3 p-6">
      <ToastCard className="w-full max-w-sm" title="3 emails sent" detail="To structure, daylight and fire safety" onClose={() => {}} />
      <ToastCard className="w-full max-w-sm" title="Roof line lowered on 4 sheets" left={14} action={{ label: "Undo", onClick: () => {} }} onClose={() => {}} />
      <ToastCard className="w-full max-w-sm" kind="problem" title="The mail server is not answering" detail="Your drawings are saved. Try again in a minute." onClose={() => {}} />
    </Stage>
  ),
}

/* ---------------------------------------------------------- where it lives --- */

export const ToolsOnASheet: S = {
  render: function T() {
    const [t, set] = React.useState("select")
    return (
      <Stage className="grid max-w-3xl justify-items-center px-4 pt-6 pb-20">
        <div className="w-full bg-white"><PlanDrawing /></div>
        <Toolbar label="Drawing tools" className="absolute bottom-5 bg-background"><ToolbarChoice label="Tool" value={t} onValueChange={set}><ToolbarItem label="Select" shortcut="V" value="select"><MousePointer2 /></ToolbarItem><ToolbarItem label="Move the sheet" shortcut="H" value="hand"><Hand /></ToolbarItem><ToolbarItem label="Draw a remark" shortcut="R" value="remark"><Square /></ToolbarItem><ToolbarItem label="Measure" shortcut="M" value="measure"><Ruler /></ToolbarItem></ToolbarChoice><ToolbarSeparator /><ToolbarButton label="Cut a section" shortcut="X"><Scissors /></ToolbarButton><ToolbarButton label="Move the sun" shortcut="S"><Sun /></ToolbarButton></Toolbar>
      </Stage>
    )
  },
}
export const RunsOpen: S = { render: function B() { const [list, set] = React.useState(runs); return <Stage className="flex min-h-[27rem] items-start justify-center p-4 sm:justify-end"><BackgroundRuns defaultOpen runs={list} onOpen={() => {}} onStop={(id) => set(list.filter((r) => r.id !== id))} onDismiss={(id) => set(list.filter((r) => r.id !== id))} /></Stage> } }
export const QueueAboveTheBox: S = { render: function Q() { const [list, set] = React.useState([{ id: "1", text: "Then compare the three best by cost" }, { id: "2", text: "Also check whether the lift overrun counts" }]); return <AgentScope agent={nadia} state="working" className="grid max-w-xl gap-2"><Queue items={list} onItemsChange={set} onSendNow={(id) => set(list.filter((i) => i.id !== id))} /><Composer agentName="Nadia" status="streaming" onSubmit={({ text }) => set([...list, { id: `${Date.now()}`, text }])} onStop={() => {}} placeholder="Add another message" /></AgentScope> } }
function Broken(): React.ReactNode { throw new Error("The table has no rows") }
/** One part of three has broken. The other two never notice. */
export const OneOfThree: S = { render: () => <AgentScope agent={nadia} className="grid max-w-3xl gap-3 sm:grid-cols-3"><Card className="grid content-between gap-3 p-4 text-sm"><MassingModel massing={court} label="Courtyard" cells={80} site={false} />Courtyard, 14.6 m</Card><Boundary what="the options table"><Broken /></Boundary><Card className="grid content-between gap-3 p-4 text-sm"><MassingModel massing={towers} label="Towers" cells={80} site={false} />Towers, 15.0 m</Card></AgentScope> }
export const Marks: S = { render: () => <ul role="list" className="grid max-w-3xl grid-cols-2 gap-px bg-border sm:grid-cols-3 [&>*]:bg-background">{AGENT_STATES.map((s, i) => <li key={s} className="p-4"><AgentScope agent={cast[i % 6]} state={s} className="flex items-center gap-4"><StateMark state={s} size={36} className="shrink-0" /><span className="grid text-sm"><span className="font-medium">{AGENT_STATE_INFO[s].label}</span><span className="text-quiet">{AGENT_STATE_INFO[s].meaning}</span></span></AgentScope></li>)}</ul> }
export const Portrait: S = {
  render: function P() {
    const order = ["idle", "thinking", "working", "speaking", "done"] as const
    const [i, set] = React.useState(1)
    return <AgentScope agent={nadia} state={order[i]} className="dark grid grid-cols-[minmax(0,1fr)] justify-items-center gap-4 bg-background p-4 text-foreground sm:p-6"><AgentAvatar agent={nadia} state={order[i]} size={300} className="h-auto! max-w-full" /><Segmented label="State" value={order[i]} onValueChange={(v) => set(order.indexOf(v as "idle"))} options={order.map((o) => ({ value: o, label: AGENT_STATE_INFO[o].label }))} className="max-w-full overflow-x-auto" /></AgentScope>
  },
}
/** One switch for every loop on the page. */
export const Speaking: S = { render: function V() { const [m, sm] = React.useState(false); const [c, sc] = React.useState(true); const [levels] = React.useState(() => Array.from({ length: 24 }, (_, i) => Math.abs(Math.sin(i / 2) * Math.sin(i / 5)))); return <AgentScope agent={omar} state="speaking" className="dark grid max-w-lg grid-cols-[minmax(0,1fr)] justify-items-center gap-6 bg-background px-2 py-8 text-foreground sm:px-8"><AgentAvatar agent={omar} state="speaking" level={0.6} size={200} /><VoiceLevels levels={levels} /><VoiceBar muted={m} onMutedChange={sm} captions={c} onCaptionsChange={sc} onEnd={() => {}} /></AgentScope> } }
export const SmallMovements: S = {
  render: function M() {
    const [on, set] = React.useState(true)
    const [n, add] = React.useState(6)
    const [list, say] = React.useState(["Any news?"])
    const words = ["Can we go lower?", "And the garden?", "Thank you!"]
    return (
      <AgentScope agent={nadia} className="grid max-w-2xl gap-px bg-border sm:grid-cols-3 [&>*]:bg-background">
        <div className="grid content-between justify-items-start gap-6 p-5"><Button size="icon" variant="outline" className="size-16 [&_svg]:size-6!" aria-label={on ? "Pause" : "Play"} onClick={() => set(!on)}><Swap on={on}>{[<Play key="a" />, <Pause key="b" />]}</Swap></Button><p className="text-sm text-quiet">Swap: two icons in one place</p></div>
        <div className="grid content-between justify-items-start gap-6 p-5"><Button variant="bare" onClick={() => add(n >= 9 ? 1 : n + 1)} className="rounded-sm font-heading text-5xl font-semibold outline-ring focus-visible:outline-2"><Roll>{n}</Roll><span className="sr-only"> of 9, add one</span></Button><p className="text-sm text-quiet">Roll: a value that changed</p></div>
        <div className="grid content-between gap-6 p-5"><div className="flex min-h-28 flex-col items-end gap-1.5"><Arrivals>{list.map((t) => <UserMessage key={t} className="max-w-full py-1.5 text-sm">{t}</UserMessage>)}</Arrivals></div><div className="flex items-center justify-between gap-2"><p className="text-sm text-quiet">Arrivals: what is new</p><Button size="sm" variant="outline" onClick={() => say(list.length > 3 ? list.slice(0, 1) : [...list, words[list.length - 1]])}>{list.length > 3 ? "Clear" : "Add"}</Button></div></div>
      </AgentScope>
    )
  },
}

/* ---------------------------------------------------------------- scroll --- */

/** One bar down, one across, and one of each. The dots say that there is more. */
export const ScrollAreas: S = {
  render: () => (
    <div className="grid max-w-4xl gap-4 sm:grid-cols-2">
      <ScrollArea label="Every sheet" className="h-72 border border-border"><ul role="list" className="grid pe-3 text-sm">{Array.from({ length: 3 }, (_, r) => sheets.map((s) => <li key={`${r}${s.id}`} className="flex gap-4 border-b border-border px-4 py-3"><span className="w-14 shrink-0 text-quiet tabular-nums">{s.number.replace(/\d/, String(r + 1))}</span>{s.title}</li>))}</ul></ScrollArea>
      <ScrollArea label="Ground floor, enlarged" orientation="both" className="h-72 border border-border [--scroll-edge:var(--input)]"><div className="w-[62rem] bg-white p-6"><PlanDrawing /></div></ScrollArea>
      <ScrollArea label="Nine tests" orientation="horizontal" className="border border-border sm:col-span-2"><AgentScope agent={suki} className="flex w-max gap-3 p-4 pb-6">{[court, terraces, towers, court, terraces, towers, court, terraces].map((m, i) => <figure key={i} className="w-48"><MassingModel massing={m} label={`Test ${i + 1}`} hour={8 + i} cells={80} site={false} /><figcaption className="pt-2 text-sm">Test {i + 1}</figcaption></figure>)}</AgentScope></ScrollArea>
    </div>
  ),
}
/** Bars can wait until they are needed. */
export const QuietBars: S = { render: () => <div className="grid max-w-3xl gap-4 sm:grid-cols-3">{(["always", "hover", "scroll"] as const).map((b) => <div key={b} className="grid gap-2"><p className="text-sm font-medium">{{ always: "Always there", hover: "While you point at it", scroll: "While it moves" }[b]}</p><ScrollArea label={`Notes, ${b}`} bars={b} className="h-40 border border-border"><p className="p-4 pe-6 text-sm">The client wants the reading hall to face the water. Daylight counts more than floor area when the two pull apart. Drawings go out as PDF, never as links. The garden stays open in the evening, and the café has its own door to the quay. Nobody should have to cross the workshop to reach the children's library.</p></ScrollArea></div>)}</div> }
/** Put this round anything that can fill the screen. Its menus and tooltips come along. */
export const FullScreen: S = {
  render: function F() {
    const box = React.useRef<HTMLDivElement>(null)
    return (
      <div ref={box} className="max-w-2xl bg-background">
        <PortalScope className="dark grid h-full min-h-80 place-items-center overflow-hidden bg-background p-6 text-foreground">
          <Picture className="w-72" />
          <div className="absolute inset-x-4 bottom-4 flex justify-between"><Menu><MenuTrigger asChild><Button size="sm" variant="outline">View</Button></MenuTrigger><MenuContent align="start"><MenuItem>From the quay</MenuItem><MenuItem>From the garden</MenuItem></MenuContent></Menu><IconButton label="Full screen" side="left" variant="outline" onClick={() => (document.fullscreenElement ? document.exitFullscreen() : box.current?.requestFullscreen?.().catch(() => {}))}><Expand /></IconButton></div>
        </PortalScope>
      </div>
    )
  },
}
const pin: Board[] = [
  { id: "plan", title: "Ground floor", x: 0, y: 0, width: 760, height: 540, content: <div className="grid h-full place-items-center bg-white p-4"><PlanDrawing /></div> },
  { id: "court", title: "Courtyard", x: 860, y: -40, width: 380, height: 330, content: <AgentScope agent={nadia} className="dark grid h-full place-items-center bg-background"><MassingModel massing={court} label="Courtyard model" /></AgentScope> },
  { id: "terraces", title: "Terraces", x: 860, y: 370, width: 380, height: 330, content: <AgentScope agent={omar} className="dark grid h-full place-items-center bg-background"><MassingModel massing={terraces} label="Terraces model" /></AgentScope> },
  { id: "note", title: "What the client said", x: 1340, y: 60, width: 340, height: 220, content: <p className="p-6 font-heading text-2xl leading-snug">The reading hall has to face the water.</p> },
  { id: "form", title: "Ida draws the next one", x: 1340, y: 370, width: 340, height: 330, content: <div className="dark grid h-full place-items-center bg-background"><AgentAvatar agent={pixel} state="working" size={260} /></div> },
]
/** Scroll to move, hold Ctrl and scroll to zoom, or let it take you there. */
export const Table: S = {
  render: function T() {
    const [at, set] = React.useState<string | null>("plan")
    return <div className="grid gap-3"><DraftingTable label="Harbour Library" boards={pin} width={1680} height={720} value={at} onValueChange={set} className="sm:h-[34rem] sm:border sm:border-border" stackBelow={600} /><div role="group" aria-label="Go to" className="flex flex-wrap gap-2 max-sm:hidden">{pin.map((b) => <Button key={b.id} size="sm" variant={at === b.id ? "primary" : "outline"} onClick={() => set(b.id)}>{b.title}</Button>)}</div></div>
  },
}
