import * as React from "react"
import pattern from "../../docs/PATTERN.md?raw"
import { CodeBlock } from "@/components/troupe/code-block"
import { Disclosure, DisclosureContent, DisclosureTrigger } from "@/components/troupe/disclosure"
import { Response } from "@/components/troupe/response"
import { Snippet } from "@/components/troupe/snippet"
import { link, Sheet, Sheets } from "../lib"
import { adding, HOME, REPO } from "../repo"

/** The pattern document itself, split at its headings so the list of sheets always matches. */
const [intro, ...rest] = pattern.split(/^## /m)
const SECTIONS = rest.map((s) => {
  const [title, ...body] = s.split("\n")
  return { title, body: body.join("\n").trim(), id: `p-${title.toLowerCase().replace(/[^a-z]+/g, "-")}` }
})

export function Pattern() {
  return (
    <Sheets title="Design pattern" intro={intro.trim().split("\n\n")[0]}>
      {SECTIONS.map((s) => <Sheet key={s.id} title={s.title}><Response className="max-w-3xl gap-4 text-[15px] [&_h5]:mt-4 [&_h5]:text-lg">{s.body}</Response></Sheet>)}
    </Sheets>
  )
}

const mono = "font-mono text-[0.9em]"
const STEPS: { title: string; text: React.ReactNode; command?: [label: string, command: string | Record<string, string>][]; code?: [string, string][] }[] = [
  { title: "Set up shadcn", text: "Skip this if your project already has a components.json.", command: [["Set up", { npm: "npx shadcn@latest init", pnpm: "pnpm dlx shadcn@latest init", yarn: "yarn dlx shadcn@latest init", bun: "bunx --bun shadcn@latest init" }]] },
  { title: "Add what you need", text: <>The repository is the registry, so there is nothing to configure. Every component brings the pieces it depends on, and its page here has the command to copy.</>, command: [["One component", adding("button")], ["Everything", adding("all")], ["The theme, which replaces your colours", adding("theme")]] },
  { title: "Use it", text: "The code is in your project now, and yours to change.", code: [["app/page.tsx", `import { AgentAvatar } from "@/components/troupe/agent-avatar"\nimport { Button } from "@/components/troupe/button"\n\nexport default function Page() {\n  return (\n    <div className="flex items-center gap-4">\n      <AgentAvatar agent={{ id: "nadia", name: "Nadia" }} state="working" />\n      <Button>Send the drawings</Button>\n    </div>\n  )\n}`]] },
  { title: "Connect your agent", text: "AgentChat takes the output of useChat() from AI SDK 7 as it is. Any other source works too, if it has the same shape.", code: [["app/page.tsx", `"use client"\nimport { useChat } from "@ai-sdk/react"\nimport { AgentChat } from "@/components/troupe/agent-chat"\n\nconst nadia = { id: "nadia", name: "Nadia", role: "Studies massing" }\n\nexport default function Page() {\n  const { messages, status, sendMessage, stop, addToolApprovalResponse } = useChat()\n  return (\n    <div className="flex h-dvh">\n      <AgentChat\n        agent={nadia}\n        messages={messages}\n        status={status}\n        onSend={({ text }) => sendMessage({ text })}\n        onStop={stop}\n        onApproval={addToolApprovalResponse}\n      />\n    </div>\n  )\n}`]] },
]
const QUESTIONS: [string, React.ReactNode][] = [
  ["Will it overwrite my components?", "No. Files go into their own troupe folders inside your components, lib and hooks folders. Your button stays your button."],
  ["Does it work with my theme?", "Yes. It uses shadcn's token names and is checked against the stock neutral theme in light and dark. It adds a few tokens of its own, such as quiet and alarm."],
  ["Can I use a short name instead?", <>Yes. Add <code className={mono}>{`"registries": { "@troupe": "${HOME}r/{name}.json" }`}</code> to components.json, and then <code className={mono}>npx shadcn@latest add @troupe/button</code> does the same.</>],
  ["The command can't find the repository", <>A private repository needs an account that can read it. Run <code className={mono}>gh auth login</code> once, or set <code className={mono}>GH_TOKEN</code> where there is nobody to sign in.</>],
  ["How do I get a newer version?", <>Look at what changed with <code className={mono}>{`${adding("button").npm} --diff`}</code>, and take it with <code className={mono}>--overwrite</code>. To stay on one version, put its tag or commit after the name: <code className={mono}>{`${REPO}/button#v1.0.0`}</code>.</>],
  ["Does it need an animation library?", "No. Component motion is CSS, and avatars have a small engine of their own."],
  ["Does it support Arabic and Hebrew?", "Yes. Layouts, icons, sheets and arrow keys mirror. Code always runs left to right. Mona Sans has no Arabic letters, so add an Arabic font to your own stack."],
]

export function Install() {
  return (
    <Sheets title="Install" intro="Needs React 19 and Tailwind CSS 4.1 or newer.">
      {STEPS.map((s, i) => (
        <Sheet key={s.title} title={`${i + 1}. ${s.title}`} text={s.text}>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
            {s.command?.map(([label, command]) => <div key={label} className="grid grid-cols-[minmax(0,1fr)] gap-2">{s.command!.length > 1 && <p className="font-medium">{label}</p>}<Snippet label={label} command={command} /></div>)}
            {s.code?.map(([t, c]) => <CodeBlock key={t} title={t} code={c} className="[&_[role=region]]:max-h-none" />)}
          </div>
        </Sheet>
      ))}
      <Sheet title="Common questions" text={<>Something else? The rules behind the kit are in the <a href="#pattern" className={link}>design pattern</a>.</>}>
        <div className="grid divide-y divide-border border-y border-border">{QUESTIONS.map(([q, a]) => <Disclosure key={q}><DisclosureTrigger className="py-4 text-base font-medium">{q}</DisclosureTrigger><DisclosureContent><p className="max-w-[62ch] pb-5 text-quiet">{a}</p></DisclosureContent></Disclosure>)}</div>
      </Sheet>
    </Sheets>
  )
}
