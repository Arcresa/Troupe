"use client"

import * as React from "react"
import { Check, Copy } from "lucide-react"
import { useCopy } from "@/hooks/troupe/use-copy"
import { Swap } from "@/components/troupe/swap"
import { IconButton } from "@/components/troupe/icon-button"
import { ScrollRegion } from "@/components/troupe/scroll-region"
import { cn } from "@/lib/utils"

const TOKENS =
  /(?<comment>\/\/[^\n]*|\/\*[\s\S]*?\*\/|(?<=^|\s)#[^\n]*)|(?<string>"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|(?<number>\b\d[\d_.]*\b)|(?<keyword>\b(?:import|from|export|default|const|let|var|function|return|if|else|for|while|await|async|new|class|extends|interface|type|def|in|not|and|or|try|catch|except|throw|raise|with|as|true|false|null|undefined|None|True|False|select|where|order|by|limit|SELECT|FROM|WHERE|GROUP|ORDER|BY|LIMIT|JOIN|ON|AS)\b)/gm

const LOOK: Record<string, string> = {
  comment: "text-quiet italic",
  string: "text-success",
  number: "text-warning",
  keyword: "font-semibold",
}

/** Light colouring for any language. Pass `children` to use a full highlighter such as Shiki. */
export function highlight(code: string): React.ReactNode[] {
  const out: React.ReactNode[] = []
  let at = 0
  for (const m of code.matchAll(TOKENS)) {
    if (m.index > at) out.push(code.slice(at, m.index))
    const kind = Object.keys(m.groups!).find((k) => m.groups![k] !== undefined)!
    out.push(<span key={m.index} className={LOOK[kind]}>{m[0]}</span>)
    at = m.index + m[0].length
  }
  out.push(code.slice(at))
  return out
}

export interface CodeBlockProps extends Omit<React.ComponentProps<"figure">, "children"> {
  code: string
  /** File name or language, shown in the header and used as the region's name. */
  title?: string
  children?: React.ReactNode
}

export function CodeBlock({ code, title = "Code", children, className, ...props }: CodeBlockProps) {
  const { copied, copy } = useCopy(`Copied ${title}`)
  return (
    <figure data-slot="code-block" dir="ltr" className={cn("min-w-0 overflow-hidden rounded-xl bg-muted p-1 text-start", className)} {...props}>
      <figcaption className="flex items-center justify-between gap-2 py-0.5 ps-3 pe-1 text-[13px] text-quiet">
        <span className="truncate">{title}</span>
        <IconButton label={copied ? "Copied" : `Copy ${title}`} onClick={() => copy(code)}><Swap on={copied}>{[<Copy key="a" />, <Check key="b" />]}</Swap></IconButton>
      </figcaption>
      <ScrollRegion label={title} className="max-h-96 rounded-lg border border-border bg-card">
        <pre className="w-max min-w-full p-3.5 font-mono [font-variant-ligatures:none] text-[13px] leading-relaxed">
          <code>{children ?? highlight(code)}</code>
        </pre>
      </ScrollRegion>
    </figure>
  )
}
