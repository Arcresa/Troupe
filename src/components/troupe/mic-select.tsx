"use client"

import * as React from "react"
import { Mic } from "lucide-react"
import { Button } from "@/components/troupe/button"
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/troupe/select"
import { cn } from "@/lib/utils"

export interface MicSelectProps {
  value: string
  onValueChange: (deviceId: string) => void
  label?: string
  /** Pass a list yourself, for example in a desktop app. */
  devices?: { id: string; name: string }[]
  className?: string
}
/** Which microphone to use. Browsers tell the names only after permission, so it asks when someone presses, never before. */
export function MicSelect({ value, onValueChange, label = "Microphone", devices: given, className }: MicSelectProps) {
  const [found, setFound] = React.useState<{ id: string; name: string }[]>([])
  const [state, setState] = React.useState<"ask" | "ready" | "blocked" | "none">(given ? "ready" : "ask")
  const list = given ?? found
  const read = React.useCallback(async () => {
    const all = await navigator.mediaDevices?.enumerateDevices().catch(() => [])
    const mics = (all ?? []).filter((d) => d.kind === "audioinput" && d.label)
    setFound(mics.map((d) => ({ id: d.deviceId, name: d.label })))
    if (mics.length) setState("ready")
  }, [])
  React.useEffect(() => {
    if (given || !navigator.mediaDevices) return
    void read()
    // Someone plugs in a headset while the page is open.
    const again = () => void read()
    navigator.mediaDevices.addEventListener("devicechange", again)
    return () => navigator.mediaDevices.removeEventListener("devicechange", again)
  }, [given, read])
  const ask = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      stream.getTracks().forEach((t) => t.stop())
      await read()
    } catch (e) {
      setState((e as DOMException)?.name === "NotFoundError" ? "none" : "blocked")
    }
  }
  if (state !== "ready") return (
    <div data-slot="mic-select" className={cn("grid justify-items-start gap-1.5 text-sm", className)}>
      <Button variant="outline" onClick={ask}><Mic /> Choose a microphone</Button>
      {state !== "ask" && <p role="status" className="text-[13px] text-alarm">{state === "blocked" ? "The browser is not allowed to use a microphone. Change that beside the address, then try again." : "No microphone was found. Plug one in, then try again."}</p>}
    </div>
  )
  const now = list.find((d) => d.id === value) ?? list[0]
  return (
    <Select value={now?.id} onValueChange={onValueChange}>
      <SelectTrigger data-slot="mic-select" aria-label={label} className={cn("min-w-0", className)}><span className="flex min-w-0 items-center gap-2"><Mic aria-hidden className="size-4 shrink-0" /><span className="truncate">{now?.name}</span></span></SelectTrigger>
      <SelectContent>{list.map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent>
    </Select>
  )
}
