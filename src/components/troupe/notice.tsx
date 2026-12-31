import * as React from "react"
import { CircleAlert, Info, TriangleAlert } from "lucide-react"
import { cn } from "@/lib/utils"

const LOOK = {
  info: { icon: Info, box: "bg-muted", tint: "text-quiet", word: "Note" },
  warning: { icon: TriangleAlert, box: "bg-warning/10", tint: "text-warning", word: "Warning" },
  error: { icon: CircleAlert, box: "bg-destructive/8", tint: "text-alarm", word: "Problem" },
}

export interface NoticeProps extends Omit<React.ComponentProps<"div">, "title"> {
  kind?: keyof typeof LOOK
  /** What happened. */
  title: string
  /** What to do about it. */
  children?: React.ReactNode
  /** Buttons that do it. */
  actions?: React.ReactNode
}

/** Says what happened, then what to do. The kind is written out for people who can't see the colour. */
export function Notice({ kind = "info", title, children, actions, className, ...props }: NoticeProps) {
  const { icon: Icon, box, tint, word } = LOOK[kind]
  return (
    <div data-slot="notice" className={cn("wrap-anywhere flex items-start gap-3 rounded-xl p-4 text-sm", box, className)} {...props}>
      <Icon aria-hidden className={cn("mt-0.5 size-4.5 shrink-0", tint)} />
      <div className="grid min-w-0 flex-1 gap-1">
        <p className="font-semibold"><span className="sr-only">{word}: </span>{title}</p>
        {children && <div>{children}</div>}
        {actions && <div className="mt-1.5 flex flex-wrap gap-2">{actions}</div>}
      </div>
    </div>
  )
}
