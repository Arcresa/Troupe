"use client"

import * as React from "react"
import type { Components } from "react-markdown"
import remarkMath from "remark-math"
import { BarChart } from "@/components/troupe/bar-chart"
import { CodeBlock } from "@/components/troupe/code-block"
import { DataView } from "@/components/troupe/data-view"
import { Diagram } from "@/components/troupe/diagram"
import { Formula } from "@/components/troupe/formula"
import { LineChart } from "@/components/troupe/line-chart"
import { type GroupedPhoto, PhotoGroup } from "@/components/troupe/photo-group"
import { Response, type ResponseProps } from "@/components/troupe/response"
import { sheetFromCsv, SheetPreview } from "@/components/troupe/sheet-preview"
import { Shimmer } from "@/components/troupe/shimmer"

export interface RichResponseProps extends Omit<ResponseProps, "remarkPlugins" | "rehypePlugins"> {
  /** Your own blocks, by the word after the three backticks: { map: (text) => <Map of={text} /> }. */
  blocks?: Record<string, (text: string, state: { streaming: boolean; title?: string }) => React.ReactNode>
}
const text = (node: React.ReactNode): string => (typeof node === "string" || typeof node === "number" ? String(node) : Array.isArray(node) ? node.map(text).join("") : React.isValidElement<{ children?: React.ReactNode }>(node) ? text(node.props.children) : "")

/**
 * Mathematics is written in several ways. All of them become $$…$$ here, and prices such as $5 stay prices.
 * Code is left alone.
 */
export function readyMath(markdown: string): string {
  return markdown.split(/(```[\s\S]*?(?:```|$)|`[^`\n]*`)/).map((part, i) => i % 2 ? part : part
    .replace(/\\\[([\s\S]+?)\\\]/g, (_, m: string) => `\n$$\n${m.trim()}\n$$\n`)
    .replace(/\\\((.+?)\\\)/g, (_, m: string) => `$$${m}$$`)
    .replace(/(?<![\\$\w])\$(?=[^\s$\d])([^$\n]*?[^\s$\\])\$(?![\w$])/g, (_, m: string) => `$$${m}$$`)).join("")
}
interface ChartText { type?: "bar" | "line"; label?: string; series?: string[]; data: { label: string; value?: number; values?: number[] }[] }
function chart(source: string) {
  const c = JSON.parse(source) as ChartText
  const label = c.label ?? "Chart"
  return c.type === "line" ? <LineChart label={label} points={c.data.map((d) => ({ label: d.label, value: d.value ?? d.values?.[0] ?? 0 }))} /> : <BarChart label={label} series={c.series ?? [label]} groups={c.data.map((d) => ({ label: d.label, values: d.values ?? [d.value ?? 0] }))} />
}
/** What is true right now. Read from here, so that the parts of a reply stay the same ones while words arrive. */
const Now = React.createContext<{ source: string; open: boolean; blocks?: RichResponseProps["blocks"] }>({ source: "", open: false })
const Coming = ({ what }: { what: string }) => <p role="status" className="rounded-lg border border-dashed border-input px-4 py-3 text-sm"><Shimmer>{what}</Shimmer></p>

const RICH: Components = {
  pre: function Block({ children: inner }) {
    const { source, open, blocks } = React.useContext(Now)
    const code = React.isValidElement<{ className?: string; children?: React.ReactNode }>(inner) ? inner : null
    const lang = /language-([\w-]+)/.exec(code?.props.className ?? "")?.[1] ?? ""
    const body = text(code?.props.children).replace(/\n$/, "")
    const last = open && source.trimEnd().endsWith(body.trimEnd())
    if (blocks?.[lang]) return <>{blocks[lang](body, { streaming: last })}</>
    try {
      if (lang === "mermaid") return <Diagram code={body} streaming={last} />
      if (lang === "math" || lang === "latex" || lang === "tex") return last ? <Coming what="Writing a formula" /> : <Formula display>{body}</Formula>
      if (lang === "csv" || lang === "tsv") return last && body.split("\n").length < 3 ? <Coming what="Filling in a sheet" /> : <SheetPreview name="Table" sheets={[sheetFromCsv(body)]} />
      if (lang === "chart") return last ? <Coming what="Drawing a chart" /> : chart(body)
      if (lang === "json" && !last && body.length > 160) return <DataView label="Data" data={JSON.parse(body)} open={2} />
    } catch {
      // What can't be read is still shown, as it was written.
    }
    return <CodeBlock code={body} title={lang || "Code"} />
  },
  code: ({ children: inner, className }) => (/math-(inline|display)/.test(className ?? "") ? <Formula display={/math-display/.test(className!)}>{text(inner)}</Formula> : <code dir="ltr" className="rounded-sm bg-secondary px-1.5 py-0.5 font-mono text-[0.88em] wrap-anywhere">{inner}</code>),
  p: ({ children: inner, node }) => {
    // Pictures that stand together, with nothing between them, are one group.
    const inside = (node?.children ?? []).filter((c) => !(c.type === "text" && !c.value.trim()) && !(c.type === "element" && c.tagName === "br"))
    const photos = inside.map((c, i): GroupedPhoto | null => (c.type === "element" && c.tagName === "img" ? { id: `${i}`, src: String(c.properties.src ?? ""), title: String(c.properties.alt || c.properties.title || `Picture ${i + 1}`), note: c.properties.title ? String(c.properties.title) : undefined } : null))
    return photos.length && photos.every((p) => p !== null) ? <PhotoGroup label={photos.length === 1 ? photos[0].title : `${photos.length} pictures`} photos={photos} /> : <p>{inner}</p>
  },
}
const MATH: ResponseProps["remarkPlugins"] = [[remarkMath, { singleDollarTextMath: false }]]

/** A reply with more in it than words. Diagrams, formulas, tables, charts, data and pictures come out of the same Markdown, also while it is still arriving. */
export const RichResponse = React.memo(function RichResponse({ children, streaming = false, components, blocks, ...props }: RichResponseProps) {
  const source = React.useMemo(() => readyMath(children), [children])
  // Only the last block can be unfinished. It is, while there is an odd number of fences.
  const open = streaming && (source.match(/^```/gm)?.length ?? 0) % 2 === 1
  const rich = React.useMemo(() => ({ ...RICH, ...components }), [components])
  const now = React.useMemo(() => ({ source, open, blocks }), [source, open, blocks])
  return <Now.Provider value={now}><Response streaming={streaming} components={rich} remarkPlugins={MATH} {...props}>{source}</Response></Now.Provider>
})
