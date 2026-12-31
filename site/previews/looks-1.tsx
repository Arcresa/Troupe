import { nadia, omar, states, suki, vera } from "../../stories/cast"
import { court, terraces, towers } from "../../stories/project"
import { all, every, first, type Look, story, vary } from "./kit"

const STATES = [...states]
/** Who an agent is, and the tools of a studio. */
export default {
  "agent-avatar-stack": [
    story("In a list of projects", "Who is at work on each project, and the state that matters most.", "uses-agents/UseAgentAvatarStack"),
    story("Sizes and counts", "The same group at several sizes.", "single/Stacks"),
    every("How many are drawn", "A count takes over from the last one drawn.", "max", [2, 3, 4, 6], { names: ["max 2", "max 3", "max 4", "max 6"], cols: 2 }),
    vary("One needs you", "The most urgent state of anyone in the group is the one that shows.", { agents: [{ ...nadia, state: "working" }, { ...vera, state: "waiting" }, { ...omar, state: "done" }], size: 64 }),
  ],
  "agent-avatar": [
    story("Large, and moving", "Move the pointer across it to turn the form.", "parts/Portrait"),
    story("Nine states", "Each state has a movement of its own, and a mark that needs no colour.", "identity/AllStates"),
    story("Six styles", "The form grows from the agent's name, in one of six building styles.", "identity/Styles"),
    story("Colours", "Every tone keeps its contrast in light and in dark.", "identity/Tones"),
    every("Frames", "A tile, a circle or nothing behind the form.", "frame", ["tile", "circle", "none"], { cols: 3 }),
    story("Following a voice", "While it speaks, the form rises with the loudness.", "voice/FollowsVoice"),
  ],
  "agent-card": [
    story("Around a result", "What an agent did stands in a tray of its own colour.", "uses-agents/UseAgentCard"),
    story("Tray and panel", "The panel is for what is worth reading.", "play/agent-card"),
    story("Several trays", "Each agent brings its own colour.", "single/Trays"),
  ],
  "agent-identity": [
    story("At the top of a conversation", "Who it is and what it is doing, in one line.", "uses-agents/UseAgentIdentity"),
    every("Three sizes", "Small leaves the purpose out, large suits a profile.", "size", ["sm", "md", "lg"], { cols: 3 }),
    every("States", "The word follows the state, unless you write your own.", "state", ["thinking", "waiting", "done", "error"], { cols: 2, set: { activity: undefined } }),
    story("In different places", "Lists, headers and profiles use the same order.", "identity/Identity"),
  ],
  "agent-listing": [
    story("A shop window", "Agents to take on, side by side.", "life/Listing"),
    story("One card", "What it does, what it is good at, and a fact that helps to choose.", "play/agent-listing"),
    vary("Already yours", "The button gives way to a plain word.", { added: true }),
    vary("Only the basics", "Everything but the name and the sentence can be left out.", { skills: undefined, by: undefined, fact: undefined }),
  ],
  "agent-picker": [
    story("Choose one of six", "Arrow keys move between the cards.", "identity/Picker"),
    vary("A choice of two", "The cards share the room there is.", (p) => ({ agents: (p.agents as object[]).slice(0, 2) })),
    vary("With their state", "Whoever is busy says so before being asked.", { agents: [{ ...nadia, state: "working" }, { ...vera, state: "idle" }, { ...suki, state: "offline" }], value: "vera" }),
  ],
  "agent-scope": [
    story("Three agents, one layout", "The same card three times. Only the agent is different.", "uses-agents/UseAgentScope"),
    story("What it hands down", "Colour, name and state reach everything inside.", "play/agent-scope"),
    story("Beside each other", "Any number of agents on one page, each with its own colour.", "identity/Scope"),
  ],
  "agent-select": [
    story("In a form", "Who should do it, next to the other questions.", "uses-agents/UseAgentSelect"),
    story("In a sentence", "As small as the words around it.", "single/ChooseShort"),
    story("On its own", "As small as any other select.", "play/agent-select"),
  ],
  "agent-spec": [
    story("The whole setup", "Model, instructions and tools. Open a tool to see what it takes.", "ai/SetUp"),
    vary("Without tools", "An agent that only reads and writes.", { tools: undefined, output: undefined }),
    vary("Another agent", "The colour and the form follow the agent.", { agent: omar, model: "Swift", instructions: "Write short, friendly letters. Ask before anything is sent." }),
  ],
  "agent-state-label": [
    story("In a table of runs", "A mark and a word, readable without colour.", "uses-agents/UseAgentStateLabel"),
    every("Every state", "Nine states, nine marks, nine words.", "state", STATES, { cols: 3 }),
    story("Your own words", "Something more specific than the default word.", "single/StateWords"),
  ],
  "avatar-studio": [
    story("Design a form", "Seed, style, colour and cut, with undo and export.", "identity/Studio"),
    vary("Starting from a name", "Any text can be the first seed.", { name: "Zuri", defaultValue: "Zuri" }),
  ],
  avatar: [
    story("In a list of people", "Round, so that nobody takes a person for an agent.", "uses/UseAvatar"),
    every("Sizes", "Initials keep their weight at every size.", "size", [28, 40, 64, 96], { cols: 4, names: ["28", "40", "64", "96"] }),
    vary("There now", "A dot, and the same in words for a screen reader.", { online: true }),
    story("With and without a photo", "Initials stand in until the photo has arrived.", "more/People"),
  ],
  "skill-card": [
    story("One skill", "What it does, what it works with, and what to say to set it going.", "fresh/Skill"),
    story("A set of skills", "Switch each one on or off.", "fresh/Skills"),
    vary("Switched off", "It stays readable, so that people know what they are missing.", { enabled: false }, { of: "fresh/Skill" }),
    vary("Only name and sentence", "The rest is optional.", { uses: undefined, example: undefined, icon: undefined }, { of: "fresh/Skill" }),
  ],
  "state-mark": [
    story("Beside each task", "The mark alone, where a word stands next to it anyway.", "uses-agents/UseStateMark"),
    every("Every state", "Each shape is different, so colour is never needed.", "state", STATES, { cols: 3 }),
    every("Sizes", "Drawn on whole pixels at every size.", "size", [12, 16, 24, 48], { cols: 4, names: ["12", "16", "24", "48"] }),
  ],
  "adjacency-matrix": [
    story("Seven rooms", "Point at a square to see which two rooms it joins.", "studio/Neighbours"),
    vary("Four rooms", "The table is as large as the brief.", (p) => { const rooms = (p.rooms as { id: string }[]).slice(0, 4); const has = (id: string) => rooms.some((r) => r.id === id); return { rooms, links: (p.links as { a: string; b: string }[]).filter((l) => has(l.a) && has(l.b)) } }),
    vary("All wishes met", "Nothing is left to solve.", all("links", () => ({ met: true }))),
  ],
  "area-schedule": [
    story("Brief against drawing", "Every room with what was asked for, what was drawn and what is missing.", "studio/Areas"),
    vary("A strict tolerance", "Anything more than 1% off is marked.", { tolerance: 0.01 }),
    vary("In square feet", "The unit is yours.", (p) => ({ unit: "sq ft", rooms: (p.rooms as { target: number; drawn?: number }[]).map((r) => ({ ...r, target: Math.round(r.target * 10.76), drawn: r.drawn === undefined ? undefined : Math.round(r.drawn * 10.76) })) })),
  ],
  "code-check": [
    story("Some rules fail", "What fails comes first, with the place and the way out.", "studio/Compliance"),
    vary("Everything passes", "The outcome is said once, at the top.", all("checks", () => ({ outcome: "meets", advice: undefined }))),
    vary("Two rules", "A short check, straight from an answer.", first("checks", 2)),
  ],
  "design-options": [
    story("Three options", "Each measured against the same brief. One is recommended.", "studio/Options"),
    vary("Two to compare", "Side by side, with the same facts in the same order.", first("options", 2)),
    vary("None recommended", "The choice is left open.", all("options", () => ({ recommended: false }))),
  ],
  dither: [
    every("Where the dots gather", "At a corner, the bottom, the top or the end.", "from", ["corners", "bottom", "top", "end"], { cols: 2 }),
    story("Behind real content", "A quiet ground for a card or a page head.", "studio/Dots"),
    every("How full", "From a hint to nearly solid.", "strength", [0.3, 0.6, 1], { cols: 3, names: ["0.3", "0.6", "1"] }),
    vary("Large and drifting", "Bigger dots, and an edge that moves slowly.", { dot: 8, live: true }),
  ],
  "dithered-image": [
    story("A photo in dots", "Point at it, or focus it, to see the photo itself.", "more/PhotoInDots"),
    every("Size of the dots", "Small dots keep detail, large ones make a pattern.", "dot", [2, 4, 8], { cols: 3, names: ["2 pixels", "4 pixels", "8 pixels"] }),
    vary("Turned round", "Dots stand for the light parts.", { invert: true }),
  ],
  "drafting-table": [
    story("Five boards", "Drag to move, pinch or scroll to zoom, press a name to fly there.", "parts/Table"),
    vary("Without rulers and map", "Only the boards, for a small table.", { rulers: false, map: false }),
  ],
  "drawing-compare": [
    story("Two revisions", "Switch between overlay, swipe and side by side.", "studio/Revisions"),
    vary("Swipe", "Pull the line across, or use the arrow keys.", { defaultMode: "swipe" }),
    vary("Side by side", "Both sheets at the same scale.", { defaultMode: "side" }),
  ],
  "drawing-review": [
    story("Three remarks", "Accept or dismiss them one by one. The place is marked on the sheet.", "studio/Review"),
    vary("One remark", "Short enough to stand inside an answer.", first("redlines", 1)),
  ],
  "generated-image": [
    story("Made and being made", "It comes through dots as it is made.", "ai/MadePicture"),
    vary("Halfway there", "The room is kept, so nothing jumps when it arrives.", { src: undefined, progress: 48 }),
    vary("It went wrong", "Said in words, in the place where the picture would be.", { src: undefined, error: "The picture could not be made. Try fewer words." }),
  ],
  "image-variations": [
    story("Five variations", "Choose one, and ask for more like it.", "studio/Pictures"),
    vary("Nothing chosen yet", "The first press chooses.", { value: null }),
    vary("Two of them", "A short row stays a row.", (p) => ({ items: (p.items as object[]).slice(0, 2), value: "1" })),
  ],
  "issue-list": [
    story("Four open points", "Owner, date and discussion. Open one to answer.", "studio/Issues"),
    vary("One issue", "For the side of a drawing.", first("issues", 1)),
    vary("All solved", "Nothing is open. The closed ones are under All.", (p) => ({ issues: (p.issues as object[]).map((i) => ({ ...i, topic_status: "Closed" })) })),
  ],
  "massing-model": [
    story("Turning by itself", "In steps, like a model on a turntable.", "studio/Turntable"),
    story("Being built", "How much stands can follow progress.", "studio/BuiltUp"),
    every("Time of day", "The sun moves, and the shadows with it.", "hour", [8, 12, 17], { cols: 3, names: ["8:00", "12:00", "17:00"] }),
    every("Three schemes", "Any function of x and y can be a building.", "massing", [court, terraces, towers], { cols: 3, names: ["Courtyard", "Terraces", "Towers"] }),
    vary("Cut open", "A cut along one line shows the inside.", { cut: 0, spin: false }),
  ],
  "material-list": [
    story("Three materials", "Swap one, and carbon and price follow.", "studio/Materials"),
    vary("One material", "A single question inside an answer.", first("lines", 1)),
    vary("Prices in pounds", "The sign before a price is yours.", { currency: "£" }),
  ],
  "section-cut": [
    story("A courtyard", "Pull the line through the plan, and the section follows.", "life/Cut"),
    vary("Terraces", "Another massing, the same cut.", { name: "Terraces", massing: terraces }),
    vary("Over the limit", "What stands too high is marked.", { limit: { height: 11 } }),
  ],
  "selection-frame": [
    story("What you are talking about", "The frame says which part is meant.", "uses-agents/UseSelectionFrame"),
    story("Name and measure", "Written on the frame, as on a drawing.", "play/selection-frame"),
    vary("At work", "The edge marches while something is going on inside.", { live: true }),
    story("Around a picture", "For drawings, images and whole cards.", "studio/Frame"),
  ],
  "sheet-set": [
    story("Six sheets", "Choose what to issue. Drafts say so.", "studio/SheetIndex"),
    vary("More on the way", "The list can be used while the rest arrives.", { loading: true }),
    vary("Ready to issue", "Every sheet has been checked.", all("sheets", () => ({ status: "checked" }))),
  ],
  "sheet-viewer": [
    story("Move around a drawing", "Drag, scroll, pinch, or use the arrow keys and plus and minus.", "studio/LookClosely"),
    vary("The whole sheet", "Starts with everything in view.", { defaultZoom: 1 }),
  ],
  stacking: [
    story("Four floors", "Move a room to another floor with its buttons.", "studio/Floors"),
    vary("Two floors", "The bars keep their scale.", (p) => { const floors = (p.floors as { id: string }[]).slice(-2); return { floors, blocks: (p.blocks as { floor: string }[]).filter((b) => floors.some((f) => f.id === b.floor)) } }),
    vary("Too much on one floor", "What does not fit is marked and counted.", (p) => ({ blocks: (p.blocks as object[]).map((b, i) => ({ ...b, ...(i < 4 && { floor: (p.floors as { id: string }[])[0].id }) })) })),
  ],
  "sun-study": [
    story("Move the sun", "Pull the slider through the day.", "parts/SunSlider"),
    story("One day in light", "The hour, the shadow and how long the court is lit.", "studio/Sun"),
    vary("Towers at eight", "Long shadows in the morning.", { massing: towers, name: "Three towers", defaultHour: 8 }),
  ],
} satisfies Record<string, Look[]>

