import * as React from "react"
import { ArrowRight } from "lucide-react"
import { Badge } from "@/components/troupe/badge"
import { Button } from "@/components/troupe/button"
import { Switch } from "@/components/troupe/switch"
import { cn } from "@/lib/utils"

export interface SkillCardProps extends Omit<React.ComponentProps<"article">, "title" | "children"> {
  /** What it is called: "Check the building code". */
  name: string
  /** What an agent can do with it, in a sentence. */
  about: string
  /** An icon or a small picture. */
  icon?: React.ReactNode
  /** What it works with: programs, files, places. */
  uses?: string[]
  /** What people say to set it going. */
  example?: string
  /** Whether the agent may use it. */
  enabled?: boolean
  /** Shows a switch. */
  onEnabledChange?: (enabled: boolean) => void
  /** Shows a button that tries it with the example. */
  onTry?: () => void
}

/** Something an agent knows how to do: what for, with what, and what to say. */
export function SkillCard({ name, about, icon, uses = [], example, enabled = true, onEnabledChange, onTry, className, ...props }: SkillCardProps) {
  const id = React.useId()
  return (
    <article aria-labelledby={id} data-slot="skill-card" className={cn("grid content-start gap-4 rounded-lg border border-border bg-card p-4 text-sm text-card-foreground", className)} {...props}>
      <div className="flex items-start gap-3">
        {icon && <span aria-hidden className={cn("grid size-11 shrink-0 place-items-center bg-foreground text-background transition-opacity [&_svg]:size-5", !enabled && "opacity-40")}>{icon}</span>}
        <div className="min-w-0 flex-1"><h3 id={id} className="font-heading text-base leading-tight font-semibold">{name}</h3><p className="pt-1 text-pretty text-muted-foreground">{about}</p></div>
        {onEnabledChange && <Switch aria-labelledby={id} checked={enabled} onCheckedChange={onEnabledChange} />}
      </div>
      {uses.length > 0 && <ul role="list" aria-label="Works with" className="flex flex-wrap gap-1.5">{uses.map((u) => <li key={u}><Badge variant="outline">{u}</Badge></li>)}</ul>}
      {example && <div className="flex items-end justify-between gap-3 border-t border-border pt-3"><p className="text-pretty">“{example}”</p>{onTry && <Button size="sm" variant="ghost" disabled={!enabled} onClick={onTry} className="shrink-0">Try it <ArrowRight aria-hidden className="rtl:rotate-180" /></Button>}</div>}
    </article>
  )
}
