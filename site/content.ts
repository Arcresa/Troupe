/** Words and examples for each component page. Props, types and dependencies are generated from the source. */
export interface Doc {
  /** Shown on the overview card when the main demo would float over the page. */
  thumb?: string
  /** Story exports to show, as "group/Export". The first one is the main demo. */
  demos: string[]
  code: string
  /** What works by keyboard and what screen readers get. */
  access: string[]
  /** What moves, and what the movement says. */
  motion?: string[]
  /** Props that come from class variants, which the generator can't see. */
  extra?: { name: string; type: string; default?: string; description: string }[]
}
import { APPS } from "./content-apps"
import { WAYS } from "./content-ways"
import { ART } from "./content-art"
import { LIFE } from "./content-life"
import { MORE } from "./content-more"
import { USED } from "./uses"

const at = (file: string) => `@/components/troupe/${file}`

export const DOCS: Record<string, Doc> = {
  ...MORE,
  ...LIFE,
  ...ART,
  ...APPS, ...WAYS,
  "agent-avatar": {
    demos: ["parts/Portrait", "identity/AllStates", "identity/Styles", "identity/Tones", "voice/FollowsVoice"],
    code: `import { AgentAvatar } from "${at("agent-avatar")}"\n\n<AgentAvatar agent={{ id: "nadia", name: "Nadia" }} state="thinking" size={48} />\n\n// The form follows a real voice, from 0 to 1\n<AgentAvatar agent={agent} state="speaking" level={loudness} />`,
    access: ["Reads as one image with the agent's name and state, such as “Nadia is thinking”.", "Set decorative when the name is written beside it, so it is not read twice."],
    motion: ["Thinking turns the form, working builds it up storey by storey, speaking moves it with the voice.", "A new state dissolves in dot by dot. A new form comes through a mosaic.", "Resting agents hold still, and each picture is drawn once and kept, which keeps long lists light."],
  },
  "avatar-studio": {
    demos: ["identity/Studio"],
    code: `import { AvatarStudio } from "${at("avatar-studio")}"\n\n// onChange gives you one short code. Save it with the agent.\n<AvatarStudio name="Nadia" defaultValue={agent.avatar} onChange={(code) => save(code)} />`,
    access: ["Style, colour and state are radio groups: one tab stop each, arrow keys to choose.", "Every shuffle is described in words: “New form. Vaults, cobalt, plan circle…”"],
    motion: ["The form turns under the pointer, like a model on a turntable.", "Each changed part rolls to its new name."],
  },
  "selection-frame": {
    demos: ["studio/Frame"],
    code: `import { SelectionFrame } from "${at("selection-frame")}"\n\n<SelectionFrame label="Wing B" note="14.6 m">…</SelectionFrame>\n<SelectionFrame live label="Working here">…</SelectionFrame>`,
    access: ["Label and note are plain text, read with the content.", "In high-contrast mode the frame becomes a system outline."],
    motion: ["Still when something is chosen, marching in steps while work goes on inside."],
  },
  dither: {
    demos: ["studio/Dots"],
    code: `import { DitherField } from "${at("dither")}"\n\n<div className="relative text-agent">\n  <DitherField from="corners" live />\n</div>`,
    access: ["Decoration only: hidden from screen readers and from high-contrast mode.", "Keep text off the dots, or give it a plain background."],
    motion: ["With live set, the edge of the field drifts about six times a second."],
  },
  "massing-model": {
    demos: ["studio/Turntable", "studio/BuiltUp"],
    code: `import { MassingModel } from "${at("massing-model")}"\n\n// Your own building: how tall it is at each point, from -1 to 1\nconst tower = (x, y) => (Math.abs(x) < 0.4 && Math.abs(y) < 0.4 ? 0.9 : 0)\n\n<MassingModel massing={tower} label="A square tower" hour={16} />\n<MassingModel massing={tower} label="Building up" standing={progress} />`,
    access: ["Reads as one image with the label you give it."],
    motion: ["Turns in steps of four degrees. Another building comes in through a mosaic."],
  },
  "design-options": {
    demos: ["studio/Options"],
    code: `import { DesignOptions } from "${at("design-options")}"\n\n<DesignOptions\n  label="Massing options"\n  value={choice}\n  onValueChange={setChoice}\n  options={[{\n    value: "court",\n    name: "Courtyard",\n    massing: court,\n    recommended: true,\n    facts: [{ label: "Height", value: "14.6 m", meets: true }],\n  }]}\n/>`,
    access: ["A radio group with one tab stop. Arrow keys move and choose.", "Whether a value meets the brief is written out, not only shown by a mark."],
  },
  "drawing-review": {
    demos: ["studio/Review"],
    code: `import { DrawingReview } from "${at("drawing-review")}"\n\n<DrawingReview\n  sheet="A-101 Ground floor"\n  drawing={<img src={sheet} alt="Ground floor plan" />}\n  redlines={[{ id: "r1", at: [8, 58, 13, 21], title: "Stair 2 is 1.1 m wide", note, decision }]}\n  onDecide={decide}\n/>`,
    access: ["Every frame on the sheet is a button named after its remark, and the same remarks are an ordered list beside it.", "Accepting, dismissing and reopening are announced, and focus stays on the remark."],
  },
  "agent-scope": {
    demos: ["identity/Scope"],
    code: `import { AgentCard, AgentPanel } from "${at("agent-card")}"\nimport { AgentScope } from "${at("agent-scope")}"\n\n<AgentScope agent={nadia} state="working">\n  <AgentCard>\n    <p className="px-4 py-2 text-agent-ink">In Nadia's colour</p>\n    <AgentPanel>Worth reading closely</AgentPanel>\n  </AgentCard>\n</AgentScope>`,
    access: ["Adds no roles of its own. It only passes colour, name and state down.", "Text colours keep at least 4.5:1 in light and dark, for any brand colour."],
  },
  "agent-identity": {
    demos: ["identity/Identity"],
    code: `import { AgentIdentity } from "${at("agent-identity")}"\n\n<AgentIdentity agent={nadia} state="working" activity="Testing 6 of 9" />`,
    access: ["Name, purpose and state are read in that order, once."],
  },
  "agent-picker": {
    demos: ["identity/Picker"],
    code: `import { AgentPicker } from "${at("agent-picker")}"\n\n<AgentPicker label="Choose an agent" agents={agents} value={id} onValueChange={setId} />`,
    access: ["A radio group with one tab stop. Arrow keys move and choose.", "Agents that are off can't be chosen, and are announced as unavailable."],
    
  },
  "motion-toggle": {
    demos: ["identity/PauseMotion"],
    code: `import { MotionToggle } from "${at("motion-toggle")}"\n\n<MotionToggle />`,
    access: ["Gives people a visible way to stop motion, as WCAG 2.2.2 asks for anything longer than five seconds.", "Remembers the choice in the browser."],
  },
  conversation: {
    demos: ["conversation/ScrollingHistory"],
    code: `import { Conversation } from "${at("conversation")}"\n\n<Conversation agentName="Nadia" status={status}>\n  {messages.map((m) => <AgentMessage key={m.id} agent={nadia}>…</AgentMessage>)}\n</Conversation>`,
    access: ["A log with live reading turned off, so a streaming reply is not read in fragments.", "With status set, it announces that a message was sent, that a reply is ready, or that it failed.", "Focus the history and scroll it with the arrow keys."],
    motion: ["Follows new text while you are at the end. Scroll up and it waits.", "New messages resolve out of dots. The ones already there stay still."],
  },
  "message-parts": {
    demos: ["conversation/FromAiSdk"],
    code: `import { MessageParts } from "${at("message-parts")}"\n\n<MessageParts\n  parts={message.parts}\n  tools={{\n    testMassing: {\n      title: (p) => (p.state === "output-available" ? "Tested 9 options" : "Testing options"),\n    },\n  }}\n  onApproval={addToolApprovalResponse}\n/>`,
    access: ["Uses the kit's own components, so each part keeps its own behaviour.", "Parts it does not know are skipped."],
  },
  response: {
    demos: ["conversation/Streaming", "conversation/Markdown"],
    code: `import { Response } from "${at("response")}"\n\n<Response streaming={status === "streaming"}>{markdown}</Response>`,
    access: ["Headings start at level four, below the message's own heading.", "Tables and code scroll by keyboard. Links say that they open a new tab."],
    motion: ["Each new word fades in once. Words already on screen never move."],
  },
  composer: {
    demos: ["conversation/MessageBox"],
    code: `import { Composer } from "${at("composer")}"\n\n<Composer\n  agentName="Nadia"\n  status={status}\n  attachments\n  onSubmit={({ text, files }) => send(text, files)}\n  onStop={stop}\n/>`,
    access: ["Enter sends and Shift+Enter starts a new line. Enter that confirms a word in Japanese, Chinese or Korean does not send.", "After sending or stopping, focus stays in the box.", "Files can be added by button, paste or drop, and each change is announced."],
    motion: ["While the agent is busy, the box is framed by a marching line.", "Send becomes Stop in the same place."],
  },
  notice: {
    demos: ["conversation/Notices"],
    code: `import { Notice } from "${at("notice")}"\n\n<Notice kind="error" title="Suki can't open the weather file" actions={<Button size="sm">Sign in again</Button>}>\n  Sign in once and she will carry on where she stopped.\n</Notice>`,
    access: ["The kind is written out for screen readers: “Problem: …”"],
  },
  approval: {
    demos: ["decisions/ApprovalRequest", "decisions/PermanentAction", "decisions/AfterDeciding"],
    code: `import { Approval } from "${at("approval")}"\n\n<Approval\n  title="Send the new scheme to 3 consultants?"\n  reason="They check structure, daylight and fire safety."\n  facts={[{ label: "To", value: "Structure, daylight, fire safety" }]}\n  approveLabel="Send 3 emails"\n  decision={decision}\n  onDecide={setDecision}\n/>`,
    access: ["Announced once when it appears. It never takes focus, because someone may be mid-sentence elsewhere.", "After a decision, focus moves to the receipt that takes its place.", "Permanent actions open a second dialog that starts on the safe choice."],
    motion: ["A white selection frame blinks round the form until you decide.", "The tick on the receipt is drawn."],
  },
  question: {
    demos: ["decisions/ClarifyingQuestion", "decisions/ChooseSeveral"],
    code: `import { Question } from "${at("question")}"\n\n<Question\n  question="What matters most?"\n  options={[{ value: "area", label: "Floor area" }, { value: "light", label: "Daylight" }]}\n  other\n  answer={answer}\n  onAnswer={setAnswer}\n/>`,
    access: ["A form named by its question. Radio buttons for one answer, checkboxes for several.", "Announced once when it appears."],
  },
  reasoning: {
    demos: ["work/Thinking"],
    code: `import { Reasoning } from "${at("reasoning")}"\n\n<Reasoning streaming={isThinking} seconds={8}>{thoughts}</Reasoning>`,
    access: ["A button that reports whether it is open. The rolling line is hidden from screen readers."],
    motion: ["The newest line rolls in while it streams, so the wait has a shape."],
  },
  "tool-call": {
    demos: ["work/ToolCalls"],
    code: `import { ToolCall } from "${at("tool-call")}"\n\n<ToolCall\n  title="Compared 9 options"\n  state="output-available"\n  detail="2.1 sec"\n  tool="compareOptions"\n  input={{ by: ["area", "height"] }}\n  output={{ best: "Courtyard" }}\n/>`,
    access: ["The state is part of the button's name: “Compared 9 options, finished”.", "Failed calls start open, with the problem and a way to try again.", "A call with nothing to show is not a button: no arrow, and Tab goes past it."],
    motion: ["A frame marches round it while the tool runs, and goes when it is done.", "The mark changes from squares to a drawn tick."],
  },
  plan: {
    demos: ["work/PlanInProgress", "work/EditablePlan"],
    code: `import { Plan } from "${at("plan")}"\n\n<Plan title="Redesign under 15 metres" steps={steps} />\n\n// Let people change it before it starts\n<Plan title="Here is what I'll do" steps={steps} onStepsChange={setSteps} />`,
    access: ["An ordered list. The step in progress is marked as current.", "Steps move with buttons, so no dragging is needed. Each move is announced."],
    motion: ["Moved steps glide to their new place.", "The count rolls when a step is done."],
  },
  team: {
    demos: ["work/Agents"],
    code: `import { Team } from "${at("team")}"\n\n<Team members={[{ agent: ida, state: "working", task: "Redraw the sections", progress: 62 }]} />`,
    access: ["Each agent's progress has its own name.", "Each row opens to what that agent did."],
  },
  sources: {
    demos: ["evidence/Citations"],
    code: `import { Sources } from "${at("sources")}"\n\n<Sources sources={sources} />`,
    access: ["A numbered list behind one button.", "Links say that they open in a new tab."],
  },
  "code-block": {
    demos: ["evidence/Code"],
    code: `import { CodeBlock } from "${at("code-block")}"\n\n<CodeBlock title="city.ts" code={code} />\n\n// Bring your own highlighter\n<CodeBlock title="city.ts" code={code}>{highlighted}</CodeBlock>`,
    access: ["The code scrolls by keyboard and is named by its title.", "Always runs left to right, also on right-to-left pages."],
    motion: ["Copy turns into a tick for two seconds."],
  },
  artifact: {
    demos: ["evidence/Artifact"],
    code: `import { ArtifactPanel } from "${at("artifact")}"\n\n<ArtifactPanel\n  title="Massing comparison"\n  views={[{ value: "doc", label: "Document", content: <Response>{text}</Response> }]}\n  versions={versions}\n  version={version}\n  onVersionChange={setVersion}\n/>`,
    access: ["A section named by its title. Views are tabs with arrow-key support."],
  },
  "activity-log": {
    demos: ["evidence/ActivityRecord"],
    code: `import { ActivityLog } from "${at("activity-log")}"\n\n<ActivityLog\n  entries={[{ id: "1", time: "14:32", agent: ida, action: "lowered the roof line on A-301", by: "rule", result: "ok", undo }]}\n/>`,
    access: ["A real table with column headings, inside a region that scrolls by keyboard.", "Each undo button names what it undoes."],
  },
  "agent-chat": {
    demos: ["blocks/Chat"],
    code: `import { useChat } from "@ai-sdk/react"\nimport { AgentChat } from "${at("agent-chat")}"\n\nconst { messages, status, sendMessage, stop, addToolApprovalResponse } = useChat()\n\n<AgentChat\n  agent={nadia}\n  messages={messages}\n  status={status}\n  onSend={({ text }) => sendMessage({ text })}\n  onStop={stop}\n  onApproval={addToolApprovalResponse}\n/>`,
    access: ["Everything from Conversation, Composer and Approval, already wired together."],
  },
  "agent-workspace": {
    demos: ["blocks/Workspace"],
    code: `import { AgentWorkspace } from "${at("agent-workspace")}"\n\n<AgentWorkspace\n  brand="Halden"\n  agents={agents}\n  agentId={id}\n  onAgentChange={setId}\n  threads={threads}\n  onThreadChange={open}\n  onNewThread={create}\n  panels={[{ value: "plan", label: "Plan", content: <Plan steps={steps} /> }]}\n>\n  <AgentChat … />\n</AgentWorkspace>`,
    access: ["Navigation, main content and details are separate landmarks.", "On small screens the sides become dialogs that return focus when closed."],
    motion: ["Sheets slide from the side they belong to, in either writing direction."],
  },
  "mission-control": {
    demos: ["blocks/Fleet"],
    code: `import { FleetSummary } from "${at("fleet-summary")}"\nimport { MissionControl } from "${at("mission-control")}"\n\n<MissionControl fleet={fleet} onOpen={open} actions={<FleetSummary fleet={fleet} />} />`,
    access: ["Agents are grouped under headings, with the ones that need you first.", "One button per card, named after the agent."],
    
  },
  "approval-inbox": {
    demos: ["blocks/Inbox"],
    code: `import { ApprovalInbox } from "${at("approval-inbox")}"\n\n<ApprovalInbox items={waiting} onDecide={(id, decision) => decide(id, decision)} />`,
    access: ["A list under one heading that says how many decisions are holding up work."],
    motion: ["When one is decided, the rest glide up."],
  },
  "agent-builder": {
    demos: ["blocks/Builder"],
    code: `import { AgentBuilder } from "${at("agent-builder")}"\n\n<AgentBuilder\n  defaultValue={{ id: "new", name: "", instructions: "", autonomy: "ask-changes", tools }}\n  onSave={(agent) => create(agent)}\n/>`,
    access: ["If something is missing, focus moves to the first field that needs it.", "Every hint and error is tied to its field."],
  },
  "coding-workbench": {
    demos: ["blocks/Coding"],
    code: `import { CodingWorkbench } from "${at("coding-workbench")}"\n\n<CodingWorkbench agent={ida} files={files} changes={changes} runs={runs} onDecide={(file, choice) => apply(file, choice)} />`,
    access: ["Choosing a file brings its change into view.", "Keeping or undoing a change is announced."],
  },
  "voice-call": {
    demos: ["blocks/Voice"],
    code: `import { VoiceCall } from "${at("voice-call")}"\n\n<VoiceCall\n  agent={omar}\n  state="speaking"\n  levels={samples}\n  caption={{ who: "Omar", text }}\n  controls={{ muted, onMutedChange, captions, onCaptionsChange, onEnd }}\n/>`,
    access: ["Captions show what is being said, so a call works without sound.", "If the microphone is off while the agent listens, it says so."],
    motion: ["The form follows the last loudness sample."],
  },
  "support-widget": {
    demos: ["blocks/Support"],
    thumb: "blocks/Chat",
    code: `import { SupportWidget } from "${at("support-widget")}"\n\n<SupportWidget {...chat} agent={omar} footer={<a href="mailto:help@example.com">Write to a person</a>} />`,
    access: ["The page behind stays usable while it is open.", "Opening it puts the cursor in the message box. Escape closes it and returns focus."],
    motion: ["Resolves out of dots at the corner it was opened from."],
  },
  button: {
    demos: ["primitives/Buttons", "single/Loading"],
    code: `import { Button } from "${at("button")}"\n\n<Button>Save</Button>\n<Button variant="agent">Send 3 emails</Button>`,
    access: ["A visible outline on keyboard focus, also in high-contrast mode."],
    motion: ["Gives a little under the finger: 3% smaller for 130 ms."],
    extra: [
      { name: "variant", type: '"primary" | "agent" | "secondary" | "outline" | "ghost" | "destructive" | "link"', default: '"primary"', description: "agent takes the colour of the agent in scope. Use it for that agent's main action only." },
      { name: "size", type: '"sm" | "md" | "lg" | "icon" | "icon-sm" | "icon-xs"', default: '"md"', description: "" },
    ],
  },
  "icon-button": { demos: ["parts/IconButtons"], code: `import { IconButton } from "${at("icon-button")}"\n\n<IconButton label="Copy" onClick={copy}><Copy /></IconButton>`, access: ["The label is required. It names the button and shows as its tooltip."] },
  badge: { demos: ["parts/BadgesInPlace"], code: `import { Badge } from "${at("badge")}"\n\n<Badge variant="success">Worked</Badge>`, access: ["Colour never carries the meaning alone. Write the word."], extra: [{ name: "variant", type: '"neutral" | "outline" | "agent" | "success" | "warning" | "destructive"', default: '"neutral"', description: "" }] },
  field: { demos: ["single/FieldStates"], code: `import { Field } from "${at("field")}"\nimport { Input } from "${at("input")}"\n\n<Field label="Email" error={error}>\n  {(control) => <Input {...control} type="email" />}\n</Field>`, access: ["Label, hint and error are tied to the control for you.", "Text is 16 pixels on phones, so iOS does not zoom in."] },
  slider: { demos: ["parts/Sliders", "parts/SunSlider"], code: `import { Slider } from "${at("slider")}"\n\n<Slider label="Spending limit" defaultValue={[20]} max={100} formatValue={(v) => \`$\${v} per day\`} />`, access: ["Arrow keys, Page Up, Page Down, Home and End.", "formatValue turns the number into words for screen readers."] },
  select: { demos: ["parts/SelectLooks"], code: `import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "${at("select")}"\n\n<Select defaultValue="m">\n  <SelectTrigger aria-label="Units"><SelectValue /></SelectTrigger>\n  <SelectContent>\n    <SelectItem value="m">Metres</SelectItem>\n  </SelectContent>\n</Select>`, access: ["Type a letter to jump to an option. Arrow keys move and Escape closes."], motion: ["Resolves out of dots, and the arrow turns."] },
  tabs: { demos: ["parts/TabbedModel", "parts/ManyTabs"], code: `import { Tabs, TabsList, TabsTrigger, TabsContent } from "${at("tabs")}"\n\n<Tabs defaultValue="plan">\n  <TabsList><TabsTrigger value="plan">Plan</TabsTrigger></TabsList>\n  <TabsContent value="plan">…</TabsContent>\n</Tabs>`, access: ["One tab stop. Arrow keys switch tabs, following the writing direction."], motion: ["The underline slides to the chosen tab."] },
  "scroll-area": {
    demos: ["parts/ScrollAreas", "parts/QuietBars"],
    code: `import { ScrollArea } from "${at("scroll-area")}"\n\n<ScrollArea label="Every sheet" className="h-72">…</ScrollArea>\n\n// Sideways, or both ways\n<ScrollArea label="Nine tests" orientation="horizontal">…</ScrollArea>\n<ScrollArea label="Ground floor" orientation="both" className="h-96">…</ScrollArea>`,
    access: ["Scrolls the browser's own way, so wheel, touch, arrow keys, Page Down and Home all work.", "Can be reached with the Tab key while there is something to scroll, and says its label.", "The bar is easy to take hold of: at least 24 pixels wide to the finger.", "In high-contrast mode the bar takes the system's colours."],
    motion: ["The dots at an edge come and go with what is hidden there. Nothing else moves by itself."],
  },
  "portal-scope": {
    demos: ["parts/FullScreen"],
    code: `import { PortalScope } from "${at("portal-scope")}"\n\n// In full screen, a browser shows this element and nothing outside it\n<PortalScope ref={stage}>\n  <SheetViewer … />\n</PortalScope>`,
    access: ["Changes only where floating parts are placed. Focus, Escape and reading order stay the same."],
  },
  "drafting-table": {
    demos: ["parts/Table"],
    code: `import { DraftingTable } from "${at("drafting-table")}"\n\nconst boards = [\n  { id: "plan", title: "Ground floor", x: 0, y: 0, width: 760, height: 540, content: <Plan /> },\n  { id: "model", title: "Courtyard", x: 860, y: 0, width: 380, height: 330, content: <Model /> },\n]\n\n// Change value and the view flies there\n<DraftingTable label="Harbour Library" boards={boards} width={1240} height={560} value={at} onValueChange={setAt} />`,
    access: ["Moves by real scrolling: arrow keys, Page Down, touch and scroll bars all work.", "The Tab key goes from board to board and the view follows. Plus, minus and 0 zoom while the surface has focus.", "Every board is a named region with a heading, so screen readers can jump between them.", "On narrow screens the boards stand under each other, and nothing has to be zoomed."],
    motion: ["A flight to another board rises first, so that people see where they are going. With reduced motion the view changes at once.", "A touch or a turn of the wheel stops a flight."],
  },
  tooltip: {
    demos: ["parts/Notes", "parts/WithPictures", "parts/GoodReasons"],
    code: `import { Tooltip, TooltipTrigger, TooltipContent } from "${at("tooltip")}"\n\n<Tooltip>\n  <TooltipTrigger asChild><Button size="icon" aria-label="Move the sun"><Sun /></Button></TooltipTrigger>\n  <TooltipContent side="top" shortcut="S">Move the sun</TooltipContent>\n</Tooltip>\n\n// With a small picture of what the tool does\n<TooltipContent picture={<SunPicture />} shortcut="S">Move the sun</TooltipContent>`,
    access: ["Opens on hover and on keyboard focus, and closes with Escape.", "Stays while the pointer is on the tooltip itself, so it can be read when zoomed in.", "Never the only place for something people must know: touch screens have no hover."],
    motion: ["Comes out of the dots in four steps, 200 ms, from the end of its leader line."],
  },
  menu: { demos: ["parts/MenuOpen"], code: `import { Menu, MenuTrigger, MenuContent, MenuItem } from "${at("menu")}"\n\n<Menu>\n  <MenuTrigger asChild><Button>More</Button></MenuTrigger>\n  <MenuContent><MenuItem onSelect={rename}>Rename</MenuItem></MenuContent>\n</Menu>`, access: ["Arrow keys move, letters jump, Escape closes and returns focus."] },
  disclosure: { demos: ["parts/Questions"], code: `import { Disclosure, DisclosureTrigger, DisclosureContent } from "${at("disclosure")}"\n\n<Disclosure>\n  <DisclosureTrigger>What will it cost?</DisclosureTrigger>\n  <DisclosureContent>Usually under a dollar.</DisclosureContent>\n</Disclosure>`, access: ["A button that reports whether it is open.", "With `empty`, the row is plain text and not a button."], motion: ["Opens to the height of its content while the arrow turns."] },
  "change-preview": {
    demos: ["agents/BeforeItChanges"],
    code: "import { ChangePreview } from \"@/components/troupe/change-preview\"\n\n<ChangePreview\n  title=\"Change 4 sheets\"\n  changes={[{ id: \"1\", target: \"Sheet A-301, roof line\", before: \"17.6 m\", after: \"14.6 m\" }]}\n  onApply={(ids) => apply(ids)}\n  onDecline={close}\n/>",
    access: ["Each change is a checkbox described by what it changes. Old and new are read as “from” and “to”.", "Changes that can't be undone start unticked, so someone has to choose them."],
  },
  "hand-over": {
    demos: ["agents/PassToAPerson"],
    code: "import { HandOver } from \"@/components/troupe/hand-over\"\n\n<HandOver\n  title=\"This beam needs a licensed engineer\"\n  people={[{ value: \"lena\", name: \"Lena Brandt\", reply: \"Usually answers within two hours\" }]}\n  summary={whatTheAgentKnows}\n  handedTo={who}\n  onHandOver={(to, summary) => pass(to, summary)}\n/>",
    access: ["Announced once when it appears. It never takes focus.", "Afterwards focus moves to the receipt that takes its place."],
  },
  "feedback": {
    demos: ["agents/WhatWentWrong"],
    code: "import { Feedback } from \"@/components/troupe/feedback\"\n\n<Feedback sent={thanks} onSend={({ reasons, text }) => save(reasons, text)} />",
    access: ["A form named by its question. Every field is optional.", "The thank-you takes focus, so nobody is left on a button that is gone."],
  },
  "queue": {
    demos: ["parts/QueueAboveTheBox"],
    code: "import { Queue } from \"@/components/troupe/queue\"\n\n<Queue items={waiting} onItemsChange={setWaiting} onSendNow={interrupt} />\n<Composer allowQueue onSubmit={({ text }) => setWaiting([...waiting, { id, text }])} … />",
    access: ["Each button names its message: “Remove: Then compare the three best by cost”.", "Moving and removing are announced, and focus stays in the list."],
    motion: ["Messages glide to their new place."],
  },
  "attachments": {
    demos: ["single/OnlyFiles"],
    code: "import { Attachments } from \"@/components/troupe/attachments\"\n\n<Attachments files={files} onRemove={remove} onRetry={retry} />",
    access: ["What goes wrong with one file is said beside it.", "Long names lose their middle, so the ending stays readable."],
  },
  "surface": {
    demos: ["agents/DrawnByTheAgent"],
    code: "import { checkSurface, Surface, surfaceCatalog } from \"@/components/troupe/surface\"\n\nconst catalog = { ...surfaceCatalog, options: { needs: { items: \"array\" }, render: ({ props }) => <Options items={props.items} /> } }\n\n// Problems in words the model can act on. Send them back to it.\nconst problems = checkSurface(spec, catalog)\n\n<Surface label=\"Before the next round\" spec={spec} catalog={catalog} onAction={({ name, values }) => reply(name, values)} />",
    access: ["Every entry is one of the kit's own components, so labels, focus and keyboard work the same.", "Unknown pieces, loops and wrong kinds of data show a short note and never break the page.", "Links open only web and mail addresses."],
    motion: ["Pieces that are still arriving are drawn as dots."],
  },
  "results": {
    demos: ["agents/PartialSuccess"],
    code: "import { Results } from \"@/components/troupe/results\"\n\n<Results\n  items={[{ id: \"a\", title: \"Structure: 4 sections sent\", outcome: \"done\" }, { id: \"b\", title: \"Fire safety: not sent\", outcome: \"failed\", detail }]}\n  onRetryFailed={(ids) => run(ids)}\n/>",
    access: ["The outcome is written after every line for screen readers.", "The heading counts what worked and what has to be fixed."],
  },
  "background-runs": {
    demos: ["parts/RunsOpen"],
    code: "import { BackgroundRuns } from \"@/components/troupe/background-runs\"\n\n<BackgroundRuns runs={runs} onOpen={open} onStop={stop} onDismiss={clear} />",
    access: ["Only news that matters is announced: finished, stuck, or waiting for you.", "Each button names its task."],
    motion: ["The line rolls to what is happening now."],
  },
  "run-trace": {
    demos: ["agents/TimeSpent"],
    code: "import { RunTrace } from \"@/components/troupe/run-trace\"\n\n<RunTrace\n  spans={[{ id: \"a\", title: \"Read the city notice\", kind: \"tool\", start: 0, end: 1800 }]}\n/>",
    access: ["An ordered list. The length of each step is written out, and the bars are only a picture of it.", "Steps that wait for a person say so."],
  },
  "schedule": {
    demos: ["agents/Scheduled"],
    code: "import { Schedule } from \"@/components/troupe/schedule\"\n\n<Schedule runs={scheduled} onToggle={(id, on) => save(id, on)} onRunNow={start} />",
    access: ["Each switch names its task.", "The last runs are read as one sentence: “6 runs: 5 worked, 1 did not”."],
  },
  "rationale": {
    demos: ["agents/Why"],
    code: "import { Rationale } from \"@/components/troupe/rationale\"\n\n<Rationale\n  title=\"I chose the courtyard option\"\n  confidence={{ level: \"likely\", check: \"Depends on the soil report\" }}\n  because={[{ from: \"you\", text: \"Daylight counts more than floor area.\" }]}\n/>",
    access: ["Confidence is a word, with a small mark beside it that repeats the word.", "Reasons are a list of pairs: where it comes from, and what it says."],
  },
  "test-results": {
    demos: ["agents/Tests"],
    code: "import { TestResults } from \"@/components/troupe/test-results\"\n\n<TestResults suites={suites} onOpen={(file, line) => openEditor(file, line)} />",
    access: ["Suites with failures start open. The outcome of each test is written out.", "Frames from other packages are folded away behind a button."],
    motion: ["While tests run, a marching frame surrounds them."],
  },
  "agent-memory": {
    demos: ["agents/Remembered"],
    code: "import { AgentMemory } from \"@/components/troupe/agent-memory\"\n\n<AgentMemory items={facts} onItemsChange={save} />",
    access: ["Each button names its fact: “Forget: Send drawings as PDF”.", "After correcting or forgetting, focus goes back to the heading.", "Forgetting everything asks first."],
  },
  "connections": {
    demos: ["agents/ConnectedPrograms"],
    code: "import { Connections } from \"@/components/troupe/connections\"\n\n<Connections items={programs} busy={connecting} onConnect={connect} onDisconnect={disconnect} />",
    access: ["The state is a word as well as a colour.", "Disconnecting first says which agents need it."],
  },
  "sheet-viewer": {
    demos: ["studio/LookClosely"],
    code: "import { SheetViewer } from \"@/components/troupe/sheet-viewer\"\n\n<SheetViewer label=\"A-101 Ground floor\">\n  <img src={sheet} alt=\"Ground floor plan\" className=\"w-full\" />\n</SheetViewer>",
    access: ["The drawing scrolls like a page, so arrow keys, touch, wheel and scrollbars all work.", "+ and − zoom, 0 fits the width. Buttons do the same, so nothing needs dragging."],
  },
  "drawing-compare": {
    demos: ["studio/Revisions"],
    code: "import { DrawingCompare } from \"@/components/troupe/drawing-compare\"\n\n<DrawingCompare\n  sheet=\"A-101 Ground floor\"\n  before={{ label: \"revision C\", drawing: old }}\n  after={{ label: \"revision D\", drawing: current }}\n  changes={[{ id: \"1\", title: \"Stair 2 is 1.4 m wide instead of 1.1 m\", at: [8, 58, 15, 27] }]}\n/>",
    access: ["Every change is also written in a list, for people who can't see the drawings.", "The swipe line is a slider that arrow keys move."],
  },
  "code-check": {
    demos: ["studio/Compliance"],
    code: "import { CodeCheck } from \"@/components/troupe/code-check\"\n\n<CodeCheck\n  title=\"Ground floor\"\n  basis=\"City building code 2024\"\n  checks={[{ id: \"1\", section: \"Section 7.3\", title: \"Width of escape stairs\", outcome: \"fails\", found: \"1.1 m\", asked: \"1.4 m\", where: \"A-101, stair 2\" }]}\n  onShow={showOnDrawing}\n  onSettle={(id, outcome) => save(id, outcome)}\n/>",
    access: ["Grouped under headings: not met, for a person, met.", "Settling a rule is announced, and focus stays in the group."],
  },
  "issue-list": {
    demos: ["studio/Issues"],
    code: "import { IssueList } from \"@/components/troupe/issue-list\"\n\n// Issues use the field names of a BCF topic\n<IssueList issues={topics} people={team} onChange={(guid, change) => update(guid, change)} onComment={comment} />",
    access: ["Choosing an issue moves focus to its heading. On small screens, going back returns to the same row.", "Being late is written out as well as coloured."],
  },
  "area-schedule": {
    demos: ["studio/Areas"],
    code: "import { AreaSchedule } from \"@/components/troupe/area-schedule\"\n\n<AreaSchedule\n  rooms={[{ id: \"1\", group: \"Reading\", name: \"Reading hall\", count: 1, target: 1200, drawn: 1240 }]}\n  onRoomChange={(id, change) => save(id, change)}\n/>",
    access: ["A real table with row and column headings, in a region that scrolls by keyboard.", "Too small and too large are written out for screen readers."],
  },
  "stacking": {
    demos: ["studio/Floors"],
    code: "import { Stacking } from \"@/components/troupe/stacking\"\n\n<Stacking floors={floors} blocks={rooms} onMove={(id, floor) => save(id, floor)} />",
    access: ["Blocks are buttons. Choosing one shows two more that move it, so nothing needs dragging.", "Each move says where the block is now and how much space is left.", "Uses differ by density of dots, so they survive a black and white print."],
  },
  "adjacency-matrix": {
    demos: ["studio/Neighbours"],
    code: "import { AdjacencyMatrix } from \"@/components/troupe/adjacency-matrix\"\n\n<AdjacencyMatrix rooms={rooms} links={links} onLinkChange={(a, b, want) => save(a, b, want)} />",
    access: ["A grid with one tab stop. Arrow keys move, Enter changes a pair.", "Each cell reads as a sentence: “Quiet rooms keep apart from Event hall”."],
  },
  "image-variations": {
    demos: ["studio/Pictures"],
    code: "import { ImageVariations } from \"@/components/troupe/image-variations\"\n\n<ImageVariations\n  items={[{ id: \"1\", label: \"Morning, from the quay\", picture: <img src={a} alt=\"\" /> }, { id: \"2\", label: \"Evening\", from: \"1\", progress: 45 }]}\n  value={id}\n  onValueChange={setId}\n  onVary={(id, wish) => make(id, wish)}\n/>",
    access: ["A radio group. Pictures that are being made or failed say so and can't be chosen.", "The trail back to the first picture is a list of buttons."],
    motion: ["A picture fills up with dots while it is being made."],
  },
  "material-list": {
    demos: ["studio/Materials"],
    code: "import { MaterialList } from \"@/components/troupe/material-list\"\n\n<MaterialList lines={materials} onChoose={(line, choice) => save(line, choice)} />",
    access: ["What a swap changes is written as a sentence.", "Numbers without a source say so."],
  },
  "sheet-set": {
    demos: ["studio/SheetIndex"],
    code: "import { SheetSet } from \"@/components/troupe/sheet-set\"\n\n<SheetSet sheets={sheets} onOpen={open} onIssue={(ids) => issue(ids)} />",
    access: ["Each tick and each link is named by number and title.", "It warns before sheets go out that nobody has checked."],
  },
  "studio-desk": {
    demos: ["blocks/Desk"],
    code: "import { StudioDesk } from \"@/components/troupe/studio-desk\"\n\n<StudioDesk\n  project=\"Harbour Library\"\n  agent={nadia}\n  files={files}\n  fileId={open}\n  onFileChange={setOpen}\n  runs={{ runs, onOpen }}\n  panels={[{ value: \"checks\", label: \"Code\", count: 2, content: <CodeCheck … /> }]}\n>\n  <SheetViewer label=\"A-101\">…</SheetViewer>\n</StudioDesk>",
    access: ["Project files, drawing and help are separate landmarks.", "When there is no room the sides become dialogs that return focus when closed."],
  },
  "run-review": {
    demos: ["blocks/Finished"],
    code: "import { RunReview } from \"@/components/troupe/run-review\"\n\n<RunReview\n  agent={vera}\n  task=\"Answer the three remarks\"\n  summary=\"All three are drawn.\"\n  results={results}\n  trace={spans}\n  why={rationale}\n  output={{ label: \"Changes\", content: <DrawingCompare … /> }}\n  onAccept={accept}\n  onUndo={undo}\n/>",
    access: ["Taking the work back asks first and says what will be lost.", "After a decision, focus moves to the words that confirm it."],
  },
  "agent-operations": {
    demos: ["blocks/Operations"],
    code: "import { AgentOperations } from \"@/components/troupe/agent-operations\"\n\n<AgentOperations\n  metrics={[{ label: \"Cost\", value: \"$2.52\" }]}\n  trend={{ label: \"Cost per day\", points }}\n  runs={runs}\n  periods={periods}\n  period={period}\n  onPeriodChange={setPeriod}\n/>",
    access: ["Every chart has its numbers in text or in a table.", "One period applies to the whole page."],
  },
  "command": {
    demos: ["primitives/Commands"],
    code: "import { CommandList } from \"@/components/troupe/command\"\n\n<CommandList label=\"Search the project\" items={items} onSelect={run} className=\"h-80\" />",
    access: ["Focus stays in the box. Arrow keys, Page Up and Page Down move through the results, Enter chooses.", "Accents don't matter: “facade” finds “Façade”."],
  },
  "combobox": {
    demos: ["single/OneOfMany"],
    code: "import { Combobox } from \"@/components/troupe/combobox\"\n\n<Field label=\"Lead consultant\">\n  {(control) => <Combobox {...control} label=\"Lead consultant\" items={people} value={id} onValueChange={setId} />}\n</Field>",
    access: ["The button reads its label and its value.", "Focus stays in the search box while the arrow keys move."],
  },
  "number-field": {
    demos: ["primitives/Numbers"],
    code: "import { NumberField } from \"@/components/troupe/number-field\"\n\n<Field label=\"Building height\" hint=\"At most 15 metres.\">\n  {(control) => <NumberField {...control} value={h} onValueChange={setH} max={15} step={0.1} unit=\"m\" />}\n</Field>",
    access: ["A spin button. Arrow keys step, Page Up and Page Down take ten steps, Escape takes back what was typed.", "The unit is spoken with the number.", "Text that is no number goes back to the last value, never to zero."],
  },
  "data-table": {
    demos: ["primitives/Table"],
    code: "import { DataTable } from \"@/components/troupe/data-table\"\n\n<DataTable\n  label=\"Rooms\"\n  rows={rooms}\n  rowId={(r) => r.id}\n  columns={[{ key: \"name\", header: \"Room\", sort: (r) => r.name }, { key: \"area\", header: \"Area\", align: \"end\", sort: (r) => r.area }]}\n  selected={ids}\n  onSelectedChange={setIds}\n/>",
    access: ["A real table: headings, row names and a caption. The sorted column says which way.", "Sorting is announced. Rows without a value stay at the end either way."],
  },
  "tree": {
    demos: ["primitives/Trees"],
    code: "import { Tree } from \"@/components/troupe/tree\"\n\n<Tree label=\"Project files\" nodes={files} value={open} onValueChange={setOpen} />\n<Tree label=\"Layers\" nodes={layers} checked={on} onCheckedChange={setOn} />",
    access: ["One tab stop. Up and down move, right opens, left closes, letters jump.", "With ticks, Space turns a whole branch on or off."],
  },
  "toolbar": {
    demos: ["parts/ToolsOnASheet", "primitives/Tools"],
    code: "import { Toolbar, ToolbarButton, ToolbarChoice, ToolbarItem, ToolbarSeparator } from \"@/components/troupe/toolbar\"\n\n<Toolbar label=\"Drawing tools\">\n  <ToolbarChoice label=\"Tool\" value={tool} onValueChange={setTool}>\n    <ToolbarItem label=\"Select\" value=\"select\"><MousePointer2 /></ToolbarItem>\n  </ToolbarChoice>\n  <ToolbarSeparator />\n  <ToolbarButton label=\"Undo\" onClick={undo}><Undo2 /></ToolbarButton>\n</Toolbar>",
    access: ["One tab stop for the whole bar. Arrow keys move along it.", "Names are required, and show as tooltips with their shortcut."],
  },
  "steps": {
    demos: ["primitives/Progression"],
    code: "import { Steps } from \"@/components/troupe/steps\"\n\n<Steps label=\"New project\" steps={steps} current=\"rules\" onSelect={goTo} />",
    access: ["The current step is marked, and the others say whether they are done.", "In narrow places it becomes one line: “Step 3 of 4: Rules”."],
  },
  "toast": {
    demos: ["parts/ToastLooks", "primitives/Messages"],
    code: "import { toast, Toaster } from \"@/components/troupe/toast\"\n\n// Once, near the end of the page\n<Toaster />\n\ntoast({ title: \"3 emails sent\" })\ntoast({ title: \"Roof line lowered\", expires: 20, action: { label: \"Undo\", onClick: undo } })",
    access: ["Stays until it is closed, unless its action runs out. The clock stops while you point at it or focus it.", "A named region that never takes focus. What it says is announced.", "Use the action only for something that can also be done elsewhere, such as in ActivityLog."],
    motion: ["Resolves out of dots."],
  },
  "boundary": {
    demos: ["parts/OneOfThree", "primitives/BrokenPart"],
    code: "import { Boundary } from \"@/components/troupe/boundary\"\n\n<Boundary what=\"the options table\" resetKeys={[data]} onError={report}>\n  <OptionsTable data={data} />\n</Boundary>",
    access: ["The notice says what could not be shown and offers to try again.", "MessageParts and Surface already use it."],
  },
}
// A small part is shown where it belongs first, and on its own after that.
for (const [name, scene] of Object.entries(USED)) if (DOCS[name]) DOCS[name].demos = [scene, ...DOCS[name].demos]
