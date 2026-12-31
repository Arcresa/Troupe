import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Bell, Box, Check, Copy, Download, Eye, FileText, Grid3x3, Layers, Link2, Mail, Maximize, Minus, MoreHorizontal, Pencil, Plus, Printer, Search, Share2, Sun, Trash2 } from "lucide-react"
import { Artwork } from "@/components/troupe/artwork"
import { AspectRatio } from "@/components/troupe/aspect-ratio"
import { Avatar } from "@/components/troupe/avatar"
import { Badge } from "@/components/troupe/badge"
import { Breadcrumb } from "@/components/troupe/breadcrumb"
import { Button } from "@/components/troupe/button"
import { ButtonGroup } from "@/components/troupe/button-group"
import { Card } from "@/components/troupe/card"
import { Checkbox } from "@/components/troupe/checkbox"
import { CodeInput } from "@/components/troupe/code-input"
import { Combobox } from "@/components/troupe/combobox"
import { CopyButton } from "@/components/troupe/copy-button"
import { DatePicker } from "@/components/troupe/date-picker"
import { Disclosure, DisclosureContent, DisclosureTrigger } from "@/components/troupe/disclosure"
import { Field } from "@/components/troupe/field"
import { HoldButton } from "@/components/troupe/hold-button"
import { IconButton } from "@/components/troupe/icon-button"
import { InlineEdit } from "@/components/troupe/inline-edit"
import { Input } from "@/components/troupe/input"
import { InputGroup, InputGroupInput, InputGroupText } from "@/components/troupe/input-group"
import { Item, ItemList } from "@/components/troupe/item"
import { Kbd } from "@/components/troupe/kbd"
import { Label } from "@/components/troupe/label"
import { MassingModel } from "@/components/troupe/massing-model"
import { Metric } from "@/components/troupe/metric"
import { MultiCombobox } from "@/components/troupe/multi-combobox"
import { NativeSelect } from "@/components/troupe/native-select"
import { Notice } from "@/components/troupe/notice"
import { NumberField } from "@/components/troupe/number-field"
import { Pagination } from "@/components/troupe/pagination"
import { PasswordInput } from "@/components/troupe/password-input"
import { Progress } from "@/components/troupe/progress"
import { RadioCard } from "@/components/troupe/radio-card"
import { RadioGroup, RadioItem } from "@/components/troupe/radio-group"
import { Rating } from "@/components/troupe/rating"
import { Segmented } from "@/components/troupe/segmented"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/troupe/select"
import { Separator } from "@/components/troupe/separator"
import { Skeleton } from "@/components/troupe/skeleton"
import { Slider } from "@/components/troupe/slider"
import { Snippet } from "@/components/troupe/snippet"
import { Sparkline } from "@/components/troupe/sparkline"
import { Spinner } from "@/components/troupe/spinner"
import { Stamp } from "@/components/troupe/stamp"
import { Swap } from "@/components/troupe/swap"
import { Switch } from "@/components/troupe/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/troupe/table"
import { TagInput } from "@/components/troupe/tag-input"
import { Textarea } from "@/components/troupe/textarea"
import { Ticker } from "@/components/troupe/ticker"
import { TimeField } from "@/components/troupe/time-field"
import { Toggle } from "@/components/troupe/toggle"
import { ToggleGroup } from "@/components/troupe/toggle-group"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/troupe/tooltip"
import { court, PlanDrawing, terraces, towers } from "./project"

/** Every small part where it belongs: in a form, a header, a list. Not one of them alone on an empty page. */
const meta: Meta = { title: "In use" }
export default meta
type S = StoryObj
const people = [["Lena Brandt", "Structural engineer", "edit"], ["Tom Reyes", "City of Halden", "view"], ["Mara Lind", "Architect", "own"]] as const
const sheets = [["A-101", "Ground floor", "Checked", "success"], ["A-201", "Section through the garden", "Two remarks", "warning"], ["A-301", "South front", "Out of date", "destructive"], ["A-401", "Stair 2", "Draft", "neutral"]] as const

export const UseSeparator: S = { name: "In a header", render: () => (
  <Card className="mx-auto grid w-full max-w-lg gap-4 p-5">
    <div className="flex items-start justify-between gap-4">
      <div className="grid gap-1"><h3 className="font-heading text-lg font-semibold">Ground floor</h3><p className="text-sm text-quiet">The plan everybody works from this week.</p></div>
      <div className="flex h-8 items-center gap-1"><IconButton label="Print"><Printer /></IconButton><IconButton label="Download"><Download /></IconButton><Separator orientation="vertical" className="mx-1 h-5 self-center" /><IconButton label="Share"><Share2 /></IconButton></div>
    </div>
    <Separator />
    <div className="flex h-5 items-center gap-4 text-sm"><span>A-101</span><Separator orientation="vertical" /><span>Revision D</span><Separator orientation="vertical" /><span className="text-quiet">Changed by Ida, today</span></div>
  </Card>
) }
export const UseBadge: S = { name: "In a list", render: () => (
  <Card className="mx-auto w-full max-w-lg px-5 py-2">
    <ItemList label="Sheets">{sheets.map(([n, title, state, look]) => <Item key={n} title={title} description={n} actions={<Badge variant={look}>{state}</Badge>} />)}</ItemList>
  </Card>
) }
export const UseButton: S = { name: "At the end of a card", render: () => (
  <Card className="mx-auto grid w-full max-w-md gap-4 p-5">
    <div className="grid gap-1"><h3 className="font-heading text-lg font-semibold">Revision D is ready</h3><p className="text-sm text-quiet">Fourteen sheets changed since the last time you sent them. Three people are waiting.</p></div>
    <div className="flex flex-wrap items-center gap-2"><Button><Mail /> Send to 3 people</Button><Button variant="outline">Look first</Button><Button variant="ghost" className="ms-auto">Later</Button></div>
  </Card>
) }
export const UseButtonGroup: S = { name: "On a drawing", render: function R() {
  const [z, set] = React.useState(100)
  return (
    <div className="relative mx-auto w-full max-w-xl overflow-hidden rounded-lg border border-border bg-card">
      <div className="grid h-96 place-items-center pb-14"><div className="w-3/4 transition-transform duration-200" style={{ scale: z / 100 }}><PlanDrawing /></div></div>
      <div className="absolute inset-x-3 bottom-3 flex justify-between gap-3">
        <ButtonGroup label="Zoom"><Button variant="outline" size="icon" aria-label="Smaller" disabled={z <= 60} onClick={() => set(z - 20)}><Minus /></Button><Button variant="outline" className="w-18 tabular-nums" aria-label={`${z}%, back to real size`} onClick={() => set(100)}>{z}%</Button><Button variant="outline" size="icon" aria-label="Larger" disabled={z >= 160} onClick={() => set(z + 20)}><Plus /></Button></ButtonGroup>
        <ButtonGroup label="Sheet"><Button variant="outline">Compare</Button><Button variant="outline" size="icon" aria-label="Full screen"><Maximize /></Button></ButtonGroup>
      </div>
    </div>
  )
} }
export const UseCard: S = { name: "Three projects", render: () => (
  <div className="mx-auto grid w-full max-w-3xl gap-4 sm:grid-cols-3">
    {([["Harbour Library", "Second stage, due Thursday", court], ["Hill School", "Waiting for the permit", terraces], ["Mill houses", "On site since May", towers]] as const).map(([name, note, form]) => (
      <Card key={name} className="grid overflow-hidden">
        <MassingModel massing={form} label={`Model of ${name}`} className="aspect-4/3 w-full rounded-b-none" />
        <div className="grid gap-0.5 p-4"><h3 className="font-semibold">{name}</h3><p className="text-sm text-quiet">{note}</p></div>
      </Card>
    ))}
  </div>
) }
export const UseCheckbox: S = { name: "Choose what to send", render: function R() {
  const [on, set] = React.useState<string[]>(["A-101", "A-201"])
  const all = on.length === sheets.length
  return (
    <Card className="mx-auto w-full max-w-md">
      <Label className="flex items-center gap-3 border-b border-border px-5 py-3.5"><Checkbox checked={all || (on.length ? "indeterminate" : false)} onCheckedChange={() => set(all ? [] : sheets.map((s) => s[0]))} />{on.length ? `${on.length} of ${sheets.length} sheets` : "All sheets"}</Label>
      <div className="grid gap-1 px-5 py-3">{sheets.map(([n, title]) => <Label key={n} className="flex min-h-9 items-center gap-3 font-normal"><Checkbox checked={on.includes(n)} onCheckedChange={(v) => set(v ? [...on, n] : on.filter((x) => x !== n))} />{title}<span className="ms-auto text-quiet">{n}</span></Label>)}</div>
      <div className="border-t border-border p-4"><Button className="w-full" disabled={!on.length}>{on.length ? `Send ${on.length} ${on.length === 1 ? "sheet" : "sheets"}` : "Choose a sheet"}</Button></div>
    </Card>
  )
} }
export const UseRadioGroup: S = { name: "Settings for a print", render: () => (
  <Card className="mx-auto grid w-full max-w-md gap-5 p-5">
    <h3 className="font-heading text-lg font-semibold">Print the set</h3>
    <div className="grid gap-2"><p id="use-paper" className="text-sm font-medium">Paper</p><RadioGroup defaultValue="a1" aria-labelledby="use-paper" className="grid grid-cols-3 gap-2">{["A1", "A2", "A3"].map((p) => <Label key={p} className="flex h-10 items-center gap-2.5 rounded-md border border-border px-3 font-normal has-[[data-state=checked]]:border-foreground"><RadioItem value={p.toLowerCase()} />{p}</Label>)}</RadioGroup></div>
    <div className="grid gap-2"><p id="use-ink" className="text-sm font-medium">Ink</p><RadioGroup defaultValue="black" aria-labelledby="use-ink" className="grid gap-2"><Label className="flex items-center gap-2.5 font-normal"><RadioItem value="black" />Black only</Label><Label className="flex items-center gap-2.5 font-normal"><RadioItem value="red" />Black, with redlines in red</Label></RadioGroup></div>
    <Button><Printer /> Print 14 sheets</Button>
  </Card>
) }
export const UseRadioCard: S = { name: "One question in a set-up", render: () => (
  <div className="mx-auto grid w-full max-w-md gap-4">
    <div className="grid gap-1"><h3 id="use-when" className="font-heading text-xl font-semibold">When should it check your drawings?</h3><p className="text-sm text-quiet">You can change this at any time.</p></div>
    <RadioGroup defaultValue="save" aria-labelledby="use-when" className="grid gap-2"><RadioCard value="save" label="Each time a sheet is saved" description="You see remarks within a minute" /><RadioCard value="night" label="Every night" description="One report in the morning" /><RadioCard value="ask" label="Only when I ask" /></RadioGroup>
    <div className="flex justify-between"><Button variant="ghost">Back</Button><Button>Go on</Button></div>
  </div>
) }
export const UseSwitch: S = { name: "In settings", render: () => (
  <Card className="mx-auto w-full max-w-md px-5 py-2">
    {[["Someone needs my answer", "At once, also at night", true], ["A task is finished", "Collected, once an hour", true], ["A sheet was changed", "In the app only", false]].map(([name, note, on], i) => (
      <React.Fragment key={String(name)}>{i > 0 && <Separator />}<div className="flex items-center justify-between gap-4 py-3.5"><div className="grid gap-0.5"><Label htmlFor={`use-sw-${i}`}>{name}</Label><p id={`use-swn-${i}`} className="text-sm text-quiet">{note}</p></div><Switch id={`use-sw-${i}`} aria-describedby={`use-swn-${i}`} defaultChecked={!!on} /></div></React.Fragment>
    ))}
  </Card>
) }
export const UseSlider: S = { name: "The hour of the sun", render: function R() {
  const [hour, set] = React.useState([15])
  return (
    <Card className="mx-auto w-full max-w-md overflow-hidden">
      <MassingModel massing={court} hour={hour[0]} label={`Courtyard at ${hour[0]}:00`} className="aspect-3/2 w-full rounded-none" />
      <div className="grid gap-3 p-5"><div className="flex justify-between text-sm"><span className="font-medium">Time of day</span><span className="tabular-nums">{hour[0]}:00</span></div><Slider label="Time of day" value={hour} onValueChange={set} min={8} max={18} step={1} formatValue={(v) => `${v}:00`} /><div className="flex justify-between text-[13px] text-quiet"><span>Morning</span><span>Evening</span></div></div>
    </Card>
  )
} }
export const UseInput: S = { name: "Invite somebody", render: () => (
  <Card className="mx-auto grid w-full max-w-md gap-4 p-5">
    <div className="grid gap-1"><h3 className="font-heading text-lg font-semibold">Invite somebody</h3><p className="text-sm text-quiet">They see this project and nothing else.</p></div>
    <form className="grid gap-3" onSubmit={(e) => e.preventDefault()}>
      <div className="grid gap-1.5"><Label htmlFor="use-in-mail">Email</Label><div className="flex gap-2"><Input id="use-in-mail" type="email" placeholder="name@office.example" /><Button type="submit">Invite</Button></div></div>
      <div className="grid gap-1.5"><Label htmlFor="use-in-note">A line from you</Label><Input id="use-in-note" defaultValue="Could you look at the beam on axis C?" /></div>
    </form>
  </Card>
) }
export const UseTextarea: S = { name: "A remark on a sheet", render: function R() {
  const [text, set] = React.useState("Stair 2 is ten centimetres too narrow. Could the west wall move?")
  return (
    <Card className="mx-auto grid w-full max-w-md gap-3 p-5">
      <div className="flex items-center gap-3"><Avatar name="Lena Brandt" size={32} decorative /><div className="text-sm"><p className="font-medium">Lena Brandt</p><p className="text-quiet">On A-101, by stair 2</p></div></div>
      <Textarea aria-label="Your remark" rows={4} value={text} onChange={(e) => set(e.target.value)} />
      <div className="flex items-center justify-between"><span className="text-[13px] text-quiet tabular-nums">{text.length} of 280</span><Button size="sm" disabled={!text.trim() || text.length > 280}>Leave it here</Button></div>
    </Card>
  )
} }
export const UseField: S = { name: "In a form", render: () => (
  <Card className="mx-auto grid w-full max-w-md gap-4 p-5">
    <h3 className="font-heading text-lg font-semibold">New project</h3>
    <Field label="Name" hint="As it stands on the drawings.">{(c) => <Input {...c} defaultValue="Harbour Library" />}</Field>
    <Field label="Number" error="HB-22 is taken. Use another one.">{(c) => <Input {...c} defaultValue="HB-22" />}</Field>
    <Field label="Short brief">{(c) => <Textarea {...c} rows={3} placeholder="What it is, for whom, how large" />}</Field>
    <Button className="justify-self-start">Make the project</Button>
  </Card>
) }
export const UseLabel: S = { name: "Beside what it names", render: () => (
  <Card className="mx-auto grid w-full max-w-md gap-4 p-5">
    <div className="grid grid-cols-2 gap-3"><div className="grid gap-1.5"><Label htmlFor="use-la-1">First name</Label><Input id="use-la-1" defaultValue="Mara" /></div><div className="grid gap-1.5"><Label htmlFor="use-la-2">Last name</Label><Input id="use-la-2" defaultValue="Lind" /></div></div>
    <div className="grid gap-1.5"><Label htmlFor="use-la-3">On your sheets</Label><Input id="use-la-3" defaultValue="M. Lind, architect" /></div>
    <Label className="flex items-center gap-2.5 font-normal"><Checkbox defaultChecked />Put my name on new sheets</Label>
  </Card>
) }
export const UseInputGroup: S = { name: "With something in front or behind", render: () => (
  <Card className="mx-auto grid w-full max-w-md gap-4 p-5">
    <InputGroup><InputGroupText aria-hidden><Search /></InputGroupText><InputGroupInput aria-label="Find a sheet" placeholder="Find a sheet" /><Kbd>Ctrl K</Kbd></InputGroup>
    <div className="grid grid-cols-2 gap-3"><div className="grid gap-1.5"><Label htmlFor="use-ig-1">Fee</Label><InputGroup><InputGroupText aria-hidden>€</InputGroupText><InputGroupInput id="use-ig-1" inputMode="decimal" defaultValue="18,400" /></InputGroup></div><div className="grid gap-1.5"><Label htmlFor="use-ig-2">Floor area</Label><InputGroup><InputGroupInput id="use-ig-2" inputMode="numeric" defaultValue="6,240" /><InputGroupText aria-hidden>m²</InputGroupText></InputGroup></div></div>
    <div className="grid gap-1.5"><Label htmlFor="use-ig-3">Address of the client's page</Label><InputGroup><InputGroupText aria-hidden><Link2 /></InputGroupText><InputGroupInput id="use-ig-3" defaultValue="halden.example/library" /><CopyButton value="https://halden.example/library" label="Copy the address" /></InputGroup></div>
  </Card>
) }
export const UseNumberField: S = { name: "Sizes of a stair", render: function R() {
  const [w, setW] = React.useState<number | null>(1.1)
  const [n, setN] = React.useState<number | null>(17)
  const ok = (w ?? 0) >= 1.2
  return (
    <Card className="mx-auto grid w-full max-w-md gap-4 p-5">
      <h3 className="font-heading text-lg font-semibold">Stair 2</h3>
      <div className="grid grid-cols-2 gap-3"><div className="grid gap-1.5"><span className="text-sm font-medium" aria-hidden>Width</span><NumberField label="Width" value={w} onValueChange={setW} min={0.8} max={2.4} step={0.05} unit="m" /></div><div className="grid gap-1.5"><span className="text-sm font-medium" aria-hidden>Steps</span><NumberField label="Steps" value={n} onValueChange={setN} min={3} max={18} /></div></div>
      <Notice kind={ok ? "info" : "warning"} title={ok ? "Wide enough for 180 people" : "For 180 people it has to be 1.20 m wide"} />
    </Card>
  )
} }
export const UsePasswordInput: S = { name: "Choose a password", render: function R() {
  const [v, set] = React.useState("quay stairs 1911")
  const n = Math.min(100, Math.round((v.length / 16) * 100))
  return (
    <Card className="mx-auto grid w-full max-w-sm gap-4 p-5">
      <div className="grid gap-1"><h3 className="font-heading text-lg font-semibold">Choose a password</h3><p className="text-sm text-quiet">Length helps most. Three words are fine.</p></div>
      <div className="grid gap-2"><Label htmlFor="use-pw">Password</Label><PasswordInput id="use-pw" autoComplete="new-password" value={v} onChange={(e) => set(e.target.value)} /><Progress label="How strong it is" value={n} /><p className="text-[13px] text-quiet">{n < 50 ? "Too short" : n < 90 ? "Getting there" : "Strong"}</p></div>
      <Button disabled={n < 50}>Save it</Button>
    </Card>
  )
} }
export const UseSelect: S = { name: "Export a drawing", render: () => (
  <Card className="mx-auto grid w-full max-w-md gap-4 p-5">
    <h3 className="font-heading text-lg font-semibold">Export the ground floor</h3>
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="grid gap-1.5"><Label htmlFor="use-se-1">Format</Label><Select defaultValue="pdf"><SelectTrigger id="use-se-1"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="pdf" description="For reading and printing">PDF</SelectItem><SelectItem value="dwg" description="For other drawing programs">DWG</SelectItem><SelectItem value="ifc" description="The whole model">IFC</SelectItem></SelectContent></Select></div>
      <div className="grid gap-1.5"><Label htmlFor="use-se-2">Scale</Label><Select defaultValue="100"><SelectTrigger id="use-se-2"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="50">1:50</SelectItem><SelectItem value="100">1:100</SelectItem><SelectItem value="200">1:200</SelectItem></SelectContent></Select></div>
    </div>
    <div className="flex items-center justify-between"><p className="text-sm text-quiet">About 4 MB</p><Button><Download /> Export</Button></div>
  </Card>
) }
export const UseNativeSelect: S = { name: "In a form on a phone", render: () => (
  <Card className="mx-auto grid w-full max-w-[22rem] gap-4 p-5">
    <h3 className="font-heading text-lg font-semibold">Where is the site?</h3>
    <div className="grid gap-1.5"><Label htmlFor="use-ns-1">Country</Label><NativeSelect id="use-ns-1" defaultValue="no"><option value="dk">Denmark</option><option value="no">Norway</option><option value="se">Sweden</option></NativeSelect></div>
    <div className="grid grid-cols-[1fr_2fr] gap-3"><div className="grid gap-1.5"><Label htmlFor="use-ns-2">Postcode</Label><Input id="use-ns-2" defaultValue="4320" inputMode="numeric" /></div><div className="grid gap-1.5"><Label htmlFor="use-ns-3">Town</Label><Input id="use-ns-3" defaultValue="Halden" /></div></div>
    <Button>Find the rules for it</Button>
  </Card>
) }
export const UseCombobox: S = { name: "Choose a material", render: function R() {
  const [value, set] = React.useState<string | null>("brick")
  const list = [["brick", "Fired brick", "#A5533B", "0.24 t CO₂e a m²"], ["oak", "Oak boards", "#B98A54", "Stores carbon"], ["slab", "Concrete, 25 cm", "#A5A39C", "0.31 t CO₂e a m²"], ["zinc", "Zinc sheet", "#7E8890", "0.18 t CO₂e a m²"]] as const
  const now = list.find((m) => m[0] === value)
  return (
    <Card className="mx-auto grid w-full max-w-md grid-cols-[5.5rem_minmax(0,1fr)] gap-5 p-5">
      <span aria-hidden className="size-22 rounded-md border border-border" style={{ background: now?.[2] }} />
      <div className="grid content-center gap-2"><Label htmlFor="use-cb">South front, 420 m²</Label><Combobox id="use-cb" label="Material of the south front" placeholder="Choose a material" items={list.map(([v, label]) => ({ value: v, label }))} value={value} onValueChange={set} /><p className="text-[13px] text-quiet">{now?.[3]}</p></div>
    </Card>
  )
} }
export const UseMultiCombobox: S = { name: "Who gets the letter", render: function R() {
  const [value, set] = React.useState(["structure", "fire"])
  return (
    <Card className="mx-auto grid w-full max-w-lg gap-4 p-5">
      <div className="grid gap-1.5"><Label htmlFor="use-mc">To</Label><MultiCombobox id="use-mc" label="Send to" items={[{ value: "structure", label: "Structure" }, { value: "fire", label: "Fire safety" }, { value: "light", label: "Daylight" }, { value: "city", label: "City of Halden" }]} value={value} onValueChange={set} /></div>
      <div className="grid gap-1.5"><Label htmlFor="use-mc-2">Subject</Label><Input id="use-mc-2" defaultValue="The new scheme, under 15 metres" /></div>
      <Button className="justify-self-start" disabled={!value.length}><Mail /> Send to {value.length}</Button>
    </Card>
  )
} }
export const UseDatePicker: S = { name: "Set a deadline", render: function R() {
  const [day, set] = React.useState<string | null>("2027-01-22")
  const [time, setTime] = React.useState("12:00")
  return (
    <Card className="mx-auto grid w-full max-w-md gap-4 p-5">
      <h3 className="font-heading text-lg font-semibold">Permit drawings</h3>
      <div className="grid gap-3 sm:grid-cols-2"><div className="grid gap-1.5"><Label htmlFor="use-dp">Due on</Label><DatePicker id="use-dp" label="Due on" value={day} onValueChange={set} /></div><div className="grid gap-1.5"><span aria-hidden className="text-sm font-medium">At</span><TimeField label="At" value={time} onValueChange={setTime} /></div></div>
      <Label className="flex items-center gap-2.5 font-normal"><Checkbox defaultChecked />Remind everybody two days before</Label>
    </Card>
  )
} }
export const UseTimeField: S = { name: "When an agent runs", render: function R() {
  const [from, setFrom] = React.useState("22:00")
  const [to, setTo] = React.useState("06:30")
  return (
    <Card className="mx-auto grid w-full max-w-md gap-4 p-5">
      <div className="flex items-start justify-between gap-4"><div className="grid gap-1"><h3 className="font-heading text-lg font-semibold">Work at night</h3><p className="text-sm text-quiet">Agents stop by themselves when the time is up.</p></div><Switch aria-label="Work at night" defaultChecked /></div>
      <div className="flex flex-wrap items-center gap-3 text-sm"><span>From</span><TimeField label="From" value={from} onValueChange={setFrom} /><span>until</span><TimeField label="Until" value={to} onValueChange={setTo} /></div>
    </Card>
  )
} }
export const UseTagInput: S = { name: "What a sheet is about", render: function R() {
  const [tags, set] = React.useState(["ground floor", "permit"])
  return (
    <Card className="mx-auto grid w-full max-w-md gap-4 p-5">
      <div className="flex items-center gap-3"><FileText aria-hidden className="size-5 text-quiet" /><div><p className="text-sm font-medium">A-101 Ground floor.pdf</p><p className="text-[13px] text-quiet">4.2 MB</p></div></div>
      <div className="grid gap-1.5"><Label htmlFor="use-ti">Words to find it by</Label><TagInput id="use-ti" noun="word" placeholder="Add a word" value={tags} onValueChange={set} /></div>
    </Card>
  )
} }
export const UseCodeInput: S = { name: "Is it you?", render: function R() {
  const [value, set] = React.useState("418")
  return (
    <Card className="mx-auto grid w-full max-w-sm justify-items-center gap-5 p-7 text-center">
      <span className="grid size-11 place-items-center rounded-lg bg-secondary"><Mail aria-hidden className="size-5" /></span>
      <div className="grid gap-1"><h3 className="font-heading text-lg font-semibold">Look in your mail</h3><p className="text-sm text-quiet">We sent six numbers to mara@halden.example.</p></div>
      <CodeInput label="Code from your email" value={value} onValueChange={set} groupBy={3} />
      <Button variant="link" size="sm">Send it again</Button>
    </Card>
  )
} }
export const UseSegmented: S = { name: "Another way to look", render: function R() {
  const [view, set] = React.useState("model")
  return (
    <Card className="mx-auto w-full max-w-lg overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-border p-3 ps-5"><h3 className="font-semibold">Courtyard</h3><Segmented label="View" value={view} onValueChange={set} options={[{ value: "plan", label: "Plan" }, { value: "model", label: "Model" }, { value: "facts", label: "Facts" }]} /></div>
      <div className="grid h-64 place-items-center">{view === "plan" ? <div className="w-3/5"><PlanDrawing /></div> : view === "model" ? <MassingModel massing={court} label="Model of the courtyard option" className="aspect-4/3 h-full rounded-none" /> : <div className="grid grid-cols-3 gap-8"><Metric label="Area" value="6,240 m²" /><Metric label="Height" value="14.6 m" /><Metric label="Daylight" value="78%" /></div>}</div>
    </Card>
  )
} }
export const UseToggle: S = { name: "Shadows on and off", render: function R() {
  const [on, set] = React.useState(true)
  const [turn, setTurn] = React.useState(false)
  return (
    <Card className="mx-auto w-full max-w-md overflow-hidden">
      <MassingModel massing={terraces} hour={on ? 16 : 12} spin={turn} label={on ? "Terraces, with the evening sun" : "Terraces at noon"} className="aspect-4/3 w-full rounded-none" />
      <div className="flex items-center gap-2 border-t border-border p-3"><Toggle pressed={on} onPressedChange={set}><Sun /> Evening sun</Toggle><Toggle pressed={turn} onPressedChange={setTurn}><Box /> Turn it</Toggle></div>
    </Card>
  )
} }
export const UseToggleGroup: S = { name: "Layers of a drawing", render: function R() {
  const [on, set] = React.useState(["grid", "rooms"])
  return (
    <Card className="mx-auto w-full max-w-xl overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-3 ps-5"><h3 className="font-semibold">Ground floor</h3><ToggleGroup label="Layers" value={on} onValueChange={set} options={[{ value: "grid", label: "Grid", icon: <Grid3x3 /> }, { value: "rooms", label: "Rooms", icon: <Layers /> }, { value: "marks", label: "Remarks", icon: <Pencil /> }]} /></div>
      <div className={on.includes("grid") ? "bg-[radial-gradient(var(--input)_1px,transparent_1.2px)] [background-size:16px_16px]" : ""}><div className={`relative mx-auto w-3/4 py-5 ${on.includes("rooms") ? "" : "[&_text]:opacity-0"}`}><PlanDrawing />{on.includes("marks") && <span className="absolute start-[12%] top-[62%] grid size-6 place-items-center bg-alarm text-[13px] font-semibold text-background">1</span>}</div></div>
    </Card>
  )
} }
export const UseTooltip: S = { name: "Names for icons", render: () => (
  <div className="relative mx-auto grid w-full max-w-xl justify-items-center overflow-hidden rounded-lg border border-border bg-card px-6 pt-4 pb-5">
    <div className="w-4/5 pb-10"><PlanDrawing /></div>
    <div className="flex items-center gap-1 rounded-lg border border-border bg-background p-1 shadow-float">
      {([[<Eye key="e" />, "Look closely", "L"], [<Pencil key="p" />, "Draw a remark", "R"], [<Layers key="l" />, "Layers", "Y"]] as const).map(([icon, name, key], i) => <Tooltip key={name} open={i === 1 ? true : undefined}><TooltipTrigger asChild><Button size="icon" variant={i === 1 ? "secondary" : "ghost"} aria-label={name}>{icon}</Button></TooltipTrigger><TooltipContent shortcut={key}>{name}</TooltipContent></Tooltip>)}
    </div>
  </div>
) }
export const UseKbd: S = { name: "What the keys do", render: () => (
  <Card className="mx-auto w-full max-w-sm px-5 py-2 text-sm">
    {[["Find anything", ["Ctrl", "K"]], ["Next sheet", ["]"]], ["Measure", ["M"]], ["Undo", ["Ctrl", "Z"]]].map(([name, keys], i) => <React.Fragment key={String(name)}>{i > 0 && <Separator />}<div className="flex items-center justify-between py-3"><span>{name}</span><span className="flex gap-1">{(keys as string[]).map((k) => <Kbd key={k}>{k}</Kbd>)}</span></div></React.Fragment>)}
  </Card>
) }
export const UseBreadcrumb: S = { name: "Above a title", render: () => (
  <div className="mx-auto grid w-full max-w-2xl gap-3 rounded-lg border border-border bg-background p-5">
    <Breadcrumb items={[{ label: "Projects", href: "#components-breadcrumb" }, { label: "Harbour Library", href: "#components-breadcrumb" }, { label: "Drawings", href: "#components-breadcrumb" }, { label: "Ground floor" }]} />
    <div className="flex flex-wrap items-end justify-between gap-4"><div className="grid gap-1"><h3 className="font-heading text-3xl font-semibold">Ground floor</h3><p className="text-sm text-quiet">A-101, revision D</p></div><div className="flex gap-2"><Button variant="outline">Compare</Button><Button>Send</Button></div></div>
  </div>
) }
export const UsePagination: S = { name: "Under a table", render: function R() {
  const [page, set] = React.useState(4)
  return (
    <Card className="mx-auto w-full max-w-xl overflow-hidden">
      <Table plain label="Sheets"><TableHead><TableRow><TableHeader>Number</TableHeader><TableHeader>Title</TableHeader><TableHeader numeric>Remarks</TableHeader></TableRow></TableHead><TableBody>{["Ground floor", "First floor", "Second floor", "Roof"].map((t, i) => <TableRow key={t}><TableHeader scope="row">A-{page * 100 + i + 1}</TableHeader><TableCell>{t}</TableCell><TableCell numeric>{(page * 3 + i * 5) % 7}</TableCell></TableRow>)}</TableBody></Table>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border p-3 ps-5"><p className="text-sm text-quiet tabular-nums">{page * 4 - 3} to {page * 4} of 48</p><Pagination label="Pages of sheets" page={page} pages={12} onPageChange={set} /></div>
    </Card>
  )
} }
export const UseTable: S = { name: "What an option costs", render: () => (
  <Card className="mx-auto w-full max-w-2xl overflow-hidden">
    <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3.5"><h3 className="font-semibold">Three options side by side</h3><Badge variant="outline">Checked by Bruno</Badge></div>
    <Table plain label="Options"><TableHead><TableRow><TableHeader>Option</TableHeader><TableHeader numeric>Area</TableHeader><TableHeader numeric>Height</TableHeader><TableHeader numeric>Cost</TableHeader><TableHeader>Fits the rules</TableHeader></TableRow></TableHead><TableBody>{[["Courtyard", "6,240 m²", "14.6 m", "€18.2 M", true], ["Terraces", "6,050 m²", "13.8 m", "€17.4 M", true], ["Towers", "6,410 m²", "15.9 m", "€19.6 M", false]].map((r) => <TableRow key={String(r[0])}><TableHeader scope="row">{r[0]}</TableHeader><TableCell numeric>{r[1]}</TableCell><TableCell numeric>{r[2]}</TableCell><TableCell numeric>{r[3]}</TableCell><TableCell><Badge variant={r[4] ? "success" : "destructive"}>{r[4] ? "Yes" : "Too high"}</Badge></TableCell></TableRow>)}</TableBody></Table>
  </Card>
) }
export const UseAspectRatio: S = { name: "Pictures of one shape", render: () => (
  <div className="mx-auto grid w-full max-w-3xl gap-4 sm:grid-cols-3">
    {([["waves", "The quay in October", "glass"], ["city", "From the bridge", "cobalt"], ["sun", "Six in the evening", "signal"]] as const).map(([kind, name, tone]) => <figure key={kind} className="grid gap-2"><AspectRatio ratio={4 / 3} className="overflow-hidden rounded-md"><Artwork kind={kind} seed={name} tone={tone} ratio={4 / 3} label={name} className="size-full object-cover" /></AspectRatio><figcaption className="text-sm">{name}</figcaption></figure>)}
  </div>
) }
export const UseItem: S = { name: "Files of a project", render: () => (
  <Card className="mx-auto w-full max-w-lg px-5 py-2">
    <ItemList label="Files">{[["Ground floor.pdf", "4.2 MB, changed today"], ["Areas.xlsx", "18 KB, changed by Bruno"], ["Letter to Lena.docx", "12 KB, sent on Monday"]].map(([name, note]) => <Item key={name} media={<span className="grid size-10 place-items-center rounded-md bg-secondary"><FileText aria-hidden className="size-4.5" /></span>} title={name} description={note} actions={<><IconButton label={`Download ${name}`}><Download /></IconButton><IconButton label={`More about ${name}`}><MoreHorizontal /></IconButton></>} />)}</ItemList>
  </Card>
) }
export const UseAvatar: S = { name: "Who may see this", render: () => (
  <Card className="mx-auto grid w-full max-w-md gap-3 p-5">
    <h3 className="font-heading text-lg font-semibold">People on this project</h3>
    <ul role="list" className="grid">{people.map(([name, role, may], i) => <li key={name} className="flex items-center gap-3 py-2.5"><Avatar name={name} size={40} online={i < 2} decorative /><div className="min-w-0 flex-1 text-sm"><p className="font-medium">{name}</p><p className="text-quiet">{role}</p></div>{may === "own" ? <span className="text-sm text-quiet">Owner</span> : <Select defaultValue={may}><SelectTrigger variant="ghost" aria-label={`What ${name} may do`}><SelectValue /></SelectTrigger><SelectContent><SelectItem value="view">Can look</SelectItem><SelectItem value="edit">Can change</SelectItem></SelectContent></Select>}</li>)}</ul>
  </Card>
) }
export const UseProgress: S = { name: "Files on their way", render: () => (
  <Card className="mx-auto grid w-full max-w-md gap-4 p-5">
    <h3 className="font-semibold">Adding 3 files</h3>
    {[["Survey.ifc", 62, "42 of 68 MB"], ["Ground floor.pdf", 100, "Done"], ["Soil report.docx", 18, "2 of 11 MB"]].map(([name, v, note]) => <div key={name} className="grid gap-2"><div className="flex justify-between text-sm"><span className="font-medium">{name}</span><span className="text-quiet tabular-nums">{note}</span></div><Progress label={String(name)} value={Number(v)} /></div>)}
  </Card>
) }
export const UseSkeleton: S = { name: "One is here, one is coming", render: () => (
  <div className="mx-auto grid w-full max-w-2xl gap-4 sm:grid-cols-2">
    <Card className="grid gap-3 p-4"><MassingModel massing={court} label="Courtyard" className="aspect-3/2 w-full" /><div className="grid gap-1"><h3 className="font-semibold">Courtyard</h3><p className="text-sm text-quiet">6,240 m², 14.6 m high</p></div></Card>
    <Card aria-busy className="grid content-start gap-3 p-4"><Skeleton className="aspect-3/2 h-auto w-full" /><Skeleton className="h-4 w-2/5" /><Skeleton className="h-3.5 w-3/4" /></Card>
  </div>
) }
export const UseSpinner: S = { name: "While something is worked out", render: () => (
  <Card className="mx-auto grid w-full max-w-md px-5 py-2 text-sm">
    <div className="flex items-center gap-3 py-3.5"><Check aria-hidden className="size-4.5 text-success" /><span className="flex-1">Read 14 sheets</span><span className="text-quiet">2 s</span></div><Separator />
    <div className="flex items-center gap-3 py-3.5"><Spinner size={18} label="Working out the areas" /><span className="flex-1 font-medium">Working out the areas</span><Button size="sm" variant="ghost">Stop</Button></div><Separator />
    <div className="flex items-center gap-3 py-3.5 text-quiet"><span aria-hidden className="size-4.5 rounded-xs border border-input" /><span>Compare with the brief</span></div>
  </Card>
) }
export const UseMetric: S = { name: "At the top of a page", render: () => (
  <Card className="mx-auto grid w-full max-w-3xl gap-x-6 gap-y-5 p-6 sm:grid-cols-4">
    <Metric label="Runs this week" value="1,204" change={{ text: "12% more", direction: "up", good: true }} /><Metric label="Yes at the first try" value="81%" change={{ text: "3 points up", direction: "up", good: true }} /><Metric label="Usual time" value="6 min" change={{ text: "As before", direction: "same" }} /><Metric label="Spent" value="$216.70" change={{ text: "18% more", direction: "up", good: false }} />
  </Card>
) }
export const UseSparkline: S = { name: "In a table", render: () => (
  <Card className="mx-auto w-full max-w-xl overflow-hidden">
    <Table plain label="Pages of the studio"><TableHead><TableRow><TableHeader>Page</TableHeader><TableHeader>Last 14 days</TableHeader><TableHeader numeric>Visits</TableHeader></TableRow></TableHead><TableBody>{([["Harbour Library", [3, 5, 4, 8, 7, 11, 13, 12, 17, 15, 19, 22, 21, 26], "rising"], ["Hill School", [12, 14, 9, 10, 12, 11, 8, 9, 7, 8, 6, 7, 5, 6], "falling"], ["Mill houses", [4, 6, 5, 6, 4, 5, 6, 5, 4, 6, 5, 5, 6, 5], "steady"]] as const).map(([name, days, way]) => <TableRow key={name}><TableHeader scope="row">{name}</TableHeader><TableCell><Sparkline label={`${name}, ${way}`} values={[...days]} width={150} height={32} /></TableCell><TableCell numeric>{days.reduce<number>((a, b) => a + b, 0)}</TableCell></TableRow>)}</TableBody></Table>
  </Card>
) }
export const UseIconButton: S = { name: "On a card", render: () => (
  <Card className="mx-auto w-full max-w-sm overflow-hidden">
    <Artwork kind="arches" seed="Harbour" tone="signal" ratio={16 / 9} label="Cover of the report" className="w-full" />
    <div className="flex items-center gap-1 p-3 ps-5"><div className="min-w-0 flex-1"><h3 className="truncate font-semibold">Report on nine options</h3><p className="text-sm text-quiet">24 pages</p></div><IconButton label="Copy the link"><Copy /></IconButton><IconButton label="Tell me about changes"><Bell /></IconButton><IconButton label="More"><MoreHorizontal /></IconButton></div>
  </Card>
) }
export const UseHoldButton: S = { name: "Delete a project", render: () => (
  <Card className="mx-auto grid w-full max-w-lg gap-3 border-destructive/50 p-5">
    <h3 className="font-heading text-lg font-semibold">Delete Harbour Library</h3>
    <p className="text-sm text-quiet">118 sheets, 9 options and every conversation about them. Nobody can bring them back.</p>
    <div className="flex flex-wrap items-center gap-2"><HoldButton onHold={() => {}}><Trash2 /> Hold to delete</HoldButton><Button variant="outline">Keep it</Button></div>
  </Card>
) }
export const UseCopyButton: S = { name: "Share a link", render: () => (
  <Card className="mx-auto grid w-full max-w-md gap-4 p-5">
    <div className="grid gap-1"><h3 className="font-heading text-lg font-semibold">Share this drawing</h3><p className="text-sm text-quiet">Anyone in your studio can open it.</p></div>
    <InputGroup><InputGroupInput readOnly aria-label="Link" value="https://halden.example/library/a-101" /><CopyButton value="https://halden.example/library/a-101" label="Copy the link" /></InputGroup>
    <div className="flex items-center justify-between border-t border-border pt-4 text-sm"><span>Or give them the code <span className="font-mono">QUAY-1911</span></span><CopyButton words value="QUAY-1911" label="Copy the code" /></div>
  </Card>
) }
export const UseSnippet: S = { name: "First steps", render: () => (
  <ol className="mx-auto grid w-full max-w-lg list-none gap-5 text-sm">
    {[["Add the kit to your project", "npx shadcn@latest add Arcresa/Troupe/all"], ["Or take one part", "npx shadcn@latest add Arcresa/Troupe/agent-chat"], ["Start your project", "npm run dev"]].map(([say, run], i) => <li key={run} className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3 gap-y-2"><span aria-hidden className="grid size-7 place-items-center rounded-md bg-secondary font-medium">{i + 1}</span><p className="pt-1 font-medium">{say}</p><Snippet command={run} className="col-start-2" /></li>)}
  </ol>
) }
export const UseDisclosure: S = { name: "More when you want it", render: () => (
  <Card className="mx-auto grid w-full max-w-md gap-3 p-5">
    <div className="flex justify-between gap-4"><h3 className="font-heading text-lg font-semibold">Offer from the timber works</h3><p className="font-heading text-lg font-semibold tabular-nums">€42,180</p></div>
    <p className="text-sm text-quiet">Reading hall and stairs, delivered in March.</p>
    <Separator />
    <Disclosure defaultOpen><DisclosureTrigger>What is in it</DisclosureTrigger><DisclosureContent><ul role="list" className="grid gap-2 pt-1 text-sm">{[["Glulam beams, 24 pieces", "€27,400"], ["Oak treads", "€9,280"], ["Delivery to the quay", "€5,500"]].map(([a, b]) => <li key={a} className="flex justify-between"><span>{a}</span><span className="tabular-nums">{b}</span></li>)}</ul></DisclosureContent></Disclosure>
  </Card>
) }
export const UseInlineEdit: S = { name: "In a title block", render: function R() {
  const [name, setName] = React.useState("Harbour Library")
  const [client, setClient] = React.useState("City of Halden")
  return (
    <Card className="mx-auto grid w-full max-w-lg gap-4 p-6">
      <div className="font-heading text-3xl font-semibold"><InlineEdit label="Name of the project" value={name} onSave={setName} /></div>
      <Separator />
      <dl className="grid grid-cols-2 gap-4 text-sm"><div className="grid gap-0.5"><dt className="text-quiet">Client</dt><dd className="font-medium"><InlineEdit label="Client" value={client} onSave={setClient} /></dd></div><div className="grid gap-0.5"><dt className="text-quiet">Number</dt><dd className="flex min-h-7 items-center font-medium">HB-2291</dd></div></dl>
    </Card>
  )
} }
export const UseRating: S = { name: "After the work", render: function R() {
  const [v, set] = React.useState(4)
  return (
    <Card className="mx-auto grid w-full max-w-md gap-4 p-5">
      <div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-md bg-secondary"><Check aria-hidden className="size-5" /></span><div><h3 className="font-semibold">Nine options are drawn</h3><p className="text-sm text-quiet">It took 6 minutes and cost $0.38</p></div></div>
      <Separator />
      <Rating label="How useful was it?" value={v} onValueChange={set} words={["Not at all", "A little", "All right", "Good", "Just right"]} />
      {v > 0 && v < 4 && <Textarea rows={2} aria-label="What was missing" placeholder="What was missing?" className="tp-arrive" />}
    </Card>
  )
} }
export const UseStamp: S = { name: "On a sheet", render: () => (
  <div className="relative mx-auto w-full max-w-lg border border-foreground bg-card p-3">
    <div className="border border-border p-4"><PlanDrawing /></div>
    <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto_auto] border border-border text-sm"><div className="p-3"><p className="font-semibold">Ground floor</p><p className="text-quiet">Harbour Library</p></div><div className="border-s border-border p-3"><p className="text-quiet">Scale</p><p>1:200</p></div><div className="border-s border-border p-3"><p className="text-quiet">Sheet</p><p>A-101</p></div></div>
    <Stamp kind="good" detail="29 December, L. Brandt" className="absolute end-8 bottom-24">Approved</Stamp>
  </div>
) }
export const UseSwap: S = { name: "One button, two states", render: function R() {
  const [on, set] = React.useState(false)
  const [saved, save] = React.useState(true)
  return (
    <Card className="mx-auto flex w-full max-w-md items-center gap-4 p-5">
      <MassingModel massing={towers} label="Towers" className="size-20 shrink-0" />
      <div className="min-w-0 flex-1"><h3 className="font-semibold">Towers</h3><p className="text-sm text-quiet">{saved ? "In your list" : "Not in your list"}{on ? ", and you hear about changes" : ""}</p></div>
      <Button size="icon" variant="outline" aria-pressed={saved} aria-label="In my list" onClick={() => save(!saved)}><Swap on={saved}><Plus /><Check /></Swap></Button>
      <Button size="icon" variant="outline" aria-pressed={on} aria-label="Tell me about changes" onClick={() => set(!on)}><Swap on={on}><Bell /><Check /></Swap></Button>
    </Card>
  )
} }
export const UseTicker: S = { name: "A price that follows", render: function R() {
  const [floors, set] = React.useState([4])
  const area = floors[0] * 1560
  return (
    <Card className="mx-auto grid w-full max-w-md gap-5 p-6">
      <div className="grid grid-cols-2 gap-4"><div className="grid gap-1"><span className="text-sm text-quiet">Floor area</span><span className="font-heading text-2xl font-semibold"><Ticker value={area} /> m²</span></div><div className="grid gap-1"><span className="text-sm text-quiet">About</span><span className="font-heading text-2xl font-semibold">€<Ticker value={Math.round(area * 2.92) / 1000} format={(n) => n.toFixed(1)} /> M</span></div></div>
      <div className="grid gap-2"><div className="flex justify-between text-sm"><span className="font-medium">Floors</span><span className="tabular-nums">{floors[0]}</span></div><Slider label="Floors" value={floors} onValueChange={set} min={1} max={6} step={1} /></div>
    </Card>
  )
} }
export const UseNotice: S = { name: "Where the problem is", render: () => (
  <Card className="mx-auto grid w-full max-w-lg gap-4 p-5">
    <div className="flex items-center justify-between gap-4"><h3 className="font-heading text-lg font-semibold">Send revision D</h3><Badge variant="outline">14 sheets</Badge></div>
    <Notice kind="warning" title="Two sheets still have open remarks" actions={<Button size="sm" variant="outline">Show them</Button>}>A-201 and A-401. The others are ready.</Notice>
    <div className="flex flex-wrap gap-2"><Button>Send the other 12</Button><Button variant="outline">Wait for them</Button></div>
  </Card>
) }
