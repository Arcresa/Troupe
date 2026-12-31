"use client"

import * as React from "react"
import { Segmented } from "@/components/troupe/segmented"
import { cn } from "@/lib/utils"

export type Permission = "off" | "ask" | "allow"

export interface ToolPermission { id: string; name: string; description: string; permission: Permission; /** Permanent tools can never be set to allow. */ permanent?: boolean }

/** What each tool may do, one line per tool. */
export function ToolPermissions({ tools, onChange, className, ...props }: { tools: ToolPermission[]; onChange: (id: string, permission: Permission) => void } & Omit<React.ComponentProps<"ul">, "onChange">) {
  return (
    <ul role="list" aria-label="Tool permissions" data-slot="tool-permissions" className={cn("grid divide-y divide-border", className)} {...props}>
      {tools.map((t) => (
        <li key={t.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3">
          <div className="min-w-0 flex-[1_1_12rem] text-sm">
            <p className="font-medium">{t.name}</p>
            <p className="text-[13px] text-quiet">{t.description}</p>
          </div>
          <Segmented label={`${t.name} permission`} value={t.permission} onValueChange={(v) => onChange(t.id, v as Permission)} options={[{ value: "off", label: "Off" }, { value: "ask", label: "Ask" }, ...(t.permanent ? [] : [{ value: "allow", label: "Allow" }])]} />
        </li>
      ))}
    </ul>
  )
}
