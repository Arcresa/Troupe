"use client"

import * as React from "react"
import { X } from "lucide-react"
import { IconButton } from "@/components/troupe/icon-button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/troupe/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/troupe/tabs"
import { cn } from "@/lib/utils"

export interface ArtifactPanelProps extends Omit<React.ComponentProps<"section">, "title"> {
  title: string
  views: { value: string; label: string; content: React.ReactNode }[]
  versions?: { value: string; label: string }[]
  version?: string
  onVersionChange?: (version: string) => void
  onClose?: () => void
  actions?: React.ReactNode
}

/** The thing being made, beside the talk about it. */
export function ArtifactPanel({ title, views, versions, version, onVersionChange, onClose, actions, className, ...props }: ArtifactPanelProps) {
  const id = React.useId()
  return (
    <section aria-labelledby={id} data-slot="artifact" className={cn("flex min-h-0 min-w-0 flex-col bg-card text-card-foreground", className)} {...props}>
      <header className="flex min-h-13 flex-wrap items-center gap-2 border-b border-border py-1.5 ps-4 pe-2">
        <h2 id={id} className="min-w-0 flex-1 truncate font-heading text-[15px] font-semibold">{title}</h2>
        {versions && (
          <Select value={version} onValueChange={onVersionChange}>
            <SelectTrigger variant="ghost" aria-label="Version"><SelectValue /></SelectTrigger>
            <SelectContent>{versions.map((v) => <SelectItem key={v.value} value={v.value}>{v.label}</SelectItem>)}</SelectContent>
          </Select>
        )}
        {actions}
        {onClose && <IconButton label={`Close ${title}`} onClick={onClose}><X /></IconButton>}
      </header>
      {views.length > 1 ? (
        <Tabs defaultValue={views[0].value} className="min-h-0 flex-1 gap-0">
          <TabsList className="px-2">{views.map((v) => <TabsTrigger key={v.value} value={v.value}>{v.label}</TabsTrigger>)}</TabsList>
          {views.map((v) => <TabsContent key={v.value} value={v.value} className="min-h-0 overflow-auto p-4 focus-visible:-outline-offset-2">{v.content}</TabsContent>)}
        </Tabs>
      ) : <div className="min-h-0 flex-1 overflow-auto p-4" tabIndex={0} role="group" aria-label={`${title} content`}>{views[0]?.content}</div>}
    </section>
  )
}
