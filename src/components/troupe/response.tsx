"use client"

import * as React from "react"
import Markdown, { type Components, type Options } from "react-markdown"
import remarkGfm from "remark-gfm"
import remend from "remend"
import { CodeBlock } from "@/components/troupe/code-block"
import { ScrollRegion } from "@/components/troupe/scroll-region"
import { Separator } from "@/components/troupe/separator"
import { Table } from "@/components/troupe/table"
import { cn } from "@/lib/utils"

const text = (node: React.ReactNode): string =>
  typeof node === "string" || typeof node === "number" ? String(node) : Array.isArray(node) ? node.map(text).join("") : React.isValidElement<{ children?: React.ReactNode }>(node) ? text(node.props.children) : ""

/** Headings inside a reply start at level 4, under the hidden sender heading. */
const heading = (Tag: "h4" | "h5" | "h6", look: string) =>
  function Heading({ children }: { children?: React.ReactNode }) {
    return <Tag className={cn("font-heading font-semibold not-first:mt-2", look)}>{children}</Tag>
  }

const components: Components = {
  h1: heading("h4", "text-lg"),
  h2: heading("h4", "text-lg"),
  h3: heading("h5", "text-base"),
  h4: heading("h6", "text-sm"),
  p: ({ children }) => <p>{children}</p>,
  ul: ({ children }) => <ul role="list" className="grid list-disc gap-1 ps-5 marker:text-quiet">{children}</ul>,
  ol: ({ children, start }) => <ol start={start} className="grid list-decimal gap-1 ps-5 marker:text-quiet">{children}</ol>,
  a: ({ children, href }) => (
    <a href={href} target="_blank" rel="noreferrer" className="font-medium underline underline-offset-3 hover:decoration-2 focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-ring">
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  ),
  blockquote: ({ children }) => <blockquote className="border-s-2 border-input ps-3 text-quiet">{children}</blockquote>,
  hr: () => <Separator />,
  pre: ({ children }) => {
    const code = React.isValidElement<{ className?: string; children?: React.ReactNode }>(children) ? children : null
    const lang = code?.props.className?.replace("language-", "")
    return <CodeBlock code={text(code?.props.children).replace(/\n$/, "")} title={lang ?? "Code"} />
  },
  code: ({ children }) => <code dir="ltr" className="rounded-sm bg-secondary px-1.5 py-0.5 font-mono text-[0.88em] wrap-anywhere">{children}</code>,
  table: ({ children }) => (
    <ScrollRegion label="Table" className="[&_:is(td,th)]:wrap-break-word rounded-lg border border-border">
      <Table plain label="Table">{children}</Table>
    </ScrollRegion>
  ),
  th: ({ children, style }) => <th scope="col" style={style} className="border-b border-border bg-muted px-3 py-2 text-start font-medium">{children}</th>,
  td: ({ children, style }) => <td style={style} className="border-b border-border px-3 py-2 align-top tabular-nums [tr:last-child>&]:border-b-0">{children}</td>,
}

interface HastNode { type: string; tagName?: string; value?: string; properties?: Record<string, unknown>; children?: HastNode[] }
/** While text streams, each word is its own element, so new words can fade in without touching old ones. */
function streamWords() {
  const split = (node: HastNode) => {
    // Code and mathematics are set as a whole.
    if (!node.children || node.tagName === "pre" || node.tagName === "code" || String(node.properties?.className ?? "").includes("katex") || String(node.properties?.className ?? "").includes("math")) return
    node.children = node.children.flatMap((c): HastNode[] => {
      if (c.type !== "text") {
        split(c)
        return [c]
      }
      return (c.value ?? "").split(/(?<=\s)(?=\S)/).map((value): HastNode => (value.trim() ? { type: "element", tagName: "span", properties: { className: ["tp-word"] }, children: [{ type: "text", value }] } : { type: "text", value }))
    })
  }
  return split
}

export interface ResponseProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Markdown, complete or still arriving. Half-written syntax is closed while it streams. */
  children: string
  /** Text is still arriving. */
  streaming?: boolean
  /** Draws some elements your own way: { pre: MyCode }. */
  components?: Components
  /** More syntax, such as mathematics. */
  remarkPlugins?: Options["remarkPlugins"]
  /** Changes the page that comes out of the Markdown. */
  rehypePlugins?: Options["rehypePlugins"]
}

/** What an agent wrote, from Markdown. For diagrams, formulas, sheets and pictures in it, use RichResponse. */
export const Response = React.memo(function Response({ children, streaming, components: own, remarkPlugins = [], rehypePlugins = [], className, ...props }: ResponseProps) {
  return (
    <div data-slot="response" aria-busy={streaming || undefined} className={cn("grid min-w-0 gap-3 text-[15px] leading-relaxed wrap-anywhere", className)} {...props}>
      <Markdown remarkPlugins={[remarkGfm, ...(remarkPlugins ?? [])]} rehypePlugins={[...(rehypePlugins ?? []), ...(streaming ? [streamWords as never] : [])]} components={own ? { ...components, ...own } : components}>{streaming ? remend(children) : children}</Markdown>
    </div>
  )
})
