"use client"

import * as React from "react"
import { AgentCard } from "@/components/troupe/agent-card"
import { Disclosure, DisclosureContent, DisclosureTrigger } from "@/components/troupe/disclosure"
import { ScrollRegion } from "@/components/troupe/scroll-region"
import { StackTrace, type StackTraceProps } from "@/components/troupe/stack-trace"
import { StateMark } from "@/components/troupe/state-mark"
import { cn } from "@/lib/utils"

export interface TestCase { name: string; status: "passed" | "failed" | "skipped" | "running"; ms?: number; error?: string }

export interface TestResultsProps extends React.ComponentProps<"section"> {
  suites: { name: string; tests: TestCase[] }[]
  onOpen?: StackTraceProps["onOpen"]
}

const MARK = { passed: "done", failed: "error", skipped: "offline", running: "working" } as const

/** What a test run found. Failures are open, everything that passed is one line. */
export function TestResults({ suites, onOpen, className, ...props }: TestResultsProps) {
  const all = suites.flatMap((s) => s.tests)
  const count = (s: TestCase["status"]) => all.filter((t) => t.status === s).length
  const [failed, running, skipped] = [count("failed"), count("running"), count("skipped")]
  const title = running ? `Running, ${all.length - running} of ${all.length} finished` : failed ? `${failed} of ${all.length} tests failed` : `All ${count("passed")} tests passed`
  return (
    <AgentCard asChild>
      <section aria-label={title} data-slot="test-results" className={cn("wrap-anywhere grid min-w-0 gap-1 p-1 text-sm", running > 0 && "tp-live", className)} {...props}>
        <p className="flex min-h-10 items-center gap-2.5 px-3 font-semibold"><StateMark state={running ? "working" : failed ? "error" : "done"} />{title}{skipped > 0 && <span className="font-normal text-quiet">{skipped} skipped</span>}</p>
        <div className="grid rounded-lg border border-border bg-card">
          {suites.map((s) => {
            const bad = s.tests.filter((t) => t.status === "failed").length
            return (
              <Disclosure key={s.name} empty={s.tests.length === 0} defaultOpen={bad > 0} className="border-border not-first:border-t">
                <DisclosureTrigger className="min-h-11 px-3"><StateMark state={bad ? "error" : s.tests.some((t) => t.status === "running") ? "working" : "done"} size={14} /><span className="min-w-0 flex-1 break-all">{s.name}</span><span className="shrink-0 text-quiet tabular-nums">{s.tests.length - bad} of {s.tests.length}<span className="sr-only"> passed</span></span></DisclosureTrigger>
                <DisclosureContent>
                  <ul role="list" className="grid gap-2 px-3 pt-1 pb-3">
                    {s.tests.map((t) => <li key={t.name} className="grid grid-cols-[auto_minmax(0,1fr)_auto] gap-x-2.5"><StateMark state={MARK[t.status]} size={14} className="mt-1" /><span className="wrap-anywhere">{t.name}<span className="sr-only">, {t.status}</span></span>{t.ms !== undefined && <span className="text-quiet tabular-nums">{t.ms} ms</span>}{t.error && <ScrollRegion label={`Error in ${t.name}`} className="col-start-2 col-end-4 mt-1.5 max-h-64 rounded-md bg-muted p-3"><StackTrace trace={t.error} onOpen={onOpen} /></ScrollRegion>}</li>)}
                  </ul>
                </DisclosureContent>
              </Disclosure>
            )
          })}
        </div>
      </section>
    </AgentCard>
  )
}
