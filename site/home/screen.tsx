import * as React from "react"
import { Check } from "lucide-react"
import { AGENT_STATE_INFO, type AgentState } from "@/lib/troupe/agent"
import { THEMES, themeVars } from "@/lib/troupe/theme"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentMessage } from "@/components/troupe/agent-message"
import { AgentScope } from "@/components/troupe/agent-scope"
import { Approval, type ApprovalDecision } from "@/components/troupe/approval"
import { Button } from "@/components/troupe/button"
import { Composer } from "@/components/troupe/composer"
import { Item } from "@/components/troupe/item"
import { Label } from "@/components/troupe/label"
import { Slider } from "@/components/troupe/slider"
import { Snippet } from "@/components/troupe/snippet"
import { Switch } from "@/components/troupe/switch"
import { ThemeToggle } from "@/components/troupe/theme-toggle"
import { Toggle } from "@/components/troupe/toggle"
import { UserMessage } from "@/components/troupe/user-message"
import { cn } from "@/lib/utils"
import { cast } from "../../stories/cast"
import { PAGES, useWide } from "../lib"
import { setLook, useLook } from "../look"
import { COMMAND, STATES, tight, title, useStory } from "./story"

/* ------------------------------------------------------------- the drawing --- */

const PLANES = ["Dots", "Surfaces", "Parts", "Controls", "Agents"]
const lift = (late: number, up = 1) => ({ "data-lift": "", style: { "--ax-late": late, "--ax-up": up } as React.CSSProperties })

/** A working interface that talks about itself. Its switches change this page. */
function Specimen({ wide, high }: { wide: boolean; high: number }) {
  const { me } = useStory()
  const look = useLook()
  const [state, setState] = React.useState<AgentState>("idle")
  const [asked, setAsked] = React.useState<string | null>(null)
  const [answer, setAnswer] = React.useState<ApprovalDecision | null>(null)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])
  const say = (text: string) => {
    setAsked(text)
    setState("thinking")
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setState("done"), 1400)
  }
  const now = answer ? "done" : state
  return (
    <AgentScope agent={me} state={now} style={{ minHeight: high }} className={cn("relative grid gap-3 p-3", wide ? "grid-cols-[11.5rem_minmax(0,1fr)_13.5rem]" : "grid-cols-[minmax(0,1fr)]")}>
      {wide && (
        <div {...lift(0)} data-states="" role="group" aria-label="States" className="relative grid content-start gap-1 border border-border bg-background p-2 shadow-float">
          {STATES.map((s, i) => (
            <Item key={s} media={<AgentAvatar agent={cast[i]} state={s} size={48} decorative />} title={<span {...lift(1)} className="relative rounded-sm px-1.5 py-0.5 text-[13px]">{AGENT_STATE_INFO[s].label}</span>} current={now === s} onSelect={() => (clearTimeout(timer.current), setAnswer(null), setState(s))} className={cn("rounded-sm p-1.5", now === s && "bg-muted")} />
          ))}
        </div>
      )}
      <div {...lift(0)} className="relative flex flex-col border border-border bg-background shadow-float">
        <div className="grid flex-1 content-start gap-5 p-4">
          <div {...lift(1)} className="relative ms-auto w-fit max-w-[85%] [&_[data-slot=user-message]]:max-w-none"><UserMessage>{asked ?? "What are you?"}</UserMessage></div>
          <div {...lift(1)} className="relative">
            <AgentMessage agent={me} state={now} activity={now === "thinking" ? "Thinking" : undefined}>
              <p>{now === "thinking" ? "…" : asked ? "I am only the interface. Connect a model, and it answers here." : "Dots, surfaces, parts and controls. Pull the slider and see."}</p>
            </AgentMessage>
          </div>
          <div {...lift(1)} className="relative">
            {answer?.approved
              ? <div className="tp-arrive"><Snippet command={COMMAND.npm} label="Install command" /></div>
              : <Approval headingLevel={3} title={`Put ${PAGES.length} parts in your project?`} reason="The code becomes yours." approveLabel="Yes, show me how" denyLabel="Not yet" decision={answer} onDecide={(d) => setAnswer(d.approved ? d : null)} />}
          </div>
        </div>
        <div {...lift(1)} className="relative m-3 mt-0"><Composer agentName={me.name} placeholder="Try the box" onSubmit={({ text }) => say(text)} /></div>
      </div>
      {wide && (
        <div {...lift(0)} role="group" aria-label="Look of this page" className="relative grid content-start gap-5 border border-border bg-background p-3 text-[13px] font-medium shadow-float">
          <div {...lift(2, 2)} className="relative flex items-center justify-between p-1">Dark<ThemeToggle variant="outline" /></div>
          <div {...lift(2, 2)} className="relative grid gap-2 p-1">Corners<Slider label="Corners" value={[look.radius]} max={18} step={2} formatValue={(v) => `${v} px`} onValueChange={([radius]) => setLook({ ...look, radius })} /></div>
          <div {...lift(2, 2)} className="relative grid gap-2 p-1">Text<Slider label="Text size" value={[look.text]} min={14} max={19} step={1} formatValue={(v) => `${v} px`} onValueChange={([text]) => setLook({ ...look, text })} /></div>
          <Label {...lift(2, 2)} className="relative flex items-center justify-between p-1 text-[13px]">Tinted paper<Switch checked={look.paper} onCheckedChange={(paper) => setLook({ ...look, paper })} /></Label>
          <div {...lift(2, 2)} role="group" aria-label="Colour" className="relative grid grid-cols-3 gap-1.5 p-1">
            {THEMES.map((t) => {
              const c = themeVars(t.settings).light.primary
              const on = look.main === t.settings.main && look.focus === t.settings.focus
              return <Toggle key={t.id} aria-label={t.name} pressed={on} onPressedChange={() => setLook({ ...look, main: t.settings.main, focus: t.settings.focus })} className="border-input px-0 text-white data-[state=on]:border-input data-[state=on]:text-white" style={{ background: t.settings.main === "ink" ? (t.id === "terminal" ? t.settings.focus : c) : c }}>{on && <Check aria-hidden className="size-3.5" />}</Toggle>
            })}
          </div>
        </div>
      )}
    </AgentScope>
  )
}

/** The same screen, taken apart and put together by scrolling. */
export function Screen({ pane }: { pane: React.RefObject<HTMLDivElement | null> }) {
  const wide = useWide()
  const section = React.useRef<HTMLElement>(null)
  const room = React.useRef<HTMLDivElement>(null)
  const sheet = React.useRef<HTMLDivElement>(null)
  const [whole, setWhole] = React.useState(0)
  const { text } = useLook()
  // On a phone there is no room to spare: there the screen is drawn larger for larger type, and scaled as a whole.
  const [w, h] = wide ? [860, 560] : [Math.round((350 * Math.max(16, text)) / 16), 520]
  /** How far one scrolls to put it together. The last part of the way it simply stands there, whole. */
  const way = React.useCallback(() => {
    const el = section.current!
    const view = wide ? pane.current!.clientHeight : innerHeight
    return { from: wide ? el.offsetTop : el.getBoundingClientRect().top + scrollY, length: Math.max(1, (el.offsetHeight - view) * 0.78) }
  }, [wide, pane])
  React.useEffect(() => {
    const from: HTMLElement | Window | null = wide ? pane.current : window
    let frame = 0
    const draw = () => {
      frame = 0
      const { from: top, length } = way()
      const t = Math.min(1, Math.max(0, ((wide ? pane.current!.scrollTop : scrollY) - top) / length))
      sheet.current?.style.setProperty("--ax-t", t.toFixed(3))
      setWhole(Math.round(t * 100))
    }
    const ask = () => void (frame ||= requestAnimationFrame(draw))
    draw()
    from?.addEventListener("scroll", ask, { passive: true })
    const size = new ResizeObserver(() => {
      // Larger type makes the interface taller. The drawing grows with it, and is then scaled to the room there is.
      const [box, page] = [room.current, sheet.current]
      if (box && page) {
        page.style.marginTop = `${-page.offsetHeight / 2}px`
        page.style.setProperty("--ax-scale", String(Math.min(1.12, box.clientWidth / w, box.clientHeight / page.offsetHeight)))
      }
      ask()
    })
    size.observe(room.current!)
    size.observe(sheet.current!)
    return () => (from?.removeEventListener("scroll", ask), size.disconnect(), cancelAnimationFrame(frame))
  }, [wide, pane, way, w, h])
  const put = (v: number, slowly = false) => {
    const { from, length } = way()
    ;(wide ? pane.current! : window).scrollTo({ top: from + (length * v) / 100, behavior: slowly && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "instant" })
  }
  return (
    <section ref={section} id="in-screen" data-part="drawing" aria-labelledby="screen-h" className={cn("relative", wide ? "h-[230cqh]" : "h-[210svh]")}>
      <div className={cn("sticky top-0 overflow-clip bg-muted", wide ? "grid h-[100cqh] grid-cols-[18.5rem_minmax(0,1fr)] gap-6 p-8 pb-24 xl:grid-cols-[25rem_minmax(0,1fr)] xl:gap-12 xl:p-14 xl:pb-28" : "flex h-svh min-h-[40rem] flex-col gap-4 px-5 pt-[calc(50px+1.75rem)] pb-24")}>
        <div className={cn("relative z-10 flex flex-col gap-6", wide && "justify-between")}>
          <h2 id="screen-h" tabIndex={-1} className={cn(title, wide ? "text-[clamp(3rem,5vw,5.25rem)]" : "text-[2.5rem]", tight)}>It becomes a whole screen</h2>
          <div className={cn("grid gap-6", !wide && "contents")}>
            <p className={cn("max-w-[34ch] text-quiet text-pretty", wide && "text-lg")}>Everything so far, on one screen, still in its layers. Scroll or pull to put it together. Then its controls change this page.</p>
            {wide && <p className="flex flex-wrap gap-3"><Button asChild size="lg"><a href="#apps">See applications</a></Button><Button asChild size="lg" variant="outline"><a href="#pages">See pages</a></Button></p>}
          </div>
        </div>
        <div className="relative flex min-h-0 flex-1 flex-col gap-3">
          <div ref={room} className="relative min-h-0 flex-1">
            <div ref={sheet} className="ax absolute top-1/2 left-1/2" style={{ width: w, minHeight: h, marginLeft: -w / 2, "--ax-gap": wide ? "92px" : "52px", "--ax-y": wide ? "138px" : "64px", "--ax-x": wide ? "-20px" : "0px", "--ax-shrink": wide ? 0.13 : 0.34 } as React.CSSProperties}>
              <div aria-hidden className="absolute inset-0 border border-border bg-background" />
              <div aria-hidden className="absolute inset-0 bg-input [mask:var(--tp-dots-1)]" />
              {[["0", "0"], ["100%", "0"], ["0", "100%"], ["100%", "100%"]].map(([left, top]) => <span key={left + top} aria-hidden data-post="" style={{ left, top }} />)}
              {PLANES.map((name, n) => <div key={name} aria-hidden data-plane="" style={{ "--ax-n": n } as React.CSSProperties} className={cn(n && "border border-dashed border-input")}><span className="absolute top-full left-0 pt-1.5 font-heading text-[24px] leading-none font-medium max-sm:text-[17px]">{name}</span></div>)}
              <div inert={whole < 95} className="contents"><Specimen wide={wide} high={h} /></div>
            </div>
            {/* Taken apart it is a drawing: press it anywhere to put it together. Its parts work once it is whole. */}
            {whole < 95 && <div aria-hidden className="absolute inset-0 cursor-pointer" onClick={() => put(100, true)} />}
          </div>
          <div className="relative z-10 mx-auto grid w-full max-w-sm grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 bg-muted px-3 text-[13px] font-medium"><span>In layers</span><Slider label="Put it together" value={[whole]} max={100} step={5} formatValue={(v) => `${v}%`} onValueChange={([v]) => put(v)} /><span>Whole</span></div>
        </div>
      </div>
    </section>
  )
}
