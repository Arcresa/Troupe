import * as React from "react"
import type { AgentState } from "@/lib/troupe/agent"
import { type AgentChatProps, type ChatMessage, stateOfTurn } from "@/components/troupe/agent-chat"
import type { MessagePart } from "@/components/troupe/message-parts"
import type { PlanStep } from "@/components/troupe/plan"
import { answer, askSend, plan, reasoning } from "./cast"

const QUESTION = "The city lowered the height limit on the quay from 18 to 15 metres. Can the library still work?"
const search: MessagePart = { type: "tool-testMassing", toolCallId: "t1", state: "input-available", input: { site: "Quay 4", limit_m: 15, area_m2: 6200 } }
const found: MessagePart = { ...search, state: "output-available", output: { tested: 9, under_limit: ["Courtyard", "Terraces", "Towers"] } }
const thought: MessagePart = { type: "reasoning", state: "done", text: reasoning }
const reply: MessagePart = { type: "text", text: answer }
const AFTER = {
  yes: "The three emails are out. I'll put the consultants' remarks on the drawings as they come in.",
  no: "Understood, nothing was sent. The drafts are saved if you want to change them first.",
}
const START: ChatMessage[] = [
  { id: "u1", role: "user", parts: [{ type: "text", text: QUESTION }] },
  { id: "a1", role: "assistant", agentId: "nadia", parts: [thought, found, reply, askSend] },
]

/** A scripted agent with real timing, so every state can be seen without a model or a key. */
export function useDemoRun(startEmpty = false) {
  const [messages, setMessages] = React.useState<ChatMessage[]>(startEmpty ? [] : START)
  const [status, setStatus] = React.useState<AgentChatProps["status"]>("ready")
  const run = React.useRef(0)
  React.useEffect(() => () => void run.current++, [])

  const patchLast = (parts: MessagePart[]) => setMessages((m) => [...m.slice(0, -1), { ...m.at(-1)!, parts }])
  const wait = async (ms: number, id: number) => {
    await new Promise((r) => setTimeout(r, ms))
    if (run.current !== id) throw new Error("stopped")
  }
  const type = async (before: MessagePart[], part: MessagePart, id: number) => {
    const words = part.text!.split(/(?<=\s)/)
    for (let n = 3; n < words.length + 3; n += 3) {
      patchLast([...before, { ...part, state: part.type === "reasoning" ? "streaming" : undefined, text: words.slice(0, n).join("") }])
      await wait(45, id)
    }
    patchLast([...before, { ...part, state: part.type === "reasoning" ? "done" : undefined }])
  }

  const play = async (work: (id: number) => Promise<void>) => {
    const id = ++run.current
    setStatus("submitted")
    try {
      await wait(900, id)
      setStatus("streaming")
      await work(id)
      setStatus("ready")
    } catch {
      if (run.current === id) setStatus("ready")
    }
  }

  const onSend = ({ text }: { text: string }) => {
    setMessages((m) => [...m, { id: `u${Date.now()}`, role: "user", parts: [{ type: "text", text }] }])
    void play(async (id) => {
      setMessages((m) => [...m, { id: `a${Date.now()}`, role: "assistant", agentId: "nadia", parts: [] }])
      await type([], { type: "reasoning", text: reasoning }, id)
      patchLast([thought, search])
      await wait(2200, id)
      patchLast([thought, found])
      await wait(500, id)
      await type([thought, found], reply, id)
      await wait(400, id)
      patchLast([thought, found, reply, askSend])
    })
  }
  const onApproval: AgentChatProps["onApproval"] = ({ approved }) => {
    const before = messages.at(-1)!.parts.filter((p) => p.toolCallId !== "t2")
    const tool = (state: string): MessagePart => ({ ...askSend, state, output: approved && state === "output-available" ? { sent: 3 } : undefined })
    patchLast([...before, tool(approved ? "approval-responded" : "output-denied")])
    void play(async (id) => {
      if (approved) await wait(1400, id)
      const ended = tool(approved ? "output-available" : "output-denied")
      patchLast([...before, ended])
      await type([...before, ended], { type: "text", text: approved ? AFTER.yes : AFTER.no }, id)
    })
  }
  const onStop = () => {
    run.current++
    setStatus("ready")
  }
  const reset = () => {
    run.current++
    setStatus("ready")
    setMessages([])
  }

  const last = messages.at(-1)
  const parts = last?.role === "assistant" ? last.parts : []
  const state: AgentState = status === "submitted" ? "thinking" : stateOfTurn(parts, status, true)
  const has = (name: string, s?: string) => parts.some((p) => p.type === name && (!s || p.state === s))
  const at = has("tool-sendScheme", "output-available") ? 4 : has("tool-sendScheme") ? 3 : has("text") ? 2 : has("tool-testMassing", "output-available") ? 1 : 0
  const steps: PlanStep[] = plan.map((s, i) => ({
    ...s,
    note: i === 0 && at > 0 ? "15 m, plant included" : i === 1 && at > 1 ? "3 stay under the limit" : undefined,
    status: i < at ? "done" : i === at ? (state === "waiting" ? "waiting" : status === "ready" ? "todo" : "active") : "todo",
  }))
  return { messages, status, state, steps, onSend, onStop, onApproval, reset }
}
