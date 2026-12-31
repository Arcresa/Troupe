import { nadia, omar, pixel, suki, vera } from "../../stories/cast"
import { Button } from "@/components/troupe/button"
import { all, every, first, type Look, story, vary } from "./kit"

/** Talking with an agent, what stands inside its replies, and the moments when it needs a person. */
export default {
  "agent-message": [
    story("In a conversation", "Who speaks is said once, then the words have the room.", "uses-agents/UseAgentMessage"),
    story("A finished answer", "With what it did, and what can be done with it.", "single/Answered"),
    every("While it is at work", "The state stands beside the name until the answer is there.", "state", ["thinking", "working", "speaking", "error"], { cols: 2 }),
    vary("Going on", "The name is left out when the message before it came from the same agent.", { continued: true, state: "done" }),
  ],
  attachments: [
    story("Three files", "Name, size, and what the agent found inside.", "single/OnlyFiles"),
    vary("On their way", "Each file shows how far it is.", all("files", (_, i) => ({ progress: [35, 70, 90][i], note: undefined }))),
    vary("All read", "What the agent found stands with each file.", all("files", (_, i) => ({ progress: undefined, error: undefined, note: ["14 sheets found", "1 model, 3 floors", "12 pages"][i] }))),
  ],
  "branch-map": [
    story("Two ways through", "Every turn of the conversation. Press one to go back to it.", "moments/TwoWays"),
    vary("Standing at the start", "Where you are is marked, and so is the way there.", { value: "1" }),
    vary("A short talk", "With no fork it is a plain line.", first("turns", 3)),
  ],
  composer: [
    story("Ready to write", "Files, tools and a send button. Enter sends, Shift and Enter makes a new line.", "conversation/MessageBox"),
    vary("While the agent answers", "Send turns into stop.", { status: "streaming" }),
    vary("Only text", "Everything around the box can be left out.", { attachments: false, tools: undefined, placeholder: "Ask anything" }),
    vary("Writing ahead", "The next message can be written, and waits its turn.", { status: "streaming", allowQueue: true, value: "Then compare the three best" }),
  ],
  "conversation-list": [
    story("Under the day", "Pinned ones first. Each row has its own menu.", "fresh/Talks"),
    vary("Without a search box", "For people with a handful of conversations.", { searchable: false }),
    vary("The first two", "Short lists need no headings to be clear.", first("conversations", 2)),
    vary("Nothing yet", "An empty list says so.", { conversations: [] }),
  ],
  conversation: [
    story("Following new text", "It stays at the end while text arrives, unless you scroll up.", "conversation/ScrollingHistory"),
    story("Whole answers in it", "Diagrams, tables and tools stand between the messages.", "conversation/FromAiSdk"),
  ],
  "drop-zone": [
    story("Drop, or choose", "The button does the same as dropping.", "single/Drop"),
    vary("Pictures only", "What is allowed is said before anybody tries.", { hint: "JPG or PNG, up to 10 MB", accept: ".jpg,.png", maxSize: 10000000 }),
  ],
  "empty-state": [
    story("The first step", "What will be here, and one button that gets there.", "single/NothingYet"),
    vary("Nothing found", "After a search, the way back is the way on.", { title: "Nothing found for “lift”", children: "Try a shorter word, or look in every project.", picture: undefined, actions: <Button variant="outline">Look in every project</Button> }),
    vary("Only words", "Where there is nothing to press.", { actions: undefined }),
  ],
  feedback: [
    story("What went wrong", "Two presses, and a line of text for whoever wants to.", "agents/WhatWentWrong"),
    vary("Your own reasons", "The reasons fit what the agent does.", { title: "What was wrong with the drawing?", reasons: [{ value: "scale", label: "Wrong scale" }, { value: "old", label: "Old revision" }, { value: "missing", label: "Something is missing" }] }),
    vary("Sent", "It says what happens with it.", { sent: "Vera reads this before her next check." }),
  ],
  "ghost-input": [
    story("The rest of a sentence", "Tab takes the suggestion, typing on ignores it.", "fresh/Ghost"),
    vary("One line", "As a title or a subject.", { value: "The stair in ", rows: 1, label: "Subject" }),
    vary("Empty", "It waits until there is something to go on.", { value: "", placeholder: "Start your letter" }),
  ],
  marker: [
    story("Between messages", "A new day, and where the unread part starts.", "uses-agents/UseMarker"),
    every("Two kinds", "A point in time, or the start of what is new.", "kind", ["time", "new"], { names: ["time", "new"] }),
    story("In a long talk", "Days group the messages.", "ai/NewDay"),
  ],
  "message-actions": [
    story("Under a reply", "Copy, try again, and say whether it was good.", "single/Actions"),
    every("After a vote", "The vote stays visible and can be changed.", "feedback", [undefined, "good", "bad"], { names: ["Not yet", "Good", "Bad"], cols: 3 }),
  ],
  "message-branch": [
    story("Two of three", "Step through several answers to one message.", "ai/SeveralAnswers"),
    vary("The last one", "At the end, the arrow says that there is no more.", { current: 5, count: 5 }),
  ],
  "message-parts": [
    story("Straight from the AI SDK", "Text, thinking, tools and sources, each drawn by its own component.", "conversation/FromAiSdk"),
    vary("The first steps", "Before the answer is there.", first("parts", 3)),
  ],
  notice: [
    story("Above a list of sheets", "What is the matter, and the button that solves it.", "uses/UseNotice"),
    every("Three kinds", "Icon, tint and a spoken word change together.", "kind", ["info", "warning", "error"], { cols: 1 }),
    story("Said by an agent", "In the middle of a conversation.", "conversation/Notices"),
  ],
  "open-in": [
    story("Take a question along", "Opens another program with the question already in it.", "ai/TakeItAlong"),
    vary("Other words", "The button says what you want it to say.", { children: "Ask elsewhere" }),
  ],
  "prompt-library": [
    story("Prompts of a studio", "Choose one, fill the gaps, use it.", "extra/Prompts"),
    vary("Another one open", "It can start with the prompt that fits the page.", (p) => ({ defaultValue: (p.prompts as { id: string }[])[2].id })),
    vary("Two prompts", "A small set needs no topics.", first("prompts", 2)),
  ],
  queue: [
    story("Above the message box", "What waits while the agent is busy. Change it, move it, take it back.", "parts/QueueAboveTheBox"),
    vary("Four in line", "The order is the order in which they are sent.", { items: ["Then compare the three best", "Draw the winner at 1:200", "Write to the engineer", "Put it in the project"].map((text, i) => ({ id: `${i}`, text })) }),
    vary("One left", "A single message can only be changed or taken back.", first("items", 1)),
  ],
  "reaction-bar": [
    story("Under a message", "Press one to join in, press again to take it back.", "fresh/Reactions"),
    every("Two sizes", "Small for a comment, medium for a message.", "size", ["sm", "md"]),
    vary("Only two", "Show only what has been used.", first("reactions", 2)),
  ],
  response: [
    story("Arriving word by word", "Half a table or half a link never shows its raw signs.", "conversation/Streaming"),
    story("Everything it can write", "Headings, lists, tables, quotes and code.", "conversation/Markdown"),
    vary("A table", "Numbers line up, and it scrolls inside its own box.", { streaming: false, children: "| Option | Area | Height |\n|---|---:|---:|\n| Courtyard | 6,240 m² | 14.6 m |\n| Terraces | 6,050 m² | 13.8 m |" }, { of: "conversation/Markdown" }),
  ],
  "slash-input": [
    story("The list open", "Type a letter to narrow it, Enter to choose.", "fresh/Slash"),
    vary("Before the slash", "It is a plain message box until somebody types one.", { defaultValue: "", placeholder: "Write to Vera, or type / for things to do" }),
    vary("Narrowed down", "Only what begins with these letters is left.", { defaultValue: "/ch" }),
  ],
  suggestions: [
    story("First messages", "Ready to press, for people who don't know where to start.", "single/FirstWords"),
    vary("One question", "After an answer, the next step.", { items: ["Draw the winner at 1:200"] }),
    vary("Many", "They wrap onto as many lines as they need.", { items: ["Compare the three best", "Check it against the code", "What does it cost?", "Show the sun at noon", "Write to the engineer", "Draw it at 1:200"] }),
  ],
  surface: [
    story("An interface from data", "The agent describes it, your own components draw it. No code runs.", "agents/DrawnByTheAgent"),
    vary("Still arriving", "Pieces that are not there yet keep their place.", (p) => ({ streaming: true, spec: { ...(p.spec as { nodes: object[] }), nodes: (p.spec as { nodes: object[] }).nodes.slice(0, 5) } })),
  ],
  "typing-indicator": [
    story("Two are writing", "Names first, then what they do.", "fresh/Typing"),
    vary("One agent", "In its own colour.", { agents: [omar] }),
    vary("Your own words", "Say what is really happening.", { agents: [nadia, vera, suki], doing: "are comparing notes" }),
    vary("Without faces", "For tight places.", { faces: false }),
  ],
  "user-message": [
    story("A question", "What a person said stands apart from every answer.", "single/Asked"),
    story("Short", "As wide as its words.", "play/user-message"),
    vary("Long", "Long messages keep a comfortable line.", { children: "We have a new height limit of 15 metres, and rooftop plant counts towards it. Which of the nine options still fits, and which one keeps the most floor area for the reading rooms?" }),
  ],
  "data-profile": [
    story("Forty-eight rooms", "Each column with its spread, its gaps and what stands out.", "content/Profile"),
    vary("Two columns", "Choose which ones, and in what order.", { columns: ["daylight", "use"] }),
    vary("With gaps", "What is missing is counted, not hidden.", all("rows", (r, i) => (i % 3 ? {} : { daylight: null, use: i % 6 ? r.use : null }))),
  ],
  "data-view": [
    story("An answer from a tool", "Open what you need, one level at a time.", "content/Json"),
    vary("All closed", "Only the first level, with a count for the rest.", { open: 1 }),
    vary("Without a search box", "For short answers.", { searchable: false }),
  ],
  diagram: [
    story("A flow", "Mermaid, in the kit's own look. Zoom it, copy it, save it.", "content/Flow"),
    story("Who says what", "Sequence diagrams keep every message on its line.", "content/Talk"),
    story("Weeks", "A plan as bars.", "content/Weeks"),
    story("A mistake in it", "The code is shown instead, with the line that is wrong.", "content/Wrong"),
    vary("Without tools", "For a small drawing in the middle of a sentence.", { tools: false }),
  ],
  "document-preview": [
    story("A report", "Page by page, with small pages at the side.", "content/Report"),
    story("Slides", "The same component with a wider page.", "content/Slides"),
    vary("Only the page", "For narrow places.", { overview: false }),
  ],
  "event-card": [
    story("A meeting to answer", "What else happens at that time is said before you answer.", "content/Meeting"),
    every("Once answered", "The answer can be changed.", "answer", ["yes", "maybe", "no"], { cols: 3, set: { conflict: undefined } }),
    vary("Free at that time", "Nothing in the way, nothing to say about it.", { conflict: undefined, people: ["Lena Brandt"] }),
  ],
  "file-card": [
    story("Four kinds of file", "Each with a glimpse of what is inside.", "content/Files"),
    vary("Without a glimpse", "Name and facts, where the content says little.", { inside: undefined, note: undefined }),
  ],
  "formula-steps": [
    story("A calculation", "Every line with its reason.", "content/Working"),
    story("At your own pace", "One step at a time.", "content/Pace"),
    vary("Two steps", "Short enough for a sentence and an answer.", first("steps", 2)),
  ],
  formula: [
    story("In a sentence and on its own", "Numbered lines can be spoken of later.", "content/Line"),
    story("Harder ones", "Matrices, sums and cases.", "content/Harder"),
    story("A mistake in it", "The LaTeX is shown, and what is wrong with it.", "content/Mistake"),
    vary("Without the button", "Only the formula.", { copy: false, number: undefined }),
  ],
  "link-card": [
    story("Pages worth opening", "Enough of a page to decide.", "content/Links"),
    story("Picture above", "For a grid of pages.", "content/LinkTall"),
    vary("Without a picture", "The address and the words are enough.", { picture: undefined }),
  ],
  "mail-draft": [
    story("A letter to change", "Everything can be edited before it leaves.", "content/Letter"),
    vary("Being rewritten", "The old version stays until the new one is there.", { busy: true }),
    vary("Sent", "The draft turns into a receipt.", { sent: "9:41" }),
  ],
  "photo-group": [
    story("Fitted together", "Rows are filled without cutting anything off.", "content/Photos"),
    story("One leads", "The best picture is large, the rest stand beside it.", "content/PhotosLead"),
    story("A strip", "One line to scroll along.", "content/PhotosStrip"),
    story("More than fit", "The last picture says how many more there are.", "content/PhotosMore"),
  ],
  "quoted-message": [
    story("Answering an agent", "A quote in the agent's colour. Press it to go there.", "content/Quote"),
    vary("Answering a person", "The same without a colour.", { agent: undefined, name: "Lena Brandt", text: "Can the stair stay where it is?" }),
    vary("Another agent", "The colour says who it was.", { agent: pixel, text: "Sheet A-208 is done." }),
  ],
  "rich-response": [
    story("Everything in one answer", "Text, a diagram, a formula, a sheet and a chart.", "content/Whole"),
    vary("Still being written", "A block that is not finished keeps its place.", (p) => ({ streaming: true, children: (p.children as string).slice(0, 620) })),
  ],
  "sheet-preview": [
    story("A spreadsheet", "Look round, read formulas, mark cells for their sum.", "content/Sheet"),
    vary("Four rows at first", "The rest come with a button.", { most: 4 }),
    vary("One sheet", "Without tabs when there is nothing to switch to.", first("sheets", 1)),
  ],
  "answer-compare": [
    story("Two answers", "Read both, then say which is better.", "extra/Blind"),
    vary("One has to win", "Without “both” and “neither”.", { undecided: false }),
    vary("After the vote", "Now it says who wrote which.", (p) => ({ value: "b", answers: (p.answers as object[]).map((a, i) => ({ ...a, agent: [nadia, vera][i] })) })),
  ],
  approval: [
    story("Asking first", "What will happen, to whom, and how to undo it.", "decisions/ApprovalRequest"),
    story("It can't be undone", "The button names the amount, and a line says that it is final.", "decisions/PermanentAction"),
    story("After deciding", "A receipt stands where the question was.", "decisions/AfterDeciding"),
    vary("In short", "A title and two buttons, when there is nothing more to say.", { facts: undefined, reason: undefined, allowAlways: undefined, title: "Save this drawing?", approveLabel: "Save it" }),
  ],
  "change-preview": [
    story("Before anything changes", "Old beside new. Leave out what should stay.", "agents/BeforeItChanges"),
    vary("Being made", "The buttons wait until it is done.", { busy: true }),
    vary("One change", "The same care for a single value.", (p) => ({ changes: (p.changes as object[]).slice(0, 1), title: "Change 1 sheet" })),
  ],
  "hand-over": [
    story("To somebody licensed", "What the agent knows goes along, and can be changed.", "agents/PassToAPerson"),
    vary("Handed over", "A receipt says who has it now.", { handedTo: "lena" }),
  ],
  question: [
    story("One answer", "With a line of its own for anything else.", "decisions/ClarifyingQuestion"),
    story("Several answers", "As many as apply.", "decisions/ChooseSeveral"),
    vary("Answered", "The question stays, with what was chosen.", { answer: ["area"] }),
    vary("Without your own words", "Only the given answers.", { other: false }),
  ],
  "undo-notice": [
    story("Sent, for now", "A line runs down while it can still be taken back.", "moments/TakeItBack"),
    vary("Plenty of time", "The time is yours to choose.", { seconds: 60, title: "Moved to the archive", detail: "You can also find it there later" }),
  ],
  "vote-tally": [
    story("Two roofs", "Everybody stands with what they are for. Press one to read why.", "moments/WhoIsForWhat"),
    vary("Nobody yet", "The options wait for the first vote.", { votes: [] }),
  ],
} satisfies Record<string, Look[]>
