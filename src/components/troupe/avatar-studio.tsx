"use client"

import * as React from "react"
import { RadioGroup as R } from "radix-ui"
import { ChevronLeft, ChevronRight, Copy, Download, Lock, LockOpen, Redo2, Shuffle, Undo2 } from "lucide-react"
import { AGENT_STATES, AGENT_STATE_INFO, type AgentState } from "@/lib/troupe/agent"
import { AVATAR_FRAMES, AVATAR_PART_KEYS, AVATAR_PART_NAMES, AVATAR_PARTS, AVATAR_STYLE_NAMES, AVATAR_STYLES, avatarToSvg, decodeRecipe, encodeRecipe, recipeFromSeed, type AvatarFrame, type AvatarPart, type AvatarRecipe } from "@/lib/troupe/avatar-engine"
import { isHex, TONE_NAMES, TONES } from "@/lib/troupe/tones"
import { fileName, saveFile, svgToPng } from "@/lib/troupe/files"
import { announce, useAnnounce } from "@/hooks/troupe/use-announce"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { AgentStateLabel } from "@/components/troupe/agent-state-label"
import { Button, focusRing } from "@/components/troupe/button"
import { Label } from "@/components/troupe/label"
import { Segmented } from "@/components/troupe/segmented"
import { DitherField } from "@/components/troupe/dither"
import { Field } from "@/components/troupe/field"
import { Input } from "@/components/troupe/input"
import { Roll } from "@/components/troupe/roll"
import { Swap } from "@/components/troupe/swap"
import { IconButton } from "@/components/troupe/icon-button"
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/troupe/menu"
import { SelectionFrame } from "@/components/troupe/selection-frame"
import { cn } from "@/lib/utils"

type Lockable = AvatarPart | "style" | "tone"
const partValue = (part: AvatarPart, value: number): string => AVATAR_PARTS[part][value]

export interface AvatarStudioProps extends Omit<React.ComponentProps<"div">, "onChange" | "defaultValue"> {
  name?: string
  /** A saved avatar code, or any text to start from. */
  defaultValue?: string
  /** Called with the new code after every change. Save this string; it is the whole avatar. */
  onChange?: (code: string) => void
  /** Takes over saving, where the page itself may not start a download. */
  onSaveFile?: (filename: string, data: Blob) => void | Promise<void>
  /** How many relatives to offer. */
  relatives?: number
}

const swatch = cn("tp-press grid place-items-center rounded-lg border border-transparent p-1 data-[state=checked]:border-foreground data-[state=checked]:bg-muted hover:bg-muted", focusRing)

/** Design an agent's form: start from its name, keep what you like, shuffle the rest. */
export function AvatarStudio({ name = "Agent", defaultValue, onChange, onSaveFile = saveFile, relatives = 10, className, ...props }: AvatarStudioProps) {
  useAnnounce()
  const uid = React.useId()
  const [seed, setSeed] = React.useState(decodeRecipe(defaultValue ?? "") ? "" : (defaultValue ?? name))
  const [past, setPast] = React.useState<AvatarRecipe[]>([])
  const [future, setFuture] = React.useState<AvatarRecipe[]>([])
  const [recipe, setRecipe] = React.useState(() => decodeRecipe(defaultValue ?? "") ?? recipeFromSeed(defaultValue ?? name))
  const [locks, setLocks] = React.useState<Set<Lockable>>(new Set())
  const [state, setState] = React.useState<AgentState>("idle")
  const [frame, setFrame] = React.useState<AvatarFrame>("tile")
  const [hex, setHex] = React.useState("")
  const [round, setRound] = React.useState(0)
  const code = encodeRecipe(recipe)

  const describe = (r: AvatarRecipe) => `${AVATAR_STYLE_NAMES[r.style]}, ${r.tone}, ${AVATAR_PART_KEYS.map((k) => `${AVATAR_PART_NAMES[k].toLowerCase()} ${partValue(k, r[k]).toLowerCase()}`).join(", ")}`
  const go = (next: AvatarRecipe, say?: string) => {
    if (encodeRecipe(next) === code) return
    setPast((p) => [...p.slice(-49), recipe])
    setFuture([])
    setRecipe(next)
    onChange?.(encodeRecipe(next))
    if (say) announce(say)
  }
  const step = (back: boolean) => {
    const [from, setFrom, setTo] = back ? [past, setPast, setFuture] as const : [future, setFuture, setPast] as const
    const next = from.at(-1)
    if (!next) return
    setFrom(from.slice(0, -1))
    setTo((t) => [...t, recipe])
    setRecipe(next)
    onChange?.(encodeRecipe(next))
    announce(back ? "Undone" : "Redone")
  }
  const kept = Object.fromEntries([...locks].map((k) => [k, recipe[k]]))
  const shuffle = () => {
    const next = recipeFromSeed(`${Math.random()}`, kept)
    go(next, `New form. ${describe(next)}`)
    setRound((r) => r + 1)
  }
  const toggleLock = (k: Lockable) => {
    const next = new Set(locks)
    if (!next.delete(k)) next.add(k)
    setLocks(next)
  }
  // Same style and colour, new features: a family that looks like it works together.
  const family = React.useMemo(() => Array.from({ length: relatives }, (_, i) => recipeFromSeed(`${seed || name}/${round}/${i}`, { style: recipe.style })), [seed, name, round, relatives, recipe.style])

  const file = fileName(seed || name, "agent")
  const svg = (more = {}) => avatarToSvg(recipe, { state, frame, title: name, ...more })
  const copy = async (text: string, what: string) => {
    try {
      await navigator.clipboard.writeText(text)
      announce(`${what} copied`)
    } catch {
      announce("Copying was blocked by the browser")
    }
  }
  const lock = (k: Lockable, label: string) => (
    <IconButton size="icon-xs" label={locks.has(k) ? `Unlock ${label}` : `Keep ${label} when shuffling`} aria-pressed={locks.has(k)} onClick={() => toggleLock(k)} className="text-quiet aria-pressed:text-foreground"><Swap on={locks.has(k)}>{[<LockOpen key="a" />, <Lock key="b" />]}</Swap></IconButton>
  )

  return (
    <AgentScope tone={recipe.tone} state={state} data-slot="avatar-studio" className={cn("@container min-w-0", className)} {...props}>
      <div className="grid min-w-0 gap-6 @3xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] @3xl:gap-8">
        <div className="grid min-w-0 content-start gap-4">
          <div className="relative dark grid place-items-center overflow-hidden rounded-xl bg-background text-foreground px-6 pt-14 pb-5">
            <DitherField className="text-agent" strength={0.42} />
            <SelectionFrame className="max-w-full" label={name} note={AVATAR_STYLE_NAMES[recipe.style]}><AgentAvatar agent={{ id: code, name }} recipe={recipe} state={state} frame={frame} size={256} interactive className="block h-auto! max-w-full" /></SelectionFrame>
            <div className="relative mt-12 flex min-h-12 items-end gap-3" aria-hidden>
              {[48, 32, 24, 16].map((s) => <AgentAvatar key={s} recipe={recipe} state={state} frame={frame} size={s} decorative />)}
            </div>
            <div className="absolute end-2 top-2 flex rounded-md bg-background">
              <IconButton label="Undo" aria-disabled={!past.length} onClick={() => step(true)}><Undo2 /></IconButton>
              <IconButton label="Redo" aria-disabled={!future.length} onClick={() => step(false)}><Redo2 /></IconButton>
            </div>
          </div>
          <R.Root aria-label="Preview a state" value={state} onValueChange={(v) => setState(v as AgentState)} className="flex flex-wrap gap-1">
            {AGENT_STATES.map((s) => (
              <R.Item key={s} value={s} aria-label={AGENT_STATE_INFO[s].label} className={cn("tp-press h-8 rounded-md border border-transparent px-3 hover:bg-muted data-[state=checked]:border-foreground data-[state=checked]:bg-muted", focusRing)}><AgentStateLabel state={s} /></R.Item>
            ))}
          </R.Root>
          <div className="flex flex-wrap gap-2">
            <Button variant="agent" onClick={shuffle}><Shuffle key={round} className={round ? "tp-land" : undefined} /> Shuffle</Button>
            <Menu>
              <MenuTrigger asChild><Button variant="outline"><Download /> Export</Button></MenuTrigger>
              <MenuContent>
                <MenuItem onSelect={() => copy(svg(), "SVG")}><Copy /> Copy SVG</MenuItem>
                <MenuItem onSelect={() => copy(`<AgentAvatar agent={{ id: "${file}", name: "${name}", avatar: "${code}" }} />`, "React code")}><Copy /> Copy React code</MenuItem>
                <MenuSeparator />
                <MenuItem onSelect={() => onSaveFile(`${file}.svg`, new Blob([svg({ size: 512 })], { type: "image/svg+xml" }))}><Download /> Save SVG</MenuItem>
                <MenuItem onSelect={() => onSaveFile(`${file}-animated.svg`, new Blob([svg({ size: 512, animated: true })], { type: "image/svg+xml" }))}><Download /> Save animated SVG</MenuItem>
                <MenuItem onSelect={async () => onSaveFile(`${file}.png`, await svgToPng(svg({ size: 1024 }), 1024))}><Download /> Save PNG</MenuItem>
              </MenuContent>
            </Menu>
            <Button variant="ghost" onClick={() => copy(code, "Avatar code")} className="min-w-0 font-mono text-[13px]" aria-label={`Copy avatar code ${code}`}><Copy /><span className="truncate">{code}</span></Button>
          </div>
          {relatives > 0 && (
            <section aria-label="Relatives" className="mt-2 grid gap-2">
              <p className="text-sm font-medium">Agents built the same way</p>
              <ul role="list" className="flex flex-wrap gap-2">
                {family.map((r, i) => (
                  <li key={i}>
                    <Button variant="bare" aria-label={`Use teammate ${i + 1}: ${describe(r)}`} onClick={() => go(r, `Teammate ${i + 1} chosen`)} className={cn("tp-press block rounded-sm hover:outline-2 hover:outline-offset-2 hover:outline-foreground", focusRing)}>
                      <AgentAvatar recipe={r} size={56} decorative className="block" />
                    </Button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <div className="grid min-w-0 content-start gap-5">
          <Field label="Grow from a name" hint="The same name always gives the same form.">
            {(c) => <Input {...c} value={seed} placeholder={name} autoComplete="off" onChange={(e) => (setSeed(e.target.value), go(recipeFromSeed(e.target.value || name, kept)))} />}
          </Field>

          <fieldset className="grid gap-2">
            <legend className="mb-2 flex w-full items-center gap-1 text-sm font-medium">Style {lock("style", "style")}</legend>
            <R.Root aria-label="Style" value={recipe.style} onValueChange={(v) => go({ ...recipe, style: v as AvatarRecipe["style"] })} className="grid grid-cols-3 gap-1 @md:grid-cols-6">
              {AVATAR_STYLES.map((s) => (
                <R.Item key={s} value={s} className={cn(swatch, "gap-1 py-2")}>
                  <AgentAvatar recipe={{ ...recipe, style: s }} size={64} decorative className="h-auto! max-w-full" />
                  <span className="text-[13px]">{AVATAR_STYLE_NAMES[s]}</span>
                </R.Item>
              ))}
            </R.Root>
          </fieldset>

          <fieldset>
            <legend className="mb-2 flex w-full items-center gap-1 text-sm font-medium">Colour {lock("tone", "colour")}</legend>
            <R.Root aria-label="Colour" value={recipe.tone} onValueChange={(v) => (setHex(""), go({ ...recipe, tone: v }))} className="flex flex-wrap gap-0.5">
              {TONE_NAMES.map((t) => (
                <R.Item key={t} value={t} aria-label={t} title={t} className={cn(swatch, "size-10")}>
                  <span className="block size-7 overflow-hidden rounded-md forced-color-adjust-none" style={{ background: TONES[t].body }} />
                </R.Item>
              ))}
            </R.Root>
            <div className="mt-2 flex items-center gap-2">
              <Label htmlFor={`${uid}-hex`} className="font-normal text-quiet">Or your brand colour</Label>
              <Input id={`${uid}-hex`} value={hex || (isHex(recipe.tone) ? recipe.tone : "")} placeholder="#1F6FEB" maxLength={7} spellCheck={false} className="h-9 w-28 font-mono" aria-invalid={hex !== "" && !isHex(hex) && hex.length === 7 ? true : undefined}
                onChange={(e) => {
                  const v = e.target.value.trim().replace(/^(?!#)(?=.)/, "#")
                  setHex(v)
                  if (isHex(v)) go({ ...recipe, tone: v.toUpperCase() })
                }} />
            </div>
          </fieldset>

          <div className="grid gap-1" role="group" aria-label="Form">
            <p className="text-sm font-medium" aria-hidden>Form</p>
            {AVATAR_PART_KEYS.map((k) => {
              const n = AVATAR_PARTS[k].length
              const title = AVATAR_PART_NAMES[k]
              const turn = (d: number) => {
                const value = (recipe[k] + d + n) % n
                go({ ...recipe, [k]: value }, `${title}: ${partValue(k, value)}`)
              }
              return (
                <div key={k} role="group" aria-label={title} className="flex min-h-10 items-center gap-1 border-b border-border text-sm last:border-0">
                  <span className="w-24 shrink-0 text-quiet">{title}</span>
                  <span className="min-w-0 flex-1 truncate font-medium"><Roll>{partValue(k, recipe[k])}</Roll></span>
                  <IconButton label={`Previous ${title.toLowerCase()}`} onClick={() => turn(-1)}><ChevronLeft className="rtl:rotate-180" /></IconButton>
                  <IconButton label={`Next ${title.toLowerCase()}`} onClick={() => turn(1)}><ChevronRight className="rtl:rotate-180" /></IconButton>
                  {lock(k, title.toLowerCase())}
                </div>
              )
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm font-medium" aria-hidden>Frame</span>
            <Segmented label="Frame" value={frame} onValueChange={(v) => setFrame(v as AvatarFrame)} options={AVATAR_FRAMES.map((f) => ({ value: f, label: { tile: "Tile", circle: "Circle", none: "None" }[f] }))} />
          </div>
        </div>
      </div>
    </AgentScope>
  )
}
