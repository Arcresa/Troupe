"use client"

import * as React from "react"
import { Plug } from "lucide-react"
import { Badge } from "@/components/troupe/badge"
import { Button } from "@/components/troupe/button"
import { AlertDialog, AlertDialogContent, AlertDialogTrigger } from "@/components/troupe/alert-dialog"
import { cn } from "@/lib/utils"

export interface Connection {
  id: string
  name: string
  icon?: React.ReactNode
  status: "connected" | "expired" | "failing" | "off"
  /** What an agent can do with it, in words: "Reads sheets. Can't change them." */
  access: string
  /** When it was last used, or since when it fails. */
  note?: string
  /** Agents that stop working without it. Named before it is disconnected. */
  usedBy?: string[]
}
export interface ConnectionsProps extends Omit<React.ComponentProps<"ul">, "children"> {
  items: Connection[]
  onConnect: (id: string) => void
  onDisconnect?: (id: string) => void
  /** The one that is being connected right now. */
  busy?: string | null
}
const STATUS = { connected: ["success", "Connected"], expired: ["warning", "Sign in again"], failing: ["destructive", "Not answering"], off: ["outline", "Not connected"] } as const
/** The other programs an agent works with, and whether each one still answers. */
export function Connections({ items, onConnect, onDisconnect, busy, className, ...props }: ConnectionsProps) {
  return (
    <ul role="list" aria-label="Connections" data-slot="connections" className={cn("wrap-anywhere grid min-w-0 border-t border-border text-sm", className)} {...props}>
      {items.map((c) => (
        <li key={c.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-border py-3.5">
          <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-md bg-secondary [&_svg]:size-4.5">{c.icon ?? <Plug />}</span>
          <div className="grid min-w-0 flex-[1_1_14rem] gap-0.5">
            <p className="flex flex-wrap items-center gap-2 font-medium">{c.name}<Badge variant={STATUS[c.status][0]}>{STATUS[c.status][1]}</Badge></p>
            <p className="wrap-anywhere text-quiet">{c.access}{c.note && ` ${c.note}`}</p>
          </div>
          {c.status !== "connected" && <Button size="sm" variant={c.status === "off" ? "outline" : "primary"} aria-disabled={busy === c.id} onClick={() => busy !== c.id && onConnect(c.id)}>{busy === c.id ? "Connecting" : c.status === "off" ? "Connect" : c.status === "expired" ? "Sign in again" : "Try again"}<span className="sr-only"> {c.name}</span></Button>}
          {c.status !== "off" && onDisconnect && (
            <AlertDialog>
              <AlertDialogTrigger asChild><Button size="sm" variant="ghost">Disconnect<span className="sr-only"> {c.name}</span></Button></AlertDialogTrigger>
              <AlertDialogContent title={`Disconnect ${c.name}?`} description={c.usedBy?.length ? `${c.usedBy.join(" and ")} can't use it any more. You can connect it again at any time.` : "You can connect it again at any time."} confirm="Disconnect" onConfirm={() => onDisconnect(c.id)} />
            </AlertDialog>
          )}
        </li>
      ))}
    </ul>
  )
}
