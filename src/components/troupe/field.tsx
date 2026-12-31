"use client"

import * as React from "react"
import { CircleAlert } from "lucide-react"
import { Label } from "@/components/troupe/label"
import { cn } from "@/lib/utils"

export interface FieldProps {
  label: string
  hint?: string
  error?: string
  className?: string
  /** Receives the ids that tie the control to its label, hint and error. */
  children: (control: { id: string; "aria-describedby"?: string; "aria-invalid"?: true }) => React.ReactNode
}

export function Field({ label, hint, error, className, children }: FieldProps) {
  const id = React.useId()
  const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined
  return (
    <div data-slot="field" className={cn("grid gap-1.5", className)}>
      <Label htmlFor={id}>{label}</Label>
      {children({ id, "aria-describedby": described, "aria-invalid": error ? true : undefined })}
      {hint && <p id={`${id}-hint`} className="text-[13px] text-quiet">{hint}</p>}
      {error && (
        <p id={`${id}-error`} className="tp-arrive flex items-start gap-1.5 text-[13px] text-alarm">
          <CircleAlert aria-hidden className="mt-0.5 size-3.5 shrink-0" />
          {error}
        </p>
      )}
    </div>
  )
}
