An agent is a form on the drawing table. You can see what it is, what it is doing, and when it needs you.

Every component in Troupe follows from that sentence. When you add one, or change one, check it against these nine rules.

## The nine rules

### 1. One form, nine states

An agent's form is grown from its name and never changes with its state. Only its light, its turn and how much of it stands change: thinking turns it, working builds it up, a problem puts it out of line. People learn a form once and can then read it from across the room.

Forms are abstract. No faces, no mascots, no jokes: these tools are used in front of clients.

Use `AgentAvatar` everywhere an agent appears, at any size. Do not swap it for a generic icon in small places.

### 2. Colour means ownership

The interface is black, white and concrete grey. When colour appears, it says which agent something belongs to. `AgentScope` hands an agent's colour to everything inside it, so nobody passes colours around.

Success, warning and problem colours are the only exceptions, and they always come with a shape and a word. There are no gradients. Where another kit would shade or fade, this one uses square dots, in the order of a Bayer threshold map.

### 3. Shape says who made it, and the frame says which

What a person says is a filled bubble. What an agent says is open text on the page. What an agent did sits in a tray: a soft grey surface, with a white panel inside for anything worth reading closely. Corners inside a tray follow the tray, so the two read as one object.

A tray fills with the agent's colour only when it needs a person.

The selection frame, a hairline with four handles, always means the same thing: this is the one we are talking about. When its line marches, work is going on inside. Use it for nothing else.

### 4. Life is quiet, work is visible

A resting agent stands still, and so does the rest of the screen. A working agent moves, its nine squares play a pattern, and the thing it is working on gets a marching frame.

What appears or changes comes in steps, through the dots: a quarter, a half, three quarters, whole. What goes from one place to another glides.

Every other movement must answer a question: did that work, what changed, or is it still running. If it answers none of them, leave it out. Answers to a press take 130 ms, things that open take 200 ms, and things that travel take 340 ms. Leaving is always faster than arriving.

Movement becomes a short fade for people who ask their system for less motion. Put a `MotionToggle` on any page where agents work for longer than five seconds.

### 5. Closed is a sentence, open is the evidence

Tool calls, thinking and sources each take one readable line. Opening it shows the inputs, results and links. The line is written for people: "Compared 9 options", with the function name inside.

### 6. The hand goes up before anything happens

When an agent wants to change, send or spend, it stops. The question carries the real size of the action ("Send the new scheme to 3 consultants?") and the button names the act ("Send 3 emails"). Afterwards a receipt stays in place.

| The action | What to use |
| --- | --- |
| Only reads | `ToolCall`, no question |
| Changes something | `Approval` |
| Changes something your product can really undo | `Approval` with `risk="undoable"` |
| Cannot be undone, or moves money | `Approval` with `risk="permanent"`, which asks twice and can never be always-allowed |
| Changes several things at once | `ChangePreview`, so people can leave some out |
| Needs information, not permission | `Question` |
| Needs someone with a licence, or with more authority | `HandOver` |

### 7. Say how sure, and how it went

An agent gives its reasons and where each one comes from: what you said, a rule, a source, or its own guess. A guess is marked as a guess. Confidence is one of three words, never a percentage, and anything unsure says what would settle it.

A job with several parts reports each part. One failure never hides what worked, and trying again repeats only what failed. When an outside service is the cause, name the service.

### 8. Bad data breaks one part, never the page

Empty, missing, endless and wrong data are normal. Every part says what will be there when there is nothing yet, wraps words of any length, and keeps the last good value when something typed makes no sense. Anything drawn from an agent's data sits in a `Boundary`.

### 9. Announce facts, not text

Screen readers hear short facts: a reply started, a reply is ready, an agent needs a decision. They never hear a reply word by word while it streams. The text waits in the conversation to be read at the reader's own pace. Focus never moves by itself.

## The nine states

One set of states covers avatars, labels, tool calls, plans and whole teams. When a group is shown as one, the state that needs a person wins.

| State | Label | It promises |
| --- | --- | --- |
| `idle` | Ready | Nothing is running. Safe to start something new. |
| `listening` | Listening | Taking your input, by voice or by typing. |
| `thinking` | Thinking | Deciding what to do. Nothing outside has changed. |
| `working` | Working | Using a tool. Something outside may change. |
| `speaking` | Replying | Writing or saying an answer. |
| `waiting` | Needs you | Stopped until you decide something. |
| `done` | Done | Finished, with a result to look at. |
| `error` | Stuck | Stopped by a problem it could not fix alone. |
| `offline` | Off | Paused or disconnected. It will not act. |

Replace the label with something more specific whenever you can: "Reading 14 files" beats "Working".

## Which piece for which job

| You are building | Start with | Add |
| --- | --- | --- |
| A chat with one agent | `AgentChat` | `MessageParts` tool copy, `AutonomySelect` |
| Help in the corner of a website | `SupportWidget` | A way to reach a person, in `footer` |
| A form or a small tool the agent makes up itself | `Surface`, `checkSurface` | Your own catalog entries |
| Changes to many things at once | `ChangePreview` | `Results`, `Toast` with undo |
| Work that goes on in the background | `BackgroundRuns` | `Schedule`, `RunReview` |
| Several agents on one task | `Team`, `Handoff` | `Plan`, `RunControls` |
| Many agents running all day | `MissionControl`, `AgentOperations` | `ApprovalInbox`, `ActivityLog`, `Connections` |
| A coding agent | `CodingWorkbench` | `Terminal`, `Checkpoint` |
| Options for a person to choose from | `DesignOptions` | `SunStudy`, `MassingModel` |
| Remarks on drawings | `DrawingReview`, `SheetViewer` | `DrawingCompare`, `SheetSet` |
| Checks against a building code | `CodeCheck` | `IssueList`, `HandOver` |
| Area, floors and neighbours | `AreaSchedule`, `Stacking`, `AdjacencyMatrix` | `DesignOptions` |
| Pictures and materials | `ImageVariations`, `MaterialList` | `Rationale` |
| A whole drawing tool with agents | `StudioDesk` | Any of the above as panels |
| Research with sources | `Citation`, `Sources` | `ArtifactPanel` |
| Voice | `VoiceCall` | Captions, always |
| Letting people create agents | `AgentBuilder` | `AvatarStudio`, `ToolPermissions` |
| The first page of a project | `ProjectHome` | `Checklist` for new people |
| An agent's own page | `AgentProfile` | `AgentMemory`, `ToolPermissions` |
| A place to find agents | `AgentDirectory`, `AgentListing` | `Onboarding` for the first one |
| Telling whether a new version is better | `AgentEvaluation`, `EvalMatrix` | Your own questions |
| A design review | `CritRoom` | `Presence`, `CommentThread` |
| What happened overnight | `MorningReport`, `NightShift` | `Notifications` during the day |
| Who is at work right now | `AgentHouse` | `FleetSummary` in a header |
| Tasks and dates | `TaskBoard`, `PhasePlan` | `VersionHistory` |
| Showing a client | `ClientPresentation` | `SunStudy`, `SectionCut` |
| Notes on site, with one hand | `SiteWalk` | `Transcription` afterwards |
| All of it | `AgentWorkspace` | Your own panels |
| Name an icon, or show what a tool does | `Tooltip` | Anything people must know: touch screens have no hover |
| Scroll a part of the screen | `ScrollArea` | The page itself. Leave that to the browser |
| Lay many live things out in one place | `DraftingTable` | A handful of cards that fit on a screen |
| Fill the screen with one view | `PortalScope` round it | Menus that end up behind the view |

## How the package is built

1. **Core.** States, tones, the avatar engine, the dither engine and the motion system. Plain TypeScript and CSS, no React, works on a server.
2. **Primitives.** Radix UI with the kit's look. Names and labels are required props where a missing one would lock someone out.
3. **Agent parts.** Identity, studio, conversation, decisions, work, evidence, control and voice. Each works alone.
4. **Blocks.** Whole screens made only from the layers below. They take data and callbacks and never fetch.

A layer may only use layers above it in this list.

Every component has a file and a registry item of its own. Parts that make no sense apart stay together, such as `Tabs` and `TabsTrigger`. A larger component imports the smaller ones; it never carries their code.

## When something moves

| What happens | What people see | How long |
| --- | --- | --- |
| A press | The thing gives a little | 130 ms |
| Work starts | The button keeps its width, its words give way to a mark | Until it is done |
| Something opens | It comes out of the dots, from what opened it | 200 ms |
| Something is removed | It dissolves, then the rest closes the gap | 200 and 340 ms |
| A mistake in a field | One short shake, once | 300 ms |
| A decision | The mark comes down like a stamp | 260 ms |
| A number changes | Only the digits that differ turn over | 320 ms |
| A chart is first seen | Bars grow and lines are drawn, once | Under a second |
| Something permanent | It has to be held while it fills with dots | 900 ms |
| The theme changes | It spreads from the button in steps | 420 ms |

Closing is faster than opening. Typing, arrow keys and moving between rows never animate. With reduced motion each of these becomes a short fade or nothing.

## Adding a component

- Give it one job, and say it in one sentence above the function.
- Read the agent and its colour from `AgentScope`. Use `agent-ink`, `agent-soft`, `agent-line` and `agent-solid`, never a tone's hex value.
- Use `text-quiet` for secondary text and `text-alarm` for problems. They keep their contrast on tinted surfaces in any shadcn theme.
- Use the motion classes that exist: `tp-press`, `tp-arrive`, `tp-leave`, `tp-land`, `tp-stamp`, `tp-nudge`, `tp-cascade`, `tp-fold`, `tp-float`, `tp-aim`, `tp-frame`, `tp-live`, `tp-dots`. They already handle reduced motion.
- Use logical sides (`ms-`, `pe-`, `start-`) so it mirrors for Arabic and Hebrew.
- Write a story with real content, and add it to the stress stories with bad content. Then run `npm run check`.
