"use client"

import * as React from "react"
import { Upload } from "lucide-react"
import { announce, useAnnounce } from "@/hooks/troupe/use-announce"
import { fileSize } from "@/components/troupe/attachments"
import { Button } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

export interface DropZoneProps extends Omit<React.ComponentProps<"div">, "onDrop"> {
  onFiles: (files: File[]) => void
  /** Called with files that are too large or of another kind, and why. */
  onReject?: (files: { file: File; reason: string }[]) => void
  /** What may be dropped, in words: "PDF, DWG or IFC, up to 200 MB". */
  hint?: string
  /** Endings such as ".pdf,.dwg". Drawing files have no reliable media type, so endings are what counts. */
  accept?: string
  /** Largest size in bytes. */
  maxSize?: number
}

/** A place to drop files, with a button that does the same. */
export function DropZone({ onFiles, onReject, hint, accept, maxSize = Infinity, children, className, ...props }: DropZoneProps) {
  useAnnounce()
  const input = React.useRef<HTMLInputElement>(null)
  const [over, setOver] = React.useState(false)
  const depth = React.useRef(0)
  const take = (list: FileList | null) => {
    const endings = accept?.split(",").map((a) => a.trim().toLowerCase()).filter((a) => a.startsWith("."))
    const bad: { file: File; reason: string }[] = []
    const good = [...(list ?? [])].filter((file) => {
      const reason = endings?.length && !endings.some((e) => file.name.toLowerCase().endsWith(e)) ? `${file.name} is not one of ${endings.join(", ")}` : file.size > maxSize ? `${file.name} is larger than ${fileSize(maxSize)}` : null
      if (reason) bad.push({ file, reason })
      return !reason
    })
    if (good.length) onFiles(good)
    if (bad.length) onReject?.(bad)
    announce([good.length && `${good.length} ${good.length === 1 ? "file" : "files"} added`, ...bad.map((b) => b.reason)].filter(Boolean).join(". "))
  }
  return (
    <div
      data-slot="drop-zone" data-over={over || undefined}
      onDragEnter={(e) => e.dataTransfer.types.includes("Files") && (e.preventDefault(), depth.current++, setOver(true))}
      onDragOver={(e) => e.dataTransfer.types.includes("Files") && e.preventDefault()}
      onDragLeave={() => (depth.current = Math.max(0, depth.current - 1)) === 0 && setOver(false)}
      onDrop={(e) => (e.preventDefault(), (depth.current = 0), setOver(false), take(e.dataTransfer.files))}
      className={cn("relative grid justify-items-center gap-3 rounded-xl border border-dashed border-input p-8 text-center text-sm transition-colors duration-150 data-over:border-solid data-over:border-foreground data-over:bg-muted", className)}
      {...props}
    >
      <Upload aria-hidden className="size-5 text-quiet" />
      <div className="grid gap-1">{children ?? <p className="font-medium">Drop drawings here</p>}{hint && <p className="text-quiet">{hint}</p>}</div>
      <input ref={input} type="file" multiple accept={accept} tabIndex={-1} aria-hidden className="sr-only" onChange={(e) => (take(e.target.files), (e.target.value = ""))} />
      <Button variant="outline" size="sm" onClick={() => input.current?.click()}>Choose files</Button>
    </div>
  )
}
