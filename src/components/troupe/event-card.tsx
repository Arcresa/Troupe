"use client"

import * as React from "react"
import { CalendarPlus, MapPin, TriangleAlert } from "lucide-react"
import { fileName, saveFile } from "@/lib/troupe/files"
import { Button } from "@/components/troupe/button"
import { StateMark } from "@/components/troupe/state-mark"
import { Tide } from "@/components/troupe/tide"
import { cn } from "@/lib/utils"

export type EventAnswer = "yes" | "maybe" | "no"
export interface EventCardProps extends Omit<React.ComponentProps<"article">, "title" | "children"> {
  title: string
  /** When it begins, as a date or as text such as "2027-01-08T14:00". */
  start: Date | string
  /** When it is over. */
  end: Date | string
  /** Where it is. */
  place?: string
  /** Who else is there. */
  people?: string[]
  /** Something else at the same time: "Site visit, until 14:30". */
  conflict?: string
  /** What was answered, once it was. */
  answer?: EventAnswer | null
  /** Shows the three answers. */
  onAnswer?: (answer: EventAnswer) => void
  /** For names of days and months. The browser's own when left out. */
  locale?: string
}
const SAID = { yes: "You are going", maybe: "You might go", no: "You are not going" }

/** A meeting an agent found a time for. Answer it here, or put it in any calendar. */
export function EventCard({ title, start, end, place, people = [], conflict, answer, onAnswer, locale, className, ...props }: EventCardProps) {
  const [a, b] = [new Date(start), new Date(end)]
  const id = React.useId()
  const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, o)
  const stamp = (d: Date) => d.toISOString().replace(/[-:]|\.\d+/g, "")
  const safe = (t: string) => t.replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n")
  const save = () => saveFile(`${fileName(title, "event")}.ics`, new Blob([["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Troupe//EN", "BEGIN:VEVENT", `UID:${stamp(a)}-${fileName(title, "event")}@troupe`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(a)}`, `DTEND:${stamp(b)}`, `SUMMARY:${safe(title)}`, ...(place ? [`LOCATION:${safe(place)}`] : []), "END:VEVENT", "END:VCALENDAR", ""].join("\r\n")], { type: "text/calendar" }))
  return (
    <Tide of={answer ?? "open"}>
      <article aria-labelledby={id} data-slot="event-card" className={cn("grid min-w-0 grid-cols-[4.5rem_minmax(0,1fr)] overflow-hidden rounded-lg border border-border bg-card text-sm text-card-foreground", className)} {...props}>
        <div aria-hidden className="grid content-start justify-items-center bg-foreground py-4 text-background"><span className="text-[13px]">{f({ month: "short" }).format(a)}</span><span className="font-heading text-3xl leading-none font-semibold tabular-nums">{a.getDate()}</span><span className="pt-1 text-[13px] opacity-75">{f({ weekday: "short" }).format(a)}</span></div>
        <div className="grid min-w-0 gap-3 p-4">
          <div><h4 id={id} className="font-heading text-base leading-snug font-semibold">{title}</h4><p><time dateTime={a.toISOString()}><span className="sr-only">{f({ dateStyle: "full" }).format(a)}, </span>{f({ timeStyle: "short" }).formatRange(a, b)}</time></p></div>
          {(place || people.length > 0) && <div className="grid gap-1 text-muted-foreground">{place && <p className="flex items-center gap-1.5"><MapPin aria-hidden className="size-4 shrink-0" />{place}</p>}{people.length > 0 && <p className="truncate">With {new Intl.ListFormat("en").format(people)}</p>}</div>}
          {conflict && !answer && <p className="flex items-start gap-1.5 text-warning"><TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />At the same time: {conflict}</p>}
          <div className="flex flex-wrap items-center gap-2">
            {answer ? <p role="status" className="flex flex-1 items-center gap-2 font-medium"><StateMark state={answer === "yes" ? "done" : answer === "no" ? "offline" : "idle"} />{SAID[answer]}</p> : onAnswer && <><Button size="sm" onClick={() => onAnswer("yes")}>Yes, I'm in</Button><Button size="sm" variant="outline" onClick={() => onAnswer("maybe")}>Maybe</Button><Button size="sm" variant="outline" onClick={() => onAnswer("no")}>No</Button></>}
            <Button size="sm" variant="ghost" onClick={save} className={cn(!answer && "ms-auto")}><CalendarPlus aria-hidden />Add to calendar</Button>
          </div>
        </div>
      </article>
    </Tide>
  )
}
