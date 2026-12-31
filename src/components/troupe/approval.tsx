"use client"

import * as React from "react"
import { ShieldAlert, Undo2, X } from "lucide-react"
import { useAnnounce } from "@/hooks/troupe/use-announce"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { useAgentScope } from "@/components/troupe/agent-scope"
import { AlertDialog, AlertDialogContent, AlertDialogTrigger } from "@/components/troupe/alert-dialog"
import { Badge } from "@/components/troupe/badge"
import { Button } from "@/components/troupe/button"
import { Checkbox } from "@/components/troupe/checkbox"
import { Label } from "@/components/troupe/label"
import { Tide } from "@/components/troupe/tide"
import { cn } from "@/lib/utils"

export interface ApprovalDecision {
  approved: boolean
  /** The person also asked not to be asked again for this kind of action. */
  always?: boolean
}

export interface ApprovalProps extends Omit<React.ComponentProps<"section">, "title"> {
  /** The question, with its real size: "Send 14 emails to suppliers?" */
  title: string
  /** Why the agent wants to, in one or two sentences. */
  reason?: string
  /** What exactly will happen: recipient, amount, place. */
  facts?: { label: string; value: React.ReactNode }[]
  /**
   * Say "undoable" only when your product really can undo it. "permanent" adds a second
   * confirmation and can never be always-allowed. Leave it out and nothing is promised.
   */
  risk?: "undoable" | "permanent"
  /** The approve button's words. Name the act: "Send emails", never "OK". */
  approveLabel: string
  denyLabel?: string
  allowAlways?: string
  /** Match the heading above it. 4 suits a message, 3 a list under a page heading. */
  headingLevel?: 2 | 3 | 4
  decision?: ApprovalDecision | null
  onDecide: (decision: ApprovalDecision) => void
  /** Lets the agent's colours carry the answer over. Turn it off in a list, where many answers follow each other. */
  carry?: boolean
}

/**
 * The agent has stopped and put its hand up. Nothing happens until a person answers.
 * It is announced once and never takes focus: someone may be mid-sentence elsewhere.
 */
export function Approval({ title, reason, facts, risk, approveLabel, denyLabel = "Don't allow", allowAlways, headingLevel = 4, decision, onDecide, carry = true, className, children, ...props }: ApprovalProps) {
  const { agent } = useAgentScope()
  const Heading = `h${headingLevel}` as "h2" | "h3" | "h4"
  const announce = useAnnounce()
  const [always, setAlways] = React.useState(false)
  const id = React.useId()
  const receipt = React.useRef<HTMLParagraphElement>(null)
  const acted = React.useRef(false)
  const open = !decision

  React.useEffect(() => {
    if (open) announce(`${agent?.name ?? "The agent"} needs your decision. ${title}`)
    else if (acted.current) receipt.current?.focus()
  }, [open, title, agent?.name, announce])

  const decide = (approved: boolean) => {
    acted.current = true
    onDecide({ approved, always: approved && always })
  }

  const done = decision && (
      <p ref={receipt} tabIndex={-1} data-slot="approval-receipt" className={cn("tp-arrive flex items-center gap-2 rounded-md text-sm text-quiet outline-none focus-visible:outline-2 focus-visible:outline-ring", className)}>
        {decision.approved ? <svg viewBox="0 0 16 16" aria-hidden className="tp-stamp size-4 shrink-0 text-success" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path pathLength={1} className="tp-draw" d="m3 8.4 3.4 3.4L13 4.9" /></svg> : <X aria-hidden className="tp-stamp size-4 shrink-0" />}
        <span>
          You {decision.approved ? "allowed" : "did not allow"}: <span className="text-foreground">{title.replace(/\?$/, "")}</span>
          {decision.always && ". It won't ask again for this."}
        </span>
      </p>
  )

  // Both sides stand in one place, so that the answer can be carried over from the button that gave it.
  return (
    <Tide of={carry && decision ? "decided" : "asking"}>
      {done || (
    <section aria-labelledby={`${id}-t`} data-slot="approval" className={cn("tp-arrive grid min-w-0 gap-4 rounded-xl bg-agent-soft p-5 inset-ring inset-ring-agent-line", className)} {...props}>
      <div className="flex items-start gap-3">
        <AgentAvatar agent={agent} state="waiting" size={52} decorative />
        <div className="grid min-w-0 flex-1 gap-1 wrap-anywhere">
          <Heading id={`${id}-t`} className="font-heading text-lg leading-snug font-semibold text-balance">{title}</Heading>
          {reason && <p className="text-sm">{reason}</p>}
        </div>
      </div>
      {facts && (
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 rounded-lg bg-background/80 p-3.5 text-sm">
          {facts.map((f) => (
            <React.Fragment key={f.label}><dt className="text-quiet">{f.label}</dt><dd className="min-w-0 font-medium wrap-anywhere">{f.value}</dd></React.Fragment>
          ))}
        </dl>
      )}
      {children}
      {risk && <Badge variant={risk === "permanent" ? "destructive" : "outline"} className={cn("whitespace-normal", risk === "undoable" && "border-agent-line text-foreground", risk === "permanent" && "bg-background")}>
        {risk === "permanent" ? <><ShieldAlert /> Can't be undone</> : <><Undo2 /> Can be undone</>}
      </Badge>}
      <div className="flex flex-wrap items-center gap-2">
        {risk === "permanent" ? (
          <AlertDialog>
            <AlertDialogTrigger asChild><Button variant="agent">{approveLabel}</Button></AlertDialogTrigger>
            <AlertDialogContent title={title} description={`${reason ? `${reason} ` : ""}This can't be undone.`} confirm={approveLabel} cancel="Go back" onConfirm={() => decide(true)} />
          </AlertDialog>
        ) : (
          <Button variant="agent" onClick={() => decide(true)}>{approveLabel}</Button>
        )}
        <Button variant="outline" onClick={() => decide(false)}>{denyLabel}</Button>
        {allowAlways && risk !== "permanent" && (
          <Label className="ms-1 flex min-h-10 items-center gap-2 font-normal">
            <Checkbox checked={always} onCheckedChange={(v) => setAlways(v === true)} />
            {allowAlways}
          </Label>
        )}
      </div>
    </section>
      )}
    </Tide>
  )
}
