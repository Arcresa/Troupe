"use client"

import * as React from "react"
import { Button } from "@/components/troupe/button"
import { DitherField } from "@/components/troupe/dither"
import { Field } from "@/components/troupe/field"
import { Input } from "@/components/troupe/input"
import { MassingModel } from "@/components/troupe/massing-model"
import { AgentScope } from "@/components/troupe/agent-scope"
import { cn } from "@/lib/utils"

export interface SignInProps extends Omit<React.ComponentProps<"div">, "onSubmit" | "title"> {
  /** Your name or logo. */
  brand: React.ReactNode
  title?: string
  /** Sends a link to the address. Return a sentence when something went wrong. */
  onSubmit: (email: string) => void | string | Promise<void | string>
  /** Other ways in, as buttons. */
  others?: React.ReactNode
  /** Links under the form. */
  footer?: React.ReactNode
  /** Form codes for the building beside it, one after the other. */
  buildings?: string[]
}
const SHOW = ["blocks.signal.0.7.2.0.0", "terraces.signal.0.2.4.0.0", "stairs.signal.1.0.2.0.0", "vaults.signal.1.2.0.0.0", "fins.signal.6.4.4.0.0"]
/** The door to a product: one address, one button, no password. Every letter typed puts up another building. */
export function SignIn({ brand, title = "Come in", onSubmit, others, footer, buildings = SHOW, className, ...props }: SignInProps) {
  const [email, setEmail] = React.useState("")
  const [error, setError] = React.useState<string>()
  const [state, setState] = React.useState<"idle" | "busy" | "sent">("idle")
  const done = React.useRef<HTMLHeadingElement>(null)
  const send = async (e: React.FormEvent) => {
    e.preventDefault()
    if (state === "busy") return
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError("Write a whole address, such as lena@halden.example.")
    setError(undefined)
    setState("busy")
    const wrong = await onSubmit(email.trim())
    if (wrong) return (setError(wrong), setState("idle"))
    setState("sent")
    requestAnimationFrame(() => done.current?.focus())
  }
  return (
    <div data-slot="sign-in" className={cn("wrap-anywhere @container min-w-0 bg-background text-sm text-foreground", className)} {...props}>
      <div className="grid min-h-[inherit] @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <div className="flex flex-col justify-between gap-12 p-6 @3xl:p-10">
          <div className="font-heading text-lg font-semibold">{brand}</div>
          <div className="mx-auto grid w-full max-w-sm gap-7">
            {state === "sent" ? (
              <div className="tp-arrive grid gap-3"><h1 ref={done} tabIndex={-1} className="font-heading text-5xl leading-none font-medium outline-none">Look in your mail</h1><p className="text-base text-quiet">A link is on its way to {email.trim()}. It works for ten minutes.</p><Button variant="outline" className="justify-self-start" onClick={() => setState("idle")}>Use another address</Button></div>
            ) : <>
              <h1 className="font-heading text-6xl leading-none font-medium">{title}</h1>
              <form noValidate onSubmit={send} className="grid gap-4"><Field label="Email" error={error}>{(c) => <Input {...c} type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => (setEmail(e.target.value), setError(undefined))} className="h-12 text-base" />}</Field><Button size="lg" type="submit" loading={state === "busy"}>Send me a link</Button></form>
              {others && <div className="grid gap-2 border-t border-border pt-6 [&_[data-slot=button]]:h-auto [&_[data-slot=button]]:min-h-12 [&_[data-slot=button]]:py-2 [&_[data-slot=button]]:whitespace-normal">{others}</div>}
            </>}
          </div>
          <div className="text-[13px] text-quiet">{footer}</div>
        </div>
        <AgentScope tone="signal" className="dark relative grid place-items-center overflow-hidden bg-background @max-3xl:order-first @max-3xl:h-52"><DitherField live from="corners" strength={0.7} className="text-agent" /><MassingModel massing={buildings[email.length % buildings.length]} label="" aria-hidden spin site={false} cells={140} className="relative w-full max-w-2xl bg-transparent @max-3xl:max-w-64" /></AgentScope>
      </div>
    </div>
  )
}
