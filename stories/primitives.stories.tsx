import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Bell, Copy, Moon, Sun, Trash2 } from "lucide-react"
import { Badge } from "@/components/troupe/badge"
import { Button } from "@/components/troupe/button"
import { Checkbox } from "@/components/troupe/checkbox"
import { RadioCard } from "@/components/troupe/radio-card"
import { RadioGroup } from "@/components/troupe/radio-group"
import { Segmented } from "@/components/troupe/segmented"
import { Switch } from "@/components/troupe/switch"
import { Disclosure, DisclosureContent, DisclosureTrigger } from "@/components/troupe/disclosure"
import { Card } from "@/components/troupe/card"
import { Sheet, SheetContent, SheetTrigger } from "@/components/troupe/sheet"
import { Kbd } from "@/components/troupe/kbd"
import { Progress } from "@/components/troupe/progress"
import { Separator } from "@/components/troupe/separator"
import { Skeleton } from "@/components/troupe/skeleton"
import { Field } from "@/components/troupe/field"
import { Input } from "@/components/troupe/input"
import { Label } from "@/components/troupe/label"
import { Textarea } from "@/components/troupe/textarea"
import { IconButton } from "@/components/troupe/icon-button"
import { Menu, MenuContent, MenuItem, MenuLabel, MenuSeparator, MenuShortcut, MenuTrigger } from "@/components/troupe/menu"
import { AlertDialog, AlertDialogContent, AlertDialogTrigger } from "@/components/troupe/alert-dialog"
import { Dialog, DialogContent, DialogTrigger } from "@/components/troupe/dialog"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/troupe/hover-card"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/troupe/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/troupe/select"
import { Slider } from "@/components/troupe/slider"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/troupe/tabs"

import { Boundary } from "@/components/troupe/boundary"
import { BarList } from "@/components/troupe/bar-list"
import { LineChart } from "@/components/troupe/line-chart"
import { Metric } from "@/components/troupe/metric"
import { Combobox } from "@/components/troupe/combobox"
import { MultiCombobox } from "@/components/troupe/multi-combobox"
import { CommandDialog } from "@/components/troupe/command-dialog"
import { type CommandItem, CommandList } from "@/components/troupe/command"
import { DataTable } from "@/components/troupe/data-table"
import { NumberField } from "@/components/troupe/number-field"
import { Steps } from "@/components/troupe/steps"
import { toast, Toaster } from "@/components/troupe/toast"
import { Toolbar, ToolbarButton, ToolbarChoice, ToolbarItem, ToolbarSeparator } from "@/components/troupe/toolbar"
import { Tree } from "@/components/troupe/tree"
import { Hand, MousePointer2, Redo2, Ruler, Square, Undo2 } from "lucide-react"
import { costs, layers, rooms } from "./studio-data"

const meta: Meta = { title: "Primitives" }
export default meta
type S = StoryObj

export const Buttons: S = { render: () => <div className="grid gap-4"><div className="flex flex-wrap items-center gap-2"><Button>Save</Button><Button variant="secondary">Preview</Button><Button variant="outline">Cancel</Button><Button variant="ghost">Skip</Button><Button variant="destructive"><Trash2 /> Delete</Button><Button variant="link">Read more</Button></div><div className="flex flex-wrap items-center gap-2"><Button size="sm">Small</Button><Button>Medium</Button><Button size="lg">Large</Button><Button disabled>Unavailable</Button><IconButton label="Copy" shortcut="Control+C"><Copy /></IconButton><IconButton label="Notifications" variant="outline" size="icon"><Bell /></IconButton></div></div> }
export const Badges: S = { render: () => <div className="flex flex-wrap gap-2"><Badge>Draft</Badge><Badge variant="outline">Option B</Badge><Badge variant="agent">Nadia's pick</Badge><Badge variant="success">Worked</Badge><Badge variant="warning">Blocked</Badge><Badge variant="destructive">Failed</Badge></div> }
export const Fields: S = { render: () => <div className="grid max-w-sm gap-4"><Field label="Agent name" hint="People will use it to address the agent.">{(c) => <Input {...c} defaultValue="Nadia" />}</Field><Field label="Email" error="Add the part after the @, such as halden.example.">{(c) => <Input {...c} type="email" defaultValue="studio@" />}</Field><Field label="Instructions">{(c) => <Textarea {...c} defaultValue="Test at least five options." />}</Field></div> }
export const Choices: S = { render: function C() { const [t, set] = React.useState("light"); return <div className="grid max-w-md justify-items-start gap-5"><Label className="flex items-center gap-2.5"><Checkbox defaultChecked /> Include rooftop plant</Label><Label className="flex items-center gap-2.5"><Switch defaultChecked /> Notify me when it is done</Label><RadioGroup defaultValue="a" aria-label="How often" className="w-full"><RadioCard value="a" label="Every day" description="A short summary at 8:00" /><RadioCard value="b" label="Only when it needs me" /></RadioGroup><Segmented label="Theme" value={t} onValueChange={set} options={[{ value: "light", label: "Light", icon: <Sun /> }, { value: "dark", label: "Dark", icon: <Moon /> }]} /><Slider label="Spending limit" defaultValue={[20]} max={100} formatValue={(v) => `$${v} per day`} className="max-w-64" /></div> } }
export const Selects: S = { render: () => <Select defaultValue="usd"><SelectTrigger aria-label="Units" className="w-56"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="usd">Metres</SelectItem><SelectItem value="eur">Millimetres</SelectItem><SelectItem value="egp">Feet and inches</SelectItem></SelectContent></Select> }
export const Overlays: S = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Dialog><DialogTrigger asChild><Button variant="outline">Open dialog</Button></DialogTrigger><DialogContent title="Share this comparison" description="Anyone at Halden can open it."><Input aria-label="Link" readOnly defaultValue="halden.example/c/214" /></DialogContent></Dialog>
      <Sheet><SheetTrigger asChild><Button variant="outline">Open sheet</Button></SheetTrigger><SheetContent side="end" title="Details"><p className="text-sm">Opens from the end side, in either writing direction.</p></SheetContent></Sheet>
      <AlertDialog><AlertDialogTrigger asChild><Button variant="outline">Ask to delete</Button></AlertDialogTrigger><AlertDialogContent title="Delete Suki?" description="Her instructions and history go with her. This can't be undone." confirm="Delete Suki" cancel="Keep her" onConfirm={() => {}} /></AlertDialog>
      <Popover><PopoverTrigger asChild><Button variant="outline">Open popover</Button></PopoverTrigger><PopoverContent aria-label="Tip" className="text-sm">Popovers hold small, optional things.</PopoverContent></Popover>
      <HoverCard><HoverCardTrigger asChild><Button variant="outline">Hover or focus</Button></HoverCardTrigger><HoverCardContent>Extra detail only. Never the sole place for something important.</HoverCardContent></HoverCard>
      <Menu><MenuTrigger asChild><Button variant="outline">Open menu</Button></MenuTrigger><MenuContent><MenuLabel>Conversation</MenuLabel><MenuItem>Rename<MenuShortcut>F2</MenuShortcut></MenuItem><MenuItem>Duplicate</MenuItem><MenuSeparator /><MenuItem destructive>Delete</MenuItem></MenuContent></Menu>
    </div>
  ),
}
export const Layout: S = { render: () => <div className="grid max-w-md gap-5"><Tabs defaultValue="plan"><TabsList><TabsTrigger value="plan">Plan</TabsTrigger><TabsTrigger value="files">Files</TabsTrigger></TabsList><TabsContent value="plan" className="text-sm">Four steps, one done.</TabsContent><TabsContent value="files" className="text-sm">Two files changed.</TabsContent></Tabs><Disclosure><DisclosureTrigger className="font-medium">What will it cost?</DisclosureTrigger><DisclosureContent className="pt-2 text-sm text-quiet">Usually under a dollar. You can set a daily limit.</DisclosureContent></Disclosure><Separator /><Card className="p-4 text-sm">A plain card belongs to nobody. Press <Kbd>K</Kbd> to search.</Card></div> }
export const Waiting: S = { render: () => <div className="grid max-w-sm gap-4"><Progress label="Testing options" value={64} /><Progress label="Connecting" /><div className="grid gap-2"><Skeleton className="w-2/3" /><Skeleton /><Skeleton className="w-1/2" /></div></div> }

const commands: CommandItem[] = [
  { value: "plan", label: "Open the ground floor", group: "Sheets", description: "A-101", keywords: "plan drawing" },
  { value: "section", label: "Open the garden section", group: "Sheets", description: "A-301" },
  { value: "massing", label: "Test massing options", group: "Ask an agent", description: "Nadia", shortcut: "M" },
  { value: "check", label: "Check this sheet against the code", group: "Ask an agent", description: "Vera" },
  { value: "sun", label: "Run a sun study", group: "Ask an agent", description: "Suki needs the weather file", disabled: true },
  { value: "dark", label: "Use the dark theme", group: "View" },
]
const consultants: CommandItem[] = ["Structure", "Daylight", "Fire safety", "Acoustics", "Landscape", "Ventilation", "Lighting", "Traffic", "Façade", "Cost", "Soil"].map((label) => ({ value: label.toLowerCase(), label }))
/** Type to search, arrow keys to move, Enter to choose. Focus never leaves the box. */
export const Commands: S = { render: function C() { const [open, set] = React.useState(false); const [did, say] = React.useState(""); return <div className="grid max-w-md gap-4"><CommandList label="Search the project" items={commands} onSelect={say} className="h-80 rounded-lg border border-border" /><div className="flex items-center gap-3"><Button variant="outline" onClick={() => set(true)}>Open as a dialog</Button><span className="text-sm text-quiet">{did && `Chose “${did}”`}</span></div><CommandDialog label="Search the project" items={commands} open={open} onOpenChange={set} onSelect={say} /></div> } }
export const LongLists: S = { render: function L() { const [one, setOne] = React.useState<string | null>("daylight"); const [many, setMany] = React.useState(["structure", "fire safety"]); return <div className="grid max-w-sm gap-5"><Field label="Lead consultant">{(c) => <Combobox {...c} label="Lead consultant" items={consultants} value={one} onValueChange={setOne} />}</Field><div className="grid gap-1.5"><span aria-hidden className="text-sm font-medium">Send to</span><MultiCombobox label="Send to" items={consultants} value={many} onValueChange={setMany} /></div></div> } }
/** Reads what people really type: "1,200.5", "1200,5", "14.6 m" and Arabic digits. */
export const Numbers: S = { render: function N() { const [h, setH] = React.useState<number | null>(14.6); const [a, setA] = React.useState<number | null>(6200); return <div className="grid max-w-60 gap-5"><Field label="Building height" hint="At most 15 metres.">{(c) => <NumberField {...c} value={h} onValueChange={setH} min={3} max={15} step={0.1} unit="m" />}</Field><Field label="Floor area">{(c) => <NumberField {...c} value={a} onValueChange={setA} min={0} step={50} unit="m²" />}</Field></div> } }
export const Table: S = { render: function T() { const [sel, set] = React.useState<string[]>([]); return <DataTable className="max-w-3xl" label="Rooms" rows={rooms} rowId={(r) => r.id} selected={sel} onSelectedChange={set} defaultSort={{ key: "target", down: true }} columns={[{ key: "name", header: "Room", sort: (r) => r.name }, { key: "group", header: "Part", sort: (r) => r.group, wide: true }, { key: "count", header: "Number", align: "end", sort: (r) => r.count }, { key: "target", header: "Area, m²", align: "end", sort: (r) => r.count * r.target, cell: (r) => (r.count * r.target).toLocaleString("en") }]} footer={{ name: "Total", target: rooms.reduce((s, r) => s + r.count * r.target, 0).toLocaleString("en") }} /> } }
/** Arrow keys open, close and move. With ticks, Space turns a whole branch on or off. */
export const Trees: S = { render: function T() { const [on, set] = React.useState(["walls", "doors", "cols"]); return <Tree className="max-w-64" label="Layers" nodes={layers} defaultOpen={["arch"]} checked={on} onCheckedChange={set} /> } }
export const Tools: S = { render: function T() { const [t, set] = React.useState("select"); return <Toolbar label="Drawing tools"><ToolbarChoice label="Tool" value={t} onValueChange={set}><ToolbarItem label="Select" shortcut="V" value="select"><MousePointer2 /></ToolbarItem><ToolbarItem label="Move the sheet" shortcut="H" value="hand"><Hand /></ToolbarItem><ToolbarItem label="Draw a remark" shortcut="R" value="remark"><Square /></ToolbarItem><ToolbarItem label="Measure" shortcut="M" value="measure"><Ruler /></ToolbarItem></ToolbarChoice><ToolbarSeparator /><ToolbarButton label="Undo"><Undo2 /></ToolbarButton><ToolbarButton label="Redo" disabled><Redo2 /></ToolbarButton></Toolbar> } }
export const Progression: S = { render: function P() { const steps = [{ id: "site", title: "Site" }, { id: "brief", title: "Brief" }, { id: "rules", title: "Rules" }, { id: "team", title: "Agents" }]; const [at, set] = React.useState("rules"); return <div className="grid max-w-2xl gap-6"><Steps label="New project" steps={steps} current={at} onSelect={set} /><Button className="w-fit" onClick={() => set(steps[(steps.findIndex((s) => s.id === at) + 1) % 4].id)}>Next</Button></div> } }
/** Stays until it is closed. When undo runs out, the time left is shown, and it stops while you read. */
export const Messages: S = { render: () => <div className="flex min-h-56 flex-wrap content-start gap-2"><Button variant="outline" onClick={() => toast({ title: "3 emails sent", detail: "To structure, daylight and fire safety" })}>Say it is done</Button><Button variant="outline" onClick={() => toast({ title: "Roof line lowered on 4 sheets", expires: 20, action: { label: "Undo", onClick: () => toast({ title: "Roof line is back at 17.6 m" }) } })}>Offer an undo</Button><Button variant="outline" onClick={() => toast({ kind: "problem", title: "The mail server is not answering", detail: "Your drawings are saved. Try again in a minute." })}>Report a problem</Button><Toaster /></div> }
export const Charts: S = { render: () => <div className="grid max-w-3xl gap-8"><div className="grid grid-cols-2 gap-6 sm:grid-cols-3"><Metric label="Cost this week" value="$8.10" change={{ text: "12% less than last week", direction: "down", good: true }} /><Metric label="Decisions waiting" value="2" change={{ text: "Same as yesterday", direction: "same" }} /><Metric label="Runs that failed" value="3" change={{ text: "2 more than last week", direction: "up", good: false }} /></div><LineChart label="Cost per day" points={costs} format={(n) => `$${n.toFixed(2)}`} limit={{ value: 2.5, label: "Daily limit" }} /><div className="grid gap-3"><h3 className="text-sm font-medium">Rooms with daylight</h3><BarList label="Rooms with daylight" items={[{ label: "Terraces", value: 84 }, { label: "Courtyard", value: 78 }, { label: "Towers", value: 61 }]} format={(n) => `${n}%`} max={100} className="max-w-md" /></div></div> }
function Fragile({ broken }: { broken: boolean }) { if (broken) throw new Error("The table has no rows"); return <p className="text-sm">Everything is here.</p> }
/** One broken part shows a notice. Everything round it goes on working. */
export const BrokenPart: S = { render: function B() { const [broken, set] = React.useState(false); return <div className="grid max-w-md gap-4"><Button variant="outline" className="w-fit" onClick={() => set(!broken)}>{broken ? "Repair the data" : "Break the data"}</Button><Boundary what="the options table" resetKeys={[broken]}><Fragile broken={broken} /></Boundary></div> } }
