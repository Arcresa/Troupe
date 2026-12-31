"use client"

import * as React from "react"
import { ArrowUp, FileText, Paperclip, Square, X } from "lucide-react"
import { announce } from "@/hooks/troupe/use-announce"
import { IconButton } from "@/components/troupe/icon-button"
import { InputGroupTextarea } from "@/components/troupe/input-group"
import { cn } from "@/lib/utils"

export interface ComposerProps extends Omit<React.ComponentProps<"form">, "onSubmit" | "children"> {
  onSubmit: (message: { text: string; files: File[] }) => void
  /** While the agent is busy the send button becomes a stop button, in the same place. */
  status?: "submitted" | "streaming" | "ready" | "error"
  onStop?: () => void
  /** Names the box: "Message Nadia". */
  agentName?: string
  placeholder?: string
  attachments?: boolean
  accept?: string
  /** Pickers and switches for the bottom row: model, agent, autonomy. */
  tools?: React.ReactNode
  /** Let people write the next message while the agent is still working. */
  allowQueue?: boolean
  value?: string
  onValueChange?: (value: string) => void
}

const formatSize = (bytes: number) => (bytes < 1e6 ? `${Math.max(1, Math.round(bytes / 1e3))} KB` : `${(bytes / 1e6).toFixed(1)} MB`)

export function Composer({ onSubmit, status = "ready", onStop, agentName = "the agent", placeholder, attachments, accept, tools, allowQueue, value, onValueChange, className, ...props }: ComposerProps) {
  const [own, setOwn] = React.useState("")
  const [files, setFiles] = React.useState<File[]>([])
  const [dropping, setDropping] = React.useState(false)
  const box = React.useRef<HTMLTextAreaElement>(null)
  const input = React.useRef<HTMLInputElement>(null)
  const text = value ?? own
  const setText = (v: string) => (setOwn(v), onValueChange?.(v))
  const busy = status === "submitted" || status === "streaming"
  const ready = (text.trim() !== "" || files.length > 0) && (!busy || allowQueue)

  const add = (list: Iterable<File>) => {
    const next = [...list]
    if (!next.length) return
    setFiles((f) => [...f, ...next])
    announce(`${next.map((f) => f.name).join(", ")} attached`)
  }
  const [sent, setSent] = React.useState(0)
  const submit = () => {
    if (!ready) return
    setSent((n) => n + 1)
    onSubmit({ text: text.trim(), files })
    setText("")
    setFiles([])
    box.current?.focus()
  }

  return (
    <form
      data-slot="composer"
      onSubmit={(e) => (e.preventDefault(), submit())}
      onDragOver={(e) => attachments && (e.preventDefault(), setDropping(true))}
      onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setDropping(false)}
      onDrop={(e) => attachments && (e.preventDefault(), setDropping(false), add(e.dataTransfer.files))}
      className={cn("relative isolate grid gap-1 rounded-xl border border-input/80 bg-background p-2 transition-colors duration-150 hover:border-input has-[textarea:focus-visible]:outline-2 has-[textarea:focus-visible]:outline-ring", busy && "tp-live", dropping && "border-dashed bg-muted", className)}
      {...props}
    >
      {files.length > 0 && (
        <ul aria-label="Attached files" className="flex flex-wrap gap-1.5 p-1">
          {files.map((f, i) => (
            <li key={`${f.name}${i}`} className="tp-land flex max-w-full items-center gap-2 rounded-lg bg-secondary py-1 ps-2.5 pe-1 text-[13px]">
              <FileText aria-hidden className="size-4 shrink-0" />
              <span className="truncate font-medium">{f.name}</span>
              <span className="shrink-0 text-quiet">{formatSize(f.size)}</span>
              <IconButton size="icon-xs" label={`Remove ${f.name}`} onClick={() => (setFiles(files.filter((_, n) => n !== i)), announce(`${f.name} removed`), box.current?.focus())}><X /></IconButton>
            </li>
          ))}
        </ul>
      )}
      <InputGroupTextarea
        ref={box}
        rows={1}
        value={text}
        aria-label={`Message ${agentName}`}
        placeholder={dropping ? "Drop files to attach them" : (placeholder ?? `Message ${agentName}`)}
        onChange={(e) => setText(e.target.value)}
        onPaste={(e) => attachments && e.clipboardData.files.length > 0 && (e.preventDefault(), add(e.clipboardData.files))}
        onKeyDown={(e) => {
          // Enter also confirms a word in Japanese, Chinese and Korean input. That is not a send.
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault()
            submit()
          }
        }}
        className="max-h-[10lh] min-h-[2lh] px-2.5 sm:text-[15px]"
      />
      <div className="flex flex-wrap items-center gap-1">
        {attachments && (
          <>
            <input ref={input} type="file" multiple accept={accept} className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => (add(e.target.files ?? []), (e.target.value = ""))} />
            <IconButton label="Attach files" onClick={() => input.current?.click()}><Paperclip /></IconButton>
          </>
        )}
        {tools}
        <span className="ms-auto flex items-center gap-1">
          {busy && onStop && (
            <IconButton variant={ready ? "outline" : "primary"} label={`Stop ${agentName}`} className="tp-land" onClick={() => (onStop(), announce("Stopped"), box.current?.focus())}>
              <Square className="fill-current" />
            </IconButton>
          )}
          {(!busy || (allowQueue && ready)) && (
            <IconButton type="submit" variant="primary" label={busy ? "Send next" : "Send"} aria-disabled={!ready} className="group/send overflow-hidden"><ArrowUp key={sent} className={cn(sent > 0 && "tp-launch", "transition-transform duration-200 ease-(--tp-out) group-hover/send:-translate-y-0.5 motion-reduce:transition-none")} /></IconButton>
          )}
        </span>
      </div>
    </form>
  )
}
