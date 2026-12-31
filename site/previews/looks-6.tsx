import { omar, pixel, suki, vera } from "../../stories/cast"
import { terraces, towers } from "../../stories/project"
import { all, every, first, type Look, phone, story, vary } from "./kit"

const done = (steps: object[]) => steps.map((s) => ({ ...s, done: true }))
/** Pictures in dots, and whole screens. */
export default {
  "artwork-studio": [
    story("Make a picture", "Choose a kind, type a word, save the file.", "art/Studio"),
    vary("Starting with waves", "Any kind, word and colour can be the first.", { defaultValue: { kind: "waves", seed: "Halden", tone: "cobalt", ratio: 1.5 } }),
  ],
  artwork: [
    story("Eight kinds", "The same word always gives the same picture.", "art/Gallery"),
    every("One word, four kinds", "“Harbour”, drawn four ways.", "kind", ["contours", "arches", "city", "terrain"], { cols: 2 }),
    story("Moving", "Water moves, tiles turn, a city goes round.", "art/Alive"),
    story("A series", "One kind, many words.", "art/Series"),
    story("As covers", "On the front of reports.", "art/Covers"),
  ],
  callouts: [
    story("The parts of a tool call", "Point at a name, and its piece lights up.", "moments/WhatIsWhat"),
    vary("Two names", "Only what matters.", first("points", 2)),
  ],
  dimension: [
    story("Round a form", "How wide and how high.", "play/dimension"),
    every("Three ends", "As architects, engineers and builders draw them.", "ends", ["slash", "arrow", "dot"], { cols: 3 }),
    story("Round a building", "In metres, on a model.", "art/Measured"),
    story("Round a button", "In pixels, for a guideline.", "art/MeasuredButton"),
  ],
  "dot-canvas": [
    story("Two waves", "Your own function decides about every dot.", "play/dot-canvas"),
  ],
  "dot-loader": [
    story("While something is read", "It passes the time, and says what is going on.", "uses-agents/UseDotLoader"),
    every("Eight of its ten ways", "Choose the one that fits what is happening.", "name", ["spiral", "rain", "ripple", "scan", "sweep", "orbit", "build", "voice"], { cols: 4 }),
    every("Sizes", "Beside a word, or in the middle of a panel.", "size", [24, 48, 96], { cols: 3, names: ["24", "48", "96"] }),
    story("In real places", "Buttons, rows and empty panels.", "art/Waiting"),
  ],
  "dot-morph": [
    story("One picture becomes another", "Pull the slider to see the dots on their way.", "moments/FromOneDot"),
  ],
  "dot-ripple": [
    story("Move across it", "It answers like water.", "art/Water"),
    vary("Large and calm", "Bigger dots, and few of them.", { dot: 10, calm: 0.1 }),
  ],
  "dot-text": [
    story("A single line", "Every letter in dots.", "play/dot-text"),
    vary("Without the board", "Only the dots that are on.", { board: false }),
    story("A departure board", "Lines that turn over when they change.", "art/Board"),
    story("In other scripts", "Arabic, Greek, Japanese and more.", "art/Scripts"),
  ],
  "drawing-frame": [
    story("Round a plan", "Border, coordinates and title block.", "art/SheetFrame"),
    story("Round a picture", "For something to print.", "art/Print"),
    vary("Without coordinates", "Only the border and the title.", { coordinates: false }),
  ],
  "exploded-view": [
    story("A building, layer by layer", "Pull the slider to take it apart.", "art/Apart"),
    vary("Two layers", "Site and structure.", first("layers", 2)),
    vary("Seen from the side", "Turn it as you like.", { turn: 20 }),
  ],
  illustration: [
    story("Sixteen objects", "All from the same drawer.", "art/Drawers"),
    every("Four of them", "Searching, finished, a problem, and nothing here.", "name", ["search", "done", "problem", "empty"], { cols: 4, set: { size: 150 } }),
    story("On empty pages", "With a sentence and one button.", "art/Emptiness"),
    every("With and without a tile", "The tile, or a dark surface of your own.", "frame", ["tile", "none"], { set: { size: 200 } }),
    story("Small", "Beside a line of text.", "art/Small"),
  ],
  pattern: [
    story("Twelve patterns", "From a drawing office.", "art/Sampler"),
    every("Fading", "Thinned out in dots, towards one side.", "fade", ["none", "top", "bottom"], { cols: 3 }),
    story("Behind something", "It covers what it lies in.", "art/Ground"),
  ],
  stamp: [
    story("On a sheet", "It comes down once.", "uses/UseStamp"),
    every("What it says", "Good, bad, or neither.", "kind", ["neutral", "good", "bad"], { cols: 3 }),
    every("Two outlines", "A box or a circle.", "shape", ["box", "round"]),
    vary("Nearly dry", "The ink has holes in it.", { worn: 0.9 }),
    story("Seals", "Round ones, for the end of a letter.", "art/Seals"),
  ],

  "agent-browser": [
    story("Watch it work", "You see its pointer and what it does. Take over whenever you like.", "ways/BrowserPage"),
    phone("The steps stand under the page."),
  ],
  "agent-council": [
    story("Four agents, one question", "First on their own, then after hearing each other.", "ways/CouncilPage"),
    vary("You decided", "What you chose, and who was against it.", { decision: "court", value: "2" }),
    phone("One voice under the other."),
  ],
  "filled-form": [
    story("Filled in for you", "Each answer says where it is from. Look at the ones it was not sure of.", "ways/FormPage"),
    vary("Being filled in", "Answers arrive one after the other.", { filling: true }),
    phone("One question under the other."),
  ],
  "live-answer": [
    story("Numbers you can pull", "Pull the height in the sentence. Area, light and model follow.", "ways/TurnPage"),
    phone("The model stands under the words."),
  ],
  "margin-companion": [
    story("Notes in the margin", "Point at a note, and its words light up. Take the change, or leave it.", "ways/MarginPage"),
    vary("Still reading", "More may come.", { reading: vera }),
    phone("Each note stands under its paragraph."),
  ],
  "note-wall": [
    story("All over the wall", "Press the button, and the agent sorts and names them.", "ways/WallPage"),
    vary("Sorted", "Four groups, each with a name and a sentence.", { sorted: true }),
    phone("The same wall, two notes wide."),
  ],
  "quick-ask": [
    story("One line", "Ask anything about what is on the page. It grows into the answer.", "ways/LinePage"),
    vary("Thinking", "The line says what it is doing.", { state: "thinking", value: "Which room is darkest?" }),
    phone("The same line under a narrower table."),
  ],
  "teach-recorder": [
    story("Show it once", "Start, do the work, and look over what it wrote down.", "ways/TeachPage"),
    phone("The steps come after the work."),
  ],

  "agent-studio": [
    story("Set up and try out", "Change the setup on one side, ask on the other.", "apps/SetupPage"),
    vary("Nothing changed", "The version in use, as it is.", { changes: [] }),
    phone("The setup first, the trial under it."),
  ],
  "app-shell": [
    story("A whole application", "Every place down the side works.", "apps/Whole"),
    vary("Folded", "Icons only, more room for the work.", { defaultCollapsed: true }),
    phone("The places are behind one button."),
  ],
  "approval-desk": [
    story("One at a time", "Y for yes, N for no, arrows for the next.", "apps/DecidePage"),
    vary("The last one", "Six are done.", (p) => ({ items: (p.items as { id: string }[]).slice(-1), value: (p.items as { id: string }[]).at(-1)!.id })),
    phone("The question first, the evidence under it."),
  ],
  "control-room": [
    story("Six at work", "Choose one to see it close by. Hold the button to stop them all.", "apps/ControlPage"),
    vary("Another one close by", "What she asks stands beside the list.", { value: "vera" }),
    vary("Two agents", "A small team.", (p) => ({ agents: (p.agents as object[]).slice(0, 2) })),
    phone("The one you chose, then everybody else."),
  ],
  "data-desk": [
    story("Ask a table", "Type a question. Keep the answers that matter.", "apps/DataPage"),
    vary("Nothing kept yet", "Only the table and the answers.", { pinned: [] }),
    phone("What you kept, the table, then the questions."),
  ],
  "flow-studio": [
    story("When a sheet is saved", "Add steps, move them, try it out.", "apps/FlowPage"),
    vary("Not running by itself", "It waits until somebody starts it.", { live: false }),
    vary("Trying it out", "The step at work is lit.", { running: true }),
    phone("The drawing scrolls, the fields stand below."),
  ],
  "incident-room": [
    story("Fourteen wrong letters", "How large it is, what to do now, and what to say.", "apps/IncidentPage"),
    vary("It is over", "Every step is done, and the letter can go.", (p) => ({ over: true, steps: done(p.steps as object[]), blocked: undefined, standing: "Closed at 16:20. All 14 people have an answer." })),
    phone("What happened, then what to do."),
  ],
  "insight-dashboard": [
    story("Two weeks of work", "An agent says what matters, the numbers stand beside it.", "apps/NumbersPage"),
    vary("One finding", "On a quiet week.", first("findings", 1)),
    phone("The findings first, then one chart after the other."),
  ],
  "knowledge-library": [
    story("Nine sources", "Try a question, and see which of them would be read.", "apps/KnowledgePage"),
    vary("Without a question", "The whole library.", { defaultQuestion: undefined }),
    phone("The question first, then the map and the list."),
  ],
  "research-desk": [
    story("The report is ready", "One answer, the report, and five sources beside it.", "apps/ResearchPage"),
    vary("Being written", "Sources arrive while the report grows.", (p) => ({ state: "working", activity: "Reading the survey of 2025", report: (p.report as string).slice(0, 420), answer: undefined, sure: undefined, next: undefined })),
    phone("One column, with the answer first."),
  ],
  "run-inspector": [
    story("A run that failed", "Every step, what went in and what came out.", "apps/RunsPage"),
    vary("A run that worked", "The same page without the problem.", (p) => ({ value: (p.runs as { id: string }[])[1].id })),
    phone("The list first, then one run."),
  ],
  "shared-inbox": [
    story("A letter and a draft", "The agent has written an answer. Change it, or send it.", "apps/TalksPage"),
    vary("The agent answers alone", "You can take the conversation back at any time.", { alone: true }),
    vary("Still writing", "The draft is on its way.", { draft: undefined }),
    phone("Letters, then the conversation."),
  ],
  "spend-dashboard": [
    story("December", "One dot for each dollar, and a limit for each agent.", "apps/MoneyPage"),
    vary("A tight budget", "Nearly nothing left.", { limit: 220, forecast: "It will be used up on 27 December" }),
    phone("The same wall of dots, then a row for each agent."),
  ],

  "agent-directory": [
    story("Nine agents", "Search, narrow down, and take one on.", "pages/Directory"),
    vary("Three agents", "A small studio.", first("agents", 3)),
    phone("One card under the other."),
  ],
  "agent-evaluation": [
    story("Is the new one better?", "Eight questions, three versions, every answer to read.", "pages/Evaluation"),
    vary("Two versions", "The one in use, and the new one.", (p) => ({ versions: (p.versions as object[]).slice(-2) })),
    phone("The table scrolls sideways, the answer stands under it."),
  ],
  "agent-profile": [
    story("Nadia", "What she does, how it went, and a box to ask her.", "pages/Profile"),
    vary("At work", "Her state is said beside her name.", { state: "working", activity: "Testing 6 of 9 options" }),
    vary("Another agent", "The page takes on the colour.", { agent: suki }),
    phone("The form above, the words and the box under it."),
  ],
  "client-presentation": [
    story("Four boards and a question", "Arrow keys, or press the edge.", "pages/Client"),
    phone("Words under the picture."),
  ],
  "crit-room": [
    story("Four opinions", "Choose one, and the drawing shows what it is about.", "pages/Crit"),
    vary("Two opinions", "A short round.", first("seats", 2)),
    phone("The drawing stays above the voices."),
  ],
  "morning-report": [
    story("Good morning, Lena", "What happened, what waits for you, and what came of it.", "pages/Morning"),
    vary("Nothing to decide", "A quiet morning.", { questions: [] }),
    phone("The night scrolls sideways, the rest stands in one column."),
  ],
  onboarding: [
    story("A first agent", "Four questions, and it starts to work.", "pages/FirstAgent"),
    phone("One question on each screen."),
  ],
  "project-home": [
    story("Harbour Library", "The model, what needs you, who is at work, and the months ahead.", "pages/Project"),
    vary("Another building", "The model is a function of x and y.", { massing: terraces, name: "Hillside School", place: "Above the old mill, for the County" }),
    vary("Nothing waits", "Room for the project itself.", { needs: [], massing: towers }),
    phone("What needs you comes right after the model."),
  ],
  "settings-page": [
    story("A studio's settings", "Everything on one page, with its names beside it.", "pages/Settings"),
    vary("Two sections", "The names follow what is on the page.", first("sections", 2)),
    phone("The names stand above the first section."),
  ],
  "sign-in": [
    story("One address, one button", "The building beside it changes from time to time.", "pages/Door"),
    vary("Only an address", "Without other ways in.", { others: undefined, footer: undefined }),
    phone("The building above, the form under it."),
  ],
  "site-walk": [
    story("Talking while walking", "The notes land where you stand.", "pages/Walk"),
    vary("Paused", "The notes can be read and moved.", { recording: false, hearing: undefined, state: "idle" }),
    phone("Made for one hand and a cold morning."),
  ],

  "agent-builder": [
    story("Create an agent", "Form, job, limits and tools, with the agent always in view.", "blocks/Builder"),
    vary("Another agent", "Change one that already works.", (p) => ({ defaultValue: { ...(p.defaultValue as object), ...omar, instructions: "Write short, friendly letters. Ask before anything is sent.", autonomy: "ask-all" }, saveLabel: "Save changes" })),
  ],
  "agent-chat": [
    story("A whole conversation", "Send something. It thinks, uses tools, asks and answers.", "blocks/Chat"),
    vary("Your own first words", "A greeting and questions that fit the agent.", { agent: vera, greeting: "What should Vera check?", suggestions: ["Is stair 2 wide enough?", "Check sheet A-301", "What changed in the 2026 code?"] }),
    phone("The box stays near the thumb."),
  ],
  "agent-operations": [
    story("A week of runs", "Cost, load, and every run to sort.", "blocks/Operations"),
    vary("New numbers on the way", "The old ones stay, a little lighter.", { loading: true }),
    vary("Three runs", "Without anything below.", (p) => ({ runs: (p.runs as object[]).slice(0, 3), children: undefined })),
  ],
  "agent-workspace": [
    story("Everything together", "Agents, a conversation, and the evidence beside it.", "blocks/Workspace"),
    phone("One of the three at a time."),
  ],
  "approval-inbox": [
    story("Two decisions", "The oldest first. Open one for its facts.", "blocks/Inbox"),
    vary("One decision", "On the page of an agent.", first("items", 1)),
    vary("Nothing waits", "And it says so.", { items: [] }),
  ],
  "coding-workbench": [
    story("Two files changed", "Files, changes and commands. Keep or undo each.", "blocks/Coding"),
    vary("Still at work", "What is there can be read already.", { state: "working" }),
    vary("One change", "A small review.", first("changes", 1)),
  ],
  "fleet-summary": [
    story("Six agents in one line", "How many work, and how many need you.", "single/Fleet"),
    vary("Nobody needs you", "The line gets shorter.", { fleet: [{ state: "working" }, { state: "working" }, { state: "done" }] }),
    vary("Everybody waits", "It can't be missed.", all("fleet", () => ({ state: "waiting" }))),
  ],
  "mission-control": [
    story("Who needs you first", "Sorted by how much they need a person.", "blocks/Fleet"),
    vary("Three agents", "A small team.", first("fleet", 3)),
    vary("Your own heading", "Name the project they work for.", { title: "Hillside School", actions: undefined }),
  ],
  "run-review": [
    story("What came of it", "Outcome, work, reasons and time, in the order people ask.", "blocks/Finished"),
    vary("Kept", "A receipt takes the place of the buttons.", { decided: "Kept by you at 14:40" }),
    vary("Only the outcome", "Without reasons or time.", { trace: undefined, why: undefined, facts: undefined }),
  ],
  "studio-desk": [
    story("A drawing in the middle", "Project files on one side, agents on the other.", "blocks/Desk"),
    vary("Another agent", "The desk stays, the voice changes.", { agent: pixel, state: "working" }),
    phone("The drawing first, the rest behind buttons."),
  ],
  "support-widget": [
    story("In the corner of a site", "Open it, ask something, or ask for a person.", "blocks/Support"),
  ],
  "voice-call": [
    story("Talking", "The form follows the voice, the words stand under it.", "blocks/Voice"),
    every("States of a call", "Listening, thinking, speaking.", "state", ["listening", "thinking"], { cols: 2 }),
    phone("As a call looks on a phone."),
  ],
} satisfies Record<string, Look[]>
