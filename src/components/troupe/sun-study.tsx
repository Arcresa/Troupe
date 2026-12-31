"use client"

import * as React from "react"
import { type Massing, MassingModel } from "@/components/troupe/massing-model"
import { Slider } from "@/components/troupe/slider"
import { cn } from "@/lib/utils"

const clock = (hour: number) => `${Math.floor(hour)}:${String(Math.round((hour % 1) * 60)).padStart(2, "0")}`

export interface SunStudyProps extends Omit<React.ComponentProps<"figure">, "onChange"> {
  /** A form code, or a function that says how tall your building is at each point, from -1 to 1. */
  massing: Massing
  /** Names the building: "Courtyard option". */
  name: string
  /** Time of day from 7 to 17, when you hold it yourself. */
  hour?: number
  /** Where the sun starts otherwise. */
  defaultHour?: number
  /** Called while the sun moves. */
  onHourChange?: (hour: number) => void
}

/** Move the sun across a day and watch the shadows follow. */
export function SunStudy({ massing, name, hour: given, defaultHour = 15, onHourChange, className, ...props }: SunStudyProps) {
  const [own, setOwn] = React.useState(defaultHour)
  const hour = given ?? own
  return (
    <figure data-slot="sun-study" className={cn("min-w-0", className)} {...props}>
      <MassingModel massing={massing} label={`${name}, lit by the sun at ${clock(hour)}`} hour={hour} />
      <figcaption className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 pt-3 text-sm">
        <span className="font-medium">{name}</span>
        <Slider label="Time of day" min={7} max={17} step={0.5} value={[hour]} formatValue={clock} onValueChange={([v]) => (setOwn(v), onHourChange?.(v))} />
        <span className="w-11 text-end tabular-nums">{clock(hour)}</span>
      </figcaption>
    </figure>
  )
}
