import * as React from "react"
import { Download } from "lucide-react"
import { Button, focusRing } from "@/components/troupe/button"
import { IconButton } from "@/components/troupe/icon-button"
import { cn } from "@/lib/utils"

export interface FileCardProps extends Omit<React.ComponentProps<"article">, "children"> {
  /** With its ending: "Areas.xlsx". */
  name: string
  /** Short facts: size, pages, when it was made. */
  facts?: string[]
  /** A look inside: a few rows, a few lines, or a picture. */
  inside?: { rows: (string | number)[][] } | { lines: string[] } | { src: string } | { content: React.ReactNode }
  /** What an agent did with it. */
  note?: string
  /** Makes the whole card a button that opens it. */
  onOpen?: () => void
  /** Shows a button that fetches it. */
  onDownload?: () => void
}
/** Draws a glimpse of what is in a file on a small sheet of paper. */
function Glimpse({ inside, kind }: { inside: FileCardProps["inside"]; kind: string }) {
  if (inside && "src" in inside) return <img src={inside.src} alt="" className="size-full object-cover" />
  if (inside && "content" in inside) return <div className="size-full overflow-hidden *:h-full">{inside.content}</div>
  if (inside && "rows" in inside) return <div className="grid size-full content-start bg-white text-[5.5px] leading-none text-[#0e0e0d]">{inside.rows.slice(0, 9).map((r, y) => <div key={y} className={cn("grid border-b border-black/15", !y && "bg-black/8 font-semibold")} style={{ gridTemplateColumns: `repeat(${Math.min(3, r.length)}, minmax(0, 1fr))` }}>{r.slice(0, 3).map((c, x) => <span key={x} className={cn("truncate border-e border-black/15 px-0.5 py-[2.5px]", typeof c === "number" && "text-end")}>{c}</span>)}</div>)}</div>
  if (inside && "lines" in inside) return <div className={cn("grid size-full content-start gap-[2.5px] overflow-hidden bg-white p-1.5 text-[5.5px] leading-[1.25] text-[#0e0e0d]", /^(ts|tsx|js|py|json|css|sql|md)$/.test(kind) && "font-mono")}>{inside.lines.slice(0, 12).map((l, i) => <span key={i} className={cn("truncate", !i && "font-semibold")}>{l || "\u00a0"}</span>)}</div>
  return <div className="grid size-full place-items-center bg-foreground font-heading text-sm font-semibold text-background uppercase">{kind.slice(0, 4)}</div>
}

/** A file an agent made or read, with a glimpse of what is in it. */
export function FileCard({ name, facts = [], inside, note, onOpen, onDownload, className, ...props }: FileCardProps) {
  const kind = /\.(\w+)$/.exec(name)?.[1].toLowerCase() ?? "file"
  const title = <span className="line-clamp-2 font-medium wrap-anywhere">{name}</span>
  return (
    <article data-slot="file-card" className={cn("group/file relative flex min-w-0 items-center gap-3.5 rounded-lg border border-border bg-card p-3 text-sm text-card-foreground transition-colors", onOpen && "hover:border-foreground", className)} {...props}>
      <div aria-hidden inert className="h-20 w-15 shrink-0 -rotate-2 overflow-hidden border border-border shadow-[2px_3px_0_var(--border)] transition-[rotate,translate] duration-200 ease-(--tp-out) group-hover/file:-translate-y-0.5 group-hover/file:rotate-0 motion-reduce:transition-none"><Glimpse inside={inside} kind={kind} /></div>
      <div className="grid min-w-0 flex-1 gap-0.5">
        {onOpen ? <Button variant="bare" onClick={onOpen} className={cn("rounded-sm text-start after:absolute after:inset-0", focusRing)}>{title}</Button> : title}
        {note && <p className="text-pretty text-muted-foreground">{note}</p>}
        {facts.length > 0 && <p className="flex flex-wrap gap-x-3 text-[13px] text-quiet tabular-nums">{facts.map((f) => <span key={f}>{f}</span>)}</p>}
      </div>
      {onDownload && <IconButton label={`Download ${name}`} onClick={onDownload} className="relative z-1"><Download aria-hidden /></IconButton>}
    </article>
  )
}
