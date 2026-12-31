"use client"

import * as React from "react"
import { Download, RotateCcw } from "lucide-react"
import { Button } from "@/components/troupe/button"
import { IconButton } from "@/components/troupe/icon-button"
import { TideWash } from "@/components/troupe/tide"
import { TideField } from "@/components/troupe/tide-field"
import { cn } from "@/lib/utils"

export interface GeneratedImageProps extends Omit<React.ComponentProps<"figure">, "children"> {
  /** Leave out while it is being made. */
  src?: string
  /** What the picture shows, for people who can't see it. */
  alt: string
  /** What was asked for. */
  prompt?: string
  /** From 0 to 100. */
  progress?: number
  error?: string
  /** Width divided by height, known before the picture is there. */
  ratio?: number
  onRetry?: () => void
  /** Shows a button that saves it. */
  onSave?: () => void
}
/** A picture an agent made. While it is on its way the agent's colours rise in the frame; then one wave carries them off the finished picture. Always says that it was made and not photographed. */
export function GeneratedImage({ src, alt, prompt, progress = 0, error, ratio = 4 / 3, onRetry, onSave, className, ...props }: GeneratedImageProps) {
  const [there, setThere] = React.useState(false)
  return (
    <figure data-slot="generated-image" className={cn("group/image grid min-w-0 gap-2", className)} {...props}>
      <div className="relative overflow-hidden border border-border bg-muted" style={{ aspectRatio: ratio }}>
        {error ? <div className="absolute inset-0 grid place-content-center justify-items-center gap-3 p-4 text-center text-sm"><p className="text-alarm">{error}</p>{onRetry && <Button size="sm" variant="outline" onClick={onRetry}><RotateCcw /> Try again</Button>}</div> : (
          <>
            {!there && <div role="progressbar" aria-label={`Making a picture: ${alt}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={src ? 100 : Math.round(progress)} className="absolute inset-0"><TideField shape="all" speed={1.4} level={0.45 + Math.min(100, progress) * 0.0055} /><span className="absolute inset-x-0 top-0 bg-muted/80 transition-[height] duration-400 ease-[steps(6)]" style={{ height: `${100 - Math.max(8, progress)}%` }} /><span className="absolute start-3 bottom-3 bg-background px-2 py-0.5 text-[13px] font-medium tabular-nums">{Math.round(progress)}%</span></div>}
            {src && <img src={src} alt={`${alt} (made by an agent)`} onLoad={() => setThere(true)} className={cn("absolute inset-0 size-full object-cover", there ? "tp-arrive" : "opacity-0")} />}
            <TideWash play={there} from="bottom" />
            {there && onSave && <IconButton label="Save the picture" variant="outline" onClick={onSave} className="absolute end-2 top-2 opacity-0 group-focus-within/image:opacity-100 group-hover/image:opacity-100 pointer-coarse:opacity-100"><Download /></IconButton>}
          </>
        )}
      </div>
      <figcaption className="text-[13px] text-quiet"><span className="font-medium text-foreground">Made by an agent.</span>{prompt && <> “{prompt}”</>}</figcaption>
    </figure>
  )
}
