"use client"

import * as React from "react"
import { useFlip } from "@/hooks/troupe/use-flip"
import { useLeaving } from "@/hooks/troupe/use-leaving"
import { Box, File, FileImage, FileSpreadsheet, FileText, RotateCcw, X } from "lucide-react"
import { announce } from "@/hooks/troupe/use-announce"
import { IconButton } from "@/components/troupe/icon-button"
import { Progress } from "@/components/troupe/progress"
import { cn } from "@/lib/utils"

export interface AttachmentFile {
  id: string
  name: string
  /** In bytes. */
  size?: number
  /** From 0 to 100 while it is on its way. */
  progress?: number
  /** What went wrong, and what to do about it. */
  error?: string
  /** What the agent made of it: "14 sheets found". */
  note?: string
}

export const fileSize = (bytes: number) => (bytes < 1000 ? `${bytes} B` : bytes < 1e6 ? `${Math.round(bytes / 1e3)} KB` : bytes < 1e9 ? `${(bytes / 1e6).toFixed(1)} MB` : `${(bytes / 1e9).toFixed(1)} GB`)

const iconFor = (name: string) => {
  const ext = name.split(".").at(-1)?.toLowerCase() ?? ""
  return /^(png|jpe?g|webp|gif|svg|heic|tiff?)$/.test(ext) ? FileImage : /^(xlsx?|csv|numbers)$/.test(ext) ? FileSpreadsheet : /^(pdf|docx?|txt|md|rtf)$/.test(ext) ? FileText : /^(ifc|rvt|3dm|skp|dwg|dxf|step|stl|obj|gltf|glb|pln)$/.test(ext) ? Box : File
}

export interface AttachmentsProps extends Omit<React.ComponentProps<"ul">, "children"> {
  files: AttachmentFile[]
  label?: string
  onRemove?: (id: string) => void
  onRetry?: (id: string) => void
}

/** Files on their way to an agent, or already read by it. */
export function Attachments({ files, label = "Files", onRemove, onRetry, className, ...props }: AttachmentsProps) {
  const rows = useLeaving(files, (f) => f.id)
  const list = useFlip<HTMLUListElement>(rows.length)
  if (!rows.length) return null
  return (
    <ul ref={list} role="list" aria-label={label} data-slot="attachments" className={cn("wrap-anywhere grid min-w-0 gap-1.5", className)} {...props}>
      {rows.map(({ item: f, leaving }) => {
        const Icon = iconFor(f.name)
        const loading = f.progress !== undefined && f.progress < 100 && !f.error
        return (
          <li key={f.id} data-flip={f.id} inert={leaving} className={cn(leaving && "tp-leave", "flex min-w-0 items-start gap-3 rounded-lg border border-border bg-card p-2.5 text-sm", f.error && "border-destructive/60")}>
            <Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-quiet" />
            <div className="grid min-w-0 flex-1 gap-0.5">
              {/* The end of a file name says the most, so long ones lose their middle. */}
              <p className="flex min-w-0 font-medium" title={f.name}><span className="truncate">{f.name.slice(0, -8)}</span><span className="shrink-0 whitespace-pre">{f.name.slice(-8)}</span></p>
              {f.error ? <p className="wrap-anywhere text-alarm">{f.error}</p> : loading ? <Progress label={`Uploading ${f.name}`} value={f.progress} className="my-1.5" /> : <p className="text-[13px] wrap-anywhere text-quiet">{[f.size !== undefined && fileSize(f.size), f.note].filter(Boolean).join(", ")}</p>}
            </div>
            {f.error && onRetry && <IconButton label={`Upload again: ${f.name}`} onClick={() => onRetry(f.id)}><RotateCcw /></IconButton>}
            {onRemove && <IconButton label={`${loading ? "Cancel" : "Remove"} ${f.name}`} onClick={() => (onRemove(f.id), announce(`${f.name} removed`))}><X /></IconButton>}
          </li>
        )
      })}
    </ul>
  )
}
