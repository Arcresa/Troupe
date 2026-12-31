/** Reads every component's props and comments from the source, for the website's reference tables. */
import { readdirSync, readFileSync, writeFileSync } from "node:fs"
import { parse as parseCode } from "@babel/parser"
import { builtinResolvers, parse } from "react-docgen"

const dir = "src/components/troupe"
const out = {}
/** Notes for props that mean the same everywhere, or say it all in their name. "Component.prop" wins over "prop". */
const NOTES = {
  "AgentDirectory.intro": "A line under the heading.",
  "AgentDirectory.onAdd": "Brings an agent in, by its id.",
  "AgentDirectory.onOpen": "Opens an agent's page.",
  "AgentEvaluation.intro": "What was asked, in a line.",
  "AgentEvaluation.cases": "The questions, in groups.",
  "AgentEvaluation.versions": "The newest last.",
  "AgentEvaluation.results": "How each answer was judged, by question and version.",
  "AgentEvaluation.onUse": "Puts a version to work.",
  "AgentListing.onAdd": "Shows the button and is called by it.",
  "AgentListing.onSelect": "Opens it without a link.",
  "AgentListing.headingLevel": "Level of the name, so that the page keeps a true outline.",
  "AgentProfile.facts": "Plain numbers about it. Three or four.",
  "today": "Defaults to the reader's clock.",
  "AgentProfile.onAsk": "Called with the words and the files.",
  "Checklist.onAction": "Called with the step's id.",
  "ClientPresentation.boards": "One idea each. The last one also holds the question.",
  "ClientPresentation.onAgree": "Called once, by the button on the last board.",
  "CommentThread.comments": "The oldest first.",
  "CommentThread.resolved": "Settled. The box to reply goes away.",
  "CommentThread.onReply": "Called with the words and with everyone called by name.",
  "CommentThread.onResolvedChange": "Shows the button that settles it.",
  "CritRoom.seats": "Two to five agents, from left to right.",
  "CritRoom.onAsk": "Called with the question and with who was asked. Nobody named means everyone.",
  "EvalMatrix.cases": "The questions, in order.",
  "EvalMatrix.onSelect": "Makes every square a button.",
  "FilterBar.filters": "What can be narrowed, each with its choices.",
  "MentionPicture.who": "The person or agent to show.",
  "MentionInput.people": "Everyone who can be called.",
  "MentionInput.submitLabel": "The words of the button.",
  "MentionInput.rows": "Lines it starts with.",
  "MorningReport.night": "The building with its lit windows. Takes what NightShift takes.",
  "MorningReport.onDecide": "Called once for each question.",
  "MorningReport.results": "What is finished, and what is not.",
  "MorningReport.onRetryItem": "Shows a button on what failed.",
  "NightShift.runs": "Each piece of work, with its hours and how it ended.",
  "NightShift.to": "The last hour drawn. 32 is eight in the morning.",
  "NightShift.from": "The first hour drawn.",
  "Notifications.items": "The newest first.",
  "Notifications.onSelect": "Called with the id of the one that was pressed.",
  "Notifications.onReadAll": "Shows the button that marks all as read.",
  "NotificationBell.items": "The newest first.",
  "NotificationBell.onSelect": "Called with the id of the one that was pressed. The list closes.",
  "NotificationBell.onReadAll": "Shows the button that marks all as read.",
  "Onboarding.onFinish": "Called with everything that was answered.",
  "Onboarding.onSkip": "Shows a way past it on the first step.",
  "PhasePlan.phases": "In the order they are read.",
  "PlanPicker.plans": "Two to four, the smallest first.",
  "PlanPicker.onChoose": "Called with the plan, and how it is paid.",
  "PlanPicker.currency": "A currency code, such as EUR.",
  "Presence.people": "Everyone else who is here.",
  "ProjectHome.name": "The name of the project.",
  "ProjectHome.massing": "The building as it is now.",
  "ProjectHome.onOpen": "Called with the id of what needs someone.",
  "ProjectHome.studio": "Takes what AgentHouse takes.",
  "ProjectHome.phases": "Takes what PhasePlan takes.",
  "SectionCut.defaultCut": "Where the cut starts, from -1 to 1.",
  "SettingsPage.sections": "In order, each with its heading and what belongs under it.",
  "SiteWalk.notes": "The oldest first. Their numbers are on the plan.",
  "SiteWalk.recording": "The agent is listening.",
  "SiteWalk.onRecordingChange": "Called by the large button.",
  "SiteWalk.onPhoto": "Shows a button for the camera.",
  "TagInput.max": "No more than this many.",
  "TaskBoard.columns": "From left to right.",
  "TaskBoard.tasks": "Each names its column.",
  "TaskBoard.onMove": "Called with the task and its new column.",
  "TaskBoard.onSelect": "Opens a task. The whole card becomes the target.",
  "TaskBoard.onAdd": "Shows a button at the end of each column.",
  "Tour.stops": "Three to five.",
  "UsageMeter.limit": "The whole allowance.",
  "VersionHistory.onRestore": "Shows the button that goes back to the chosen one.",

  "placeholder": "Shown while nothing is there.",
  "disabled": "Can't be used right now.",
  "aria-describedby": "Comes from Field.",
  "aria-invalid": "Comes from Field.",
  "unit": "The unit of area.",
  "format": "How to write a number.",
  "money": "How to write an amount of money.",
  "autoFocus": "Put the cursor in the box when it appears.",
  "open": "Whether it is open.",
  "onOpenChange": "Called when it opens or closes.",
  "AdjacencyMatrix.rooms": "The rooms, in the order to show them.",
  "AdjacencyMatrix.links": "Pairs with a wish. Pairs that are missing don't matter.",
  "AgentMemory.items": "One fact each, with where it came from.",
  "AgentMemory.onItemsChange": "Called with the new list after every change.",
  "AgentOperations.metrics": "The few numbers at the top.",
  "AgentOperations.runs": "Every run in the period.",
  "AgentOperations.period": "The chosen span of time.",
  "AgentOperations.onPeriodChange": "Called when another span is chosen.",
  "AgentOperations.onOpen": "Makes each task a button. Called with the run's id.",
  "AreaSchedule.rooms": "What the brief asks for, and what is drawn.",
  "AgentSpec.model": "The model's name, as people know it.",
  "AudioPlayer.src": "Address of the recording.",
  "Avatar.name": "The person's name. Initials come from it.",
  "Avatar.src": "Address of the photo.",
  "BarChart.height": "Height of the columns in pixels.",
  "Breadcrumb.items": "From the top down. The last one is this page.",
  "ButtonGroup.orientation": "Side by side, or under each other.",
  "Calendar.max": "The last day that can be chosen.",
  "Calendar.today": "Which day counts as today. The device's own when left out.",
  "CodeInput.length": "How many signs the code has.",
  "Commit.hash": "The full name of the commit. Seven signs are shown.",
  "Commit.message": "What was done, in a line.",
  "Commit.author": "Who did it.",
  "Commit.files": "The files it touched.",
  "DatePicker.id": "Comes from Field.",
  "DirectionProvider.dir": "Which way the writing goes.",
  "DitheredImage.src": "Address of the picture.",
  "DockNav.items": "The links, with the current one marked.",
  "EnvironmentVariables.items": "The variables, with or without their values.",
  "Flow.nodes": "The steps and where they stand.",
  "Flow.edges": "Which step leads to which.",
  "GeneratedImage.error": "What went wrong, in words.",
  "Item.onSelect": "Makes the title a button, with the whole row as its target.",
  "Item.variant": "How much of a box it is.",
  "Marker.kind": "A point in time, or where the new part starts.",
  "MessageBranch.count": "How many there are. With one, nothing is drawn.",
  "MessageBranch.onCurrentChange": "Called with the number of the one to show.",
  "ModelPicker.models": "Everything there is to choose from.",
  "PackageInfo.name": "The package's name.",
  "PackageInfo.change": "What would happen to it.",
  "Pagination.page": "The page people are on, from 1.",
  "Pagination.pages": "How many pages there are.",
  "Pagination.onPageChange": "Called with the page to go to.",
  "Resizable.orientation": "Side by side, or above each other.",
  "Resizable.min": "Smallest share of the first part, in percent.",
  "Resizable.max": "Largest share of the first part, in percent.",
  "Resizable.onSizeChange": "Called with the new share while it moves.",
  "Sandbox.code": "The code as text.",
  "Sandbox.output": "What it printed.",
  "Sandbox.exitCode": "How it ended. 0 means well.",
  "Sandbox.onRun": "Shows a run button.",
  "SchemaDisplay.method": "What kind of call it is.",
  "SchemaDisplay.parameters": "Parts of the address.",
  "SchemaDisplay.body": "What is sent along.",
  "SchemaDisplay.returns": "What comes back.",
  "SidebarItem.icon": "Shown before the label, and alone when narrow.",
  "SidebarItem.href": "Makes it a link.",
  "SidebarItem.onSelect": "Makes it a button.",
  "SourceLink.source": "The title, address and passage.",
  "Sparkline.values": "The numbers, oldest first.",
  "Sparkline.width": "Width in pixels.",
  "Sparkline.height": "Height in pixels.",
  "SunMoon.dark": "Shows the moon.",
  "ToggleGroup.options": "What can be turned on and off.",
  "Transcription.lines": "What was said, in order of time.",
  "VoicePicker.voices": "Everything there is to choose from.",
  "WebPreview.url": "Address to open first.",
  "WebPreview.height": "Height of the page in pixels.",
  "DraftingTable.boards": "Everything on the table.",
  "DraftingTable.height": "Height of the table at 100%.",
  "ScrollArea.orientation": "Which way it scrolls.",
  "ScrollArea.onScroll": "Called while it moves, by the element that scrolls.",
  "ScrollArea.viewportClassName": "Classes for the element that scrolls.",
  "ToastCard.onClose": "Shows a close button.",
  "Attachments.files": "The files, with progress, a note or an error.",
  "Attachments.onRemove": "Shows a remove button. Cancels a file that is on its way.",
  "DropZone.onFiles": "Called with the files that were accepted.",
  "BackgroundRuns.runs": "The work going on. With none, nothing is drawn.",
  "BackgroundRuns.onOpen": "Called with a run's id.",
  "ChangePreview.changes": "What would change, old and new.",
  "ChangePreview.applyLabel": "The main button's words, given how many are ticked.",
  "ChangePreview.declineLabel": "The other button's words.",
  "BarList.items": "The amounts, in the order to show them.",
  "LineChart.points": "The values in order of time.",
  "LineChart.height": "Height in pixels.",
  "CodeCheck.checks": "One entry for each rule.",
  "Combobox.items": "Everything there is to choose from.",
  "MultiCombobox.items": "Everything there is to choose from.",
  "CommandList.items": "Everything that can be found.",
  "CommandList.onSelect": "Called with the chosen value.",
  "Connections.items": "The programs, with their state.",
  "Connections.onConnect": "Called to connect, sign in again or retry.",
  "Connections.onDisconnect": "Shows a disconnect button, which asks first.",
  "DataTable.rows": "Your data, in any shape.",
  "DataTable.columns": "What to show and what to sort by. The first one names the row.",
  "DataTable.onSelectedChange": "Called with the ticked ids.",
  "DrawingCompare.before": "The older revision.",
  "DrawingCompare.after": "The newer revision.",
  "DrawingCompare.defaultMode": "How to compare at first.",
  "Feedback.onSend": "Called with the ticked reasons and the text.",
  "Feedback.onCancel": "Shows a button that leaves it.",
  "HandOver.reason": "A line of explanation.",
  "HandOver.onHandOver": "Called with who takes over and what they are told.",
  "ImageVariations.items": "The pictures, made or being made.",
  "ImageVariations.onKeep": "Shows a keep button.",
  "IssueList.issues": "The issues, as BCF topics.",
  "IssueList.onChange": "Called with the issue's guid and what changed.",
  "IssueList.onComment": "Shows a box to write a comment.",
  "MaterialList.lines": "Where each material is used, how much, and what else would do.",
  "MaterialList.onChoose": "Called with the line and the chosen material.",
  "NumberField.min": "The smallest value.",
  "NumberField.max": "The largest value.",
  "NumberField.step": "How far one arrow key goes.",
  "Queue.onItemsChange": "Called with the new list after every change.",
  "Confidence.level": "sure, likely or unsure.",
  "Rationale.confidence": "How sure the agent is.",
  "Results.items": "The parts of the job. Failures are shown first.",
  "Results.onRetryItem": "Shows a button on each failure when there are several.",
  "RunReview.results": "The parts of the job and what came of each.",
  "RunReview.trace": "Shows where the time went.",
  "RunReview.why": "Shows the reasons.",
  "RunReview.onAccept": "Shows the accept button.",
  "RunReview.undoLoses": "What taking it back undoes. Shown before it happens.",
  "RunReview.onRetryFailed": "Tries only what failed.",
  "RunTrace.spans": "The steps, in any order. Steps can stand inside others.",
  "Schedule.runs": "What runs by itself, and how it went lately.",
  "Schedule.onToggle": "Called when a switch is pressed.",
  "Schedule.onRunNow": "Shows a button that starts it at once.",
  "Schedule.onEdit": "Shows an edit button.",
  "SheetSet.sheets": "Every sheet of the project.",
  "SheetSet.onOpen": "Makes each number a link.",
  "SheetSet.loading": "More sheets are on their way.",
  "SheetViewer.defaultZoom": "How close to start, as a factor.",
  "Stacking.blocks": "The rooms or uses, each with its floor.",
  "StudioDesk.fileId": "The open file.",
  "StudioDesk.onFileChange": "Called with a file's id. Folders only open and close.",
  "StudioDesk.panel": "Controls which panel is open.",
  "StudioDesk.onPanelChange": "Called when another panel is opened.",
  "Surface.spec": "The description: a root, a list of nodes and some data.",
  "TestResults.suites": "The test files with their tests.",
  "TestResults.onOpen": "Makes places in the code clickable.",
  "Tree.nodes": "The rows, with what is inside them.",
  "Tree.onCheckedChange": "Called with the ticked ids, without branches.",
  agent: "Who this belongs to.", agents: "The agents to show.", state: "One of the nine states.", size: "Width and height in pixels.", value: "The current choice.", onValueChange: "Called with the new choice.",
  label: "Names it for screen readers.", tools: "Words and looks for each tool, by tool name.", status: "The chat status from useChat().", onStop: "Stops the run. Without it there is no stop button.", onRetry: "Shows a way to try again.",
  defaultOpen: "Start open.", children: "The content.", title: "The heading.", description: "A line below the heading.", steps: "The steps, in order.", activity: "What it is doing, in place of the state's word.", actions: "Buttons at the end.",
  captions: "Whether captions are on.", onCaptionsChange: "Shows the captions button.", muted: "Whether the microphone is off.", onMutedChange: "Called when it is muted or unmuted.", onEnd: "Ends the call.",
  "ActivityLog.entries": "What happened, newest first.", "AgentAvatar.state": "What it shows it is doing. Changes dissolve in.", "AgentAvatar.frame": "The black tile or circle behind the form, or none.", "AgentAvatar.size": "Width and height in pixels. Under 30 it rests when its agent rests.",
  "AgentAvatarStack.max": "How many to draw before a count takes over.", "AgentBuilder.defaultValue": "The agent to edit, or an empty one.", "AgentBuilder.onSave": "Called with the finished agent.", "AgentBuilder.saveLabel": "The save button's words.", "AgentBuilder.onSaveFile": "Takes over saving avatar files.",
  "AgentChat.agent": "The agent that answers by default.", "AgentChat.messages": "UIMessages from the AI SDK, or the same shape.", "AgentChat.onSend": "Called with the text and files.", "AgentChat.onApproval": "Wire to addToolApprovalResponse.", "AgentChat.suggestions": "Ready-made first messages.", "AgentChat.greeting": "The heading before the first message.", "AgentChat.composer": "Extra props for the message box.",
  "AgentIdentity.size": "sm leaves the purpose out. lg suits a profile.", "AgentScope.agent": "Whose colour and name to pass down.", "AgentScope.state": "The agent's state, for anything inside that reads it.", "AgentScope.asChild": "Put the colour on your own element instead of a new one.",
  "AgentWorkspace.agentId": "Who is open.", "AgentWorkspace.onAgentChange": "Called when another agent is chosen.", "AgentWorkspace.threads": "Conversations in the sidebar.", "AgentWorkspace.threadId": "Which conversation is open.", "AgentWorkspace.onThreadChange": "Called when another conversation is chosen.", "AgentWorkspace.onNewThread": "Starts a conversation.", "AgentWorkspace.onNewAgent": "Shows a button that creates an agent.", "AgentWorkspace.panel": "Controls which panel is open.", "AgentWorkspace.onPanelChange": "Called when another panel is opened.",
  "ApprovalInbox.items": "The requests, with who asks and how long they have waited.", "ApprovalInbox.onDecide": "Called with the request's id and the decision.", "Approval.denyLabel": "The other button's words.", "Approval.allowAlways": "Adds a checkbox with these words. Ignored for permanent actions.", "Approval.decision": "Once set, a receipt takes the card's place.", "Approval.onDecide": "Called once with approved, and always if it was ticked.",
  "ArtifactPanel.views": "Tabs such as Document and Source. One view shows no tabs.", "ArtifactPanel.versions": "Earlier versions to choose from.", "ArtifactPanel.version": "The version on show.", "ArtifactPanel.onVersionChange": "Called when another version is chosen.", "ArtifactPanel.onClose": "Shows a close button.", "AvatarStudio.name": "The agent's name. Used as the first seed and in file names.", "Button.asChild": "Style your own link or element as a button.",
  "RadioCard.description": "A line below the label.", "Segmented.options": "The choices, with optional icons.", "CodeBlock.code": "The text to show and to copy.", "CodeBlock.children": "Highlighted code, in place of the built-in colouring.",
  "CodingWorkbench.files": "The tree of touched files.", "CodingWorkbench.changes": "A patch for each file, with any decision.", "CodingWorkbench.runs": "Commands with their output.", "CodingWorkbench.onDecide": "Called when a change is kept or undone.",
  "Composer.onSubmit": "Called with the text and files.", "Composer.placeholder": "Shown while the box is empty.", "Composer.attachments": "Allow files by button, paste and drop.", "Composer.accept": "File types, as in an HTML file input.", "Composer.value": "Controls the text.", "Composer.onValueChange": "Called as the text changes.", "Suggestions.items": "The messages to offer.", "Suggestions.onSelect": "Called with the chosen message.",
  "ModelSelect.models": "The models to offer, with a line about each.", "RunControls.paused": "Whether the run is paused.", "RunControls.onPauseChange": "Shows a pause button.", "ContextMeter.used": "Tokens in use.", "ContextMeter.limit": "Tokens available.", "ContextMeter.parts": "What fills it.", "ContextMeter.onCompact": "Shows a button that summarises older messages.", "ToolPermissions.tools": "The tools, with what each may do now.", "ToolPermissions.onChange": "Called with the tool's id and its new permission.",
  "Conversation.agentName": "Used in announcements.", "Field.label": "The visible label.", "Field.hint": "Help below the control.", "Field.error": "What is wrong and how to fix it.", "IconButton.side": "Which side the tooltip prefers.", "IconButton.children": "The icon.", "MenuItem.destructive": "Colours it as a warning.",
  "MessageParts.parts": "A message's parts array.", "MessageParts.streaming": "Text is still arriving in the last part.", "MessageActions.feedback": "The current vote.", "MessageActions.onFeedback": "Shows the vote buttons.", "MissionControl.fleet": "Each agent with its state, task and progress.", "MissionControl.onOpen": "Called with an agent's id.", "FleetSummary.fleet": "Anything with a state.",
  "Swap.on": "Shows the second icon.", "Swap.children": "The two icons, first and second.", "Roll.children": "Text or a number. A change rolls in.", "Arrivals.children": "The list to watch for newcomers.", "Notice.kind": "Sets the icon, the tint and the spoken word.", "EmptyState.picture": "Something to look at, such as an avatar.",
  "DialogContent.title": "Required. Names the dialog.", "DialogContent.hideTitle": "Keep the title for screen readers only.", "AlertDialogContent.confirm": "The confirm button's words. Name the act.", "AlertDialogContent.cancel": "The safe button's words. Focus starts here.", "AlertDialogContent.onConfirm": "Called when it is confirmed.", "AlertDialogContent.destructive": "Colours the confirm button as a warning.",
  "Question.question": "What the agent needs to know.", "Question.options": "The answers to choose from.", "Question.multiple": "Allow several answers.", "Question.answer": "Once set, a one-line receipt takes the form's place.", "Question.onAnswer": "Called with the chosen values.", "Question.onSkip": "Shows a button that lets the agent decide.",
  "Reasoning.children": "The thoughts, one per line.", "Reasoning.streaming": "Still thinking.", "Response.streaming": "Text is still arriving.", "SelectTrigger.variant": "ghost suits toolbars.", "SelectItem.description": "A line below the option.", "Citation.index": "The number to show.", "Citation.source": "Where the claim comes from.", "Sources.sources": "The list, in citation order.",
  "Handoff.from": "Who passes the work on.", "Handoff.to": "Who takes it.", "Handoff.brief": "What goes along with it.", "Team.members": "Each agent with its task.", "Checkpoint.label": "What was true at this point.", "Checkpoint.time": "When it was.", "Checkpoint.loses": "What going back undoes. Shown before it happens.", "Checkpoint.onRestore": "Called once the person confirms.",
  "ToolCall.state": "The tool part's state from the AI SDK.", "ToolCall.input": "Shown as a list when flat, otherwise as code.", "ToolCall.output": "Shown as code, unless you pass children.", "ToolCall.errorText": "What went wrong and what to do about it.", "ToolCall.defaultOpen": "Start open. Failed calls always do.",
  "VoiceCall.elapsed": "How long the call has lasted.", "VoiceCall.controls": "Mute, captions and end.", "VoiceLevels.levels": "Loudness from 0 to 1, newest last.", "VoiceLevels.bars": "How many bars to draw.", "Diff.file": "The file's path.", "Diff.decision": "Once set, the buttons are replaced by the outcome.", "Diff.onDecide": "Shows the keep and undo buttons.",
  "Terminal.command": "What was run.", "Terminal.output": "What it printed.", "FileTree.files": "Folders and files, with how each changed.", "FileTree.selected": "The path of the open file.", "FileTree.onSelect": "Called with a file's path.", "SupportWidget.state": "What the avatar in the corner shows.",
}
const text = (t) => {
  if (!t) return ""
  const raw = t.raw ?? t.name
  return raw.replace(/\s+/g, " ").replace(/React\./g, "")
}
/* What can be chosen. Named lists such as AgentState are looked up, and so are the looks that class variants give. */
const lists = {}
const every = [...readdirSync(dir).map((f) => `${dir}/${f}`), ...readdirSync("src/lib/troupe").map((f) => `src/lib/troupe/${f}`)].map((f) => readFileSync(f, "utf8"))
const literals = (t) => [...t.matchAll(/"([^"]+)"/g)].map((m) => m[1])
for (const code of every) {
  const arrays = Object.fromEntries([...code.matchAll(/export const (\w+)(?:: [^=]+)? = \[([\s\S]*?)\] as const/g)].map((m) => [m[1], m[2]]))
  for (const [, name, t] of code.matchAll(/export type (\w+) =\s*([^\n]*(?:\n\s+\|[^\n]*)*)/g)) {
    const from = t.match(/^\(typeof (\w+)\)\[number\](\["(\w+)"\])?/)
    if (from && arrays[from[1]]) lists[name] = from[3] ? [...arrays[from[1]].matchAll(new RegExp(`${from[3]}: "([^"]+)"`, "g"))].map((m) => m[1]) : literals(arrays[from[1]])
    else if (/^keyof typeof (\w+)$/.test(t.trim())) {
      // The names on the first level of an object: the only ones that stand two spaces in.
      const body = code.match(new RegExp(`const ${t.trim().split(" ")[2]}\\b[^=]*= \\{\\n([\\s\\S]*?)\\n\\}`))?.[1] ?? ""
      const keys = [...body.matchAll(/^ {2}"?([\w-]+)"?[:(]/gm)].map((m) => m[1])
      if (keys.length > 1) lists[name] = keys
    } else if (/^\|?\s*"[^"]+"(\s*\|\s*"[^"]+")*$/.test(t.trim())) lists[name] = literals(t)
  }
}
/** { variants: { variant: ["primary", …], size: [...] }, defaults } of a cva() in this file. */
function looks(source) {
  const out = {}
  for (const n of parseCode(source, { sourceType: "module", plugins: ["typescript", "jsx"] }).program.body) {
    for (const v of (n.declaration ?? n).declarations ?? []) {
      if (v.init?.callee?.name !== "cva") continue
      const field = (o, k) => o?.properties?.find((p) => p.key?.name === k)?.value
      const key = (p) => p.key.name ?? p.key.value
      const config = v.init.arguments[1]
      out[v.id.name] = (field(config, "variants")?.properties ?? []).map((p) => ({ name: key(p), options: p.value.properties.map(key), default: field(field(config, "defaultVariants"), key(p))?.value }))
    }
  }
  return out
}
const VARIANT_NOTE = { variant: "How much it stands out.", size: "How large it is.", side: "Which edge it comes from." }
/** The choices in a type, or nothing when it is open. */
function choices(type) {
  const found = []
  for (const part of type.split(/\s*\|\s*/).filter(Boolean)) {
    if (/^"[^"]*"$/.test(part)) found.push(part.slice(1, -1))
    else if (/^-?\d+$/.test(part)) found.push(Number(part))
    else if (lists[part]) found.push(...lists[part])
    else if (part !== "null" && part !== "undefined") return
  }
  return found.length > 1 ? [...new Set(found)] : undefined
}
const missing = []
for (const file of readdirSync(dir)) {
  const source = readFileSync(`${dir}/${file}`, "utf8")
  let found = []
  try {
    found = parse(source, { filename: `${process.cwd()}/${dir}/${file}`, resolver: new builtinResolvers.FindExportedDefinitionsResolver({ limit: 0 }), babelOptions: { babelrc: false, configFile: false } })
  } catch (e) {
    if (!/No suitable component/.test(e.message)) throw e
  }
  out[file.replace(".tsx", "")] = found
    .filter((c) => c.displayName)
    .map((c) => ({
      name: c.displayName,
      description: (c.description ?? "").replace(/\s*\n\s*/g, " "),
      props: Object.entries(c.props ?? {})
        .filter(([name, p]) => p.tsType && !["className", "style"].includes(name))
        .map(([name, p]) => ({ name, type: text(p.tsType), required: p.required ?? false, ...(p.defaultValue && !p.defaultValue.computed ? { default: p.defaultValue.value } : {}), description: (p.description ?? "").replace(/\s*\n\s*/g, " ") || NOTES[`${c.displayName}.${name}`] || NOTES[name] || (missing.push(`${c.displayName}.${name}`), "") })),
    }))
}
for (const [file, parts] of Object.entries(out)) {
  const source = readFileSync(`${dir}/${file}.tsx`, "utf8")
  const cva = /cva\(/.test(source) ? looks(source) : {}
  for (const part of parts) {
    const at = source.search(new RegExp(`(function|const) ${part.name}\\b`))
    const signature = source.slice(at, source.indexOf("{\n", at + 1) + 1 || undefined)
    const own = source.match(new RegExp(`interface ${part.name}Props[^{]*\\{`))?.[0] ?? ""
    const from = `${signature}${own}`.match(/VariantProps<typeof (\w+)>/)?.[1]
    // Props that are written down in another file.
    const borrowed = !part.props.length && signature.match(/: (\w+)Props\)/)?.[1]
    if (borrowed) part.props = structuredClone(Object.values(out).flat().find((c) => c.name === borrowed)?.props ?? [])
    for (const v of cva[from] ?? []) {
      const known = part.props.find((p) => p.name === v.name)
      const options = [...v.options, ...(known && /"bare"/.test(known.type) ? ["bare"] : [])]
      const doc = { name: v.name, type: options.map((o) => JSON.stringify(o)).join(" | "), required: false, default: JSON.stringify(v.default), description: known?.description || VARIANT_NOTE[v.name] || "" }
      if (known) Object.assign(known, doc)
      else part.props.unshift(doc)
    }
    for (const p of part.props) {
      const keys = p.type.match(/^keyof typeof (\w+)$/) && source.match(new RegExp(`const ${p.type.slice(13)}[^=]*= \\{\\n([\\s\\S]*?)\\n\\}`))?.[1]
      const options = keys ? [...keys.matchAll(/^  "?([\w-]+)"?:/gm)].map((m) => m[1]) : choices(p.type)
      if (options) p.options = options
    }
  }
}
if (missing.length) throw new Error(`These props have no note: ${missing.join(", ")}`)
const { items } = JSON.parse(readFileSync("registry.json", "utf8"))
const deps = Object.fromEntries(items.map((i) => [i.name, { title: i.title, description: i.description, category: i.categories[0], npm: i.dependencies ?? [], uses: (i.registryDependencies ?? []).map((d) => d.replace(/^.*[/]/, "").replace(".json", "")) }]))
writeFileSync("site/api.json", JSON.stringify({ components: out, items: deps }))
const n = Object.values(out).flat()
console.log(`${n.length} components, ${n.reduce((s, c) => s + c.props.length, 0)} props`)
