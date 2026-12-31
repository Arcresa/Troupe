"use client"

import { Hand, MessageCircleQuestion, Rocket, ScanEye } from "lucide-react"
import { RadioCard } from "@/components/troupe/radio-card"
import { RadioGroup } from "@/components/troupe/radio-group"

/** Four steps from "tell me" to "just do it", described by what happens to the person. */
export const AUTONOMY_LEVELS = [
  { value: "suggest", label: "Only suggest", description: "Reads and drafts. Never changes anything.", icon: ScanEye },
  { value: "ask-all", label: "Ask every time", description: "Stops before each tool, even to look something up.", icon: MessageCircleQuestion },
  { value: "ask-changes", label: "Ask before changes", description: "Looks things up alone. Stops before it changes, sends or spends.", icon: Hand },
  { value: "auto", label: "Work alone", description: "Acts without asking. Still stops for anything permanent.", icon: Rocket },
] as const

export type Autonomy = (typeof AUTONOMY_LEVELS)[number]["value"]

export function AutonomyPicker({ value, onValueChange, className }: { value: Autonomy; onValueChange: (v: Autonomy) => void; className?: string }) {
  return (
    <RadioGroup aria-label="How much it may do alone" value={value} onValueChange={(v) => onValueChange(v as Autonomy)} className={className}>
      {AUTONOMY_LEVELS.map((l) => <RadioCard key={l.value} value={l.value} label={l.label} description={l.description} />)}
    </RadioGroup>
  )
}
