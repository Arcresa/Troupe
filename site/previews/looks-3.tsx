import { bruno, omar, states } from "../../stories/cast"
import { all, every, first, type Look, story, vary } from "./kit"

/** What is happening, what was done, what a coding agent does, how far an agent may go, and talking out loud. */
export default {
  "background-runs": [
    story("Three at once", "One quiet line, and the list when you want it.", "parts/RunsOpen"),
    vary("Folded", "The line says how many run and whether one needs you.", { defaultOpen: false }),
    vary("One run", "The same line for a single job.", first("runs", 1)),
  ],
  "chain-of-thought": [
    story("Four steps", "What it searched, read and looked at, with what it found.", "ai/StepByStep"),
    story("Still going on", "The last step moves until it is done.", "ai/StillThinking"),
    vary("Two steps", "For a quick answer.", (p) => ({ steps: (p.steps as object[]).slice(0, 2), summary: "Read 2 sources in 6 seconds" })),
  ],
  checkpoint: [
    story("A way back", "It says what would be lost before anything is.", "work/GoBack"),
    vary("Little to lose", "The words tell a small step from a large one.", { label: "Before the title changed", time: "14:22", loses: "One word goes back to what it was" }),
  ],
  "delegation-tree": [
    story("Who asked whom", "Choose a line to see what was asked for.", "fresh/Asked"),
    vary("One level", "An agent with a single helper.", (p) => { const root = p.root as { asked: { asked?: object[] }[] }; return { root: { ...root, asked: [{ ...root.asked[0], asked: undefined }] } } }),
    vary("All done", "The tree stays as a record.", (p) => { const done = (d: { asked?: object[] }): object => ({ ...d, state: "done", activity: undefined, asked: d.asked?.map((a) => done(a)) }); return { root: done(p.root as { asked?: object[] }) } }),
  ],
  flow: [
    story("Five steps", "Look at it, or drag the steps to where they belong.", "ai/Workflow"),
    vary("Fitted to the room", "Drawn smaller, so that all of it is seen.", { fit: true }),
    vary("The first three", "A short chain.", (p) => { const nodes = (p.nodes as { id: string }[]).slice(0, 3); const has = (id: string) => nodes.some((n) => n.id === id); return { fit: true, nodes, edges: (p.edges as { from: string; to: string }[]).filter((e) => has(e.from) && has(e.to)) } }),
  ],
  handoff: [
    story("With its brief", "Who gives, who takes, and what was asked.", "work/PassingWork"),
    vary("Two others", "Each brings its own colour.", { from: bruno, to: omar, brief: "Write to the client that the roof is 40,000 cheaper." }),
  ],
  "live-activity": [
    story("At a glance", "Lines for a menu bar, a card for a locked phone.", "moments/AtAGlance"),
    vary("It needs you", "Something to press stands right there.", { state: "waiting", step: "Which edition of the code counts?", progress: undefined, left: undefined, size: "card" }),
    vary("Finished", "What came of it, in the same place.", { state: "done", step: "14 sheets changed", progress: 100, left: undefined, size: "card" }),
  ],
  plan: [
    story("Under way", "What is done, what is going on and what comes next.", "work/PlanInProgress"),
    story("Before it starts", "Move the steps, or take one out.", "work/EditablePlan"),
    vary("All done", "The plan stays as a record.", all("steps", () => ({ status: "done" }))),
  ],
  "progress-ring": [
    story("Fourteen of twenty-two", "One square for every sheet.", "fresh/Ring"),
    story("Several together", "Small enough for a row of numbers.", "fresh/Rings"),
    every("From start to end", "The ring closes at the top.", "value", [0, 7, 15, 22], { cols: 4, names: ["0", "7", "15", "22"], set: { size: 110 } }),
  ],
  reasoning: [
    story("Open", "The whole train of thought, for whoever wants to read it.", "play/reasoning"),
    vary("Folded", "One line with the time it took.", { defaultOpen: false }),
    story("While it thinks", "The newest line shows, the rest stays folded.", "work/Thinking"),
  ],
  results: [
    story("Most of it worked", "Only what failed is tried again.", "agents/PartialSuccess"),
    vary("All of it worked", "Nothing to try again, so no button.", (p) => ({ items: (p.items as { outcome: string }[]).filter((i) => i.outcome === "done") })),
    vary("Your own headline", "In place of the one it writes itself.", { title: "The new scheme has gone out" }),
  ],
  "run-replay": [
    story("From the middle", "Play it, or step from one moment to the next.", "extra/Replay"),
    vary("From the start", "Nothing has happened yet.", { start: 0 }),
    vary("Faster", "Choose the speeds that suit the length.", { speeds: [1, 4, 16] }),
  ],
  "run-trace": [
    story("Where the time went", "Waiting is drawn as waiting. Open a step for its facts.", "agents/TimeSpent"),
    vary("Still going on", "The last bar grows until now.", (p) => { const spans = p.spans as { start: number; end?: number }[]; const last = spans.at(-2)!; return { spans: [...spans.slice(0, -2), { ...last, end: undefined }], now: last.start + 9000 } }),
    vary("Three steps", "A short run keeps its scale.", first("spans", 3)),
  ],
  schedule: [
    story("Three routines", "When, how the last ones went, and a switch.", "agents/Scheduled"),
    vary("Switched off", "It keeps its place and its history.", all("runs", () => ({ on: false }))),
    vary("One routine", "On the page of a single agent.", first("runs", 1)),
  ],
  team: [
    story("Three at work", "Each with its own trail to open.", "work/Agents"),
    vary("All finished", "The same rows, with what came of them.", all("members", () => ({ state: "done", activity: undefined, progress: undefined }))),
    vary("Two of them", "They share the width.", first("members", 2)),
  ],
  "tool-call-group": [
    story("Three calls in one line", "Open it for each of them.", "work/GroupedCalls"),
    vary("Folded", "A sentence that says what it was for.", { defaultOpen: false }),
    vary("Going on", "The mark moves while they run.", { state: "input-available", title: "Reading 3 documents", defaultOpen: false }),
  ],
  "tool-call": [
    story("In a run", "Working, done, failed and asking, one under the other.", "work/ToolCalls"),
    every("States", "A mark and a word for each state of the AI SDK.", "state", ["input-available", "approval-requested", "output-available", "output-error"], { cols: 2, set: { errorText: "The file is locked. Close it and try again." } }),
    vary("With what came back", "Sent and received, for whoever wants to check.", { state: "output-available", title: "Read the drawings", output: { sheets: 14, changed: 3 }, defaultOpen: true }),
    vary("Nothing to show", "With nothing inside, the row does not open.", { state: "output-available", title: "Read the drawings", input: undefined, output: undefined }),
  ],
  "activity-log": [
    story("One afternoon", "What was done, who allowed it, and a way to undo it.", "evidence/ActivityRecord"),
    vary("The last two", "At the side of a page.", first("entries", 2)),
  ],
  artifact: [
    story("With versions and views", "The thing being made, with its history.", "evidence/Artifact"),
    vary("One view", "Without tabs or versions, only the thing itself.", (p) => ({ views: (p.views as object[]).slice(0, 1), versions: undefined, version: undefined })),
  ],
  citation: [
    story("In the text", "Point at a number, or focus it, to see the source.", "single/InTheText"),
  ],
  confidence: [
    story("Beside each answer", "A word, and what would settle it.", "uses-agents/UseConfidence"),
    every("Three levels", "Words, not percentages that nobody can check.", "level", ["sure", "likely", "unsure"], { cols: 3 }),
    story("One under the other", "Each one says what would settle it.", "single/Sure"),
  ],
  "grounded-text": [
    story("Every sentence checked", "Press a sentence to see where it comes from.", "moments/EverySentence"),
    vary("Without a source", "What nobody has checked is marked.", all("claims", (_, i) => (i === 1 ? { from: undefined } : {}))),
  ],
  "knowledge-map": [
    story("What went into an answer", "Lit where it was used. The rest steps back.", "extra/Map"),
    vary("Everything it has read", "Nothing singled out.", { used: undefined }),
    vary("Eight sources", "A small library.", first("sources", 8)),
  ],
  rationale: [
    story("Why this one", "Reasons, where each comes from, and what was not chosen.", "agents/Why"),
    vary("Folded", "One line under the decision.", { defaultOpen: false }),
    vary("Only the reasons", "With nothing it was weighed against.", { instead: undefined, confidence: undefined }),
  ],
  "source-link": [
    story("At the end of an answer", "Title and place, one line each.", "uses-agents/UseSourceLink"),
    story("A single source", "It opens in a new tab, and says so.", "play/source-link"),
  ],
  sources: [
    story("Three sources", "The list behind an answer.", "evidence/Citations"),
    vary("Folded", "A line with their number.", { defaultOpen: false }),
    vary("One source", "No list where there is only one.", first("sources", 1)),
  ],
  "code-block": [
    story("With a file name", "Light colours and a copy button.", "evidence/Code"),
    vary("A few lines", "As high as the code.", { title: "terminal", code: "npx shadcn@latest add Arcresa/Troupe/code-block" }),
    vary("A long line", "It scrolls inside the block, never the page.", { title: "limits.ts", code: "export const limits = { quay: { height: 15, plant: true, since: \"2026-03-01\" }, harbour: { height: 22, plant: false, since: \"2019-06-01\" }, hill: { height: 9, plant: true, since: \"2011-01-01\" } }" }),
  ],
  commit: [
    story("Two files changed", "Message, author and how much moved.", "play/commit"),
    story("In a history", "One under the other.", "ai/Saved"),
    vary("Only the message", "Without the files.", { files: undefined }),
  ],
  diff: [
    story("Keep or undo", "Old and new lines, told apart without colour.", "evidence/Change"),
    every("After deciding", "The outcome takes the place of the buttons.", "decision", ["kept", "undone"], { cols: 1 }),
  ],
  "environment-variables": [
    story("Four values", "Covered until somebody wants to see one.", "ai/Settings"),
    vary("Nothing missing", "Every value is there, and covered.", all("items", () => ({ value: "halden-studio-2291" }))),
    vary("Your own heading", "Name the place they are for.", { title: "For the live site" }),
  ],
  "file-tree": [
    story("Files that changed", "Added, changed and removed, as letters and words.", "evidence/Files"),
    vary("A flat list", "Without folders.", { files: [{ name: "ground.dwg", change: "changed" }, { name: "stair-2.dwg", change: "added" }, { name: "old-roof.dwg", change: "removed" }], selected: "stair-2.dwg" }),
  ],
  "package-info": [
    story("An update", "From which version to which, and what else to know.", "play/package-info"),
    every("Three changes", "Added, updated or taken out.", "change", ["added", "updated", "removed"], { cols: 1 }),
    vary("Something to look into", "Said before anybody agrees.", { warning: "The licence changes with this version." }),
    story("Several at once", "Before an agent installs them.", "ai/Packages"),
  ],
  sandbox: [
    story("Code, output, result", "It ran apart from everything else.", "ai/RunIt"),
    vary("Running", "Output arrives as it is printed.", { state: "running", exitCode: undefined, result: undefined }),
    vary("It failed", "The last lines say why.", { state: "failed", exitCode: 1, output: "Reading terraces\nError: no floor called “roof”", result: undefined }),
    vary("Not started yet", "Read the code first, then run it.", { state: "ready", output: undefined, exitCode: undefined, result: undefined }),
  ],
  "schema-display": [
    story("Sending something", "What it takes and what comes back. Open a field to see inside.", "ai/OneCall"),
    vary("Reading something", "A call without a body.", { method: "GET", body: undefined, description: "Every remark on one sheet." }),
    vary("Removing something", "The kind of call is a word, with a colour beside it.", { method: "DELETE", body: undefined, returns: undefined, description: "Takes a check away for good." }),
  ],
  snippet: [
    story("On an install page", "One line, ready to copy.", "uses/UseSnippet"),
    story("For several programs", "The same line for npm, pnpm and bun.", "ai/OneLine"),
    vary("An address", "Not only for commands.", { command: "https://halden.example/r/all.json", label: "Registry address" }),
  ],
  "stack-trace": [
    story("Without the noise", "Your own lines first. The rest is folded.", "single/Trace"),
    vary("A short one", "Two lines, both yours.", { trace: "TypeError: sheet is undefined\n    at readSheet (src/sheets.ts:14:9)\n    at check (src/check.ts:31:3)" }),
  ],
  terminal: [
    story("It worked", "The command, what it printed and how it ended.", "play/terminal"),
    vary("It failed", "The number at the end, and a word for it.", { exitCode: 1, output: "23 passed\n1 failed: height with rooftop plant" }),
    vary("Running", "No ending yet.", { exitCode: undefined, output: "12 passed" }),
    story("Several commands", "One after the other.", "evidence/Commands"),
  ],
  "test-results": [
    story("With failures", "What failed is open, the rest is a line.", "agents/Tests"),
    vary("All passed", "One line for each file.", all("suites", (s: { tests: object[] }) => ({ tests: s.tests.map((t) => ({ ...t, status: "passed", error: undefined })) }))),
  ],
  "web-preview": [
    story("A page being built", "Phone or desk, with what the page logged.", "ai/PageBeingBuilt"),
    vary("Taller", "As high as the page deserves.", { height: 520 }),
    vary("Nothing logged", "Without the list of messages.", { logs: undefined }),
  ],
  "agent-memory": [
    story("Three things it remembers", "Read them, correct them, or let it forget.", "agents/Remembered"),
    vary("Nothing yet", "It says how something gets here.", { items: [] }),
  ],
  "autonomy-picker": [
    story("Four steps", "Each one with what the agent may do alone.", "single/HowFree"),
    vary("Only suggesting", "The most careful one.", { value: "suggest" }),
    vary("Working alone", "The freest one says what that means.", { value: "auto" }),
  ],
  "autonomy-select": [
    story("In a toolbar", "The same four steps in little room.", "single/HowFreeShort"),
    every("Every step", "The icon changes with the freedom.", "value", ["suggest", "ask-all", "ask-changes", "auto"], { cols: 2 }),
  ],
  connections: [
    story("Four programs", "What each may read or change, and whether it answers.", "agents/ConnectedPrograms"),
    vary("Being connected", "The row says so, the others can still be used.", (p) => ({ busy: (p.items as { id: string; status: string }[]).find((i) => i.status !== "connected")?.id ?? (p.items as { id: string }[])[0].id })),
    vary("One program", "On the page of a single tool.", first("items", 1)),
  ],
  "context-meter": [
    story("In a toolbar", "How full it is. Open it to see with what.", "uses-agents/UseContextMeter"),
    every("From empty to full", "The colour only changes when it matters.", "used", [12000, 96000, 178000, 196000], { cols: 4, names: ["6%", "48%", "89%", "98%"] }),
    story("Two of them", "A fresh one, and one that is nearly full.", "single/MemoryUse"),
  ],
  "context-tray": [
    story("What she can see", "Take something away, and the bar shrinks.", "moments/WhatSheSees"),
    vary("Too much", "It says so before anything is lost.", { limit: 100000 }),
  ],
  "effort-picker": [
    story("Three levels", "Each with its time and its cost.", "moments/HowHard"),
    vary("A quick look", "The bar beside it shows how much is spent.", { value: "quick" }),
    vary("Two levels", "Fast or careful.", (p) => ({ options: (p.options as { value: string }[]).slice(0, 2), value: "quick" })),
  ],
  "eval-matrix": [
    story("Eight questions, three versions", "Choose a square to read the answer.", "life/Evaluation"),
    vary("Four questions", "One topic at a time.", first("cases", 4)),
    vary("Two versions", "Before and after.", first("versions", 2)),
  ],
  "model-picker": [
    story("Type to find one", "What each is good at, how fast and how dear.", "ai/ManyModels"),
    vary("Another one chosen", "The button carries its name.", (p) => ({ value: (p.models as { value: string }[])[1].value })),
  ],
  "model-select": [
    story("Two models", "Described by what they are good at.", "control/Model"),
    vary("Three models", "For a handful, not for forty.", (p) => ({ models: [...(p.models as object[]), { value: "vision", label: "Vision", description: "Reads drawings and photos" }], value: "vision" })),
  ],
  "run-controls": [
    story("While it runs", "Pause and stop, always in the same place.", "control/Run"),
    vary("Paused", "Nothing is lost. It goes on where it was.", { paused: true }),
    every("Other states", "The bar follows the agent.", "state", [states[2], states[5], states[4]], { cols: 1, set: { activity: undefined } }),
  ],
  "tool-permissions": [
    story("Four tools", "Allow, ask or never, one line for each.", "control/Permissions"),
    vary("Everything asks", "A careful start.", all("tools", () => ({ permission: "ask" }))),
  ],
  "usage-meter": [
    story("Three agents", "Who used it, and where it is heading.", "play/usage-meter"),
    vary("It will not be enough", "Said early, while something can be done.", { expected: 74 }),
    vary("Used up", "Full, and when it starts again.", { limit: 35, expected: undefined }),
    story("On a page", "Beside the plan it belongs to.", "life/Usage"),
  ],
  "audio-player": [
    story("A call", "Press anywhere in the dots to go there.", "ai/Listen"),
    vary("Without loudness", "A plain line, where the levels are not known.", { peaks: undefined }),
  ],
  "mic-select": [
    story("Two microphones", "The list, and the level of the one in use.", "ai/WhichMic"),
    vary("Three to choose from", "With their real names.", { devices: [{ id: "desk", name: "Microphone on the desk" }, { id: "head", name: "Headset" }, { id: "cam", name: "Camera" }], value: "head" }),
  ],
  "speech-input": [
    story("Talk instead of typing", "The words appear as they are heard.", "ai/Speak"),
    vary("In Arabic", "Any language the browser knows.", { lang: "ar-EG" }),
  ],
  transcription: [
    story("What was said", "Press a line to hear it.", "ai/Said"),
    story("Following a recording", "The line being said is marked.", "ai/Listen"),
    vary("Two lines", "A short exchange.", first("lines", 2), { of: "ai/Said" }),
  ],
  "voice-bar": [
    story("During a call", "Mute, captions and hanging up.", "single/CallBar"),
    vary("Muted", "The button says what it will do next.", { muted: true, captions: false }),
  ],
  "voice-levels": [
    story("Real levels", "Bars that follow the voice.", "single/Levels"),
    vary("Twelve bars", "For a small button.", { bars: 12 }),
    vary("A loud moment", "As high as the row.", { levels: Array.from({ length: 32 }, (_, i) => 0.35 + 0.6 * Math.abs(Math.sin(i / 2.4))) }),
  ],
  "voice-picker": [
    story("Three voices", "Listen first, then choose.", "ai/HowItSounds"),
    vary("Two voices", "The same card, side by side.", first("voices", 2)),
  ],
} satisfies Record<string, Look[]>
