import { TONE_NAMES } from "@/lib/troupe/tones"
import type { PropDoc } from "../lib"

const p = (name: string, type: string, description: string, options?: (string | number)[]): PropDoc => ({ name, type, required: false, description, options })
const disabled = p("disabled", "boolean", "Can't be used now.")
const placeholder = p("placeholder", "string", "Shown while it is empty.")
const invalid = p("aria-invalid", "boolean", "What is in it is wrong.")
const sides = (d = "Which side it prefers.") => p("side", "string", d, ["top", "right", "bottom", "left"])
const align = p("align", "string", "Which edge it lines up with.", ["start", "center", "end"])
const label = p("aria-label", "string", "Its name, when no words stand beside it.")

/** Useful props that come from HTML or Radix UI, and so are not in the part's own source. */
export const NATIVE: Record<string, PropDoc[]> = {
  Button: [p("children", "ReactNode", "What it says."), disabled],
  IconButton: [disabled],
  Badge: [p("children", "ReactNode", "What it says.")],
  Kbd: [p("children", "ReactNode", "The key.")],
  Label: [p("children", "ReactNode", "What it says.")],
  Input: [placeholder, p("type", "string", "What kind of text it takes.", ["text", "email", "url", "tel", "search"]), p("defaultValue", "string", "What stands in it at first."), disabled, p("readOnly", "boolean", "Can be read and copied, not changed."), invalid],
  InputGroupInput: [placeholder, disabled, invalid],
  PasswordInput: [placeholder, disabled],
  Textarea: [placeholder, p("rows", "number", "Lines at first. It grows with the text."), p("defaultValue", "string", "What stands in it at first."), disabled, invalid],
  Switch: [p("checked", "boolean", "On or off."), disabled, label],
  Checkbox: [p("checked", "boolean", "Ticked or not."), disabled, label],
  Toggle: [p("children", "ReactNode", "What it says."), p("pressed", "boolean", "On or off."), disabled],
  Slider: [p("min", "number", "The smallest value."), p("max", "number", "The largest value."), p("step", "number", "How far one arrow key goes."), disabled],
  RadioCard: [disabled],
  Select: [disabled],
  NativeSelect: [disabled],
  Progress: [p("value", "number", "How far it is, from 0 to 100. Leave it out when nobody knows.")],
  Card: [],
  Shimmer: [p("children", "ReactNode", "What is going on.")],
  RadioGroup: [p("orientation", "string", "Which arrow keys move through it.", ["horizontal", "vertical"]), disabled],
  Disclosure: [p("open", "boolean", "Open or closed."), disabled],
  ToastCard: [p("title", "ReactNode", "What happened."), p("detail", "string", "One line more."), p("kind", "string", "How it went.", ["done", "problem"])],
  UserMessage: [p("children", "ReactNode", "What was said.")],
  Marker: [p("children", "ReactNode", "The words on the line.")],
  Reasoning: [],
  TooltipContent: [p("children", "ReactNode", "What it says."), sides()],
  HoldButton: [p("children", "ReactNode", "What it says."), disabled],
  DisclosureTrigger: [p("children", "ReactNode", "What it says.")],
  Separator: [p("orientation", "string", "Lying or standing.", ["horizontal", "vertical"])],
  Tabs: [p("orientation", "string", "Which way the names run.", ["horizontal", "vertical"])],
  Accordion: [p("type", "string", "One open at a time, or any number.", ["single", "multiple"])],
  AspectRatio: [p("ratio", "number", "Width divided by height.")],
  PopoverContent: [sides(), align, p("sideOffset", "number", "Distance in pixels.")],
  HoverCardContent: [sides(), align],
  MenuContent: [sides(), align],
  MenuItem: [disabled],
  Item: [p("title", "ReactNode", "The name of the row.")],
}

/** Choices for props that take any text, where only some of it makes sense. */
export const SENSIBLE: Record<string, (string | number)[]> = {
  "AgentScope.tone": TONE_NAMES, "Illustration.tone": TONE_NAMES, "Artwork.tone": TONE_NAMES,
  "Calendar.locale": ["en", "de", "fr", "ar", "ja"], "DatePicker.locale": ["en", "de", "fr", "ar", "ja"], "PlanPicker.currency": ["USD", "EUR", "GBP", "EGP", "JPY"],
}
/** Numbers that make no sense at nought. */
export const FROM_ONE = /^(size|cells|dot|width|height|storey|length|bars|max|pages|page|ratio|groupBy)$/
