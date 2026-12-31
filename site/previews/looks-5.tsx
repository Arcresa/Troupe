import { bruno, nadia, omar, vera } from "../../stories/cast"
import { all, every, first, type Look, story, vary } from "./kit"

/** Ways through a product, surfaces and small parts, the look and how it moves, and the work of a studio. */
export default {
  breadcrumb: [
    story("Above a page", "Every step but the last is a link.", "uses/UseBreadcrumb"),
    vary("Deep down", "The middle ones go into a menu.", { max: 3, items: ["Projects", "Harbour Library", "Drawings", "Ground floor", "Stair 2"].map((label) => ({ label, href: "#components-breadcrumb" })) }),
    vary("Two steps", "One way up.", (p) => ({ items: (p.items as object[]).slice(-2) })),
    story("In different places", "With icons, and in narrow columns.", "more/WhereItIs"),
  ],
  "chapter-nav": [
    story("Through a report", "Where you are, how far it is, and every chapter one press away.", "moments/Chapters"),
  ],
  checklist: [
    story("One done, three to go", "Each step leads to where it is done.", "life/FirstSteps"),
    vary("Nearly there", "The line above fills with every step.", all("steps", (_, i) => ({ done: i < 3 }))),
    vary("All done", "It says so, and can go.", all("steps", () => ({ done: true }))),
  ],
  dock: [
    story("Over a drawing", "Views and the main action, always within reach.", "more/FloatingBar"),
    vary("Without a logo", "Only the ways through.", { brand: undefined }),
  ],
  "navigation-menu": [
    story("A panel open", "Each way with a line about what is there.", "more/SiteLinks"),
    vary("Closed", "A quiet row of words.", { value: null }),
  ],
  pagination: [
    story("Under a table", "Pages of a long list.", "uses/UsePagination"),
    every("Start, middle, end", "It keeps its width, so the arrows stay under the pointer.", "page", [1, 6, 12], { cols: 1, names: ["Page 1", "Page 6", "Page 12"], set: { pages: 12 } }),
    vary("Four pages", "All of them, without a gap.", { pages: 4, page: 2 }),
  ],
  "scroll-progress": [
    story("Above a report", "Scroll the text. How it is shown can be chosen below it.", "fresh/Reading"),
  ],
  "shortcut-list": [
    story("Press a key", "The keys in the list go down with yours.", "extra/Keys"),
    vary("On a Mac", "The same shortcuts, with the signs of that keyboard.", { system: "mac" }),
    vary("One group", "At the side of a page.", first("groups", 1)),
  ],
  sidebar: [
    story("Beside a drawing", "Groups, counts and the person at the bottom.", "more/DownOneSide"),
    story("Narrow", "Icons only. Every icon keeps its name.", "more/NarrowSide"),
    vary("Without top and bottom", "Only the list.", { header: undefined, footer: undefined }),
  ],
  steps: [
    story("The third of four", "What is done, where you are, what comes.", "primitives/Progression"),
    vary("At the start", "Nothing is done yet.", (p) => ({ current: (p.steps as { id: string }[])[0].id })),
    vary("Two steps", "The shortest there is.", (p) => ({ steps: (p.steps as { id: string }[]).slice(0, 2), current: (p.steps as { id: string }[])[1].id })),
  ],
  "table-of-contents": [
    story("Beside a report", "The mark follows the reader. Press a name to go there.", "extra/Contents"),
    vary("Your own heading", "In your words.", { label: "The report" }),
  ],
  tabs: [
    story("Views of one option", "The line slides to the one that is open.", "parts/TabbedModel"),
    story("More than fit", "The row scrolls, and shows that there is more.", "parts/ManyTabs"),
  ],
  tree: [
    story("Layers and files", "Open and close with the arrow keys. Ticks go down to everything inside.", "primitives/Trees"),
    vary("All closed", "Only the first level.", { defaultOpen: [] }),
    vary("Without ticks", "Only to look round.", { checked: undefined }),
  ],
  accordion: [
    story("Two questions", "Opening one closes the other.", "play/accordion"),
    vary("Several open", "Any number at a time.", { type: "multiple", defaultValue: ["a", "b"], collapsible: undefined }),
    story("Common questions", "On a page of their own.", "more/Answers"),
  ],
  "aspect-ratio": [
    story("Around pictures", "The place is kept until the picture is there.", "uses/UseAspectRatio"),
    every("Shapes", "Width divided by height.", "ratio", [1, 1.5, 1.778], { cols: 3, names: ["1 to 1", "3 to 2", "16 to 9"] }),
    story("With drawings", "Any content, not only pictures.", "more/Shapes"),
  ],
  badge: [
    story("In a list", "The state of each sheet.", "uses/UseBadge"),
    every("Looks", "Always a word. The colour only helps.", "variant", ["neutral", "outline", "success", "warning", "destructive"], { cols: 3 }),
    story("In other places", "Beside headings, in tabs and on cards.", "parts/BadgesInPlace"),
  ],
  banner: [
    story("Across the page", "News with a drawing-office pattern behind it.", "extra/News"),
    every("How loud", "Plain, strong, or in the agent's colour.", "kind", ["plain", "strong", "agent"], { cols: 1 }),
    every("Patterns", "Four of the twelve.", "pattern", ["dots", "waves", "bricks", "hatch"], { cols: 1, set: { children: undefined } }),
  ],
  "bento-grid": [
    story("Five things about a studio", "Wide and tall fields, packed without holes.", "fresh/Bento"),
    vary("Two across", "Larger fields.", { columns: 2 }),
    vary("Lower rows", "More of them on a page.", { row: 150 }),
  ],
  boundary: [
    story("One of three broke", "The other two go on working.", "parts/OneOfThree"),
    story("What it says", "Press the button to see what it says, and how it comes back.", "primitives/BrokenPart"),
  ],
  card: [
    story("In use", "A surface with an edge, for things that belong together.", "uses/UseCard"),
    story("On its own", "Nothing but the surface.", "play/card"),
    story("Three side by side", "With pictures on top.", "single/Cards"),
  ],
  carousel: [
    story("Four options", "The next one looks round the corner.", "more/Slides"),
    vary("One at a time", "As wide as the page.", { slideWidth: "100%" }),
    vary("Several at once", "Small slides, side by side.", { slideWidth: "46%" }),
  ],
  countdown: [
    story("Until a tender closes", "It counts, and never blinks.", "extra/Tender"),
    story("In a line of text", "Small, beside what it is about.", "extra/Soon"),
    every("How exact", "Down to seconds, or only days.", "down", ["seconds", "minutes", "days"], { cols: 1 }),
  ],
  "data-table": [
    story("Rooms", "Sort, tick and total.", "primitives/Table"),
    vary("On its way", "What is there stays, a little lighter.", { loading: true }),
    vary("Empty", "It says what would be here.", { rows: [], footer: undefined, empty: "No rooms yet. Add the first one, or import a brief." }),
    vary("Three rows", "Without a total.", (p) => ({ rows: (p.rows as object[]).slice(0, 3), footer: undefined })),
  ],
  "description-list": [
    story("Facts about a project", "Names beside what they name. Some can be copied.", "extra/Facts"),
    story("In a grid", "For a wide page.", "extra/FactsGrid"),
    vary("One above the other", "For a narrow column.", { layout: "above" }),
    vary("Without lines", "Quieter, for a short list.", { lines: false }),
  ],
  disclosure: [
    story("What is in it", "One line that opens.", "uses/UseDisclosure"),
    vary("Nothing inside", "With nothing to show there is nothing to press.", { empty: true }),
    story("Questions", "Several, each on its own.", "parts/Questions"),
  ],
  "feature-table": [
    story("Three ways to work", "Line by line, with the names always in sight.", "fresh/Compare"),
    vary("One group", "A short comparison.", first("groups", 1)),
  ],
  "flip-card": [
    story("An agent, front and back", "Press it to turn it.", "fresh/Flip"),
    vary("Beginning with the back", "Where the details matter more.", { defaultFlipped: true }),
    vary("Upwards", "It turns the other way.", { axis: "upwards" }),
  ],
  item: [
    story("Files", "A picture, two lines and what can be done.", "uses/UseItem"),
    every("Looks", "Plain in a list, with an edge when it stands alone.", "variant", ["plain", "outline", "muted"], { cols: 1 }),
    vary("Chosen", "The current one is marked.", { current: true }),
    story("Many kinds", "Links, buttons, pictures and badges.", "more/Rows"),
  ],
  kbd: [
    story("In a list of shortcuts", "Drawn as keys.", "uses/UseKbd"),
    vary("Plain", "For the end of a menu row.", { plain: true }),
    story("More keys", "Single ones and combinations.", "single/Keys"),
  ],
  marquee: [
    story("Agents passing by", "Point at it and it waits. A button stops it for good.", "extra/Passing"),
    vary("The other way", "From left to right.", { towards: "end" }),
    vary("Faster, further apart", "Pixels a second, and pixels between.", { speed: 90, gap: 72 }),
  ],
  progress: [
    story("Three files", "How far each one is.", "uses/UseProgress"),
    every("From start to end", "The dots show what is still to come.", "value", [8, 50, 100], { cols: 1, names: ["8%", "50%", "100%"] }),
    vary("Nobody knows", "It moves, and claims nothing.", { value: undefined }),
    story("In an agent's colour", "And with a word beside it.", "single/HowFar"),
  ],
  prose: [
    story("Plain HTML", "Headings, lists, quotes and tables without a single class.", "more/Written"),
  ],
  resizable: [
    story("Drawing and notes", "Drag the line, use the arrow keys, or press it twice.", "more/MoveTheLine"),
  ],
  "scroll-area": [
    story("Three ways to scroll", "Down, across, and both.", "parts/ScrollAreas"),
    story("Quiet bars", "Only there when they are needed.", "parts/QuietBars"),
  ],
  "scroll-region": [
    story("A drawing larger than the page", "The browser's own scrolling, reachable with the Tab key.", "single/Native"),
  ],
  "scroll-scene": [
    story("A day on the quay", "Scroll inside, and the sun moves on.", "moments/StandsStill"),
  ],
  separator: [
    story("Between facts", "Standing lines in a row of numbers.", "uses/UseSeparator"),
    story("Lying and standing", "Both kinds in one text.", "single/Lines"),
    story("On its own", "A line of dots.", "play/separator"),
  ],
  skeleton: [
    story("One here, one on its way", "The shape keeps the place, so nothing jumps.", "uses/UseSkeleton"),
    story("A whole card", "A small picture, some lines and a large field.", "single/Coming"),
    story("A picture and two lines", "Put together from plain bars.", "play/skeleton"),
  ],
  spinner: [
    story("Beside the words", "For something that takes a moment.", "uses/UseSpinner"),
    every("Sizes", "From a line of text to a whole panel.", "size", [16, 24, 40], { cols: 3, names: ["16", "24", "40"] }),
    story("In buttons and rows", "Where it stands in for an icon.", "more/Busy"),
  ],
  table: [
    story("Options compared", "Numbers line up at the end.", "uses/UseTable"),
    story("With an edge", "It scrolls inside its own box.", "play/table"),
    story("A longer one", "With a head that stays.", "more/PlainTable"),
  ],
  "tilt-card": [
    story("Leaning to the pointer", "Move across it. What lies above moves more.", "fresh/Tilt"),
    vary("A strong lean", "For a cover.", { lean: 18, lift: 60 }),
    vary("Nothing above", "Only the card.", { above: undefined }),
  ],
  arrivals: [
    story("New ones on top", "What was there stays still.", "single/Newcomers"),
    story("In a feed", "News of the last minutes.", "uses-agents/UseArrivals"),
  ],
  "color-picker": [
    story("Any colour", "By eye, by number, or from the screen. It says how well it reads.", "more/AnyColour"),
    vary("Two swatches", "Your own colours to start from.", first("swatches", 2)),
    vary("Without a check", "Where nothing is written on it.", { against: undefined }),
  ],
  direction: [
    story("Both ways", "The same card in English and in Arabic.", "more/BothWays"),
  ],
  "motion-toggle": [
    story("Stop everything that moves", "One switch for the whole page.", "identity/PauseMotion"),
  ],
  "portal-scope": [
    story("Inside one element", "Menus stay in the box, so that full screen works.", "parts/FullScreen"),
  ],
  roll: [
    story("A state that changes", "The old words roll away under the new ones.", "single/Rolling"),
  ],
  shimmer: [
    story("In a run", "The line that is going on right now.", "uses-agents/UseShimmer"),
    story("On its own", "Light passes over the words.", "play/shimmer"),
    story("In several places", "Titles, rows and buttons.", "more/GoingOn"),
  ],
  swap: [
    story("Two icons, one place", "Copy turns into a tick, and back.", "single/TwoIcons"),
  ],
  "text-reveal": [
    story("Words out of dots", "Once, when it is first seen.", "play/text-reveal"),
    every("Three ways", "Words, letters, or letters that look for their place.", "how", ["words", "letters", "search"], { cols: 1 }),
    story("On a page", "A heading and what follows it.", "extra/Arriving"),
  ],
  "theme-customizer": [
    story("Everything", "Colours, corners, type and pace, ready to copy.", "more/MakeItYours"),
    vary("Without light and dark", "Where the page already has a switch for it.", { hideMode: true }),
  ],
  "theme-picker": [
    story("Light, dark, or the device's own", "Each with a small picture of it.", "more/ThreeThemes"),
  ],
  "theme-toggle": [
    story("Sun and moon", "One turns into the other, dot by dot.", "more/DayAndNight"),
  ],
  ticker: [
    story("Numbers that change", "Only the digits that change turn over.", "more/Counting"),
    vary("In dollars", "Any way of writing it.", { value: 1284.5, format: (n: number) => `$${n.toFixed(2)}` }),
  ],
  "tide-field": [
    story("Behind an agent", "Its colours, drifting while it works.", "tide/Field"),
    story("Five shapes", "Edges, middle, bottom, top, or everywhere.", "tide/Shapes"),
    story("Colours", "Every agent brings its own.", "tide/Colours"),
    every("How high", "Feed it a voice, or progress.", "level", [0.2, 0.5, 1], { cols: 3, names: ["0.2", "0.5", "1"] }),
  ],
  tide: [
    story("From one state to the next", "The colours carry the change across.", "tide/Turn"),
    story("In rows", "A narrow line that passes quickly.", "tide/Row"),
    story("From any side", "Or from the button that was pressed.", "tide/Sides"),
    story("Over a surface", "Without changing what is on it.", "tide/Wash"),
  ],
  "agent-city": [
    story("A city that spells a word", "Point at a letter to see who works there. Press it, and it is built again.", "life/City"),
    story("A short word", "Any word of up to eight letters. The avatar says how each one is built.", "life/CityShort"),
    story("With words over it", "Room below for your own heading and button.", "life/CityWords"),
    vary("The light closes", "Tie it to scrolling, and the city goes down to one dot.", { close: { by: 0.45, x: 0.5, y: 0.5 } }),
    vary("Larger dots", "Coarser, and lighter to draw.", { dot: 6 }),
  ],
  "agent-house": [
    story("The studio in section", "A room for each agent. The light is on where someone works.", "life/House"),
    vary("Nobody chosen", "The whole house.", { value: null }),
    vary("One floor", "For a small team.", first("floors", 1)),
  ],
  "comment-thread": [
    story("About stair 2", "People and agents in one conversation.", "life/Thread"),
    vary("Settled", "It can be read, and opened again.", { resolved: true }),
    vary("Someone is writing", "It says who.", { writing: "Lena Brandt" }),
  ],
  "mention-input": [
    story("Call someone with @", "People and agents in the same list.", "life/Mention"),
    vary("Your own words", "The box and the button say what happens here.", { placeholder: "Write to the team", submitLabel: "Post" }),
  ],
  "night-shift": [
    story("One night", "A lit window for every job. Press one for what came of it.", "life/Night"),
    vary("Two agents", "Two columns of windows.", (p) => ({ agents: [nadia, vera], runs: (p.runs as { agentId: string }[]).filter((r) => ["nadia", "vera"].includes(r.agentId)), value: null })),
    vary("Nothing chosen", "The whole night at a glance.", { value: null }),
  ],
  notifications: [
    story("Behind a bell, and as a list", "What needs you comes first.", "life/News"),
    vary("All read", "Quiet, but still there.", all("items", () => ({ unread: false })), { part: "Notifications NotificationBell" }),
    vary("Nothing new", "An empty list says so.", { items: [] }, { part: "Notifications NotificationBell" }),
  ],
  "phase-plan": [
    story("Eight phases", "Who carries each part, and where today is.", "life/Phases"),
    vary("Four phases", "The scale follows the time.", first("phases", 4)),
  ],
  presence: [
    story("Three on one sheet", "Their pointers, and what they are doing.", "life/Together"),
    vary("One other", "Only Vera.", first("people", 1)),
  ],
  "sticky-note": [
    story("On a wall", "One thought on each.", "moments/Notes"),
    every("Colours", "Twelve tones. An agent's note has its own.", "tone", ["signal", "ochre", "verdigris", "cobalt"], { cols: 4 }),
    every("By an agent", "In its own colour, with its form.", "by", [nadia, bruno, omar, vera], { cols: 4, names: ["Nadia", "Bruno", "Omar", "Vera"], set: { tone: undefined } }),
  ],
  "task-board": [
    story("Four columns", "Move a task by dragging, or with its menu.", "life/Tasks"),
    vary("Two columns", "To do, and doing.", (p) => { const columns = (p.columns as { id: string }[]).slice(0, 2); return { columns, tasks: (p.tasks as { column: string }[]).filter((t) => columns.some((c) => c.id === t.column)) } }),
    vary("Empty", "Columns wait for the first task.", { tasks: [] }),
  ],
  timeline: [
    story("Downwards", "What is done, what is going on, what comes.", "extra/Road"),
    story("Across", "From left to right where there is room.", "extra/RoadAcross"),
    vary("Dates above", "For a narrow column.", { dates: "above" }),
    vary("Three points", "The short version.", first("items", 3)),
  ],
  "version-history": [
    story("Three versions", "Look at one, or go back to it.", "life/Versions"),
    vary("The newest chosen", "Nothing to go back to.", (p) => ({ value: (p.versions as { id: string }[])[0].id })),
  ],
} satisfies Record<string, Look[]>
