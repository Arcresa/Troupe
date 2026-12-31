"use client"

import * as React from "react"
import { Pencil } from "lucide-react"
import type { Agent } from "@/lib/troupe/agent"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { AvatarStudio, type AvatarStudioProps } from "@/components/troupe/avatar-studio"
import { Button } from "@/components/troupe/button"
import { type Autonomy, AutonomyPicker } from "@/components/troupe/autonomy-picker"
import { type ToolPermission, ToolPermissions } from "@/components/troupe/tool-permissions"
import { Field } from "@/components/troupe/field"
import { Input } from "@/components/troupe/input"
import { Textarea } from "@/components/troupe/textarea"
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "@/components/troupe/dialog"
import { cn } from "@/lib/utils"

export interface AgentDraft extends Agent {
  instructions: string
  autonomy: Autonomy
  tools: ToolPermission[]
}
export interface AgentBuilderProps extends Omit<React.ComponentProps<"form">, "onSubmit" | "onChange" | "defaultValue"> {
  defaultValue: AgentDraft
  onSave: (draft: AgentDraft) => void
  saveLabel?: string
  onSaveFile?: AvatarStudioProps["onSaveFile"]
}

/** Create or edit an agent: who it is, what it does, what it may touch, how far it may go. */
export function AgentBuilder({ defaultValue, onSave, saveLabel = "Create agent", onSaveFile, className, ...props }: AgentBuilderProps) {
  const [draft, setDraft] = React.useState(defaultValue)
  const [tried, setTried] = React.useState(false)
  const form = React.useRef<HTMLFormElement>(null)
  const set = (patch: Partial<AgentDraft>) => setDraft((d) => ({ ...d, ...patch }))
  const nameError = tried && !draft.name.trim() ? "Give the agent a name so you can address it." : undefined
  const jobError = tried && !draft.instructions.trim() ? "Say what the agent should do." : undefined

  return (
    <AgentScope agent={draft} asChild>
      <form
        ref={form}
        noValidate
        data-slot="agent-builder"
        onSubmit={(e) => {
          e.preventDefault()
          setTried(true)
          if (draft.name.trim() && draft.instructions.trim()) onSave(draft)
          else requestAnimationFrame(() => form.current?.querySelector<HTMLElement>("[aria-invalid]")?.focus())
        }}
        className={cn("@container grid relative gap-8 overflow-x-clip", className)}
        {...props}
      >
        <section aria-label="Identity" className="grid items-center gap-6 rounded-xl bg-agent-soft p-6 transition-colors duration-500 @xl:grid-cols-[auto_minmax(0,1fr)]">
          <Dialog>
            <div className="grid justify-items-center gap-2">
              <AgentAvatar agent={draft} size={148} interactive decorative />
              <DialogTrigger asChild><Button variant="outline" size="sm"><Pencil /> Change form</Button></DialogTrigger>
            </div>
            <DialogContent title={`${draft.name || "New agent"}'s form`} className="max-w-5xl">
              <AvatarStudio name={draft.name || "New agent"} defaultValue={draft.avatar ?? draft.id} onChange={(avatar) => set({ avatar })} onSaveFile={onSaveFile} relatives={8} />
              <DialogClose asChild><Button className="justify-self-end">Use this form</Button></DialogClose>
            </DialogContent>
          </Dialog>
          <div className="grid min-w-0 gap-4">
            <Field label="Name" error={nameError}>{(c) => <Input {...c} required value={draft.name} autoComplete="off" onChange={(e) => set({ name: e.target.value })} />}</Field>
            <Field label="What it is for" hint="Shown under its name. A few words are enough.">{(c) => <Input {...c} value={draft.role ?? ""} autoComplete="off" onChange={(e) => set({ role: e.target.value })} />}</Field>
          </div>
        </section>
        <Field label="Instructions" hint="Write to it the way you would brief a new colleague." error={jobError}>
          {(c) => <Textarea {...c} required rows={5} value={draft.instructions} onChange={(e) => set({ instructions: e.target.value })} />}
        </Field>
        <section aria-labelledby="builder-autonomy" className="grid gap-2">
          <h3 id="builder-autonomy" className="font-heading text-lg font-semibold">How much may it do alone?</h3>
          <AutonomyPicker value={draft.autonomy} onValueChange={(autonomy) => set({ autonomy })} className="@xl:grid-cols-2" />
        </section>
        <section aria-labelledby="builder-tools">
          <h3 id="builder-tools" className="font-heading text-lg font-semibold">What may it use?</h3>
          <ToolPermissions tools={draft.tools} onChange={(id, permission) => set({ tools: draft.tools.map((t) => (t.id === id ? { ...t, permission } : t)) })} />
        </section>
        <Button type="submit" variant="agent" size="lg" className="justify-self-start">{saveLabel}</Button>
      </form>
    </AgentScope>
  )
}
