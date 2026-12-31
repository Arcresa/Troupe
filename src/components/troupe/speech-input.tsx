"use client"

import * as React from "react"
import { Mic, Square } from "lucide-react"
import { announce } from "@/hooks/troupe/use-announce"
import { IconButton, type IconButtonProps } from "@/components/troupe/icon-button"
import { Swap } from "@/components/troupe/swap"
import { cn } from "@/lib/utils"

interface Recognition extends EventTarget {
  lang: string
  continuous: boolean
  interimResults: boolean
  start: () => void
  stop: () => void
  abort: () => void
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null
  onend: (() => void) | null
  onerror: ((e: { error: string }) => void) | null
}
export interface SpeechInputProps extends Omit<IconButtonProps, "label" | "children" | "onClick" | "onError"> {
  /** Called with the words as they come. `final` words won't change any more. */
  onText: (text: string, final: boolean) => void
  /** Called with a recording, in browsers that can't write down speech themselves. Send it to your own service. */
  onRecording?: (audio: Blob) => void
  /** Why it stopped, in words to show. */
  onProblem?: (text: string) => void
  /** A language tag, such as "ar-EG". The page's own when left out. */
  lang?: string
}
/** Talk instead of typing. Press to start, press to stop. A ring of dots spreads while it listens, and it says so out loud as well. */
export function SpeechInput({ onText, onRecording, onProblem, lang, className, ...props }: SpeechInputProps) {
  const [on, setOn] = React.useState(false)
  const stop = React.useRef<() => void>(() => {})
  React.useEffect(() => () => stop.current(), [])
  const problem = (kind: string) => {
    setOn(false)
    const text = kind === "not-allowed" || kind === "NotAllowedError" ? "The browser is not allowed to use the microphone" : kind === "no-speech" ? "Nothing was heard" : "Listening is not possible right now"
    announce(text)
    onProblem?.(text)
  }
  const start = async () => {
    const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition }
    const Speech = w.SpeechRecognition ?? w.webkitSpeechRecognition
    if (Speech) {
      const r = new Speech()
      Object.assign(r, { lang: lang ?? document.documentElement.lang, continuous: true, interimResults: true })
      r.onresult = (e) => { for (let i = e.resultIndex; i < e.results.length; i++) onText(e.results[i][0].transcript.trim(), e.results[i].isFinal) }
      r.onerror = (e) => e.error !== "aborted" && problem(e.error)
      r.onend = () => setOn(false)
      stop.current = () => r.stop()
      r.start()
    } else {
      if (!onRecording || !navigator.mediaDevices) return problem("none")
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
        const recorder = new MediaRecorder(stream)
        const parts: Blob[] = []
        recorder.ondataavailable = (e) => parts.push(e.data)
        recorder.onstop = () => (stream.getTracks().forEach((t) => t.stop()), setOn(false), onRecording(new Blob(parts, { type: recorder.mimeType })))
        stop.current = () => recorder.state !== "inactive" && recorder.stop()
        recorder.start()
      } catch (e) {
        return problem((e as DOMException)?.name ?? "")
      }
    }
    setOn(true)
    announce("Listening")
  }
  return (
    <span data-slot="speech-input" className={cn("relative inline-grid place-items-center", className)}>
      {on && <span aria-hidden className="tp-loading pointer-events-none absolute -inset-1.5 text-agent-ink [background:currentColor] [mask:var(--tp-dots-1)]" />}
      <IconButton label={on ? "Stop listening" : "Say it"} aria-pressed={on} variant={on ? "primary" : "ghost"} onClick={() => (on ? (stop.current(), announce("Stopped listening")) : void start())} {...props}><Swap on={on}>{[<Mic key="a" />, <Square key="b" className="fill-current" />]}</Swap></IconButton>
    </span>
  )
}
