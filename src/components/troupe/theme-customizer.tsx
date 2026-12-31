"use client"

import * as React from "react"
import { Check, Copy, RotateCcw } from "lucide-react"
import { DEFAULT_THEME, FONTS, GREYS, THEMES, themeCss, themeVars, type ThemeSettings } from "@/lib/troupe/theme"
import { announce } from "@/hooks/troupe/use-announce"
import { useCopy } from "@/hooks/troupe/use-copy"
import { Button, focusRing } from "@/components/troupe/button"
import { ColorField } from "@/components/troupe/color-picker"
import { Label } from "@/components/troupe/label"
import { Segmented } from "@/components/troupe/segmented"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/troupe/select"
import { Slider } from "@/components/troupe/slider"
import { Swap } from "@/components/troupe/swap"
import { Switch } from "@/components/troupe/switch"
import { ThemePicker } from "@/components/troupe/theme-picker"
import { cn } from "@/lib/utils"

const START = [["Ink", "#0E0E0D"], ["Signal", "#B5300F"], ["Ochre", "#8F5A00"], ["Moss", "#3F6612"], ["Verdigris", "#0A6A4F"], ["Glass", "#07647F"], ["Cobalt", "#2145BD"], ["Iris", "#5B35B3"], ["Rose", "#AB2148"], ["Timber", "#6B4026"]].map(([name, hex]) => ({ name, hex }))
const same = (a: ThemeSettings, b: ThemeSettings) => (Object.keys(a) as (keyof ThemeSettings)[]).every((k) => a[k] === b[k])

function Row({ name, value, children }: { name: string; value?: string; children: React.ReactNode }) {
  return <div className="grid gap-2"><p aria-hidden className="flex justify-between gap-3 text-sm"><span className="font-medium">{name}</span>{value && <span className="text-quiet tabular-nums">{value}</span>}</p>{children}</div>
}
export interface ThemeCustomizerProps extends Omit<React.ComponentProps<"div">, "onChange"> {
  value: ThemeSettings
  onValueChange: (settings: ThemeSettings) => void
  /** Whole looks to start from. */
  themes?: typeof THEMES
  /** Leaves out light, dark and system, when the page has them elsewhere. */
  hideMode?: boolean
}
/** Makes the kit your own: colours, greys, corners, type, spacing and pace, with the result ready to paste. Colours that would be hard to read are corrected on the way. */
export function ThemeCustomizer({ value, onValueChange, themes = THEMES, hideMode, className, ...props }: ThemeCustomizerProps) {
  const set = (change: Partial<ThemeSettings>) => onValueChange({ ...value, ...change })
  const { copied, copy } = useCopy("Copied the theme")
  const look = (s: ThemeSettings) => { const v = themeVars(s); return [v.light.primary, v.light.ring, v.light.secondary, v.light.background] }
  return (
    <div data-slot="theme-customizer" className={cn("grid min-w-0 grid-cols-[minmax(0,1fr)] gap-6", className)} {...props}>
      <div role="group" aria-label="Start from" className="grid grid-cols-2 gap-2">
        {themes.map((t) => (
          <Button variant="bare" key={t.id} aria-pressed={same(t.settings, value)} onClick={() => (onValueChange(t.settings), announce(`${t.name} theme`))} className={cn("tp-press grid gap-2 border border-input/70 p-2 text-start text-[13px] font-medium hover:border-input aria-pressed:outline-2 aria-pressed:outline-offset-1 aria-pressed:outline-foreground", focusRing)} style={{ borderRadius: Math.min(12, t.settings.radius) }}>
            <span aria-hidden className="flex h-6 overflow-hidden border border-border forced-color-adjust-none" style={{ borderRadius: Math.min(8, t.settings.radius) }}>{look(t.settings).map((c, i) => <span key={i} className={i ? "flex-1" : "flex-[2]"} style={{ background: c }} />)}</span>
            {t.name}
          </Button>
        ))}
      </div>
      {!hideMode && <Row name="Light or dark"><ThemePicker /></Row>}
      <div className="grid grid-cols-2 gap-3">
        <Row name="Main colour"><ColorField label="Main colour" value={value.main === "ink" ? "#0E0E0D" : value.main.toUpperCase()} onValueChange={(h) => set({ main: h === "#0E0E0D" ? "ink" : (h as `#${string}`) })} swatches={START} against="#ffffff" /></Row>
        <Row name="Focus"><ColorField label="Focus colour" value={value.focus.toUpperCase()} onValueChange={(h) => set({ focus: h as `#${string}` })} swatches={START.slice(1)} against="#ffffff" /></Row>
      </div>
      <Row name="Greys"><Segmented label="Greys" value={value.grey} onValueChange={(v) => set({ grey: v as keyof typeof GREYS })} options={Object.keys(GREYS).map((g) => ({ value: g, label: g[0].toUpperCase() + g.slice(1) }))} className="[&>button]:flex-auto [&>button]:justify-center [&>button]:px-2 [&>button]:text-[13px]" /></Row>
      <Label className="flex items-center justify-between gap-3 text-sm font-medium">Tint the page too<Switch checked={value.paper} onCheckedChange={(paper) => set({ paper })} /></Label>
      <Row name="Corners" value={value.radius ? `${value.radius} px` : "Square"}><Slider label="Corners" value={[value.radius]} max={20} onValueChange={([radius]) => set({ radius })} formatValue={(n) => (n ? `${n} pixels` : "Square")} /></Row>
      <div className="grid grid-cols-2 gap-3">
        {([["Text", "font"], ["Headings", "heading"]] as const).map(([name, key]) => (
          <Row key={key} name={name}><Select value={value[key]} onValueChange={(v) => set({ [key]: v as keyof typeof FONTS })}><SelectTrigger aria-label={name} className="h-9 w-full px-2.5 text-[13px]"><SelectValue /></SelectTrigger><SelectContent>{Object.entries(FONTS).map(([id, f]) => <SelectItem key={id} value={id}>{f.name}</SelectItem>)}</SelectContent></Select></Row>
        ))}
      </div>
      <Row name="Text size" value={`${value.text} px`}><Slider label="Text size" value={[value.text]} min={14} max={20} onValueChange={([text]) => set({ text })} formatValue={(n) => `${n} pixels`} /></Row>
      <Row name="Spacing" value={value.density === 1 ? "Normal" : value.density < 1 ? "Closer" : "Wider"}><Slider label="Spacing" value={[value.density]} min={0.84} max={1.2} step={0.04} onValueChange={([n]) => set({ density: Math.round(n * 100) / 100 })} formatValue={(n) => `${Math.round(n * 100)}%`} /></Row>
      <Row name="Pace"><Segmented label="Pace of movement" value={value.pace} onValueChange={(v) => set({ pace: v as ThemeSettings["pace"] })} options={[{ value: "quick", label: "Quick" }, { value: "normal", label: "Normal" }, { value: "calm", label: "Calm" }, { value: "none", label: "Still" }]} className="[&>button]:flex-auto [&>button]:justify-center [&>button]:px-2 [&>button]:text-[13px]" /></Row>
      <div className="flex flex-wrap gap-2 border-t border-border pt-5">
        <Button className="flex-1" onClick={() => copy(themeCss(value))}><Swap on={copied}>{[<Copy key="a" />, <Check key="b" />]}</Swap>{copied ? "Copied" : "Copy as CSS"}</Button>
        <Button variant="outline" aria-disabled={same(value, DEFAULT_THEME)} onClick={() => (onValueChange(DEFAULT_THEME), announce("Back to the start"))}><RotateCcw /> Reset</Button>
      </div>
    </div>
  )
}
