"use client"

import * as React from "react"
import { RadioGroup as R } from "radix-ui"
import { type Mentionable, MentionPicture } from "@/components/troupe/mention-input"
import { announce, useAnnounce } from "@/hooks/troupe/use-announce"
import { Button, focusRing } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

export interface HistoryVersion {
  id: string
  title: string
  time: string
  by: Mentionable
  /** What changed, in a line. */
  note?: string
  /** A model, a drawing or an image. Decoration: say what matters in the note. */
  picture?: React.ReactNode
}
export interface VersionHistoryProps extends Omit<React.ComponentProps<"section">, "onChange"> {
  label?: string
  /** The newest first. That one is in use. */
  versions: HistoryVersion[]
  value: string
  onValueChange: (id: string) => void
  onRestore?: (id: string) => void
}
/** Every version on one line of time, by people and by agents. Look at any of them, and go back when it was better. */
export function VersionHistory({ label = "Versions", versions, value, onValueChange, onRestore, className, ...props }: VersionHistoryProps) {
  useAnnounce()
  const id = React.useId()
  const now = versions.find((v) => v.id === value)
  return (
    <section aria-label={label} data-slot="version-history" className={cn("wrap-anywhere grid min-w-0 gap-4 text-sm", className)} {...props}>
      <R.Root aria-label={label} value={value} onValueChange={onValueChange} className="relative grid">
        <span aria-hidden className="absolute inset-y-6 start-[7px] w-px bg-input" />
        {versions.map((v, i) => (
          <R.Item key={v.id} value={v.id} aria-labelledby={`${id}${v.id}`} className={cn("group/v relative grid grid-cols-[1rem_minmax(0,1fr)_auto] items-center gap-x-3 rounded-md py-2.5 pe-2 text-start transition-colors duration-100 hover:bg-muted data-[state=checked]:bg-muted", focusRing)}>
            <span aria-hidden className="relative z-1 size-[15px] border-2 border-input bg-background transition-colors group-data-[state=checked]/v:border-foreground group-data-[state=checked]/v:bg-foreground" />
            <span id={`${id}${v.id}`} className="grid min-w-0 gap-1"><span className="font-medium">{v.title}{i === 0 && <span className="font-normal text-quiet">, in use</span>}</span>{v.note && <span className="text-quiet">{v.note}</span>}<span className="flex items-center gap-1.5 text-[13px] text-quiet"><MentionPicture who={v.by} size={18} />{v.by.name}, {v.time}</span></span>
            {v.picture && <span aria-hidden className="w-24 overflow-hidden">{v.picture}</span>}
          </R.Item>
        ))}
      </R.Root>
      {onRestore && <Button variant="outline" size="sm" className="justify-self-start" aria-disabled={!now || now === versions[0]} onClick={() => now && now !== versions[0] && (onRestore(now.id), announce(`${now.title} is in use again`))}>Go back to this one</Button>}
    </section>
  )
}
