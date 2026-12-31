"use client"

import * as React from "react"
import { Check, Pencil, X } from "lucide-react"
import { announce, useAnnounce } from "@/hooks/troupe/use-announce"
import { Button, focusRing } from "@/components/troupe/button"
import { IconButton } from "@/components/troupe/icon-button"
import { Input } from "@/components/troupe/input"
import { cn } from "@/lib/utils"

export interface InlineEditProps extends Omit<React.ComponentProps<"div">, "onChange" | "children"> {
  /** What it is: "Name of the project". */
  label: string
  value: string
  /** Called with the new words. Return a text to say why they won't do. */
  onSave: (value: string) => void | string | Promise<void | string>
  /** Shown while there is nothing. */
  placeholder?: string
  /** Lets it be left empty. */
  optional?: boolean
}

/** Words that turn into a field when they are pressed. Enter keeps the change, Escape leaves it as it was. */
export function InlineEdit({ label, value, onSave, placeholder = "Nothing yet", optional, className, ...props }: InlineEditProps) {
  useAnnounce()
  const [draft, setDraft] = React.useState<string | null>(null)
  const [wrong, setWrong] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  const back = React.useRef<HTMLButtonElement>(null)
  const id = React.useId()
  const shut = () => { setDraft(null); setWrong(""); requestAnimationFrame(() => back.current?.focus()) }
  const save = async () => {
    const next = draft!.trim()
    if (next === value) return shut()
    if (!next && !optional) return setWrong("Write something here")
    setBusy(true)
    const no = await onSave(next)
    setBusy(false)
    if (no) return setWrong(no)
    announce(`${label} saved`)
    shut()
  }
  if (draft === null)
    return (
      <div data-slot="inline-edit" className={cn("min-w-0", className)} {...props}>
        <Button ref={back} variant="bare" aria-label={`${label}: ${value || placeholder}. Change it`} onClick={() => setDraft(value)} className={cn("group/edit -mx-2 inline-flex min-h-10 max-w-full items-center gap-2.5 rounded-md px-2 text-start transition-colors hover:bg-muted", !value && "text-quiet", focusRing)}>
          <span className="min-w-0 truncate">{value || placeholder}</span><Pencil aria-hidden className="size-4 shrink-0 text-quiet opacity-45 transition-opacity group-hover/edit:opacity-100 group-focus-visible/edit:opacity-100" />
        </Button>
      </div>
    )
  return (
    <div data-slot="inline-edit" className={cn("min-w-0", className)} {...props}>
      <div className="-mx-2 flex items-center gap-1">
        <Input
          autoFocus aria-label={label} aria-invalid={wrong ? true : undefined} aria-describedby={wrong ? id : undefined} readOnly={busy} value={draft} placeholder={placeholder}
          onFocus={(e) => e.target.select()} onChange={(e) => (setDraft(e.target.value), setWrong(""))} className="h-10 min-w-0 flex-1 px-2 text-[length:inherit] [font:inherit]"
          onKeyDown={(e) => { if (e.nativeEvent.isComposing) return; if (e.key === "Enter") (e.preventDefault(), void save()); if (e.key === "Escape") (e.preventDefault(), e.stopPropagation(), shut()) }}
        />
        <IconButton label="Save" variant="primary" loading={busy} onClick={save}><Check aria-hidden /></IconButton>
        <IconButton label="Leave it" onClick={shut}><X aria-hidden /></IconButton>
      </div>
      {wrong && <p id={id} role="alert" className="pt-1 text-[13px] font-normal text-alarm">{wrong}</p>}
    </div>
  )
}
