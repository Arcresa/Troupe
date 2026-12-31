/**
 * The vocabulary every Troupe component shares.
 *
 * An agent is always in exactly one of these states. Avatars act the state out,
 * badges name it, the announcer speaks it, and tool calls map onto it. Adding a
 * tenth state is a breaking change on purpose: people learn this set once.
 */
export const AGENT_STATES = [
  "idle",
  "listening",
  "thinking",
  "working",
  "speaking",
  "waiting",
  "done",
  "error",
  "offline",
] as const

export type AgentState = (typeof AGENT_STATES)[number]

export interface AgentStateInfo {
  /** Short label shown next to the state mark. */
  label: string
  /** Completes the sentence "Nadia …" for screen readers. */
  spoken: string
  /** What the state promises to the person looking at it. */
  meaning: string
  /** The agent is using time or money right now, so motion is allowed. */
  busy: boolean
}

export const AGENT_STATE_INFO: Record<AgentState, AgentStateInfo> = {
  idle: { label: "Ready", spoken: "is ready", meaning: "Nothing is running. Safe to start something new.", busy: false },
  listening: { label: "Listening", spoken: "is listening", meaning: "Taking your input, by voice or by typing.", busy: true },
  thinking: { label: "Thinking", spoken: "is thinking", meaning: "Deciding what to do. Nothing outside has changed.", busy: true },
  working: { label: "Working", spoken: "is working", meaning: "Using a tool. Something outside may change.", busy: true },
  speaking: { label: "Replying", spoken: "is replying", meaning: "Writing or saying an answer.", busy: true },
  waiting: { label: "Needs you", spoken: "needs you", meaning: "Stopped until you decide something.", busy: false },
  done: { label: "Done", spoken: "is done", meaning: "Finished, with a result to look at.", busy: false },
  error: { label: "Stuck", spoken: "is stuck", meaning: "Stopped by a problem it could not fix alone.", busy: false },
  offline: { label: "Off", spoken: "is off", meaning: "Paused or disconnected. It will not act.", busy: false },
}

export interface Agent {
  /** Stable id. It is also the avatar seed, so the same id always gets the same form. */
  id: string
  name: string
  /** What the agent is for, in a few words: "Researches suppliers". */
  role?: string
  /** An avatar code such as "vaults.signal.3.2.4.1.0", or another seed. */
  avatar?: string
}

/** The tool part states used by AI SDK 6 and 7. Declared here so the kit needs no AI dependency. */
export type ToolPartState =
  | "input-streaming"
  | "input-available"
  | "approval-requested"
  | "approval-responded"
  | "output-available"
  | "output-denied"
  | "output-error"

export const TOOL_STATE_TO_AGENT: Record<ToolPartState, AgentState> = {
  "input-streaming": "thinking",
  "input-available": "working",
  "approval-requested": "waiting",
  "approval-responded": "working",
  "output-available": "done",
  "output-denied": "offline",
  "output-error": "error",
}

/** useChat() status → agent state. */
export function stateFromChatStatus(status: "submitted" | "streaming" | "ready" | "error"): AgentState {
  return { submitted: "thinking", streaming: "speaking", ready: "idle", error: "error" }[status] as AgentState
}

/** When several agents are shown as one, the state that needs a person wins. */
const URGENCY: AgentState[] = ["waiting", "error", "working", "speaking", "thinking", "listening", "done", "idle", "offline"]

export function mostUrgent(states: AgentState[]): AgentState {
  return URGENCY.find((s) => states.includes(s)) ?? "idle"
}
