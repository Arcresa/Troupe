import * as React from "react"
import { CodeBlock } from "@/components/troupe/code-block"
import { Disclosure, DisclosureContent, DisclosureTrigger } from "@/components/troupe/disclosure"
import { Segmented } from "@/components/troupe/segmented"
import { Snippet } from "@/components/troupe/snippet"
import { cn } from "@/lib/utils"
import { ITEMS, link, PARTS } from "../lib"
import { filesOf, fullExample } from "./example"
import { print } from "./print"
import type { Play } from "./tuned"
import { adding } from "../repo"

const docOf = (part: string, prop: string) => {
  for (const parts of Object.values(PARTS)) for (const p of parts) if (p.name === part) return p.props.find((x) => x.name === prop)
}
/** Lets a code block fill the box it stands in, without a frame of its own. */
export const flush = "rounded-none bg-transparent p-0 [&_[data-slot=scroll-region]]:rounded-none [&_[data-slot=scroll-region]]:border-x-0 [&_[data-slot=scroll-region]]:border-b-0"

/** The code of what is shown, as it is now. Written a moment after things settle: a slider being pulled needs no code on the way. */
export function useCode(plays: Play[], name: string, alone: boolean, longer = false) {
  const version = React.useSyncExternalStore((f) => { const off = plays.map((p) => p.subscribe(f)); return () => off.forEach((o) => o()) }, () => plays.reduce((n, p) => n + p.version, 0))
  const [code, setCode] = React.useState("")
  React.useEffect(() => {
    const t = setTimeout(() => setCode(plays.every((p) => p.tree) ? print(plays, name, alone, docOf, longer) : ""), code ? 160 : 0)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plays, name, alone, version, longer])
  return code
}

/** The code of one preview. Where the demo keeps state or data of its own, that can be had as well. */
export function NowCode({ name, alone, plays, of }: { name: string; alone: boolean; plays: Play[]; of: string }) {
  const twisted = plays.some((p) => p.twist)
  const full = React.useMemo(() => (twisted ? null : fullExample(of)), [of, twisted])
  const code = useCode(plays, name, alone, !!full)
  const [all, setAll] = React.useState("short")
  return (
    <div className="grid grid-cols-[minmax(0,1fr)]">
      {full && <Segmented label="How much code" value={all} onValueChange={setAll} options={[{ value: "short", label: "Short" }, { value: "all", label: "With its state and data" }]} className="m-2 mb-0 w-fit" />}
      <CodeBlock data-code="now" title="Example.tsx" code={full && all === "all" ? full : code} className={cn(flush, "[&_[data-slot=scroll-region]]:max-h-[34rem]")} />
    </div>
  )
}

/** How to get a part, and the few lines it takes to use it. Its own file is there for whoever copies by hand. */
export function Install({ name, code }: { name: string; code: string }) {
  const item = ITEMS[name]
  const files = filesOf(name)
  const uses = item.uses.filter((n) => PARTS[n])
  const npm = item.npm.map((d) => d.replace(/@[\^~]?[\d.]+$/, ""))
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <Snippet label="Install command" command={adding(name)} />
      <CodeBlock title="How to use it" code={code} />
      <Disclosure>
        <DisclosureTrigger className="min-h-11 border-y border-border font-medium">Copy it by hand, or read its source</DisclosureTrigger>
        <DisclosureContent className="grid grid-cols-[minmax(0,1fr)] gap-4 pt-4 text-sm">
          <ol className="grid grid-cols-[minmax(0,1fr)] list-decimal gap-3 ps-5 marker:text-quiet">
            {npm.length > 0 && <li><p className="pb-2">Add what it needs.</p><Snippet label="Packages" command={{ npm: `npm install ${npm.join(" ")}`, pnpm: `pnpm add ${npm.join(" ")}`, bun: `bun add ${npm.join(" ")}` }} /></li>}
            <li>Copy {files.length === 1 ? "this file" : `these ${files.length} files`} into your project.</li>
            {uses.length > 0 && <li>Do the same for what it is built from: {uses.map((n, i) => <React.Fragment key={n}>{i > 0 && ", "}<a href={`#components-${n}`} className={link}>{ITEMS[n].title}</a></React.Fragment>)}.</li>}
            <li>Add the theme and the shared styles once, as <a href="#install" className={link}>Install</a> describes.</li>
          </ol>
          {files.map((f) => <CodeBlock key={f.path} title={f.path} code={f.code} />)}
        </DisclosureContent>
      </Disclosure>
    </div>
  )
}
