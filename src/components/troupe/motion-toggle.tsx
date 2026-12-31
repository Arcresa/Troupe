"use client"

import * as React from "react"
import { Pause, Play } from "lucide-react"
import { Swap } from "@/components/troupe/swap"
import { Button, type ButtonProps } from "@/components/troupe/button"

const KEY = "troupe-motion"

/**
 * Stops every looping animation in the kit. WCAG 2.2.2 asks for a visible control
 * whenever motion lasts more than five seconds; a reduced-motion setting does not replace it.
 */
export function MotionToggle({ variant = "ghost", size = "sm", ...props }: Omit<ButtonProps, "children">) {
  const [off, setOff] = React.useState(false)
  const apply = (next: boolean) => {
    setOff(next)
    document.documentElement.toggleAttribute("data-motion", next)
    if (next) document.documentElement.setAttribute("data-motion", "off")
  }
  React.useEffect(() => {
    try {
      if (localStorage.getItem(KEY) === "off") apply(true)
    } catch {}
  }, [])
  return (
    <Button
      variant={variant}
      size={size}
      onClick={() => {
        apply(!off)
        try {
          localStorage.setItem(KEY, off ? "on" : "off")
        } catch {}
      }}
      {...props}
    >
      <Swap on={off}>{[<Pause key="a" />, <Play key="b" />]}</Swap>
      {off ? "Play motion" : "Pause motion"}
    </Button>
  )
}
