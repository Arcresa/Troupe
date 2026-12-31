"use client"

import * as React from "react"
import { Slot } from "radix-ui"
import type { Agent, AgentState } from "@/lib/troupe/agent"
import { resolveRecipe } from "@/lib/troupe/avatar-engine"
import { toneVars } from "@/lib/troupe/tones"

interface ScopeValue {
  agent?: Agent
  state: AgentState
}

const ScopeContext = React.createContext<ScopeValue>({ state: "idle" })

/** The nearest agent and its state. Components inside a scope never need it passed down. */
export const useAgentScope = () => React.useContext(ScopeContext)

export interface AgentScopeProps extends React.ComponentProps<"div"> {
  agent?: Agent
  state?: AgentState
  /** Overrides the avatar's colour, for a brand hex or a preview. */
  tone?: string
  asChild?: boolean
}

/** Hands one agent's colour, name and state to everything inside it. Scopes nest. */
export function AgentScope({ agent, state = "idle", tone, asChild, style, ...props }: AgentScopeProps) {
  const Comp = asChild ? Slot.Root : "div"
  const colour = tone ?? (agent ? resolveRecipe(agent.avatar ?? agent.id).tone : "concrete")
  const value = React.useMemo(() => ({ agent, state }), [agent, state])
  return (
    <ScopeContext.Provider value={value}>
      <Comp data-agent-scope="" data-agent-state={state} style={{ ...toneVars(colour), ...style } as React.CSSProperties} {...props} />
    </ScopeContext.Provider>
  )
}
