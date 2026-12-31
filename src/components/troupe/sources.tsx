"use client"

import { Disclosure, DisclosureContent, DisclosureTrigger } from "@/components/troupe/disclosure"
import { type Source, SourceLink } from "@/components/troupe/source-link"

export function Sources({ sources, defaultOpen, className }: { sources: Source[]; defaultOpen?: boolean; className?: string }) {
  return (
    <Disclosure empty={sources.length === 0} defaultOpen={defaultOpen} data-slot="sources" className={className}>
      <DisclosureTrigger className="py-1 font-medium text-quiet enabled:hover:text-foreground">{sources.length || "No"} {sources.length === 1 ? "source" : "sources"}</DisclosureTrigger>
      <DisclosureContent>
        <ol role="list" className="grid gap-3 pt-2 text-sm">
          {sources.map((s, i) => (
            <li key={s.url + i} className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-2">
              <span aria-hidden className="text-end text-quiet tabular-nums">{i + 1}</span>
              <SourceLink source={s} />
            </li>
          ))}
        </ol>
      </DisclosureContent>
    </Disclosure>
  )
}
