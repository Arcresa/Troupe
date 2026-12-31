import * as React from "react"
import { ArrowLeftRight, CodeXml, Eye, Maximize, Monitor, RotateCcw, SlidersHorizontal, Smartphone, Tablet } from "lucide-react"
import { Button } from "@/components/troupe/button"
import { IconButton } from "@/components/troupe/icon-button"
import { ScrollArea } from "@/components/troupe/scroll-area"
import { Segmented } from "@/components/troupe/segmented"
import { cn } from "@/lib/utils"
import { useRoomy, useWide } from "./lib"
import { Files } from "./play/files"
import { NowCode } from "./play/code"
import { Heard, Inspector } from "./play/inspector"
import { Play } from "./play/tuned"
import type { Shown } from "./previews"
import { type Device, isScreen, Stage } from "./stage"

const COLS = { 1: "", 2: "@xl:grid-cols-2", 3: "@xl:grid-cols-2 @3xl:grid-cols-3", 4: "@md:grid-cols-2 @3xl:grid-cols-4" }
const pressed = "text-quiet aria-pressed:bg-secondary aria-pressed:text-foreground"

/** One example of a component: its name, what to notice, the part itself, and its code one press away. */
export function Preview({ name, look, at }: { name: string; look: Shown; at: number }) {
  const wide = useWide()
  const roomy = useRoomy()
  const [take, setTake] = React.useState(0)
  const [rtl, setRtl] = React.useState(false)
  const [device, setDevice] = React.useState<Device>(look.device ?? "desktop")
  const [view, setView] = React.useState("preview")
  const [tuning, setTuning] = React.useState(false)
  const plays = React.useMemo(() => look.twists.map((t) => new Play(t.twist)), [look])
  const play = plays[0]
  const several = look.twists.length > 1
  const screen = isScreen(look.of)
  // For the checks, which try every control of every part.
  React.useEffect(() => void Object.assign(window, at ? {} : { troupePlay: play }), [play, at])
  const box = React.useRef<HTMLDivElement>(null)
  const [near, setNear] = React.useState(at === 0)
  React.useEffect(() => {
    if (near) return
    const io = new IntersectionObserver((all) => all.some((e) => e.isIntersecting) && (setNear(true), io.disconnect()), { rootMargin: "500px" })
    io.observe(box.current!)
    return () => io.disconnect()
  }, [near])
  const device_ = (d: Device, label: string, icon: React.ReactNode) => <IconButton label={label} aria-pressed={device === d} onClick={() => setDevice(d)} className={pressed}>{icon}</IconButton>
  const stage = (p: Play, small?: boolean) => <Stage key={`${take}${rtl}`} of={look.of} play={p} label={`${look.title}, live`} device={device} rtl={rtl} small={small} />
  return (
    <section ref={box} id={look.id} data-preview="" aria-labelledby={`${look.id}-h`} className="grid min-w-0 scroll-mt-6 grid-cols-[minmax(0,1fr)] gap-3 outline-none">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="grid min-w-0 flex-[1_1_18rem] gap-0.5">
          <h2 id={`${look.id}-h`} className="font-heading text-xl leading-snug font-semibold">{look.title}</h2>
          {look.about && <p className="max-w-[62ch] text-sm text-pretty text-quiet">{look.about}</p>}
        </div>
        <div className="flex items-center gap-x-3 max-md:w-full max-md:flex-row-reverse max-md:justify-between">
          {view === "preview" && (
            <div role="group" aria-label={`${look.title}, how it is shown`} className="flex items-center gap-0.5">
              {!several && <Button size="sm" variant={tuning ? "secondary" : "ghost"} aria-expanded={tuning} onClick={() => setTuning(!tuning)}><SlidersHorizontal />Adjust</Button>}
              {screen && wide && <>{device_("desktop", "Desktop", <Monitor />)}{device_("tablet", "Tablet", <Tablet />)}{device_("phone", "Phone", <Smartphone />)}</>}
              {!screen && !several && wide && <IconButton label="As wide as a phone" aria-pressed={device === "phone"} onClick={() => setDevice(device === "phone" ? "desktop" : "phone")} className={pressed}><Smartphone /></IconButton>}
              {wide && <IconButton label="Right to left" aria-pressed={rtl} onClick={() => setRtl(!rtl)} className={pressed}><ArrowLeftRight /></IconButton>}
              <IconButton label="Start again" onClick={() => setTake(take + 1)} className={cn("text-quiet", screen && "max-md:hidden")}><RotateCcw key={take} className={take ? "tp-land" : undefined} /></IconButton>
              {screen && <IconButton asChild label="Full screen" className="text-quiet"><a href={`#full-${name}/${at}`}><Maximize /></a></IconButton>}
            </div>
          )}
          <Segmented label={`${look.title}: preview or code`} value={view} onValueChange={setView} options={[{ value: "preview", label: "Preview", icon: <Eye /> }, { value: "code", label: "Code", icon: <CodeXml /> }]} className="shrink-0 flex-nowrap" />
        </div>
      </div>
      <div className={cn("@container relative min-w-0 overflow-hidden border border-border bg-background", !near && (screen ? "h-[40rem]" : "h-72"))}>
        {near && (
          <>
            {/* The part stays as it is while its code is read. */}
            <div hidden={view === "code"} className={cn("grid grid-cols-[minmax(0,1fr)]", view === "code" && "hidden", tuning && roomy && "grid-cols-[minmax(0,1fr)_19rem]")}>
              {several ? (
                <ul role="list" className={cn("grid grid-cols-[minmax(0,1fr)] gap-px", COLS[look.cols ?? 2])}>
                  {look.twists.map((t, i) => <li key={t.name} className="grid grid-rows-[minmax(0,1fr)_auto] shadow-[0_0_0_1px_var(--border)]">{stage(plays[i], true)}<p className="px-4 pb-3 text-center text-[13px] text-quiet">{t.name}</p></li>)}
                </ul>
              ) : <div className="relative min-w-0">{stage(play)}<div className="pointer-events-none absolute inset-x-4 bottom-3"><Heard play={play} /></div></div>}
              {tuning && !several && (
                <section aria-label={`Props of ${look.title}`} data-tuning="" className={cn("tp-arrive relative border-border", roomy ? "min-h-96 border-s" : "border-t")}>
                  {roomy ? <ScrollArea label="Props" className="absolute! inset-0"><div className="p-4"><Inspector name={name} play={play} /></div></ScrollArea> : <div className="p-4"><Inspector name={name} play={play} /></div>}
                </section>
              )}
            </div>
            {view === "code" && (screen && wide ? <Files name={name} of={look.of} plays={plays} /> : <NowCode name={name} alone={look.of.startsWith("play/")} plays={plays} of={look.of} />)}
          </>
        )}
      </div>
    </section>
  )
}
