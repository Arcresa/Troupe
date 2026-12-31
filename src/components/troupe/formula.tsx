import * as React from "react"
import katex from "katex"
import "katex/dist/katex.min.css"
import { CopyButton } from "@/components/troupe/copy-button"
import { ScrollRegion } from "@/components/troupe/scroll-region"
import { cn } from "@/lib/utils"

export interface FormulaProps extends Omit<React.ComponentProps<"span">, "children"> {
  /** LaTeX, without the dollar signs. */
  children: string
  /** On a line of its own, or inside a sentence. */
  display?: boolean
  /** A number at the end of the line, to speak of it later: "3.1". */
  number?: string
  /** Shows a button that copies the LaTeX. */
  copy?: boolean
  /** Your own commands: { "\\R": "\\mathbb{R}" }. */
  macros?: Record<string, string>
}

/** Mathematics, set properly. Screen readers get it as MathML, and a mistake shows what was written and why it fails. */
export function Formula({ children, display, number, copy = display, macros, className, ...props }: FormulaProps) {
  const { html, wrong } = React.useMemo(() => {
    try {
      return { html: katex.renderToString(children, { displayMode: display, macros, throwOnError: true, strict: "ignore", trust: false }), wrong: "" }
    } catch (e) {
      return { html: "", wrong: e instanceof Error ? e.message.replace(/^KaTeX parse error:\s*/, "") : String(e) }
    }
  }, [children, display, macros])
  if (wrong) return <span data-slot="formula" className={cn("inline-grid max-w-full gap-0.5 align-top", className)} {...props}><code dir="ltr" className="rounded-sm bg-destructive/8 px-1.5 py-0.5 font-mono text-[0.88em] wrap-anywhere">{children}</code><span className="text-[13px] text-alarm">{wrong}</span></span>
  if (!display) return <span data-slot="formula" dir="ltr" className={cn("[&_.katex]:text-[1.06em]", className)} dangerouslySetInnerHTML={{ __html: html }} {...props} />
  return (
    <span data-slot="formula" className={cn("group/formula grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg border border-border bg-card px-4 py-1 text-card-foreground", className)} {...props}>
      <ScrollRegion label="Formula" className="py-2 [&_.katex-display]:m-0!"><span dir="ltr" className="block text-[1.05em]" dangerouslySetInnerHTML={{ __html: html }} /></ScrollRegion>
      <span className="flex items-center gap-1 text-sm text-quiet tabular-nums">{number && <span>({number})</span>}{copy && <CopyButton value={children} label="Copy as LaTeX" />}</span>
    </span>
  )
}
