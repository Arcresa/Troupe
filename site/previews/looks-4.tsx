import { omar, pixel, vera } from "../../stories/cast"
import { all, every, first, type Look, story, vary } from "./kit"

/** Numbers, things to press, things to fill in, and things that open over the page. */
export default {
  "activity-grid": [
    story("Half a year", "A square for each day. Point at one for its number.", "life/HalfAYear"),
    vary("Four months", "The grid is as long as the time you give it.", (p) => ({ days: (p.days as number[]).slice(-119) })),
    vary("A quiet time", "Days with nothing stay visible as empty squares.", (p) => ({ days: (p.days as number[]).map((d, i) => (i % 9 ? 0 : d)), unit: "run" })),
  ],
  "area-chart": [
    story("On top of each other", "Three agents over eight weeks, told apart by their dots.", "extra/Stacked"),
    vary("Each as its share", "The whole is always full.", { mode: "share" }),
    vary("In steps", "For things that change all at once.", { line: "step" }),
    vary("One line", "A single series, with its name.", (p) => ({ series: (p.series as string[]).slice(0, 1), points: (p.points as { label: string; values: number[] }[]).map((x) => ({ ...x, values: x.values.slice(0, 1) })) })),
  ],
  "bar-chart": [
    story("Three parts in each column", "Finished, stopped and failed, day by day.", "more/Columns"),
    vary("One part", "Plain columns.", (p) => ({ series: (p.series as string[]).slice(0, 1), groups: (p.groups as { values: number[] }[]).map((g) => ({ ...g, values: g.values.slice(0, 1) })) })),
    vary("Low", "For a card.", { height: 110 }),
  ],
  "bar-list": [
    story("Four amounts", "Against a full bar of 100%.", "single/Bars"),
    vary("Against the largest", "Without a limit the longest bar is full.", { max: undefined }),
    vary("With a note", "A word where a number needs one.", all("items", (_, i) => ({ note: ["Best", undefined, "Below the brief", undefined][i] }))),
  ],
  "donut-chart": [
    story("Five parts", "The sum stands in the middle.", "extra/Shares"),
    vary("Thin", "A fine ring for a card.", { thickness: 0.12 }),
    vary("A pie", "Filled to the middle.", { thickness: 1, total: undefined }),
    vary("Two parts", "Done, and still to do.", { label: "Sheets checked", total: "sheets", parts: [{ label: "Checked", value: 14 }, { label: "Still to check", value: 8 }] }),
  ],
  "dot-wall": [
    story("What is left of a budget", "One dot for each dollar. Point at a name to see its share.", "apps/Wall"),
    vary("One singled out", "The others step back.", { value: "pixel" }),
    vary("Low and wide", "As many dots in a column as you like.", { high: 5 }),
  ],
  "funnel-chart": [
    story("Five steps", "How many go on, and how many are lost on the way.", "fresh/Lost"),
    vary("Three steps", "Short enough for a card.", first("stages", 3)),
  ],
  gauge: [
    story("Several readings", "Fine, getting close and too much, in words as well.", "extra/Readings"),
    every("One scale, three values", "The word changes at the limits.", "value", [11, 14.4, 16.2], { cols: 3, names: ["11 m", "14.4 m", "16.2 m"], set: { size: 200, format: (v: number) => `${v} m` } }),
    vary("Without limits", "Just how far.", { close: undefined, over: undefined }),
  ],
  heatmap: [
    story("Squares that grow", "When people ask, by day and hour.", "fresh/Busy"),
    vary("Fields that fill", "The same numbers as a quilt.", { look: "fill" }),
    vary("Every third hour", "Fewer names above the columns.", { every: 3 }),
  ],
  leaderboard: [
    story("Who finished most", "With who went up and who went down.", "fresh/Board"),
    vary("Less is better", "For cost, time or mistakes.", { least: true, label: "Cost of a task", entries: [{ id: "a", name: "Omar", agent: omar, score: 0.14, was: 2 }, { id: "b", name: "Ida", agent: pixel, score: 0.31, was: 1 }, { id: "c", name: "Vera", agent: vera, score: 0.52, was: 3 }], format: (n: number) => `$${n.toFixed(2)}` }),
    vary("The first three", "For a small space.", first("entries", 3)),
  ],
  "line-chart": [
    story("With a limit", "What is over the line is marked.", "single/Line"),
    vary("Without a limit", "Only the line. Point at it, or use the arrow keys.", { limit: undefined }),
    vary("Low", "In the space of a card.", { height: 120 }),
  ],
  metric: [
    story("Four together", "Each number says which way it moves, and whether that is good.", "uses/UseMetric"),
    every("Better, worse, as before", "Colour never says it alone.", "change", [{ text: "12% more", direction: "up", good: true }, { text: "9 min more", direction: "up", good: false }, { text: "As before", direction: "same" }], { cols: 3, names: ["Better", "Worse", "The same"] }),
    vary("Only the number", "Where there is nothing to compare.", { change: undefined, label: "Sheets", value: "22" }),
  ],
  "option-radar": [
    story("One in front", "The others stand behind it. Press a name to change places.", "life/Radar"),
    vary("Two options", "Easier to read than three.", first("options", 2)),
    vary("Four measures", "Any number from three on.", (p) => ({ measures: (p.measures as string[]).slice(0, 4), options: (p.options as { scores: number[] }[]).map((o) => ({ ...o, scores: o.scores.slice(0, 4) })) })),
  ],
  "scatter-chart": [
    story("Cost against daylight", "Two kinds, told apart by shape. Point at one for its name.", "fresh/Options"),
    vary("Four options", "Enough to see which one stands alone.", first("points", 4)),
    vary("Low", "Wide and flat.", { height: 180 }),
  ],
  sparkline: [
    story("In a table", "The shape of each number, beside the number.", "uses/UseSparkline"),
    story("On its own", "Never without a sentence that says what it shows.", "play/sparkline"),
    every("Three shapes", "Rising, falling and steady.", "values", [[3, 5, 4, 8, 7, 11, 13, 12, 17], [16, 15, 13, 14, 10, 8, 9, 5, 4], [8, 9, 8, 7, 8, 9, 8, 8, 9]], { cols: 3, names: ["Rising", "Falling", "Steady"], set: { width: 160 } }),
  ],
  treemap: [
    story("Rooms as fields", "Larger rooms take more of the plan.", "fresh/Rooms"),
    vary("Four parts", "Fewer fields, larger names.", first("parts", 4)),
    vary("Wide", "Any shape of plan.", { ratio: 3 }),
  ],
  "button-group": [
    story("Around a drawing", "Zoom and pages, each joined into one.", "uses/UseButtonGroup"),
    every("Two directions", "Side by side, or under each other.", "orientation", ["horizontal", "vertical"]),
    story("With menus and inputs", "Not only buttons can be joined.", "more/Joined"),
  ],
  button: [
    story("At the end of a card", "One main action, one beside it, one quiet.", "uses/UseButton"),
    every("Variants", "From the one main action to a plain link.", "variant", ["primary", "secondary", "outline", "ghost", "destructive", "link"], { cols: 3 }),
    every("Sizes", "Small for toolbars, large for the first page.", "size", ["sm", "md", "lg"], { cols: 3 }),
    vary("Loading", "The words give way to a mark, and the button keeps its width.", { loading: true }),
    story("All together", "Every look and size, one that can't be used now, and icons alone.", "primitives/Buttons"),
  ],
  "command-dialog": [
    story("Search from anywhere", "Press the button, or Ctrl and J.", "single/Palette"),
  ],
  command: [
    story("Things to do", "Type to narrow, arrows to move, Enter to choose.", "primitives/Commands"),
    vary("Still looking", "What is there can be used while more arrives.", { loading: true }),
    vary("Nothing found", "It suggests what to try.", { items: [], empty: "No sheet by that name. Try a number, such as A-101." }),
    vary("Three at most", "For a small place.", { limit: 3 }),
  ],
  "copy-button": [
    story("Beside what it copies", "The icon answers, and a screen reader is told.", "extra/Copied"),
    vary("With words", "Where an icon alone would be a guess.", { words: true }),
  ],
  "hold-button": [
    story("At the end of settings", "It fills while you hold it. Let go, and nothing happens.", "uses/UseHoldButton"),
    every("How long", "Longer for things that can't be undone.", "ms", [600, 1200, 2400], { cols: 3, names: ["0.6 s", "1.2 s", "2.4 s"] }),
    story("In different looks", "Any button can ask to be held.", "more/Hold"),
  ],
  "icon-button": [
    story("Beside a name", "Every icon has a name, for the tooltip and for screen readers.", "uses/UseIconButton"),
    every("Looks", "The same variants as any button.", "variant", ["outline", "ghost", "secondary", "primary"], { cols: 4 }),
    story("With shortcuts", "The keys stand in the tooltip.", "parts/IconButtons"),
  ],
  "speed-dial": [
    story("Three behind one", "Press the button, or use the arrow keys.", "fresh/Dialled"),
    vary("Without names", "They appear when you point at one.", { names: false, defaultOpen: true }),
  ],
  "toggle-group": [
    story("Layers of a drawing", "Any number of them can be on.", "more/PressedGroup"),
    vary("None", "All of them off is fine too.", { value: [] }),
    story("Beside single toggles", "One group, and buttons on their own.", "more/Pressed"),
  ],
  toggle: [
    story("On a drawing", "A button that stays down.", "uses/UseToggle"),
    every("Sizes", "Beside inputs, and in toolbars.", "size", ["sm", "md"]),
    story("Several", "Each on its own.", "more/Pressed"),
  ],
  toolbar: [
    story("On a sheet", "One stop for the Tab key, arrows inside.", "parts/ToolsOnASheet"),
    story("All it can hold", "Buttons, choices and separators.", "primitives/Tools"),
  ],
  calendar: [
    story("One day", "Arrow keys walk through the days.", "play/calendar"),
    story("A first and a last day", "Marks show what is already planned.", "more/Month"),
    vary("Weeks start on Sunday", "Saturday, Sunday or Monday.", { weekStart: 0 }),
    vary("Only the next two weeks", "The rest can be read, not chosen.", { min: "2026-01-12", max: "2026-01-25" }),
  ],
  checkbox: [
    story("Choosing sheets", "The one at the top is partly on.", "uses/UseCheckbox"),
    every("Three states", "Off, on, and some of them.", "checked", [false, true, "indeterminate"], { cols: 3, names: ["Off", "On", "Partly"] }),
    story("All of them", "With labels, disabled and wrong.", "single/Ticks"),
  ],
  "code-input": [
    story("Signing in", "Paste the whole code, and it spreads out.", "uses/UseCodeInput"),
    every("Lengths", "As many places as the code has.", "length", [4, 6, 8], { cols: 1, names: ["4", "6", "8"] }),
    vary("Letters and digits", "For codes that are read aloud.", { letters: true, value: "HB2", groupBy: 3 }),
  ],
  combobox: [
    story("In a form", "Type to find one of many.", "uses/UseCombobox"),
    vary("Nothing chosen yet", "It says what belongs there.", { value: null }),
    vary("Not now", "Can't be used, and says so to a screen reader.", { disabled: true }),
    story("Two of them", "One chosen, one still to choose.", "single/OneOfMany"),
  ],
  "date-picker": [
    story("In a form", "Type a date, or choose one.", "uses/UseDatePicker"),
    vary("Nothing chosen yet", "It says what belongs there.", { value: null, placeholder: "Choose a day" }),
    vary("Not now", "It can still be read.", { disabled: true }),
    story("A day, and a span of days", "The same field takes a first and a last day.", "more/PickADate"),
  ],
  dial: [
    story("Settings of an agent", "Turn it, or use the arrow keys.", "uses-agents/UseDial"),
    every("Sizes", "From a row of knobs to one large one.", "size", [64, 96, 140], { cols: 3, names: ["64", "96", "140"] }),
    vary("With marks", "Steps can be seen round the edge.", { marks: 11, step: 10 }),
    story("Several", "Side by side, as on a desk.", "extra/Knobs"),
  ],
  field: [
    story("A small form", "Label, hint and control belong together.", "uses/UseField"),
    vary("With a mistake", "What is wrong and how to put it right.", { error: "There is already an agent called Nadia. Choose another name." }),
    vary("Without a hint", "When the label says enough.", { hint: undefined }),
    story("Every state", "Hint, error, and different controls.", "single/FieldStates"),
  ],
  "filter-bar": [
    story("Two filters on", "Each can be taken away alone.", "life/Filters"),
    vary("Nothing chosen", "Only the names of what can be narrowed.", { value: {}, count: 6 }),
  ],
  "image-crop": [
    story("A cover", "Drag, zoom, or use the arrow keys.", "fresh/Cropping"),
    story("A person", "Round, as it will be seen.", "fresh/CropRound"),
    vary("A wide strip", "Any shape.", { ratio: 3 }),
  ],
  "inline-edit": [
    story("A title", "Press the words to change them. Enter keeps, Escape takes back.", "fresh/Rename"),
    vary("Nothing there yet", "The placeholder says what could be.", { value: "", optional: true, placeholder: "Add a name" }),
  ],
  "input-group": [
    story("Search, price and link", "An icon, a unit or a button inside the box.", "uses/UseInputGroup"),
    story("Search with a shortcut", "The keys stand at the end.", "play/input-group"),
    story("More of them", "Every kind of thing that fits in a box.", "more/BoxesWithParts"),
  ],
  input: [
    story("In a form", "Tied to a label and a hint.", "uses/UseInput"),
    vary("Read only", "It can be copied, not changed.", { readOnly: true, defaultValue: "HB-2291" }),
    vary("Not now", "Greyed, and skipped by the keyboard.", { disabled: true }),
    story("Every state", "Empty, filled, wrong and disabled.", "single/Inputs"),
  ],
  label: [
    story("Names of controls", "Press the words, and the control answers.", "uses/UseLabel"),
    story("Above a box", "Close to what it names.", "play/label"),
    story("With different controls", "Boxes, ticks and switches.", "single/Labels"),
  ],
  "multi-combobox": [
    story("Several people", "Choose more, or take one away.", "single/Several"),
    vary("Nobody yet", "It says what belongs there.", { value: [], placeholder: "Choose who gets it" }, { of: "single/Several" }),
    vary("Not now", "What was chosen can still be read.", { disabled: true }),
  ],
  "native-select": [
    story("The browser's own list", "On a phone it opens as people know it.", "more/PhoneList"),
  ],
  "number-field": [
    story("Width and height", "Reads “1,10 m” as well as 1.1.", "uses/UseNumberField"),
    vary("Whole numbers", "Steps of one.", { value: 9, step: 1, unit: undefined, label: "Options" }),
    vary("In percent", "The unit stands behind the number.", { value: 65, step: 5, unit: "%", max: 100, label: "Share" }),
    story("Several", "In a row, with their limits.", "primitives/Numbers"),
  ],
  "password-input": [
    story("Choosing one", "What it needs is said while you type.", "uses/UsePasswordInput"),
    story("On its own", "The eye shows it, until you leave the box.", "play/password-input"),
    story("With a key", "Secrets of any kind are kept the same way.", "more/Secret"),
  ],
  "plan-picker": [
    story("Three plans", "By the month or by the year.", "life/Plans"),
    vary("In euros", "Written the way the reader writes money.", { currency: "EUR" }),
    vary("Two plans", "One for a person, one for a studio.", first("plans", 2)),
  ],
  "radio-card": [
    story("When to look", "The whole row can be pressed.", "uses/UseRadioCard"),
    story("Two cards", "With and without a second line.", "play/radio-card"),
    story("In a question", "Each answer with what follows from it.", "single/RadioCards"),
  ],
  "radio-group": [
    story("Two questions", "One answer each.", "uses/UseRadioGroup"),
    story("The smallest form", "Two short answers.", "play/radio-group"),
    story("Every state", "Chosen, not chosen, disabled.", "single/Radios"),
  ],
  rating: [
    story("How good was it", "The word changes with the square.", "extra/Rated"),
    story("An average", "For reading, not for pressing.", "extra/Average"),
    every("Three sizes", "Small for a list, large for a question.", "size", ["sm", "md", "lg"], { cols: 3, set: { words: undefined } }),
    vary("Out of ten", "As many squares as you like.", { max: 10, value: 7, words: undefined }),
  ],
  "scrub-number": [
    story("In a sentence", "Pull a number, and the rest follows.", "moments/PullANumber"),
  ],
  segmented: [
    story("Above a drawing", "One of a few, at once.", "uses/UseSegmented"),
    vary("Two of them", "For either, or.", { options: [{ value: "plan", label: "Day" }, { value: "month", label: "Month" }], value: "plan" }),
    vary("Five of them", "They wrap when there is no room.", { options: ["Today", "Week", "Month", "Quarter", "Year"].map((l) => ({ value: l, label: l })), value: "Week" }),
    story("With icons", "An icon beside the word, never instead of it.", "single/Segments"),
  ],
  select: [
    story("In a form", "A line under an option says what it means.", "uses/UseSelect"),
    every("Two looks", "With an edge in forms, without one in toolbars.", "variant", ["outline", "ghost"], { part: "SelectTrigger" }),
    story("Every state", "Chosen, empty, not now, and without an edge.", "parts/SelectLooks"),
  ],
  "signature-pad": [
    story("Sign by hand", "Or type your name, if a pen is not for you.", "extra/Signing"),
    vary("Typed", "It counts just as much.", { value: { how: "typed", strokes: [], name: "Lena Brandt" } }),
    vary("A thick pen", "As thick as you like.", { pen: 5, ratio: 4 }),
  ],
  slider: [
    story("Time of day", "Spoken in words: three in the afternoon.", "uses/UseSlider"),
    vary("From one to another", "Two handles for a span.", { value: [20, 70], label: "Between" }),
    vary("Steps of 25", "It stops where it should.", { step: 25, value: [50] }),
    story("Several", "In a panel.", "parts/Sliders"),
  ],
  switch: [
    story("Three settings", "Each with a line that says what it does.", "uses/UseSwitch"),
    story("On its own", "It takes effect at once.", "play/switch"),
    story("Every state", "On, off and disabled.", "single/Switches"),
  ],
  "tag-input": [
    story("Words to find it by", "Enter or a comma makes a word. Backspace takes the last one away.", "uses/UseTagInput"),
    vary("Three at most", "It says when it is full.", { value: ["daylight", "shadow", "glare"], max: 3 }),
    vary("Empty", "The placeholder says what belongs there.", { value: [], placeholder: "Add a skill" }),
    story("With a hint", "The line under it says how it works.", "life/Tags"),
  ],
  textarea: [
    story("Grows with its text", "Until it is as high as it should get.", "single/LongText"),
    vary("Two lines", "For a short remark.", { rows: 2, value: undefined, placeholder: "Add a remark" }),
  ],
  "time-field": [
    story("Every morning", "Type “9” or “14.30”. It knows what you mean.", "extra/Starts"),
    story("Every half hour", "Between two times.", "extra/Half"),
    vary("Morning and afternoon", "The twelve-hour clock.", { clock: 12 }),
    vary("Not now", "It can still be read.", { disabled: true }),
  ],
  wizard: [
    story("Three questions", "It goes on when the answer is good enough.", "fresh/NewProject"),
    vary("Two questions", "The line above counts them.", first("steps", 2)),
  ],
  "alert-dialog": [
    story("Before something is gone", "Press Delete to see it. The safe button has the focus.", "single/AskBefore"),
  ],
  "context-menu": [
    story("On a drawing", "The right button, a long press, or the menu key.", "more/RightButton"),
  ],
  dialog: [
    story("Share something", "One thing to deal with, then back to where you were.", "parts/DialogOpen"),
    vary("Small", "For a single question.", { size: "sm", description: undefined }),
    vary("Large", "For something to look at.", { size: "lg" }),
  ],
  drawer: [
    story("From below", "Drag it down, press outside, or use Escape.", "more/DrawerUp"),
    vary("Without a line below the heading", "When the heading says enough.", { description: undefined }),
  ],
  "hover-card": [
    story("More about a name", "On pointing at it, and on focus.", "single/OpenHoverCard"),
  ],
  lightbox: [
    story("Four pictures", "Press one, then walk through them with the arrow keys.", "fresh/Look"),
    vary("Small ones", "More in a row.", { small: 110 }),
  ],
  menu: [
    story("Actions of an option", "Groups, icons, shortcuts and a warning at the end.", "parts/MenuOpen"),
  ],
  menubar: [
    story("Of a whole program", "Arrow keys go from menu to menu.", "more/ProgramMenus"),
  ],
  popover: [
    story("Small settings", "Beside the button that opened them.", "single/OpenPopover"),
    story("Beside a hover card", "One opens on a press, the other only adds a detail.", "parts/PopoverAndCard"),
  ],
  "selection-menu": [
    story("Mark some words", "What can be done with them comes up beside them.", "fresh/Marked"),
  ],
  sheet: [
    story("From the end", "Details of what stands beside them.", "parts/SheetOpen"),
    vary("From the start", "For a menu.", { side: "start" }),
  ],
  "toast-card": [
    story("With a way back", "What happened, and an undo.", "play/toast-card"),
    every("Went well, went wrong", "An icon, a word and an edge.", "kind", ["done", "problem"], { cols: 2 }),
    vary("Time running out", "The seconds that are left.", { left: 4 }),
    story("All kinds", "From a word to a question.", "parts/ToastLooks"),
  ],
  toast: [
    story("Send one", "They stack, and wait while you point at them.", "primitives/Messages"),
    story("How they look", "Every kind, standing still.", "parts/ToastLooks"),
  ],
  tooltip: [
    story("On a row of tools", "The name, and the key that does the same.", "uses/UseTooltip"),
    story("With a picture", "Point at a tool to see what it does.", "parts/WithPictures"),
    story("Where they help", "And where the words should be on the page instead.", "parts/GoodReasons"),
    story("As notes on a drawing", "At the end of a leader line.", "parts/Notes"),
  ],
  tour: [
    story("Three stops", "Press the button, then go on with the arrow keys.", "life/Walkthrough"),
  ],
} satisfies Record<string, Look[]>
