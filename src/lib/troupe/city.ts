import type { AvatarStyle } from "@/lib/troupe/avatar-engine"
import type { Tone } from "@/lib/troupe/tones"

/**
 * A city at night, drawn in square dots by the graphics card.
 *
 * It is a map of heights: one column for every point of a plot of 336 by 224. A short program walks
 * a ray through the columns for every dot on the screen, so walls, shadows and reflections are exact.
 * The largest buildings are the letters of a word, each built in the manner and the colours of its agent.
 *
 *   const city = startCity(canvas, { letters, still })   null when the browser has no WebGL 2
 *   city.point({ x, y })      the lamp goes there, from -1 to 1
 *   city.build(2)             a plan becomes a building
 *   city.rebuild(0)           a building comes down and goes up again, and a wave runs through the city
 */

export interface CityLetter {
  /** One character. */
  letter: string
  /** How it is built. */
  manner: AvatarStyle
  /** Its colours. */
  tone: Tone
  /** Still an outline on the ground. */
  planned?: boolean
}
export interface CityBox { x: number; y: number; w: number; h: number }
export interface CityInset { top: number; bottom: number }
export interface CityOptions {
  letters: CityLetter[]
  /** The font of the letters. */
  font?: string
  /** Pixels of the page for one dot. A slow machine gets larger ones by itself. */
  dot?: number
  /** Room to keep free above and below the word, in pixels of the page. */
  inset?: CityInset
  still: () => boolean
  /** Every building that is not a plan stands. */
  onReady?: () => void
  /** Where each letter is, in pixels of the page. Called for every picture. */
  onPlace?: (boxes: CityBox[]) => void
}
export interface City {
  point: (at: { x: number; y: number } | null) => void
  build: (n: number) => void
  rebuild: (n: number) => void
  /** Closes the light round a point of the picture. 0 is wide open, 1 is dark. */
  close: (by: number, x: number, y: number) => void
  /** Other room above and below. The word finds its new place without starting again. */
  inset: (inset: CityInset) => void
  /** Stops drawing while nobody can see it. */
  rest: (rest: boolean) => void
  stop: () => void
}

/** As many letters as the plot has room for. */
export const MOST = 8
const GX = 336, GZ = 224, TOP = 30
const STREET_X = 1, STREET_Z = 2, WATER = 3, BLOCK = 4, LETTER = 5, PLAZA = 6
/** Everything that belongs to no agent. */
const GREY = ["#363633", "#6b6b66", "#d9d9d4", "#b9b9b2"]

const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`

const FRAG = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform sampler2D H, M;
uniform vec2 R; uniform vec3 eye, fwd, right, up; uniform float tanf, shift, time;
uniform vec3 lamp; uniform float reach, power, moon, lights, pulse;
uniform float quay; uniform vec4 ring; uniform float ringA;
uniform vec3 pal[${(MOST + 1) * 4}]; uniform float crew; uniform vec3 iris;
out vec4 o;
const ivec2 G = ivec2(${GX}, ${GZ}); const float TOP = ${TOP}.;

float hAt(ivec2 c){ return any(lessThan(c, ivec2(0))) || any(greaterThanEqual(c, G)) ? 0. : texelFetch(H, c, 0).r; }
vec4 mAt(ivec2 c){ return any(lessThan(c, ivec2(0))) || any(greaterThanEqual(c, G)) ? vec4(${MOST}., 0., 0., 0.) : floor(texelFetch(M, c, 0) * 255. + .5); }
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }

// Walks the columns one by one, so every wall is exact.
bool walk(vec3 a, vec3 d, float t, float end, int steps, bool rising, out float at, out vec3 n, out ivec2 c){
  d.xz += vec2(equal(d.xz, vec2(0.))) * 1e-5;
  vec3 p = a + d * t; c = ivec2(floor(p.xz)); n = vec3(0., 1., 0.);
  vec2 inv = 1. / d.xz, s = sign(d.xz), dt = abs(inv), nx = (vec2(c) + max(s, 0.) - a.xz) * inv;
  for (int i = 0; i < 220; i++) {
    if (i >= steps || t > end) return false;
    float h = hAt(c), y = a.y + d.y * t;
    if (i > 0 && y < h) { at = t; return true; }
    float e = min(nx.x, nx.y);
    if (!rising && a.y + d.y * e <= h) { at = (h - a.y) / d.y; n = vec3(0., 1., 0.); return true; }
    if (rising && y > TOP) return false;
    t = e;
    if (nx.x < nx.y) { c.x += int(s.x); nx.x += dt.x; n = vec3(-s.x, 0., 0.); }
    else { c.y += int(s.y); nx.y += dt.y; n = vec3(0., 0., -s.y); }
  }
  return false;
}

float lum; int fam; float glow; // what paint() finds

void paint(vec3 p, vec3 n, ivec2 c, float px, bool full){
  vec4 m = mAt(c); fam = int(m.r); float mat = m.g, fade = m.a / 255., h = hAt(c); glow = 0.;
  bool letter = mat == ${LETTER}.;
  vec3 L = lamp - p; float d = length(L); L /= d;
  float att = power / (1. + d * d / (reach * reach)), nl = max(0., dot(n, L));
  if (full && nl > 0.) { float a; vec3 k; ivec2 q; if (walk(p + n * .03 + L * .02, L, 0., d, 70, true, a, k, q)) nl *= .06; }
  float side = n.y > .5 ? 1. : abs(n.z) > .5 ? .42 : .2;
  lum = letter ? moon * side + 1.15 * nl * att : .46 * moon * side + .62 * nl * att;
  if (mat != ${BLOCK}. && !letter) lum *= .55;

  // Lines where a surface ends, as on a drawing.
  vec2 f = fract(p.xz); float w = clamp(px * .9, .12, .95); bool edge = false;
  if (n.y > .5 && h > .12) edge = (f.x < w && hAt(c - ivec2(1, 0)) < h - .5) || (f.x > 1. - w && hAt(c + ivec2(1, 0)) < h - .5)
      || (f.y < w && hAt(c - ivec2(0, 1)) < h - .5) || (f.y > 1. - w && hAt(c + ivec2(0, 1)) < h - .5);
  if (letter && h < .5) { // a plan that nobody has built yet
    bool rim = mAt(c + ivec2(1, 0)).g != ${LETTER}. || mAt(c - ivec2(1, 0)).g != ${LETTER}. || mAt(c + ivec2(0, 1)).g != ${LETTER}. || mAt(c - ivec2(0, 1)).g != ${LETTER}.;
    lum = rim ? .5 + .5 * pulse : mod(float(c.x + c.y), 5.) < 1. ? .16 + .3 * pulse : lum * .3;
  } else if (edge) lum = letter ? max(lum, .98) : max(lum, .2 + .5 * att);

  // Windows come on where the lamp does not reach.
  if (n.y < .5 && p.y > .8 && h - hAt(c + ivec2(n.xz)) > 2.6) {
    float along = abs(n.x) > .5 ? float(c.y) : float(c.x), floorNo = floor(p.y / 1.7);
    float r = hash(vec2(along + 91. * n.x + 37. * n.z + float(abs(n.x) > .5 ? c.x : c.y) * 7., floorNo));
    float awake = hash(vec2(r * 977., floor(time * .35 + r * 9.)));
    float dark = clamp(1.25 - att * 1.5, 0., 1.);
    if (fract(p.y / 1.7) > .3 && r < (letter ? .3 : .12) * lights * dark && awake > .18) glow = letter ? 1. : .8;
  }

  // Errands: dots that run along the streets from agent to agent.
  if (n.y > .5 && (mat == ${STREET_X}. || mat == ${STREET_Z}.)) {
    float lane = mat == ${STREET_X}. ? float(c.y) : float(c.x) + 500., go = mat == ${STREET_X}. ? p.x : p.z;
    float r = hash(vec2(lane, 3.)), dir = mod(lane, 2.) < 1. ? 1. : -1., len = 54. + 50. * r;
    float q = go / len + r * 7. - dir * time * (.09 + .1 * r), who = floor(q);
    float tail = dir > 0. ? fract(q) : 1. - fract(q);
    if (tail > 1. - 5. / len && lights > .1) { fam = int(hash(vec2(who, lane)) * crew); lum = .35 + .65 * (tail * len - len + 5.) / 5.; }
  }

  // The wave that one agent sends through the city.
  float off = abs(length(p.xz - ring.xy) - ring.z);
  if (ringA > 0. && off < 7. && !letter) { fam = int(ring.w); lum += ringA * (1. - off / 7.) * (n.y > .5 ? .95 : .5); }
  lum *= fade; glow *= step(.25, fade);
}

float bayer(ivec2 q){ int v = 0; for (int i = 0; i < 3; i++) { int x = (q.x >> i) & 1, y = (q.y >> i) & 1; v = v * 4 + ((x ^ y) * 2 + y); } return (float(v) + .5) / 64.; }

void main(){
  ivec2 q = ivec2(gl_FragCoord.xy);
  vec2 s = gl_FragCoord.xy / R * 2. - 1.;
  vec3 d = normalize(fwd + right * s.x * tanf * R.x / R.y + up * (s.y + shift) * tanf);
  vec3 bg = vec3(14., 14., 13.) / 255.; o = vec4(bg, 1.);
  if (d.y > -.02) return;
  float t; vec3 n; ivec2 c;
  if (!walk(eye, d, (TOP - eye.y) / d.y, 1e5, 220, false, t, n, c)) return;
  vec3 p = eye + d * t; float px = t * tanf * 2. / R.y;
  if (n.y > .5 && mAt(c).g == ${WATER}.) {
    float far = mAt(c).a / 255.;
    vec3 k = normalize(vec3(.07 * sin(p.z * .9 + time * 1.1) + .03 * sin(p.x * .6 - time), 1., .12 * sin(p.z * 1.7 - time * 1.6 + sin(p.x * .18 + time * .4) * 2.)));
    vec3 r = reflect(d, k), L = normalize(lamp - p); float a;
    float shine = pow(max(0., dot(r, L)), 26.) * power;
    r = normalize(vec3(r.x * .5, r.y * .3, r.z)); // reflections run long, as on a harbour at night
    if (walk(p + vec3(0., .02, 0.), r, 0., 110., 110, true, a, n, c)) {
      paint(p + r * a, n, c, px, false); lum = max(lum * 1.15, fam < ${MOST} ? .4 : 0.) * exp(-a * .011) * (1. - .85 * smoothstep(10., 40., p.z - quay)); glow *= step(.3 + a * .008, hash(vec2(q)));
    } else { lum = 0.; fam = ${MOST}; glow = 0.; }
    if (shine > lum) { fam = ${MOST}; lum = shine * .9; glow = 0.; }
    float off = abs(length(p.xz - ring.xy) - ring.z);
    if (ringA > 0. && off < 6.) { fam = int(ring.w); lum = max(lum, ringA * (1. - off / 6.) * .8 * (1. - smoothstep(4., 34., p.z - quay))); }
    lum *= far;
  } else paint(p, n, c, px, true);
  // The light closes round one point until only a dot of it is left.
  if (iris.z >= 0.) { float k = 1. - smoothstep(iris.z * .6, iris.z + .5, distance(gl_FragCoord.xy, iris.xy)); lum *= k; if (k < bayer(q)) glow = 0.; }
  if (glow > 0.) { o = vec4(pal[fam * 4 + 3], 1.); return; }
  int v = int(floor(clamp(lum, 0., 1.) * 3. + bayer(q) * .999));
  if (v > 0) o = vec4(pal[fam * 4 + min(v, 3) - 1], 1.);
}`

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const ease = (v: number) => { const p = clamp(v); return p * p * (3 - 2 * p) }
const out = (v: number) => 1 - (1 - clamp(v)) ** 4
/** Rises a little too far, then settles. */
const land = (v: number) => { const p = clamp(v); return p >= 1 ? 1 : 1 + 2.2 * (p - 1) ** 3 + 1.2 * (p - 1) ** 2 }
const mix = (a: number, b: number, p: number) => a + (b - a) * p
const rand = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s) }

/** Each letter is built in the manner of its agent's own form: how high it is at a point of the letter (u, v) and of the plot (x, z). */
const MANNERS: Record<AvatarStyle, (u: number, v: number, x: number, z: number) => number> = {
  blocks: (_u, _v, x, z) => 9 + Math.floor(rand(Math.floor(x / 5), Math.floor(z / 6)) * 6) * 1.8,
  shell: (u, v) => 7 + 11 * Math.sqrt(clamp(1 - ((u - 0.5) ** 2 * 1.5 + (v - 0.45) ** 2 * 1.7))),
  stairs: (u, v) => 6 + Math.floor((Math.atan2(v - 0.5, u - 0.5) / Math.PI + 1) * 8) * 0.95,
  fins: (_u, v, x) => (x % 4 < 2 ? 16 : 9.5) + 3 * v,
  terraces: (u, v) => 18 - Math.floor((u * 0.75 + v) * 5) * 1.35,
  vaults: (_u, _v, _x, z) => 9 + 7 * Math.sqrt(clamp(1 - (((z % 11) + 0.5) / 5.5 - 1) ** 2)),
}

/* ----------------------------------------------------------------- the plot --- */

function layOut(letters: CityLetter[], rows: number, font: string) {
  const size = GX * GZ
  const [id, mat, fade] = [new Uint8Array(size), new Uint8Array(size), new Uint8Array(size)]
  const [tall, late] = [new Float32Array(size), new Float32Array(size)]
  const per = Math.ceil(letters.length / rows)
  const wide = Math.min(292, per * (rows === 1 ? 48.7 : 50))
  const [deep, gap, row] = rows === 1 ? [74, 6, 12] : [62, 8, 12]
  const total = rows * deep + (rows - 1) * row
  const z0 = Math.round((rows === 1 ? 92 : 96) - total / 2)
  const quay = z0 + total + 5
  const canvas = document.createElement("canvas")
  canvas.width = GX
  canvas.height = GZ
  const g = canvas.getContext("2d", { willReadFrequently: true })!
  const type = `900 100px ${font}`
  g.textBaseline = "alphabetic"
  g.font = type
  const each = Array.from({ length: rows }, (_, r) => {
    const part = letters.slice(r * per, (r + 1) * per)
    const sizes = part.map((l) => g.measureText(l.letter))
    const widths = sizes.map((m) => Math.max(1, m.actualBoundingBoxLeft + m.actualBoundingBoxRight))
    // A short row keeps the measure of the full ones.
    const room = (wide * part.length) / per - gap * (part.length - 1)
    const sx = room / widths.reduce((a, b) => a + b, 0)
    let x = (GX - (wide * part.length) / per) / 2
    return part.map((l, i) => {
      const m = sizes[i]
      const it = { l, m, x, z: z0 + r * (deep + row), w: widths[i] * sx, sx, sz: deep / Math.max(1, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) }
      x += it.w + gap
      return it
    })
  }).flat()
  each.forEach((k, n) => {
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.clearRect(0, 0, GX, GZ)
    g.setTransform(k.sx, 0, 0, k.sz, k.x + k.m.actualBoundingBoxLeft * k.sx, k.z + k.m.actualBoundingBoxAscent * k.sz)
    g.font = type
    g.fillStyle = "#fff"
    g.fillText(k.l.letter, 0, 0)
    const { data } = g.getImageData(0, 0, GX, GZ)
    for (let i = 0; i < size; i++) {
      if (data[i * 4 + 3] <= 120) continue
      const [px, pz] = [i % GX, Math.floor(i / GX)]
      const [u, v] = [(px - k.x) / k.w, (pz - k.z) / deep]
      id[i] = n
      mat[i] = LETTER
      tall[i] = MANNERS[k.l.manner](u, v, px, pz)
      late[i] = clamp(0.55 * (k.l.manner === "stairs" ? (Math.atan2(v - 0.5, u - 0.5) / Math.PI + 1) / 2 : v) + 0.45 * rand(Math.floor(px / 4), Math.floor(pz / 4)))
    }
  })
  // Streets first, then a building on each plot.
  const lines = (length: number, seed: number, step: number) => { const s = new Set<number>(); for (let v = 3; v < length; v += step + Math.floor(rand(v, seed) * 7)) s.add(v).add(v + 1); return s }
  const [sx, sz] = [lines(GX, 5, 13), lines(GZ, 9, 11)]
  const plots = (length: number, s: Set<number>) => { let k = 0; return Int16Array.from({ length }, (_, v) => (s.has(v) && !s.has(v - 1) ? ++k : k)) }
  const [plotX, plotZ] = [plots(GX, sx), plots(GZ, sz)]
  const near = (x: number, z: number) => { for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (mat[(z + a) * GX + x + b] === LETTER) return true; return false }
  const beside = (s: Set<number>, v: number) => [-3, -2, -1, 1, 2, 3].some((d) => s.has(v + d))
  for (let z = 0; z < GZ; z++) for (let x = 0; x < GX; x++) {
    const i = z * GX + x
    fade[i] = Math.round(255 * ease(Math.min(Math.min(x, GX - 1 - x) / 34, z / 26, (GZ - 1 - z) / 26)))
    if (mat[i] === LETTER) { fade[i] = 255; continue }
    id[i] = MOST
    if (z > quay) { mat[i] = WATER; continue }
    if (z > quay - 2) { mat[i] = PLAZA; tall[i] = 0.9; continue }
    if (near(x, z)) { mat[i] = PLAZA; continue }
    if (sz.has(z)) { mat[i] = STREET_X; continue }
    if (sx.has(x)) { mat[i] = STREET_Z; continue }
    mat[i] = BLOCK
    const [a, b] = [plotX[x], plotZ[z]]
    const luck = rand(a, b)
    const court = luck > 0.62 && !beside(sx, x) && !beside(sz, z)
    const part = rand(a * 3 + (x % 9 > 4 ? 1 : 0), b * 5 + (z % 8 > 3 ? 1 : 0))
    tall[i] = court ? 0.3 : 1.4 + Math.floor(part * 5) * 1.25 + (luck < 0.12 && z < z0 - 6 ? 8 : 0)
  }
  return { id, mat, fade, tall, late, z0, z1: z0 + total, x1: (GX + wide) / 2, quay, boxes: each.map((k) => ({ x0: k.x, x1: k.x + k.w, z0: k.z, z1: k.z + deep })) }
}

/* --------------------------------------------------------------- the picture --- */

type V3 = [number, number, number]
const dot3 = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
/** How steeply people look down on it, and how wide the view is. */
const PITCH = 0.86, WIDE = 0.36

export function startCity(canvas: HTMLCanvasElement, options: CityOptions): City | null {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, preserveDrawingBuffer: true })
  if (!gl) return null
  const { letters, still } = options
  const program = gl.createProgram()!
  for (const [kind, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const shader = gl.createShader(kind)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const corner = gl.getAttribLocation(program, "p")
  gl.enableVertexAttribArray(corner)
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0)
  const places = new Map<string, WebGLUniformLocation | null>()
  const at = (name: string) => { if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name)); return places.get(name)! }
  for (const unit of [0, 1]) {
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST)
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)
  }
  gl.uniform1i(at("H"), 0)
  gl.uniform1i(at("M"), 1)
  gl.uniform1f(at("crew"), letters.length)
  const colours = Array.from({ length: MOST }, (_, i) => { const t = letters[i]?.tone; return t ? [t.shade, t.body, t.tile, t.pop] : GREY })
  gl.uniform3fv(at("pal[0]"), [...colours, GREY].flat().flatMap(rgb))

  const font = options.font || "sans-serif"
  const holder = canvas.parentElement!
  const heights = new Float32Array(GX * GZ)
  const planned = letters.map((l) => !!l.planned)
  const built = letters.map(() => 0)
  const jobs: { n: number; t: number; fresh: boolean; sent?: boolean }[] = []
  const waves: { x: number; z: number; r: number; from: number; a: number; n: number }[] = []
  const lamp = { x: GX / 2, z: 60 }
  const iris = { by: 0, x: 0.5, y: 0.5 }
  let inset = options.inset ?? { top: 0, bottom: 0 }
  let plot: ReturnType<typeof layOut> | null = null
  let box = { w: 0, h: 0 }
  let pointer: { x: number; y: number } | null = null
  let [rows, dot, dist, shift, frame, last, before, slow, clock, cheer] = [0, options.dot ?? 3, 400, 0, 0, 0, 0, 0, 0, 0]
  // `moved` asks for new heights, `again` only for another picture.
  let [stopped, resting, ready, moved, again] = [false, false, false, true, false]

  const camera = (pitch: number, yaw: number, far: number) => {
    const [sp, cp, sy, cy] = [Math.sin(pitch), Math.cos(pitch), Math.sin(yaw), Math.cos(yaw)]
    const target: V3 = [GX / 2, 5, (plot!.z0 + plot!.z1) / 2]
    const back: V3 = [sy * cp, sp, cy * cp]
    const right: V3 = [cy, 0, -sy]
    const fwd = back.map((v) => -v) as V3
    const up: V3 = [right[1] * fwd[2] - right[2] * fwd[1], right[2] * fwd[0] - right[0] * fwd[2], right[0] * fwd[1] - right[1] * fwd[0]]
    return { eye: target.map((v, i) => v + back[i] * far) as V3, right, up, fwd }
  }
  const project = (cam: ReturnType<typeof camera>, p: V3) => { const v = p.map((k, i) => k - cam.eye[i]) as V3; const z = dot3(v, cam.fwd); return [dot3(v, cam.right) / ((z * WIDE * box.w) / box.h), dot3(v, cam.up) / (z * WIDE)] }
  /** Stand just far enough away for the whole word to fit between what is above and below it. */
  const fit = () => {
    const free = Math.max(90, box.h - inset.top - inset.bottom)
    const middle = 1 - (2 * (inset.top + free / 2)) / box.h
    const span = () => { const cam = camera(PITCH, 0, dist); return [project(cam, [plot!.x1, 8, plot!.z1])[0], project(cam, [GX / 2, 18, plot!.z0])[1], project(cam, [GX / 2, 0, plot!.z1])[1]] }
    // Any closer, and a short word leans like a skyscraper seen from the street.
    let [a, b] = [215, 2400]
    for (let i = 0; i < 30; i++) {
      dist = (a + b) / 2
      const [x, top, low] = span()
      if (x > (rows === 1 ? 0.94 : 0.92) || top - low > (2 * free) / box.h) a = dist
      else b = dist
    }
    const [, top, low] = span()
    shift = (top + low) / 2 - middle
  }
  const plots = new Map<number, ReturnType<typeof layOut>>()
  const use = (n: number) => { if (!plots.has(n)) plots.set(n, layOut(letters, n, font)); rows = n; plot = plots.get(n)! }
  /** One line, unless two let the letters be a good deal larger. */
  const arrange = () => {
    const was = rows
    use(1)
    fit()
    if (letters.length > 4) {
      const one = dist
      use(2)
      fit()
      if (one <= dist * 1.3) { use(1); fit() }
    }
    if (was === rows) return
    const p = plot!
    const m = new Uint8Array(GX * GZ * 4)
    for (let i = 0; i < GX * GZ; i++) m.set([p.id[i], p.mat[i], 0, p.fade[i]], i * 4)
    gl.activeTexture(gl.TEXTURE1)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, GX, GZ, 0, gl.RGBA, gl.UNSIGNED_BYTE, m)
    waves.length = 0
  }
  const settle = () => {
    // Whoever holds it may be scaled. What counts is its own size.
    const [w, h] = [Math.max(120, holder.offsetWidth), Math.max(120, holder.offsetHeight)]
    box = { w, h }
    canvas.width = Math.ceil(w / dot)
    canvas.height = Math.ceil(h / dot)
    canvas.style.width = `${canvas.width * dot}px`
    canvas.style.height = `${canvas.height * dot}px`
    gl.viewport(0, 0, canvas.width, canvas.height)
    arrange()
    moved = true
  }

  const raise = (t: number) => {
    const p = plot!
    const grown = (t - 1.3) * 95
    for (let i = 0; i < heights.length; i++) {
      const kind = p.mat[i]
      if (kind === WATER) { heights[i] = 0; continue }
      const [x, z] = [i % GX, (i / GX) | 0]
      let h = kind === LETTER ? 0.2 + (p.tall[i] - 0.2) * land(built[p.id[i]] * 1.55 - p.late[i] * 0.55) : p.tall[i] * out((grown - Math.hypot(x - GX / 2, (z - 90) * 1.6)) / 60)
      if (kind !== PLAZA) for (const w of waves) { const r = Math.hypot(x - w.x, z - w.z) - w.r; if (r > -12 && r < 12) h += w.a * Math.exp((-r * r) / 22) * (kind === LETTER ? 0.35 : 1) }
      heights[i] = clamp(h, 0, TOP - 1)
    }
    gl.activeTexture(gl.TEXTURE0)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, GX, GZ, 0, gl.RED, gl.FLOAT, heights)
  }
  const wave = (n: number, a: number) => { const b = plot!.boxes[n]; waves.push({ x: (b.x0 + b.x1) / 2, z: (b.z0 + b.z1) / 2, r: 0, from: a, a, n }) }
  const START = 1.5, NEXT = 0.42, RISE = 1.9
  const opened = START + NEXT * (letters.length - 1) + RISE - 0.1

  const draw = (now: number) => {
    frame = 0
    if (stopped || resting) return
    frame = requestAnimationFrame(draw)
    const quiet = still()
    if ((now - last < 30 && !quiet) || (quiet && !moved && !again)) return
    const dt = Math.min(0.1, (now - last) / 1000 || 0.03)
    last = now
    if (quiet) {
      clock = Math.max(clock, 60)
      built.forEach((_, i) => { if (!planned[i]) built[i] = 1 })
      jobs.length = waves.length = 0
      cheer = 0
    } else {
      clock += dt
      slow = slow * 0.95 + (now - (before || now)) * 0.05
    }
    const t = clock
    const busy = t < opened + 1.6 || waves.length > 0 || jobs.length > 0 || moved
    // The letters rise one after the other.
    if (!ready) {
      if (!quiet) built.forEach((_, i) => { if (!planned[i]) built[i] = clamp((t - START - i * NEXT) / RISE) })
      if (quiet || t > opened) { ready = true; options.onReady?.() }
    }
    for (let i = jobs.length - 1; i >= 0; i--) {
      const j = jobs[i]
      j.t += dt
      built[j.n] = j.fresh ? clamp(j.t / 2.4) : j.t < 0.55 ? 1 - ease(j.t / 0.55) : clamp((j.t - 0.7) / RISE)
      if (!j.sent && j.t > (j.fresh ? 0.1 : 0.55)) { j.sent = true; wave(j.n, j.fresh ? 9 : 5) }
      if (j.t > 2.7) { built[j.n] = 1; jobs.splice(i, 1) }
    }
    for (let i = waves.length - 1; i >= 0; i--) { const w = waves[i]; w.r += dt * 92; w.a = w.from * clamp(1 - w.r / 270); if (w.r > 270) waves.splice(i, 1) }
    if (busy) raise(quiet ? 60 : t)
    moved = again = false

    // People look at it from straight above, as at a plan, and then come down. From above it is deeper, so they start further away.
    const down = ease((t - 1.1) / 3.6)
    cheer = Math.max(0, cheer - dt / 7)
    const bow = cheer > 0 ? Math.sin(Math.PI * ease(1 - cheer)) : 0
    const pitch = mix(1.565, PITCH, down) - 0.2 * bow + (quiet ? 0 : 0.012 * Math.sin(t * 0.31))
    const yaw = (quiet ? 0 : 0.055 * Math.sin(t * 0.23) * down) + 0.2 * bow + (pointer && !quiet ? pointer.x * 0.05 * down : 0)
    const cam = camera(pitch, yaw, dist * mix(1.36, 1, down))

    // The lamp hangs over the pointer, or finds its own way.
    const p = plot!
    let goal = { x: GX / 2 + 120 * Math.sin(t * 0.33 + 3.6), z: (p.z0 + p.z1) / 2 + 34 * Math.sin(t * 0.5) - 8 }
    if (quiet) goal = { x: GX * 0.36, z: p.z0 + 8 }
    else if (pointer) {
      const d = cam.fwd.map((f, i) => f + (cam.right[i] * pointer!.x * WIDE * box.w) / box.h + cam.up[i] * (pointer!.y + shift) * WIDE)
      if (d[1] < -0.05) { const k = (8 - cam.eye[1]) / d[1]; goal = { x: clamp(cam.eye[0] + d[0] * k, 0, GX), z: clamp(cam.eye[2] + d[2] * k, 0, GZ) } }
    }
    const pull = quiet ? 1 : 1 - Math.exp(-dt * (pointer ? 9 : 1.6))
    lamp.x += (goal.x - lamp.x) * pull
    lamp.z += (goal.z - lamp.z) * pull

    const flick = t < 0.9 ? 0 : t < 1.5 ? (Math.floor(t * 17) % 3 ? 0.9 : 0.15) : 1
    const front = waves.at(-1)
    const [w, h] = [canvas.width, canvas.height]
    gl.uniform2f(at("R"), w, h)
    gl.uniform3fv(at("eye"), cam.eye)
    gl.uniform3fv(at("fwd"), cam.fwd)
    gl.uniform3fv(at("right"), cam.right)
    gl.uniform3fv(at("up"), cam.up)
    gl.uniform1f(at("tanf"), WIDE)
    gl.uniform1f(at("quay"), p.quay)
    gl.uniform1f(at("shift"), shift)
    gl.uniform1f(at("time"), quiet ? 0 : t)
    gl.uniform3f(at("lamp"), lamp.x, 33, lamp.z)
    gl.uniform1f(at("reach"), (rows === 1 ? 46 : 38) * (1 + 2.2 * bow))
    gl.uniform1f(at("power"), flick * 1.5)
    gl.uniform1f(at("moon"), 0.46 * ease((t - 1.2) / 2))
    gl.uniform1f(at("lights"), clamp((t - 3) / 2) * (1 + 1.2 * bow))
    gl.uniform1f(at("pulse"), quiet ? 1 : Math.floor((0.5 + 0.5 * Math.sin(t * 3.2)) * 4) / 4)
    gl.uniform4f(at("ring"), front?.x ?? 0, front?.z ?? 0, front?.r ?? 0, front?.n ?? 0)
    gl.uniform1f(at("ringA"), front ? clamp(1.1 - front.r / 270) : 0)
    gl.uniform3f(at("iris"), iris.x * w, (1 - iris.y) * h, iris.by > 0 ? Math.hypot(w, h) * 1.25 * (1 - iris.by) ** 1.6 : -1)
    gl.drawArrays(gl.TRIANGLES, 0, 3)

    // The page learns where each letter is.
    options.onPlace?.(p.boxes.map((b, n) => {
      const high = built[n] > 0.5 ? 12 : 0
      const points = ([[b.x0, high, b.z0], [b.x1, high, b.z0], [b.x0, 0, b.z1], [b.x1, 0, b.z1]] as V3[]).map((k) => { const [x, y] = project(cam, k); return [((x + 1) / 2) * box.w, ((1 - (y - shift)) / 2) * box.h] })
      const [xs, ys] = [points.map((k) => k[0]), points.map((k) => k[1])]
      return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) }
    }))
    // A slow machine gets larger dots.
    if (slow > 70 && dot < 6 && t > 2) { dot++; slow = 0; settle() }
    before = now
  }
  const go = () => { if (!stopped && !resting && !frame && plot) { before = 0; frame = requestAnimationFrame(draw) } }

  const seen = new ResizeObserver(() => { if (plot) { settle(); go() } })
  const wait = document.fonts?.load ? Promise.race([document.fonts.load(`900 100px ${font}`, letters.map((l) => l.letter).join("")), new Promise((r) => setTimeout(r, 2500))]) : Promise.resolve()
  void wait.catch(() => {}).then(() => { if (stopped) return; settle(); seen.observe(holder); go() })

  return {
    point: (p) => { pointer = p },
    rebuild: (n) => { if (built[n] < 1 || still() || jobs.some((j) => j.n === n)) return; jobs.push({ n, t: 0, fresh: false }) },
    build: (n) => { if (!planned[n]) return; planned[n] = false; moved = true; if (ready) { jobs.push({ n, t: 0, fresh: true }); cheer = 1 } go() },
    close: (by, x, y) => { Object.assign(iris, { by, x, y }); again = true },
    inset: (next) => { if (next.top === inset.top && next.bottom === inset.bottom) return; inset = next; if (plot) { settle(); go() } },
    rest: (r) => { resting = r; if (!r) { moved = true; go() } },
    stop: () => { stopped = true; cancelAnimationFrame(frame); seen.disconnect(); gl.getExtension("WEBGL_lose_context")?.loseContext() },
  }
}
