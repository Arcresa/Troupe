import * as React from "react"
import { cn } from "@/lib/utils"

/** Sets plain HTML in the kit's type: headings, lists, quotes, links, code and tables. For markdown from an agent, use Response. */
export function Prose({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="prose"
      className={cn(
        "max-w-[68ch] min-w-0 leading-relaxed wrap-anywhere [&>*+*]:mt-4",
        "[&_:is(h1,h2,h3,h4)]:font-heading [&_:is(h1,h2,h3,h4)]:font-semibold [&_:is(h1,h2,h3,h4)]:text-balance [&_h1]:text-4xl [&_h1]:leading-[1.05] [&_h2]:mt-10 [&_h2]:text-2xl [&_h3]:mt-8 [&_h3]:text-xl [&_h4]:mt-6",
        "[&_a]:font-medium [&_a]:underline [&_a]:decoration-1 [&_a]:underline-offset-4 [&_a:hover]:decoration-2",
        "[&_ul]:list-[square] [&_ol]:list-decimal [&_:is(ul,ol)]:grid [&_:is(ul,ol)]:gap-1.5 [&_:is(ul,ol)]:ps-5 [&_li]:marker:text-quiet",
        "[&_blockquote]:border-s-2 [&_blockquote]:border-foreground [&_blockquote]:ps-5 [&_blockquote]:text-lg",
        "[&_code]:rounded-sm [&_code]:bg-secondary [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.88em] [&_hr]:border-border",
        "[&_table]:w-full [&_table]:text-sm [&_:is(th,td)]:border-b [&_:is(th,td)]:border-border [&_:is(th,td)]:py-2 [&_:is(th,td)]:pe-4 [&_:is(th,td)]:text-start [&_figcaption]:pt-2 [&_figcaption]:text-sm [&_figcaption]:text-quiet",
        className
      )}
      {...props}
    />
  )
}
