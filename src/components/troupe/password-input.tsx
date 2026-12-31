"use client"

import * as React from "react"
import { Eye, EyeOff } from "lucide-react"
import { announce } from "@/hooks/troupe/use-announce"
import { IconButton } from "@/components/troupe/icon-button"
import { InputGroup, InputGroupInput } from "@/components/troupe/input-group"
import { Swap } from "@/components/troupe/swap"

/** A password or a key, with a button to see what was typed. Pasting and password managers keep working. */
export function PasswordInput({ className, autoComplete = "current-password", ...props }: Omit<React.ComponentProps<"input">, "type">) {
  const [shown, show] = React.useState(false)
  const box = React.useRef<HTMLInputElement>(null)
  // Hidden again before it is sent, so that no browser keeps it as ordinary text.
  React.useEffect(() => {
    const form = box.current?.form
    const hide = () => show(false)
    form?.addEventListener("submit", hide)
    return () => form?.removeEventListener("submit", hide)
  }, [])
  return (
    <InputGroup className={className}>
      <InputGroupInput ref={box} type={shown ? "text" : "password"} autoComplete={autoComplete} autoCapitalize="none" spellCheck={false} {...props} />
      <IconButton label={shown ? "Hide what is typed" : "Show what is typed"} disabled={props.disabled} onClick={() => (show(!shown), announce(shown ? "Hidden" : "Shown"))}><Swap on={shown}>{[<Eye key="a" />, <EyeOff key="b" />]}</Swap></IconButton>
    </InputGroup>
  )
}
