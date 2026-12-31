import * as React from "react"
import { CodeBlock } from "@/components/troupe/code-block"
import { type FileNode, FileTree } from "@/components/troupe/file-tree"
import { ScrollArea } from "@/components/troupe/scroll-area"
import { cn } from "@/lib/utils"
import { ITEMS } from "../lib"
import { flush, useCode } from "./code"
import { filesOf, fullExample } from "./example"
import type { Play } from "./tuned"

/** Everything a whole screen is made of: the example, its own file, and the file of every part in it. */
export function Files({ name, of, plays }: { name: string; of: string; plays: Play[] }) {
  const files = React.useMemo(() => {
    const seen = new Map<string, string>()
    const add = (n: string) => filesOf(n).forEach((f) => seen.has(f.path) || seen.set(f.path, f.code))
    add(name)
    for (const n of ITEMS[name].uses) add(n)
    return seen
  }, [name])
  const example = React.useMemo(() => (plays.some((p) => p.twist) ? null : fullExample(of)), [of, plays])
  const code = useCode(plays, name, false, !!example)
  const [open, setOpen] = React.useState("Example.tsx")
  const tree = React.useMemo(() => {
    const root: FileNode[] = [{ name: "Example.tsx" }, ...(example ? [{ name: "Example with data.tsx" }] : [])]
    for (const path of files.keys()) {
      let level = root
      const steps = path.split("/")
      steps.forEach((s, i) => {
        let node = level.find((n) => n.name === s)
        if (!node) level.push((node = i === steps.length - 1 ? { name: s } : { name: s, children: [] }))
        level = node.children ?? level
      })
    }
    return root
  }, [files, example])
  return (
    <div className="grid h-[clamp(32rem,calc(100dvh-11rem),54rem)] grid-cols-[17rem_minmax(0,1fr)]">
      <ScrollArea label="Files" className="h-full border-e border-border"><div className="p-2"><FileTree files={tree} selected={open} onSelect={setOpen} /></div></ScrollArea>
      <CodeBlock key={open} data-code="now" title={open} code={open === "Example.tsx" ? code : open === "Example with data.tsx" ? example! : (files.get(open) ?? "")} className={cn(flush, "flex h-full min-h-0 flex-col [&_[data-slot=scroll-region]]:max-h-none [&_[data-slot=scroll-region]]:min-h-0 [&_[data-slot=scroll-region]]:flex-1")} />
    </div>
  )
}
