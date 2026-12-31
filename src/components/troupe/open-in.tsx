"use client"

import * as React from "react"
import { ArrowUpRight, ChevronDown } from "lucide-react"
import { Button, type ButtonProps } from "@/components/troupe/button"
import { Menu, MenuContent, MenuItem, MenuLabel, MenuTrigger } from "@/components/troupe/menu"

export interface OpenInProps extends Omit<ButtonProps, "children"> {
  /** What is taken along: a question, or a whole conversation as text. */
  text: string
  /** Where it can go. `href` gets the text and returns the address. */
  places: { name: string; href: (text: string) => string; icon?: React.ReactNode }[]
  children?: React.ReactNode
}
/** Carries a question over to another program. Says beforehand that the text leaves this one. */
export function OpenIn({ text, places, children = "Open in", variant = "outline", size = "sm", ...props }: OpenInProps) {
  return (
    <Menu>
      <MenuTrigger asChild><Button data-slot="open-in" variant={variant} size={size} {...props}>{children}<ChevronDown /></Button></MenuTrigger>
      <MenuContent align="start" className="w-64">
        <MenuLabel>Your text is sent along</MenuLabel>
        {places.map((p) => <MenuItem key={p.name} asChild><a href={p.href(text)} target="_blank" rel="noreferrer">{p.icon}{p.name}<span className="sr-only"> (opens in a new tab)</span><ArrowUpRight aria-hidden className="ms-auto text-quiet rtl:-scale-x-100" /></a></MenuItem>)}
      </MenuContent>
    </Menu>
  )
}
