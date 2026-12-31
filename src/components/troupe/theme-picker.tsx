"use client"

import { RadioGroup as R } from "radix-ui"
import { spread, useTheme, type ThemeChoice } from "@/hooks/troupe/use-theme"
import { focusRing } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

const Page = ({ dark, className }: { dark: boolean; className?: string }) => (
  <span className={cn("grid grid-cols-[1fr_2.4fr] forced-color-adjust-none", dark ? "bg-[#0e0e0d]" : "bg-white", className)}>
    <span className={cn("m-1", dark ? "bg-[#282826]" : "bg-[#e9e9e6]")} />
    <span className="grid content-center gap-1 pe-2">
      <span className={cn("h-1 w-3/4", dark ? "bg-[#f3f1ec]" : "bg-[#0e0e0d]")} /><span className={cn("h-1", dark ? "bg-[#55554f]" : "bg-[#c9c9c3]")} /><span className={cn("h-1 w-5/6", dark ? "bg-[#55554f]" : "bg-[#c9c9c3]")} />
    </span>
  </span>
)
/** Light, dark, or whatever the device does, each with a picture. For a settings page, where there is room to choose on purpose. */
export function ThemePicker({ label = "Theme", className }: { label?: string; className?: string }) {
  const { choice, dark, setTheme } = useTheme()
  const now = typeof window !== "undefined" && choice === "system" ? `, now ${dark ? "dark" : "light"}` : ""
  return (
    <R.Root aria-label={label} value={choice} onValueChange={(v) => spread(() => setTheme(v as ThemeChoice))} data-slot="theme-picker" className={cn("grid grid-cols-3 gap-2", className)}>
      {([["light", "Light"], ["dark", "Dark"], ["system", "System"]] as const).map(([v, name]) => (
        <R.Item key={v} value={v} aria-label={`${name}${v === "system" ? now : ""}`} className={cn("group/theme tp-press grid gap-1.5 text-start text-[13px]", focusRing)}>
          <span className="relative h-14 overflow-hidden border border-input/70 group-hover/theme:border-input group-data-[state=checked]/theme:outline-2 group-data-[state=checked]/theme:outline-offset-1 group-data-[state=checked]/theme:outline-foreground">
            <Page dark={v === "dark"} className="absolute inset-0" />
            {v === "system" && <Page dark className="absolute inset-0 [clip-path:polygon(100%_0,100%_100%,0_100%)]" />}
          </span>
          <span className="font-medium text-quiet group-data-[state=checked]/theme:text-foreground">{name}</span>
        </R.Item>
      ))}
    </R.Root>
  )
}
