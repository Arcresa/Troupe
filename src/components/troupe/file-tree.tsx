"use client"

import * as React from "react"
import { ChevronRight, File, Folder } from "lucide-react"
import { Button, focusRing } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

export interface FileNode {
  name: string
  change?: "added" | "changed" | "removed"
  children?: FileNode[]
}

const LETTER = { added: ["A", "text-success"], changed: ["M", "text-warning"], removed: ["D", "text-alarm"] } as const

export interface FileTreeProps extends Omit<React.ComponentProps<"nav">, "onSelect"> {
  files: FileNode[]
  label?: string
  selected?: string
  onSelect?: (path: string) => void
}

/** Files the agent touched. Nested lists and plain buttons: predictable with every screen reader. */
export function FileTree({ files, label = "Files", selected, onSelect, className, ...props }: FileTreeProps) {
  return (
    <nav aria-label={label} data-slot="file-tree" className={cn("text-sm", className)} {...props}>
      <FileLevel nodes={files} base="" selected={selected} onSelect={onSelect} />
    </nav>
  )
}

function FileLevel({ nodes, base, selected, onSelect }: { nodes: FileNode[]; base: string; selected?: string; onSelect?: (path: string) => void }) {
  return (
    <ul role="list" className={cn("grid", base && "ms-3.5 border-s border-border ps-1.5")}>
      {nodes.map((n) => <FileRow key={n.name} node={n} path={base + n.name} selected={selected} onSelect={onSelect} />)}
    </ul>
  )
}

function FileRow({ node, path, selected, onSelect }: { node: FileNode; path: string; selected?: string; onSelect?: (path: string) => void }) {
  const [open, setOpen] = React.useState(true)
  const row = cn("flex h-8 w-full items-center gap-2 rounded-md transition-colors duration-100 px-1.5 text-start hover:bg-accent", focusRing)
  // A folder with nothing in it has nothing to open.
  const empty = node.children?.length === 0
  if (node.children?.length)
    return (
      <li>
        <Button variant="bare" aria-expanded={open} onClick={() => setOpen(!open)} className={row}>
          <ChevronRight aria-hidden className={cn("size-3.5 shrink-0 text-quiet transition-transform rtl:rotate-180", open && "rotate-90 rtl:rotate-90")} />
          <Folder aria-hidden className="size-4 shrink-0 text-quiet" />
          <span className="truncate">{node.name}</span>
        </Button>
        {open && <FileLevel nodes={node.children} base={`${path}/`} selected={selected} onSelect={onSelect} />}
      </li>
    )
  if (empty)
    return <li className="flex h-8 items-center gap-2 px-1.5"><Folder aria-hidden className="ms-5 size-4 shrink-0 text-quiet" /><span className="truncate">{node.name}</span><span className="ms-auto text-quiet">Empty</span></li>
  return (
    <li>
      <Button variant="bare" aria-current={selected === path || undefined} onClick={() => onSelect?.(path)} className={cn(row, "aria-[current]:bg-accent aria-[current]:font-medium")}>
        <File aria-hidden className="ms-5 size-4 shrink-0 text-quiet" />
        <span className={cn("truncate", node.change === "removed" && "line-through")}>{node.name}</span>
        {node.change && <span className={cn("ms-auto font-semibold", LETTER[node.change][1])}><span aria-hidden>{LETTER[node.change][0]}</span><span className="sr-only">, {node.change}</span></span>}
      </Button>
    </li>
  )
}
