import * as React from "react"
import { Check, Minus } from "lucide-react"
import { ScrollArea } from "@/components/troupe/scroll-area"
import { Table } from "@/components/troupe/table"
import { cn } from "@/lib/utils"

export interface FeatureTableProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Says what is compared. */
  label: string
  /** What stands side by side. One of them can be marked as the one to take. */
  options: { id: string; name: string; note?: string; action?: React.ReactNode; best?: boolean }[]
  /** What each has. true and false become signs, anything else is written. */
  groups: { title: string; features: { label: string; values: Record<string, boolean | React.ReactNode> }[] }[]
}

/** What each of a few things can do, line by line. The names stay in sight while people scroll. */
export function FeatureTable({ label, options, groups, className, ...props }: FeatureTableProps) {
  const best = (o: { best?: boolean }) => o.best && "bg-muted"
  return (
    <div data-slot="feature-table" className={cn("min-w-0 text-sm", className)} {...props}>
      <ScrollArea label={label} orientation="horizontal"><Table plain label={label} className="w-full min-w-[34rem] table-fixed border-separate border-spacing-0">
        <thead>
          <tr><td className="w-[34%]" />{options.map((o) => <th key={o.id} scope="col" className={cn("p-3 pb-4 text-start align-bottom font-normal", best(o))}><span className="block font-heading text-lg leading-tight font-semibold">{o.name}</span>{o.note && <span className="text-quiet">{o.note}</span>}{o.action && <span className="block pt-3">{o.action}</span>}</th>)}</tr>
        </thead>
        {groups.map((g) => (
          <tbody key={g.title}>
            <tr><th scope="colgroup" className="border-b border-foreground pt-5 pb-2 text-start font-medium">{g.title}</th>{options.map((o) => <td key={o.id} className={cn("border-b border-foreground", best(o))} />)}</tr>
            {g.features.map((f) => (
              <tr key={f.label}>
                <th scope="row" className="border-b border-border py-2.5 pe-3 text-start font-normal text-muted-foreground">{f.label}</th>
                {options.map((o) => { const v = f.values[o.id] ?? false; return <td key={o.id} className={cn("border-b border-border px-3 py-2.5 font-medium", best(o))}>{v === true ? <><Check aria-hidden className="size-4.5" /><span className="sr-only">Yes</span></> : v === false ? <><Minus aria-hidden className="size-4.5 text-input" /><span className="sr-only">No</span></> : v}</td> })}
              </tr>
            ))}
          </tbody>
        ))}
      </Table></ScrollArea>
    </div>
  )
}
