<div align="center">

<a href="https://arcresa.github.io/Troupe/"><img src=".github/assets/hero.png" alt="Troupe, spelled by six buildings in a city at night. Each letter is an agent." width="100%"></a>

<h1>Troupe</h1>

**The agent UI kit for Arcresa.** Accessible React components on Radix UI, delivered as a shadcn registry.

[Website](https://arcresa.github.io/Troupe/) &nbsp;•&nbsp; [Components](https://arcresa.github.io/Troupe/#components) &nbsp;•&nbsp; [Install](#install) &nbsp;•&nbsp; [Design pattern](docs/PATTERN.md) &nbsp;•&nbsp; [Contributing](CONTRIBUTING.md)

![React 19](https://img.shields.io/badge/React-19-0e0e0d?style=flat-square)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-0e0e0d?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-0e0e0d?style=flat-square)
[![shadcn registry](https://img.shields.io/badge/shadcn-registry-0e0e0d?style=flat-square)](https://ui.shadcn.com/docs/registry)
[![MIT licence](https://img.shields.io/badge/licence-MIT-0e0e0d?style=flat-square)](LICENSE)

</div>

Troupe gives people a clear view of the agents they work with: who each one is, what it is doing, and when it needs a decision. It is made for design and architecture tools, and goes from a single badge to whole applications. You add the code to your project with the shadcn CLI, and from then on it is yours.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/components-dark.png">
  <img src=".github/assets/components-light.png" alt="A selection of components: an agent picker, a sun study, an approval, illustrations, a reply, charts, a drawing review, a plan, a calendar, a voice call and a sheet." width="100%">
</picture>

## Install

You need React 19, Tailwind CSS 4.1 or newer, and a project set up with `npx shadcn@latest init`.

```bash
npx shadcn@latest add Arcresa/Troupe/button
```

This repository is the registry, so there is nothing to configure. Each item brings the pieces it depends on.

```bash
npx shadcn@latest add Arcresa/Troupe/agent-chat   # a whole chat
npx shadcn@latest add Arcresa/Troupe/theme        # the house colours, which replace yours
npx shadcn@latest add Arcresa/Troupe/all          # everything
```

Files go into `components/troupe`, `lib/troupe` and `hooks/troupe`, so your own components are never overwritten.

> [!NOTE]
> While this repository is private, the CLI needs an account that can read it. Run `gh auth login` once, or set `GH_TOKEN` in CI.

<details>
<summary><b>Use a short name instead</b></summary>

<br>

The website serves the same registry. Add it to your `components.json`:

```json
{
  "registries": {
    "@troupe": "https://arcresa.github.io/Troupe/r/{name}.json"
  }
}
```

```bash
npx shadcn@latest add @troupe/button
```

</details>

## Every agent has a form of its own

An avatar is grown from the agent's name and moves with its state, so people can tell who is speaking and what is happening without reading.

<table>
  <tr>
    <td align="center"><img src=".github/assets/agent-idle.svg" width="110" alt=""><br><sub>Ready</sub></td>
    <td align="center"><img src=".github/assets/agent-thinking.svg" width="110" alt=""><br><sub>Thinking</sub></td>
    <td align="center"><img src=".github/assets/agent-working.svg" width="110" alt=""><br><sub>Working</sub></td>
    <td align="center"><img src=".github/assets/agent-speaking.svg" width="110" alt=""><br><sub>Replying</sub></td>
    <td align="center"><img src=".github/assets/agent-waiting.svg" width="110" alt=""><br><sub>Needs you</sub></td>
    <td align="center"><img src=".github/assets/agent-done.svg" width="110" alt=""><br><sub>Done</sub></td>
  </tr>
</table>

```tsx
import { AgentAvatar } from "@/components/troupe/agent-avatar"

<AgentAvatar agent={{ id: "nadia", name: "Nadia" }} state="thinking" />
```

The engine has no dependencies and also runs on a server, for emails and social images:

```ts
import { avatarToSvg, resolveRecipe } from "@/lib/troupe/avatar-engine"

avatarToSvg(resolveRecipe("nadia"), { size: 128, title: "Nadia" })
```

## Whole screens, ready to change

<table>
  <tr>
    <td width="50%" valign="top">
      <picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/agent-workspace-dark.png"><img src=".github/assets/agent-workspace-light.png" alt="Agent workspace: a conversation, the agents beside it and the options they made."></picture>
      <br><b>Agent workspace</b><br><sub>A conversation, the team beside it and what they made.</sub>
    </td>
    <td width="50%" valign="top">
      <picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/control-room-dark.png"><img src=".github/assets/control-room-light.png" alt="Control room: every running agent, its progress and its cost."></picture>
      <br><b>Control room</b><br><sub>Every running agent, its progress and its cost.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/research-desk-dark.png"><img src=".github/assets/research-desk-light.png" alt="Research desk: an answer with its sources, a table and formulas."></picture>
      <br><b>Research desk</b><br><sub>An answer with its sources, tables, formulas and diagrams.</sub>
    </td>
    <td width="50%" valign="top">
      <picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/insight-dashboard-dark.png"><img src=".github/assets/insight-dashboard-light.png" alt="Insight dashboard: what the agents finished, and where people had to wait."></picture>
      <br><b>Insight dashboard</b><br><sub>What was finished, and where people had to wait.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/flow-studio-dark.png"><img src=".github/assets/flow-studio-light.png" alt="Flow studio: steps for agents, connected on a canvas."></picture>
      <br><b>Flow studio</b><br><sub>Steps for agents, connected on a canvas.</sub>
    </td>
    <td width="50%" valign="top">
      <picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/approval-desk-dark.png"><img src=".github/assets/approval-desk-light.png" alt="Approval desk: decisions that wait for a person, one at a time."></picture>
      <br><b>Approval desk</b><br><sub>Decisions that wait for a person, one at a time.</sub>
    </td>
  </tr>
</table>

## What you get

- **Conversations.** Messages, reasoning, tool calls, sources and approvals. Replies are drawn from plain Markdown while they arrive, with diagrams, formulas, sheets and charts.
- **People in charge.** Previews of a change, reasons with their source, plain confidence, undo with the time that is left, and handing over to a person.
- **Tools for design studios.** Drawing review, code checks, area schedules, stacking, massing models and sun studies.
- **Everyday parts.** Buttons, forms, menus, dialogs, tables and charts in the same style.
- **Your theme.** It uses shadcn's tokens, in light and dark, left to right and right to left.
- **Calm motion.** Plain CSS, no animation library, and still for people who ask for less.
- **Accessible.** Keyboard, focus and screen reader labels are part of every component, and each one is scanned against WCAG 2.2 AA.

## A chat in one file

`AgentChat` takes the output of `useChat()` from the AI SDK as it is, without depending on it.

```tsx
"use client"
import { useChat } from "@ai-sdk/react"
import { AgentChat } from "@/components/troupe/agent-chat"

const nadia = { id: "nadia", name: "Nadia", role: "Studies massing" }

export default function Page() {
  const { messages, status, sendMessage, stop, regenerate, addToolApprovalResponse } = useChat()
  return (
    <div className="flex h-dvh">
      <AgentChat
        agent={nadia}
        messages={messages}
        status={status}
        onSend={({ text }) => sendMessage({ text })}
        onStop={stop}
        onRetry={regenerate}
        onApproval={addToolApprovalResponse}
      />
    </div>
  )
}
```

## Make it yours

Choose colours, corners, type and pace under "Change the look" on the website and copy the CSS, or do it in code:

```ts
import { applyTheme, DEFAULT_THEME, themeCss } from "@/lib/troupe/theme"

applyTheme({ ...DEFAULT_THEME, main: "#0A6A4F", radius: 12, grey: "sage" }) // at once, on the page
themeCss({ ...DEFAULT_THEME, main: "#0A6A4F" })                             // as a stylesheet
```

## Develop

```bash
git clone https://github.com/Arcresa/Troupe.git
cd Troupe
npm install
npm run dev
```

[CONTRIBUTING.md](CONTRIBUTING.md) explains the folders, the checks and how to add a component.

## Licence

[MIT](LICENSE) © Arcresa
