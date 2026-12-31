"use client"

import * as React from "react"
import type { AgentState } from "@/lib/troupe/agent"
import { Button, focusRing } from "@/components/troupe/button"
import { ScrollRegion } from "@/components/troupe/scroll-region"
import { StateMark } from "@/components/troupe/state-mark"
import { cn } from "@/lib/utils"

export type EvalOutcome = "pass" | "fail" | "unsure"
export interface EvalCase { id: string; title: string; /** Cases of one kind stand together: "Stairs". */ group?: string }
export interface EvalMatrixProps extends Omit<React.ComponentProps<"div">, "onSelect" | "results"> {
  /** Names the test: "Building code, 24 cases". */
  label: string
  cases: EvalCase[]
  /** Versions side by side, the newest last. */
  versions: { id: string; name: string; note?: string }[]
  /** What came out, by case and version. A missing one was not run. */
  results: Record<string, Record<string, EvalOutcome | undefined>>
  /** The one people are looking at. */
  value?: { caseId: string; versionId: string } | null
  onSelect?: (at: { caseId: string; versionId: string }) => void
}
const MARK: Record<EvalOutcome, [AgentState, string]> = { pass: ["done", "right"], fail: ["error", "wrong"], unsure: ["waiting", "not sure"] }
/** The same questions put to every version of an agent, so that a better one can be told from a different one. */
export function EvalMatrix({ label, cases, versions, results, value, onSelect, className, ...props }: EvalMatrixProps) {
  const groups = [...new Set(cases.map((c) => c.group ?? ""))]
  const score = (v: string) => cases.filter((c) => results[c.id]?.[v] === "pass").length
  return (
    <div data-slot="eval-matrix" className={cn("wrap-anywhere min-w-0 text-sm", className)} {...props}>
      <ScrollRegion label={label}>
        <table className="w-full border-separate border-spacing-0">
          <caption className="sr-only">{label}</caption>
          <thead>
            <tr><td className="min-w-52" />{versions.map((v, i) => {
              const [now, was] = [score(v.id), i ? score(versions[i - 1].id) : null]
              return <th key={v.id} scope="col" className="min-w-28 px-2 pb-3 text-center align-bottom font-normal"><span className="block font-medium">{v.name}</span>{v.note && <span className="block text-[13px] text-quiet">{v.note}</span>}<span className="mt-1 block font-heading text-2xl font-semibold tabular-nums">{now}<span className="font-sans text-sm font-normal tracking-normal text-quiet"> of {cases.length}</span></span>{was !== null && <span className={cn("block text-[13px]", now > was ? "text-success" : now < was ? "text-alarm" : "text-quiet")}>{now > was ? `${now - was} more` : now < was ? `${was - now} fewer` : "The same"}</span>}</th>
            })}</tr>
          </thead>
          {groups.map((g) => (
            <tbody key={g}>
              {g && <tr><th scope="rowgroup" colSpan={versions.length + 1} className="border-t border-foreground pt-3 pb-1.5 text-start font-semibold">{g}</th></tr>}
              {cases.filter((c) => (c.group ?? "") === g).map((c) => (
                <tr key={c.id} className="group/row">
                  <th scope="row" className="border-t border-border py-1.5 pe-3 text-start font-normal group-hover/row:bg-muted">{c.title}</th>
                  {versions.map((v, i) => {
                    const r = results[c.id]?.[v.id]
                    const was = i ? results[c.id]?.[versions[i - 1].id] : undefined
                    const changed = r && was && r !== was
                    const on = value?.caseId === c.id && value.versionId === v.id
                    const inside = r ? <StateMark state={MARK[r][0]} size={16} /> : <span className="text-quiet">Not run</span>
                    return (
                      <td key={v.id} className="border-t border-border p-1 text-center group-hover/row:bg-muted">
                        {r && onSelect ? <Button variant="bare" aria-pressed={on} aria-label={`${c.title}, ${v.name}: ${MARK[r][1]}${changed ? ", changed" : ""}`} onClick={() => onSelect({ caseId: c.id, versionId: v.id })} className={cn("relative mx-auto grid h-9 w-full max-w-20 place-items-center rounded-sm transition-colors duration-100 hover:bg-accent aria-pressed:bg-secondary aria-pressed:outline aria-pressed:outline-foreground", focusRing)}>{inside}{changed && <span aria-hidden className="absolute end-1.5 top-1.5 size-1.5 bg-ring" />}</Button> : <span className="grid h-9 place-items-center">{inside}{r && <span className="sr-only">{MARK[r][1]}</span>}</span>}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </ScrollRegion>
      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-quiet">{(Object.keys(MARK) as EvalOutcome[]).map((k) => <span key={k} className="flex items-center gap-1.5"><StateMark state={MARK[k][0]} size={14} />{MARK[k][1].replace(/^./, (l) => l.toUpperCase())}</span>)}<span className="flex items-center gap-1.5"><span aria-hidden className="size-1.5 bg-ring" />Changed since the version before</span></p>
    </div>
  )
}
