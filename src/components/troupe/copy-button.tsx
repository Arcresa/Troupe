"use client"

import * as React from "react"
import { Check, Copy } from "lucide-react"
import { useCopy } from "@/hooks/troupe/use-copy"
import { Button, type ButtonProps } from "@/components/troupe/button"
import { IconButton } from "@/components/troupe/icon-button"
import { Swap } from "@/components/troupe/swap"

export interface CopyButtonProps extends Omit<ButtonProps, "children" | "value" | "asChild" | "loading"> {
  /** What is copied. A function is asked only when it is pressed. */
  value: string | (() => string)
  /** What it does, and the name of the button when only the icon shows: "Copy the address". */
  label?: string
  /** Shows the words beside the icon. */
  words?: boolean
  /** Said to screen readers when it worked. */
  done?: string
}

/** Copies something, and says that it did. */
export function CopyButton({ value, label = "Copy", words, done = "Copied", variant = "ghost", onClick, ...props }: CopyButtonProps) {
  const { copied, copy } = useCopy(done)
  const press = (e: React.MouseEvent<HTMLButtonElement>) => (onClick?.(e), void (!e.defaultPrevented && copy(typeof value === "function" ? value() : value)))
  const icon = <Swap on={copied}>{[<Copy key="a" aria-hidden />, <Check key="b" aria-hidden />]}</Swap>
  if (words) return <Button data-slot="copy-button" variant={variant} size="sm" onClick={press} {...props}>{icon}{copied ? done : label}</Button>
  return <IconButton data-slot="copy-button" label={label} variant={variant} onClick={press} {...props}>{icon}</IconButton>
}
