import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { AgentScope } from "@/components/troupe/agent-scope"
import { ActivityLog } from "@/components/troupe/activity-log"
import { ArtifactPanel } from "@/components/troupe/artifact"
import { CodeBlock } from "@/components/troupe/code-block"
import { Response } from "@/components/troupe/response"
import { Citation } from "@/components/troupe/citation"
import { Sources } from "@/components/troupe/sources"
import { Diff } from "@/components/troupe/diff"
import { FileTree } from "@/components/troupe/file-tree"
import { Terminal } from "@/components/troupe/terminal"
import { activity, answer, nadia, patch, sources } from "./cast"

const meta: Meta = { title: "Evidence", decorators: [(Story) => <AgentScope agent={nadia} className="max-w-3xl"><Story /></AgentScope>] }
export default meta
type S = StoryObj

/** Markers open on press, so they work by touch and by keyboard. */
export const Citations: S = { render: () => <div className="grid gap-4 text-[15px] leading-relaxed"><p>Buildings on the quay may now rise 15 metres <Citation index={1} source={sources[0]} />, and rooftop plant counts towards the height <Citation index={2} source={sources[1]} />.</p><Sources sources={sources} defaultOpen /></div> }
export const Code: S = { render: () => <CodeBlock title="city.ts" code={`// Reads the height rule from the city\nexport async function cityRule(id: string) {\n  const res = await fetch(\`/api/rules/\${id}\`)\n  return res.ok ? (await res.json()).metres : 0\n}`} /> }
export const Change: S = { render: function D() { const [d, set] = React.useState<"kept" | "undone" | null>(null); return <Diff file="rules/height.ts" patch={patch} decision={d} onDecide={set} /> } }
export const Commands: S = { render: () => <div className="grid gap-3"><Terminal command="npm test" output={"✓ height follows the city rule\n✓ too tall is reported in metres\n\n2 passed in 1.4 s"} exitCode={0} /><Terminal command="npm run export" output={"Writing 14 sheets…"} /><Terminal command="npm run lint" output={"height.ts:4  'limit' is never used"} exitCode={1} /></div> }
export const Files: S = { render: function F() { const [sel, set] = React.useState("model/rules/height.ts"); return <FileTree className="max-w-xs" selected={sel} onSelect={set} files={[{ name: "model", children: [{ name: "rules", children: [{ name: "height.ts", change: "changed" }, { name: "report.ts", change: "added" }] }, { name: "city.ts", change: "added" }, { name: "old-limits.json", change: "removed" }] }]} /> } }
export const Artifact: S = { render: function A() { const [v, set] = React.useState("2"); return <ArtifactPanel className="h-96 rounded-lg border border-border" title="Massing comparison" version={v} onVersionChange={set} versions={[{ value: "2", label: "Version 2, latest" }, { value: "1", label: "Version 1" }]} onClose={() => {}} views={[{ value: "doc", label: "Document", content: <Response>{answer}</Response> }, { value: "src", label: "Source", content: <CodeBlock title="comparison.md" code={answer} /> }]} /> } }
/** Who did what, who allowed it, and what can still be undone. */
export const ActivityRecord: S = { render: function L() { const [undone, set] = React.useState<string[]>([]); return <ActivityLog entries={activity.map((e) => ({ ...e, undone: undone.includes(e.id), undo: e.undo && (() => set([...undone, e.id])) }))} /> } }
