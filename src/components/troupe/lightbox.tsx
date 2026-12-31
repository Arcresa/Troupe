"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react"
import { Button, focusRing } from "@/components/troupe/button"
import { Dialog, DialogContent } from "@/components/troupe/dialog"
import { IconButton } from "@/components/troupe/icon-button"
import { cn } from "@/lib/utils"

export interface LightboxPicture {
  id: string
  /** What it shows. Also its caption. */
  title: string
  src?: string
  /** Anything else that can be looked at closely, in place of a file. */
  content?: React.ReactNode
  /** Where, when or by whom. */
  note?: string
}
export interface LightboxProps extends Omit<React.ComponentProps<"ul">, "children"> {
  /** Names the set. */
  label: string
  /** In the order they are looked through. */
  pictures: LightboxPicture[]
  /** Narrowest a small picture gets, in pixels. */
  small?: number
  /** Width divided by height of the small ones. */
  ratio?: number
}

/** One picture of a set, large, over the page. For sets that are laid out by something else. */
export function LightboxView({ pictures, at, onAtChange, onClosed }: { /** The whole set, in order. */ pictures: LightboxPicture[]; /** Which one is open, or null. */ at: number | null; /** Called with the place of the next one, or null to close. */ onAtChange: (at: number | null) => void; /** Give the focus back here. It gets the last picture that was open. */ onClosed?: (last: number) => void }) {
  const last = React.useRef(0)
  const n = pictures.length
  const on = at === null ? null : pictures[at]
  if (at !== null) last.current = at
  const turn = (by: number) => at !== null && onAtChange((at + by + n) % n)
  return (
    <Dialog open={!!on} onOpenChange={(o) => !o && onAtChange(null)}>
      {on && (
        <DialogContent
          title={on.title} description={`${on.note ? `${on.note}. ` : ""}${at! + 1} of ${n}`} size="full" className="grid grid-rows-[auto_minmax(0,1fr)]"
          // The picture itself, so that the arrow keys and Escape work at once.
          onOpenAutoFocus={(e) => (e.preventDefault(), (e.currentTarget as HTMLElement).focus())}
          onCloseAutoFocus={(e) => onClosed && (e.preventDefault(), onClosed(last.current))}
          onKeyDown={(e) => { if (e.key === "ArrowRight") turn(1); if (e.key === "ArrowLeft") turn(-1) }}
        >
          <div className="relative grid min-h-0 place-items-center overflow-hidden">
            <div key={on.id} className="tp-arrive grid size-full min-h-0 place-items-center">{pictureOf(on, "object-contain")}</div>
            {n > 1 && <><IconButton label="Picture before" variant="outline" size="icon" onClick={() => turn(-1)} className="absolute start-1 top-1/2 -translate-y-1/2 bg-background"><ChevronLeft aria-hidden className="rtl:rotate-180" /></IconButton><IconButton label="Next picture" variant="outline" size="icon" onClick={() => turn(1)} className="absolute end-1 top-1/2 -translate-y-1/2 bg-background"><ChevronRight aria-hidden className="rtl:rotate-180" /></IconButton></>}
          </div>
        </DialogContent>
      )}
    </Dialog>
  )
}
const pictureOf = (p: LightboxPicture, fit: string) => (p.src ? <img src={p.src} alt="" className={cn("size-full", fit)} /> : p.content)

/** Small pictures that open large. Arrow keys go through them, Escape goes back to the one that was open. */
export function Lightbox({ label, pictures, small = 180, ratio = 4 / 3, className, ...props }: LightboxProps) {
  const [at, setAt] = React.useState<number | null>(null)
  const list = React.useRef<HTMLUListElement>(null)
  return (
    <>
      <ul ref={list} role="list" aria-label={label} data-slot="lightbox" className={cn("grid gap-2 text-sm", className)} style={{ gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${small}px), 1fr))` }} {...props}>
        {pictures.map((p, i) => <LightboxThumb key={p.id} picture={p} onOpen={() => setAt(i)} style={{ aspectRatio: ratio }} />)}
      </ul>
      <LightboxView pictures={pictures} at={at} onAtChange={setAt} onClosed={(i) => list.current?.querySelectorAll("button")[i]?.focus()} />
    </>
  )
}
/** One small picture of a set. */
export function LightboxThumb({ picture, onOpen, className, children, ...props }: Omit<React.ComponentProps<"li">, "onClick"> & { /** The one it shows. */ picture: LightboxPicture; /** Called when it is pressed. */ onOpen: () => void }) {
  return (
    <li className={cn("group/pic relative overflow-hidden bg-muted has-[button:focus-visible]:overflow-visible", className)} {...props}>
      <span aria-hidden inert className="absolute inset-0 transition-transform duration-300 ease-(--tp-out) group-hover/pic:scale-[1.04] motion-reduce:transition-none">{pictureOf(picture, "object-cover")}</span>
      <span aria-hidden className="absolute end-2 top-2 grid size-7 place-items-center bg-background text-foreground opacity-0 transition-opacity group-focus-within/pic:opacity-100 group-hover/pic:opacity-100"><Maximize2 className="size-3.5" /></span>
      {children}
      {/* The button lies over the picture, so that words inside a drawing never mix with its name. */}
      <Button variant="bare" aria-label={`Look closely at ${picture.title}`} onClick={onOpen} className={cn("absolute inset-0", focusRing)} />
    </li>
  )
}
