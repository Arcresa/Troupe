import * as React from "react"
import { Copy, Search, Sun } from "lucide-react"
import { Accordion, AccordionItem } from "@/components/troupe/accordion"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentAvatarStack } from "@/components/troupe/agent-avatar-stack"
import { AgentCard, AgentPanel } from "@/components/troupe/agent-card"
import { AgentIdentity } from "@/components/troupe/agent-identity"
import { AgentListing } from "@/components/troupe/agent-listing"
import { AgentMessage } from "@/components/troupe/agent-message"
import { AgentScope } from "@/components/troupe/agent-scope"
import { AgentSelect } from "@/components/troupe/agent-select"
import { AgentStateLabel } from "@/components/troupe/agent-state-label"
import { Artwork } from "@/components/troupe/artwork"
import { AspectRatio } from "@/components/troupe/aspect-ratio"
import { Avatar } from "@/components/troupe/avatar"
import { Badge } from "@/components/troupe/badge"
import { Breadcrumb } from "@/components/troupe/breadcrumb"
import { Button } from "@/components/troupe/button"
import { ButtonGroup } from "@/components/troupe/button-group"
import { Calendar } from "@/components/troupe/calendar"
import { LiveActivity } from "@/components/troupe/live-activity"
import { ProgressRing } from "@/components/troupe/progress-ring"
import { StickyNote } from "@/components/troupe/sticky-note"
import { Ticker } from "@/components/troupe/ticker"
import { TideField } from "@/components/troupe/tide-field"
import { TypingIndicator } from "@/components/troupe/typing-indicator"
import { UndoNotice } from "@/components/troupe/undo-notice"
import { Card } from "@/components/troupe/card"
import { Checkbox } from "@/components/troupe/checkbox"
import { CodeInput } from "@/components/troupe/code-input"
import { Combobox } from "@/components/troupe/combobox"
import { Commit } from "@/components/troupe/commit"
import { Confidence } from "@/components/troupe/confidence"
import { ContextMeter } from "@/components/troupe/context-meter"
import { DatePicker } from "@/components/troupe/date-picker"
import { Disclosure, DisclosureContent, DisclosureTrigger } from "@/components/troupe/disclosure"
import { DotCanvas } from "@/components/troupe/dot-canvas"
import { DotLoader } from "@/components/troupe/dot-loader"
import { DotText } from "@/components/troupe/dot-text"
import { DitherField } from "@/components/troupe/dither"
import { Dimension } from "@/components/troupe/dimension"
import { Dial } from "@/components/troupe/dial"
import { Gauge } from "@/components/troupe/gauge"
import { Illustration } from "@/components/troupe/illustration"
import { Pattern } from "@/components/troupe/pattern"
import { Stamp } from "@/components/troupe/stamp"
import { TextReveal } from "@/components/troupe/text-reveal"
import { Field } from "@/components/troupe/field"
import { HoldButton } from "@/components/troupe/hold-button"
import { IconButton } from "@/components/troupe/icon-button"
import { Input } from "@/components/troupe/input"
import { InputGroup, InputGroupInput, InputGroupText } from "@/components/troupe/input-group"
import { Item } from "@/components/troupe/item"
import { Kbd } from "@/components/troupe/kbd"
import { Label } from "@/components/troupe/label"
import { Marker } from "@/components/troupe/marker"
import { Metric } from "@/components/troupe/metric"
import { Notice } from "@/components/troupe/notice"
import { NumberField } from "@/components/troupe/number-field"
import { PackageInfo } from "@/components/troupe/package-info"
import { Pagination } from "@/components/troupe/pagination"
import { PasswordInput } from "@/components/troupe/password-input"
import { Progress } from "@/components/troupe/progress"
import { RadioCard } from "@/components/troupe/radio-card"
import { RadioGroup, RadioItem } from "@/components/troupe/radio-group"
import { Reasoning } from "@/components/troupe/reasoning"
import { Segmented } from "@/components/troupe/segmented"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/troupe/select"
import { SelectionFrame } from "@/components/troupe/selection-frame"
import { Separator } from "@/components/troupe/separator"
import { Shimmer } from "@/components/troupe/shimmer"
import { Skeleton } from "@/components/troupe/skeleton"
import { Slider } from "@/components/troupe/slider"
import { Snippet } from "@/components/troupe/snippet"
import { SourceLink } from "@/components/troupe/source-link"
import { Sparkline } from "@/components/troupe/sparkline"
import { Spinner } from "@/components/troupe/spinner"
import { StateMark } from "@/components/troupe/state-mark"
import { Switch } from "@/components/troupe/switch"
import { TagInput } from "@/components/troupe/tag-input"
import { Terminal } from "@/components/troupe/terminal"
import { ToastCard } from "@/components/troupe/toast-card"
import { Toggle } from "@/components/troupe/toggle"
import { ToolCall } from "@/components/troupe/tool-call"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/troupe/tooltip"
import { UsageMeter } from "@/components/troupe/usage-meter"
import { UserMessage } from "@/components/troupe/user-message"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/troupe/table"
import { cast, nadia, omar, sources, suki, vera } from "../../stories/cast"

/* These run inside the stage's own component, so they may use state. */
/* eslint-disable react-hooks/rules-of-hooks */

const Middle = "grid grid-cols-[minmax(0,1fr)] place-items-center py-6"
/** A plain example of one part alone, for parts whose demos show many of them at once. */
export const BASES: Record<string, () => React.ReactNode> = {
  "sticky-note": () => <div className={Middle}><StickyNote by="Mara" className="w-36">Where do I leave a wet umbrella?</StickyNote></div>,
  "typing-indicator": () => <div className={Middle}><TypingIndicator agents={[vera, omar]} /></div>,
  "undo-notice": () => <div className="mx-auto w-full max-w-md py-6"><UndoNotice title="Sent to 3 consultants" detail="Nobody has opened it yet" seconds={12} onUndo={() => {}} /></div>,
  "progress-ring": () => <div className={Middle}><ProgressRing label="Sheets checked" value={14} max={22} dots={22} size={150} /></div>,
  "live-activity": () => <div className="mx-auto w-full max-w-sm py-6"><LiveActivity size="card" agent={nadia} state="working" title="Nine options for the quay" step="Testing option 6" progress={62} left="about 4 min" /></div>,
  ticker: () => <div className={Middle}><span className="font-heading text-5xl font-medium"><Ticker value={6240} /></span></div>,
  "tide-field": () => <AgentScope agent={omar} className="relative mx-auto h-56 w-full max-w-xl overflow-hidden border border-border"><TideField level={0.7} /></AgentScope>,
  accordion: () => <Accordion type="single" defaultValue="a" collapsible className="mx-auto max-w-lg"><AccordionItem value="a" title="What will this run cost?">Usually under a dollar. You can set a daily limit.</AccordionItem><AccordionItem value="b" title="Can it change my files?">Only after you say yes.</AccordionItem></Accordion>,
  "agent-avatar": () => <div className={Middle}><AgentAvatar agent={nadia} size={132} /></div>,
  "agent-avatar-stack": () => <div className={Middle}><AgentAvatarStack agents={cast} max={4} size={48} /></div>,
  "agent-card": () => <AgentScope agent={nadia} className="mx-auto w-full max-w-sm"><AgentCard><AgentPanel>What the agent says stands on white, in a tray of its own colour.</AgentPanel></AgentCard></AgentScope>,
  "agent-identity": () => <div className={Middle}><AgentIdentity agent={nadia} state="working" activity="Testing 6 of 9" /></div>,
  "agent-listing": () => <div className="mx-auto max-w-sm"><AgentListing agent={suki} about="Runs sun and daylight studies for every hour of the year." skills={["Daylight", "Shadow", "Glare"]} by="Troupe" fact="Used in 214 projects" onAdd={() => {}} /></div>,
  "agent-message": () => <div className="mx-auto max-w-xl"><AgentMessage agent={nadia} state="speaking">Two options fit under the new limit. The courtyard keeps more light.</AgentMessage></div>,
  "agent-scope": () => <div className={Middle}><AgentScope agent={omar} state="thinking" className="grid justify-items-center gap-4 rounded-xl border border-agent-line bg-agent-soft p-6"><AgentAvatar agent={omar} state="thinking" size={96} /><Button variant="agent">Main action</Button></AgentScope></div>,
  "agent-select": () => { const [value, set] = React.useState<string>("vera"); return <div className={Middle}><AgentSelect label="Who should check this" agents={cast} value={value} onValueChange={set} /></div> },
  "agent-state-label": () => <AgentScope agent={nadia} className={Middle}><AgentStateLabel state="working" /></AgentScope>,
  "aspect-ratio": () => <div className="mx-auto max-w-sm"><AspectRatio ratio={1.5} className="grid place-items-center border border-border bg-muted text-sm text-quiet">Any picture</AspectRatio></div>,
  avatar: () => <div className={Middle}><Avatar name="Lena Fischer" size={64} /></div>,
  badge: () => <div className={Middle}><Badge variant="success">Worked</Badge></div>,
  breadcrumb: () => <div className={Middle}><Breadcrumb items={[{ label: "Projects", href: "#components-breadcrumb" }, { label: "Drawings", href: "#components-breadcrumb" }, { label: "Ground floor" }]} /></div>,
  button: () => <div className={Middle}><Button>Save changes</Button></div>,
  "button-group": () => <div className={Middle}><ButtonGroup label="Zoom"><Button variant="outline">Closer</Button><Button variant="outline">Fit</Button><Button variant="outline">Further</Button></ButtonGroup></div>,
  calendar: () => { const [day, set] = React.useState<string | null>("2026-01-15"); return <div className={Middle}><Calendar value={day} onValueChange={set} label="Due" /></div> },
  card: () => <Card className="mx-auto grid w-full max-w-sm gap-1.5 p-5"><h3 className="font-semibold">Ground floor</h3><p className="text-sm text-quiet">A surface with an edge, for things that belong together.</p></Card>,
  checkbox: () => <div className={Middle}><Label className="flex items-center gap-2.5"><Checkbox defaultChecked />Include the roof</Label></div>,
  "code-input": () => { const [value, set] = React.useState("2"); return <div className={Middle}><CodeInput label="Code from your email" value={value} onValueChange={set} /></div> },
  combobox: () => { const [value, set] = React.useState<string | null>("oak"); return <div className="mx-auto w-64 py-6"><Combobox label="Material" placeholder="Choose a material" items={[{ value: "oak", label: "Oak" }, { value: "brick", label: "Brick" }, { value: "steel", label: "Steel" }]} value={value} onValueChange={set} /></div> },
  commit: () => <div className="mx-auto max-w-xl"><Commit hash="9f2c1ab74de0" message="Round the corners of the lift core" author="Ida" when="2 hours ago" files={[{ path: "plans/ground.ts", added: 12, removed: 4 }, { path: "plans/lift.ts", added: 38, kind: "added" }]} /></div>,
  confidence: () => <div className={Middle}><Confidence level="likely" check="Measured from the drawing, not on site." /></div>,
  "context-meter": () => <div className={Middle}><ContextMeter used={148000} limit={200000} parts={[{ label: "Messages", tokens: 96000 }, { label: "Files", tokens: 52000 }]} /></div>,
  "date-picker": () => { const [day, set] = React.useState<string | null>("2026-01-15"); return <div className="mx-auto w-64 py-6"><DatePicker label="Due" value={day} onValueChange={set} /></div> },
  disclosure: () => <Disclosure defaultOpen className="mx-auto max-w-md"><DisclosureTrigger>What it looked at</DisclosureTrigger><DisclosureContent>Three drawings, one rule book and your brief.</DisclosureContent></Disclosure>,
  dither: () => <AgentScope agent={omar} className="relative mx-auto h-64 w-full max-w-xl overflow-hidden border border-border"><DitherField from="bottom" strength={0.8} className="text-agent" /></AgentScope>,
  field: () => <div className="mx-auto max-w-sm"><Field label="Name" hint="People will use it to call the agent.">{(control) => <Input {...control} defaultValue="Nadia" />}</Field></div>,
  "hold-button": () => <div className={Middle}><HoldButton onHold={() => {}}>Hold to delete</HoldButton></div>,
  "icon-button": () => <div className={Middle}><IconButton label="Copy the link" variant="outline"><Copy /></IconButton></div>,
  input: () => <div className="mx-auto w-full max-w-sm py-6"><Input aria-label="Email" type="email" placeholder="you@studio.example" /></div>,
  "input-group": () => <div className="mx-auto w-full max-w-sm py-6"><InputGroup><InputGroupText aria-hidden><Search /></InputGroupText><InputGroupInput aria-label="Find a sheet" placeholder="Find a sheet" /><Kbd>⌘K</Kbd></InputGroup></div>,
  item: () => <div className="mx-auto max-w-sm"><Item variant="outline" title="Ground floor" description="A-101, changed today" actions={<Button size="sm" variant="outline">Open</Button>} /></div>,
  kbd: () => <div className={Middle}><Kbd>Ctrl K</Kbd></div>,
  label: () => <div className="mx-auto grid w-full max-w-sm gap-1.5 py-6"><Label htmlFor="play-name">Project name</Label><Input id="play-name" /></div>,
  marker: () => <div className="mx-auto w-full max-w-md py-6"><Marker>Yesterday, 16:20</Marker></div>,
  metric: () => <div className="mx-auto w-56"><Metric label="Runs this week" value="1,204" change={{ text: "12% more", direction: "up", good: true }} /></div>,
  notice: () => <div className="mx-auto max-w-lg"><Notice kind="warning" title="Two walls are closer than 0.9 m" actions={<Button size="sm" variant="outline">Show them</Button>}>A door won't open fully there.</Notice></div>,
  "number-field": () => { const [value, set] = React.useState<number | null>(14.6); return <div className="mx-auto w-52 py-6"><NumberField label="Height" value={value} onValueChange={set} min={0} max={30} step={0.1} unit="m" /></div> },
  "package-info": () => <div className="mx-auto max-w-xl"><PackageInfo name="three" from="0.171.0" to="0.180.0" change="updated" description="Draws 3D in the browser." facts={["MIT", "1.2 MB"]} /></div>,
  pagination: () => { const [page, set] = React.useState(4); return <div className={Middle}><Pagination label="Pages of drawings" page={page} pages={12} onPageChange={set} /></div> },
  "password-input": () => <div className="mx-auto w-full max-w-sm py-6"><PasswordInput aria-label="Password" placeholder="At least 12 signs" /></div>,
  progress: () => <div className="mx-auto w-full max-w-sm py-6"><Progress label="Uploading" value={62} /></div>,
  "radio-card": () => <RadioGroup defaultValue="day" aria-label="How often" className="mx-auto w-full max-w-sm"><RadioCard value="day" label="Every day" description="A short summary at 8:00" /><RadioCard value="need" label="Only when it needs me" /></RadioGroup>,
  "radio-group": () => <RadioGroup defaultValue="m" aria-label="Units" className="mx-auto w-fit py-4"><Label className="flex items-center gap-2.5"><RadioItem value="m" />Metres</Label><Label className="flex items-center gap-2.5"><RadioItem value="ft" />Feet</Label></RadioGroup>,
  reasoning: () => <AgentScope agent={vera} className="mx-auto max-w-lg"><Reasoning defaultOpen seconds={12}>{"The stair is 1.1 m wide.\nThe rule asks for 1.2 m on this floor.\nMoving the wall by 0.1 m is enough."}</Reasoning></AgentScope>,
  segmented: () => { const [value, set] = React.useState("plan"); return <div className={Middle}><Segmented label="View" value={value} onValueChange={set} options={[{ value: "plan", label: "Plan" }, { value: "section", label: "Section" }, { value: "model", label: "Model" }]} /></div> },
  select: () => <div className={Middle}><Select defaultValue="m"><SelectTrigger aria-label="Units" className="w-52"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="m">Metres</SelectItem><SelectItem value="mm" description="For details">Millimetres</SelectItem><SelectItem value="ft">Feet and inches</SelectItem></SelectContent></Select></div>,
  "selection-frame": () => <AgentScope agent={nadia} className={Middle}><SelectionFrame label="Nadia" note="96 px" className="m-8"><AgentAvatar agent={nadia} size={96} frame="none" decorative /></SelectionFrame></AgentScope>,
  separator: () => <div className="mx-auto flex h-28 w-full max-w-sm items-center justify-center"><Separator /></div>,
  shimmer: () => <div className={Middle}><Shimmer>Looking through 14 drawings</Shimmer></div>,
  skeleton: () => <div className="mx-auto grid w-full max-w-sm gap-3"><Skeleton className="h-32" /><Skeleton className="h-4 w-2/3" /><Skeleton className="h-4 w-1/2" /></div>,
  slider: () => { const [value, set] = React.useState([40]); return <div className="mx-auto w-full max-w-sm py-10"><Slider label="Opacity" value={value} onValueChange={set} max={100} step={5} formatValue={(v) => `${v}%`} /></div> },
  snippet: () => <div className="mx-auto max-w-lg py-4"><Snippet command="npx shadcn@latest add Arcresa/Troupe/button" /></div>,
  "source-link": () => <div className={Middle}><SourceLink source={sources[0]} /></div>,
  sparkline: () => <div className={Middle}><Sparkline label="Runs a day, rising" values={[3, 5, 4, 8, 7, 11, 13, 12, 17]} width={240} height={56} /></div>,
  spinner: () => <div className={Middle}><Spinner size={48} /></div>,
  "state-mark": () => <AgentScope agent={nadia} className={Middle}><StateMark state="working" size={48} /></AgentScope>,
  switch: () => <div className={Middle}><Label className="flex items-center gap-2.5"><Switch defaultChecked />Tell me when it is done</Label></div>,
  table: () => <Table label="Rooms" className="mx-auto max-w-lg"><TableHead><TableRow><TableHeader>Room</TableHeader><TableHeader numeric>Area, m²</TableHeader></TableRow></TableHead><TableBody><TableRow><TableHeader scope="row">Reading hall</TableHeader><TableCell numeric>1,200</TableCell></TableRow><TableRow><TableHeader scope="row">Café</TableHeader><TableCell numeric>180</TableCell></TableRow></TableBody></Table>,
  "tag-input": () => { const [value, set] = React.useState(["daylight", "shadow"]); return <div className="mx-auto w-full max-w-sm py-6"><TagInput aria-label="Skills" noun="skill" placeholder="Add a skill" value={value} onValueChange={set} /></div> },
  terminal: () => <div className="mx-auto max-w-xl"><Terminal command="npm test" output={"24 passed\n0 failed"} exitCode={0} /></div>,
  "toast-card": () => <div className={Middle}><ToastCard kind="done" title="Sent to 3 people" detail="They will hear back by Thursday." action={{ label: "Undo", onClick: () => {} }} onClose={() => {}} /></div>,
  toggle: () => <div className={Middle}><Toggle defaultPressed><Sun />Shadows</Toggle></div>,
  "tool-call": () => <AgentScope agent={nadia} className="mx-auto max-w-lg"><ToolCall title="Reading the drawings" state="input-available" detail="14 sheets" input={{ folder: "plans", since: "Monday" }} /></AgentScope>,
  tooltip: () => <div className="grid place-items-center py-14"><Tooltip defaultOpen><TooltipTrigger asChild><Button variant="outline">Point at me</Button></TooltipTrigger><TooltipContent shortcut="S">Saves a copy</TooltipContent></Tooltip></div>,
  "usage-meter": () => <div className="mx-auto max-w-lg"><UsageMeter label="Spent in January" limit={60} parts={[{ agent: cast[0], amount: 18 }, { agent: cast[4], amount: 11 }, { agent: cast[5], amount: 6 }]} expected={52} resets="Starts again on 1 February" /></div>,
  "user-message": () => <div className="mx-auto max-w-xl"><UserMessage>Which option keeps the most light?</UserMessage></div>,
  illustration: () => <AgentScope agent={nadia} className={Middle}><Illustration name="search" size={280} /></AgentScope>,
  artwork: () => <div className="mx-auto w-full max-w-lg"><Artwork kind="sun" seed="Harbour" tone="signal" cells={200} /></div>,
  pattern: () => <div className="relative h-72 border border-border"><Pattern name="scales" className="text-foreground/45" /></div>,
  "dot-loader": () => <AgentScope agent={nadia} className={Middle}><DotLoader name="spiral" size={72} className="text-agent-ink" /></AgentScope>,
  "dot-text": () => <AgentScope agent={nadia} className={Middle}><div className="max-w-full bg-[#0e0e0d] p-6 text-(--tone-tile)"><DotText rows={18} dot={5} board>Ready for you</DotText></div></AgentScope>,
  dimension: () => <div className={Middle}><Dimension width="96 px" height="96 px"><AgentAvatar agent={nadia} size={96} /></Dimension></div>,
  stamp: () => <div className={Middle}><Stamp kind="good" detail="29 December, L. Brandt">Approved</Stamp></div>,
  dial: () => { const [value, set] = React.useState(40); return <AgentScope agent={nadia} className={Middle}><Dial label="Freedom" value={value} onValueChange={set} size={160} /></AgentScope> },
  gauge: () => <AgentScope agent={nadia} className={Middle}><Gauge label="Height of the roof" value={14.2} max={18} close={14} over={15} size={280} /></AgentScope>,
  "text-reveal": () => <h3 className="mx-auto max-w-xl py-6 font-heading text-3xl leading-tight font-semibold"><TextReveal how="words">The courtyard keeps the whole brief, and stays under the new limit.</TextReveal></h3>,
  "dot-canvas": () => {
    // Two waves that cross. Each cell asks how high the water is, and the dots do the rest.
    const draw = React.useCallback((time: number) => {
      const [cells, rows] = [160, 90]
      const levels = new Uint8Array(cells * rows)
      for (let y = 0; y < rows; y++) for (let x = 0; x < cells; x++) {
        const high = Math.sin(x / 11 + time) + Math.sin(y / 7 + x / 23 - time * 0.7)
        const grain = ((x * 5 + y * 3) % 8) / 8
        levels[y * cells + x] = high > 1.7 ? 4 : Math.max(0, Math.min(3, Math.floor(high * 1.3 + 1 + grain)))
      }
      return { cells, levels }
    }, [])
    return <AgentScope agent={nadia} className="mx-auto w-full max-w-lg"><DotCanvas draw={draw} of="waves" live className="bg-[#0e0e0d]" label="Two waves that cross" /></AgentScope>
  },
}
