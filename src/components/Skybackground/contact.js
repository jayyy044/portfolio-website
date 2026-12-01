// CONTACT: the page's end. Past the last photograph (photos.js, in the face-on view sweep.js holds) the camera falls on
// into the hole and comes out somewhere else: the same stars from another place (lensing.js SKY_VIEW turned), the hole
// gone, and the contact links (src/contact.json) type in, in the middle of the screen. Two ways through, for now
// (VARIANT, the preview switch below):
// a, a wormhole: the shadow grows past the screen's edges as we fall in, the disk and the lensed sky rushing outward; a
//    beat of nothing; then out of a white hole: its light pours out from a point in the middle, uncovering the new sky
// b, through a spinning hole's ring: falling in, the light round the shadow blueshifts and crowds into a bright ring as
//    everything behind goes dark; we fall through it, its nested images (each further in, twisted further round by the
//    spin) streaming past as a tunnel, and out of the last into the new sky
// Reduced motion: the screen fades to black and back up on the new sky; the links fade in.
// A pure function of the scroll (sweep.js hole(), over()): scrolling back undoes it. All of it is glyphs, on the hole's
// own letter grid (ascii.js), with a glow as its letters have
import { SKY_VIEW } from './lensing'
import { POOLS } from './blackhole'
import { hash } from './name'
import { line } from './photos'
import LINKS from '../../contact.json'

// ponytail: preview switch, delete once one is picked (keep that one's branches, drop the other's, LAND and land()).
// /contact-a and /contact-b each show theirs, landing the page just before it; any other path gets a
const LOOK = location.pathname.replace(/\/+$/, '').split('/').pop()
const VARIANT = LOOK === 'contact-b' ? 'b' : 'a'
const LAND = 0.15 // the preview lands this many screens of scroll before the way through

// ---------- a: the wormhole, in screens of scroll after the photographs ----------
const A_FALL = 0.5 // the shadow grows past the screen's edges over this, ever faster (we fall in), the disk and the lensed sky rushing outward
const A_DARK = 0.14 // then nothing at all, for this
const A_POUR = 0.65 // then the white hole's light pours out from a point in the middle and on past the screen's corners over this, uncovering the new sky
const A_FLARE = 0.15 // first a point of light flares up in the middle over this much of A_POUR, then its light pours out
const A_CORE_OUT = 0.5 // the point has gone out by this much of A_POUR
const A_CORE = 2.2 // the point's size, in letters (the hole's cells)
const A_FRONT = 1.3 // the light's leading edge: its half width, in letters (it thickens to twice that as it goes out)
const A_TRAIL = 0.3 // behind it the light trails off over this much of the way it has come (higher = a longer pour)
const A_RAYS = 140 // in this many rays (more = finer),
const A_DASH = 5 // each broken into dashes this many letters apart, streaming out with it
const A_SPIKE = 8 // the point's four spikes: how far they reach, in letters
const A_FRONT_RGB = [255, 250, 242], A_TRAIL_RGB = [175, 205, 255], A_FAR_RGB = [125, 115, 235] // white hot at its edge, blue-white behind, violet furthest back
// ---------- b: through the ring ----------
const B_CROWD = 0.5 // falling in, the light round the shadow crowds into a bright ring over this, everything behind going dark
const B_GROW = 0.15 // the shadow grows this much as it does
const B_DARK_AT = 0.6 // from this much of the way on, everything but the ring goes dark (all its light in it by the end),
const B_BOOST = 1.5 // the ring this many times as bright by then (back down as the tunnel's rings come up)
const B_TINT = 0.8 // the disk's light turning blue as it does (0: not at all, 1: all the way)
const B_TINT_RGB = [90, 140, 255] // (to this hue)
const B_RING_W = [0.6, 2] // the ring's half width, in letters, from as it starts to brighten to as it crowds full
const B_RIB = 1.1 // the rings in the tunnel: their half width, in letters, as wide across as the first (wider nearer, narrower further in)
const B_STREAKS = 90 // the light falling in with us, in this many streaks round the screen, toward the ring
const B_TUNNEL = 0.85 // then through the ring and its nested images, out of the last, over this
const B_RINGS = 18 // rings to fall through, the first the one crowded, the last the way out
const B_GAP = 0.32 // how far apart they are, in depth (the first is 1 away): lower = closer together, a faster tunnel
const B_FOG = 0.55 // a ring fades as it goes further in, from this many of the first one's radii across (higher = a shorter-looking tunnel)
const B_TWIST = 1.4 // the spin twists each one this far round (radians) for each step further in: its bright arcs run in spirals
const B_ARCS = 3 // bright arcs round each ring
const B_WALL = 0.2 // how bright the spirals are between the rings (0: none)
const B_IN = 0.12 // the rings further in, and the way out at the end of them, come up over this much of B_TUNNEL
const B_RING_RGB = [195, 218, 255], B_DEEP_RGB = [115, 105, 250], B_EXIT_RGB = [255, 250, 242] // a near ring, a far one, the way out
// ---------- both ----------
const COVER = 1.12 // the light has gone past the screen once it is this many times as far out as its furthest corner
const NEW_YAW = 2.4, NEW_PITCH = -0.35 // the other side: the sky turned this far round and up (radians)
const NEW_ZOOM = 1.8 // and seen this much closer up (1: as the hole's lensing has it, a very wide view; higher = narrower, calmer)
const TINY = 0.5 // px: the hole's radius there, far off the screen (nothing of it to see)
const GLOW = 0.6, GLOW_BLUR = 2 // the light's bloom: how strong, and how far (blur px on a quarter-size copy)
const FADE = 0.3 // reduced motion: the screen fades to black over this, and back up over this
// ---------- the links ----------
const TEXT_LEAD = 0.04 // they start typing in this many screens of scroll after the way through
const TYPE_IN = 0.18 // each line types in over this,
const STAGGER = 0.05 // one after another, this far apart,
const RISE = 8 // px, lifting this far as each comes in
const END_HOLD = 0.3 // then this much scroll with all of it in: the page's end
const TEXT_FS = [0.016, 11, 15] // their size: this much of the screen's shorter side, but between these px (smaller if the widest line wouldn't fit)
const FIT = 0.88 // the widest line fits this much of the screen's width
const TITLE = 1.3 // the heading this much bigger
const TRACK = 0.2, TITLE_TRACK = 0.45 // letter spacing, in font sizes
const TITLE_GAP = 3.2 // from the heading to the first link, in font sizes
const ROW = 2.4 // from one link to the next, in font sizes (each link's box is this tall)
const COL_GAP = 3 // characters between a link's name and where it goes
const HEADING = 'SAY HELLO'
const TEXT_BACK = 0.55 // the stars behind them dimmed this much, softly round them (0: not at all)
const TITLE_RGB = [244, 240, 248], LABEL_RGB = [150, 146, 164], LINK_RGB = [150, 200, 255] // (photos.js's caption, details and arrow blue)

const MONO = '"JetBrains Mono", Menlo, Consolas, monospace'
const TAU = Math.PI * 2
const c01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x)
const smooth = (x) => { x = c01(x); return x * x * (3 - 2 * x) }
const lerp = (a, b, k) => a + (b - a) * k
const mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)]

// the links shown: contact.json's, those with a url, each { label, url, text: where it goes, as shown }
const ROWS = LINKS.filter((l) => l.url).map((l) => ({ label: l.label.toUpperCase(), url: l.url, text: l.url.replace(/^mailto:/, '').replace(/^https?:\/\/(www\.)?/, '').replace(/^\/+|\/+$/g, '') }))
const THROUGH = VARIANT === 'a' ? A_FALL + A_DARK + A_POUR : B_CROWD + B_TUNNEL // the way through
const TEXT_AT = THROUGH + TEXT_LEAD
export const ROOM = TEXT_AT + ROWS.length * STAGGER + TYPE_IN + END_HOLD // screens of scroll this section adds (sweep.js)

// how far the screen's furthest corner is from (x, y)
const corner = (K, x, y) => Math.hypot(Math.max(x, K.W - x), Math.max(y, K.H - y))
// b: the ring's radius, crowding (k: 0..1), from the end view's E
const ringR = (E, k) => 1.03 * E.R * (1 + B_GROW * smooth(k))
// b: how bright a ring is at angle a, turned by the spin (turn: radians): B_ARCS bright arcs, unevenly
const arcs = (u) => { const x = 0.5 + 0.5 * Math.sin(B_ARCS * u + 0.8 * Math.sin(2 * u)); return x * x }
const ringTex = (a, turn) => 0.4 + 0.6 * arcs(a + turn)

// The hole, v screens of scroll past the photographs, from where the end view (h: { x, y, R }) has it: a, falling in, its
// shadow grows past the screen's corners; b, it grows by B_GROW; then the other side (away()). Reduced motion: cut there
// halfway, in the dark (over())
export function hole(K, h, v) {
  if (K.reduced) return v < THROUGH / 2 ? h : away(K, h)
  if (VARIANT === 'a') {
    if (v >= A_FALL + A_DARK / 2) return away(K, h)
    const k = c01(v / A_FALL)
    return { ...h, R: h.R * ((COVER * corner(K, h.x, h.y)) / 0.97 / h.R) ** (k * k) }
  }
  if (v >= B_CROWD) return away(K, h)
  return { ...h, R: h.R * (1 + B_GROW * smooth(v / B_CROWD)) }
}
// the other side: the sky turned and closer up (lensing.js SKY_VIEW: grid.js camera() sets it afresh before this), the
// hole tiny and far off the screen (so none of its letters, nor its bending, show)
function away(K, h) {
  SKY_VIEW.yaw += NEW_YAW
  SKY_VIEW.pitch += NEW_PITCH
  SKY_VIEW.hR *= NEW_ZOOM
  return { x: h.x, y: h.y + 10 * (K.W + K.H), R: TINY }
}

// ---------------- glyphs of light ----------------
// a layer the size of the screen to draw them in, and a quarter-size one for their glow; made once per letter grid
let GL = null
function layer(K) {
  const A = K.art
  if (GL?.A === A) return GL
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c }
  const c = cv(A.W * A.dpr, A.H * A.dpr), g = cv(A.W / 4, A.H / 4)
  return (GL = { A, c, x: c.getContext('2d'), g, gx: g.getContext('2d'), buckets: new Map() })
}
// Lights the hole's letter cells within rmax of (cx, cy) and draws them over ctx with their glow: for each, cell(d, dx,
// dy, k) (d: its distance from there, px; k: its index in the grid) sets O.b (how bright, 0..), O.ch (its glyph) and
// O.rgb. Drawn 'lighter', so what is under them shows through their dark
const O = { b: 0, ch: '', rgb: null }
function glyphs(ctx, K, cx, cy, rmax, cell) {
  const L = layer(K), A = L.A, { G, cols, rows, CW, CH, dpr } = A, x = L.x
  x.setTransform(1, 0, 0, 1, 0, 0)
  x.clearRect(0, 0, L.c.width, L.c.height)
  const i0 = Math.max(0, Math.floor((cx - rmax) / CW)), i1 = Math.min(cols - 1, Math.ceil((cx + rmax) / CW)), j0 = Math.max(0, Math.floor((cy - rmax) / CH)), j1 = Math.min(rows - 1, Math.ceil((cy + rmax) / CH))
  let n = 0
  for (let j = j0; j <= j1; j++) {
    for (let i = i0; i <= i1; i++) {
      const k = j * cols + i, dx = G.px[k] - cx, dy = G.py[k] - cy, d = Math.hypot(dx, dy)
      if (d > rmax) continue
      O.b = 0
      cell(d, dx, dy, k)
      if (O.b < 0.05 || !O.ch) continue
      const f = Math.min(1.2, O.b), key = `rgb(${Math.min(255, O.rgb[0] * f) & ~3},${Math.min(255, O.rgb[1] * f) & ~3},${Math.min(255, O.rgb[2] * f) & ~3})` // (colours rounded, so few fill styles)
      let b = L.buckets.get(key)
      if (!b) L.buckets.set(key, (b = []))
      b.push(k, O.ch)
      n++
    }
  }
  if (!n) return
  x.setTransform(dpr, 0, 0, dpr, 0, 0)
  x.font = A.font
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  for (const [key, b] of L.buckets) {
    if (!b.length) continue
    x.fillStyle = key
    for (let q = 0; q < b.length; q += 2) x.fillText(b[q + 1], G.px[b[q]], G.py[b[q]])
    b.length = 0
  }
  L.gx.clearRect(0, 0, L.g.width, L.g.height)
  L.gx.filter = `blur(${GLOW_BLUR}px)`
  L.gx.drawImage(L.c, 0, 0, L.g.width, L.g.height)
  L.gx.filter = 'none'
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.globalCompositeOperation = 'lighter'
  ctx.drawImage(L.c, 0, 0)
  ctx.globalAlpha = GLOW
  ctx.drawImage(L.g, 0, 0, L.c.width, L.c.height)
  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'source-over'
}
// a line of letters along (dx, dy) on screen: - / | \ (blackhole.js's ring letters)
const along = (dx, dy) => { const s = (((Math.atan2(-dy, dx) * 180) / Math.PI) % 180 + 180) % 180; return s < 22.5 || s >= 157.5 ? '-' : s < 67.5 ? '/' : s < 112.5 ? '|' : '\\' }
// a letter of the hole's for brightness b (its pools, dark to bright), varied cell by cell (seed s)
const dense = (b, k, s) => { const p = POOLS[Math.min(3, Math.max(0, Math.floor(b * 3.6)))]; return p[Math.floor(hash(k, s) * p.length)] }

// black over the screen (alpha a) from r0 out round (cx, cy): none inside r0, all of a by r1 (r1 <= 0: everywhere)
function veil(ctx, K, cx, cy, r0, r1, a) {
  if (a <= 0.002) return
  const d = K.dpr
  ctx.setTransform(d, 0, 0, d, 0, 0)
  if (r1 <= 0) ctx.fillStyle = `rgba(0,0,0,${a.toFixed(3)})`
  else {
    const g = (ctx.fillStyle = ctx.createRadialGradient(cx, cy, Math.max(0, Math.min(r0, r1 - 1)), cx, cy, r1))
    g.addColorStop(0, 'rgba(0,0,0,0)')
    g.addColorStop(1, `rgba(0,0,0,${a.toFixed(3)})`)
  }
  ctx.fillRect(0, 0, K.W, K.H)
}

// ---------------- a: the white hole's light ----------------
// q of the way through A_POUR (< 0: still dark), round the end view's middle (E)
function pour(ctx, K, E, q) {
  const cw = K.art.CW, far = COVER * corner(K, E.x, E.y) + 4 * A_FRONT * cw, r = far * (1 - (1 - c01((q - A_FLARE) / (1 - A_FLARE))) ** 2.2) // (fast out of the point, slowing)
  veil(ctx, K, E.x, E.y, r - 3 * A_FRONT * cw, r, 1) // (the new sky, only where the light has been)
  if (q <= 0 || q >= 1) return
  const core = smooth(q / A_FLARE) * (1 - smooth((q - A_FLARE) / (A_CORE_OUT - A_FLARE))), cr = A_CORE * cw, fw = A_FRONT * cw * (1 + r / far), tl = A_TRAIL * r + cw
  const fade = smooth(r / (2 * fw)) * (1 - smooth((q - 0.6) / 0.4)) // (none till it leaves the point; it thins out as it reaches the corners)
  const ch = K.art.CH, sl = A_SPIKE * cw
  glyphs(ctx, K, E.x, E.y, r + 3 * fw, (d, dx, dy, k) => {
    const f = Math.exp(-(((d - r) / fw) ** 2)), dot = Math.exp(-((d / cr) ** 2))
    const hs = Math.exp(-((dy / (0.6 * ch)) ** 2) - Math.abs(dx) / sl), vs = Math.exp(-((dx / (0.6 * cw)) ** 2) - Math.abs(dy) / sl) // (its spikes)
    const bin = ((Math.atan2(dy, dx) / TAU + 0.5) * A_RAYS) % A_RAYS, ray = (0.15 + 0.85 * hash(Math.floor(bin), 3) ** 2) * Math.exp(-((((bin % 1) - 0.5) / 0.3) ** 2))
    const back = d < r ? Math.exp(-(r - d) / tl) * ray * (0.3 + 0.7 * (0.5 + 0.5 * Math.cos((TAU * (r - d)) / (A_DASH * cw)))) : 0
    const bf = 1.1 * f * fade, bt = 0.9 * back * fade, bc = 1.6 * core * Math.max(dot, 0.8 * hs, 0.8 * vs)
    O.b = Math.max(bf, bt, bc)
    if (bc >= bf && bc >= bt) { // (the point)
      O.ch = dot >= 0.8 * Math.max(hs, vs) ? dense(bc, k, 7) : hs > vs ? '-' : '|'
      O.rgb = mix(A_TRAIL_RGB, A_FRONT_RGB, smooth(bc / 0.7))
    } else if (bt > bf) { // (a ray, streaming out)
      O.ch = along(dx, dy)
      O.rgb = mix(A_TRAIL_RGB, A_FAR_RGB, smooth((r - d) / (2 * tl)))
    } else { // (its leading edge: round it, white hot where brightest)
      O.ch = bf > 0.85 ? dense(bf, k + Math.floor(r / cw) * 7919, 11) : along(-dy, dx)
      O.rgb = mix(A_TRAIL_RGB, A_FRONT_RGB, smooth(bf / 0.8))
    }
  })
}

// ---------------- b: the ring, and the tunnel ----------------
// crowding, q of the way through B_CROWD: the disk's light turning blue (over the hole's letters), the dark closing in
// from the screen's edges, the light falling in with us in streaks, and the ring brightening at the shadow's edge
function crowd(ctx, K, E, q) {
  const cw = K.art.CW, R = ringR(E, q), far = COVER * corner(K, E.x, E.y), m = smooth(q)
  if (m > 0.002) { // (blueshift: the letters' hue and saturation, their own brightness)
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.globalCompositeOperation = 'color'
    ctx.fillStyle = `rgba(${B_TINT_RGB},${(B_TINT * m).toFixed(3)})`
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height)
    ctx.globalCompositeOperation = 'source-over'
  }
  const fw = cw * lerp(B_RING_W[0], B_RING_W[1], m), edge = lerp(far, R + 2 * fw, m)
  veil(ctx, K, E.x, E.y, edge - lerp(far, 6 * fw, m) * 0.6, edge, m)
  const dark = smooth((q - B_DARK_AT) / (1 - B_DARK_AT)), lit = smooth(q / 0.6) * lerp(1, B_BOOST, dark), rgb = mix([255, 172, 78], B_RING_RGB, smooth(q / 0.7)) // (from the hole's amber)
  veil(ctx, K, E.x, E.y, 0, 0, dark)
  glyphs(ctx, K, E.x, E.y, far, (d, dx, dy, k) => {
    const a = Math.atan2(dy, dx), f = Math.exp(-(((d - R) / fw) ** 4)) * ringTex(a, B_TWIST * (1 + 0.5 * (1 - m)))
    let s = 0
    if (d > R + fw) { // (a streak, falling in: in its own lane, its head nearer the ring the further it's come)
      const bin = ((a / TAU + 0.5) * B_STREAKS) % B_STREAKS, n = Math.floor(bin), head = lerp(far, R, (hash(n, 5) + 1.6 * q) % 1), len = 0.18 * (head - R) + 2 * cw
      if (d > head && d < head + len) s = (1 - (d - head) / len) * Math.exp(-((((bin % 1) - 0.5) / 0.22) ** 2)) * (0.4 + 0.6 * hash(n, 6)) * smooth(q / 0.2) * (1 - smooth((q - 0.75) / 0.25))
    }
    const br = 1.15 * f * lit
    O.b = Math.max(br, 0.7 * s)
    O.ch = br >= 0.7 * s ? (br > 0.8 ? dense(br, k, 17) : along(-dy, dx)) : along(dx, dy)
    O.rgb = br >= 0.7 * s ? mix(rgb, B_EXIT_RGB, smooth((br - 0.7) / 0.5)) : B_RING_RGB
  })
}
// through the tunnel, q of the way through B_TUNNEL: all dark but the rings, each Rr / its depth across (Rr: the ring
// crowded; the first 1 deep as it starts, the rest B_GAP apart behind it), fading as they go further in, and the spirals
// their arcs make between them; the way out, the last, letting the new sky through
function tunnel(ctx, K, E, q) {
  const cw = K.art.CW, Rr = ringR(E, 1), far = COVER * corner(K, E.x, E.y), last = B_RINGS - 1, zEnd = 1 + last * B_GAP
  const at = (zEnd - Rr / far) * smooth(q), inner = smooth(q / B_IN) // (at: how far in, the last ring past the corners at the end)
  const zOf = (i) => 1 + i * B_GAP - at, rOut = Rr / zOf(last), first = Math.max(0, Math.ceil((at - 1) / B_GAP - 1e-9)), rIn = zOf(first) > 0 ? Rr / zOf(first) : Infinity
  veil(ctx, K, E.x, E.y, rOut - 2 * cw, rOut, 1)
  veil(ctx, K, E.x, E.y, 0, 0, 1 - inner)
  const ring = (i, d) => { // (ring i's light at d, px from the middle)
    const z = zOf(i), r = Rr / z
    if (z <= 0 || r > far * 1.3) return 0
    const w = cw * Math.max(0.5, (i ? B_RIB : lerp(B_RING_W[1], B_RIB, inner)) * Math.sqrt(r / Rr))
    return Math.exp(-(((d - r) / w) ** 4)) * smooth(r / (B_FOG * Rr)) * (i ? inner : lerp(B_BOOST, 1, inner))
  }
  glyphs(ctx, K, E.x, E.y, Math.min(far, rIn + 2 * cw * B_RING_W[1] * Math.sqrt(rIn / Rr)), (d, dx, dy, k) => {
    const z = Rr / Math.max(d, 1e-3) + at, n = Math.min(last, Math.max(0, Math.round((z - 1) / B_GAP))), a = Math.atan2(dy, dx) // (z: the depth of the wall it shows, from where the tunnel began)
    let b = 0, i = n
    for (const j of [n - 1, n, n + 1]) { if (j < 0 || j > last) continue; const g = ring(j, d); if (g > b) { b = g; i = j } }
    b *= 1.15 * ringTex(a, B_TWIST * zOf(i))
    const w = d < rIn && d > rOut ? B_WALL * inner * arcs(a + B_TWIST * (z - at)) ** 6 * smooth(d / (B_FOG * Rr)) : 0 // (the spirals, on the wall between the first ring and the last)
    O.b = Math.max(b, w)
    if (b >= w) {
      O.ch = b > 0.8 ? dense(b, k, 17) : along(-dy, dx)
      O.rgb = mix(i === last ? B_EXIT_RGB : mix(B_DEEP_RGB, B_RING_RGB, smooth(Rr / zOf(i) / Rr)), B_EXIT_RGB, smooth((b - 0.7) / 0.5))
    } else {
      O.ch = along(dx, dy)
      O.rgb = mix(B_DEEP_RGB, B_RING_RGB, smooth(d / Rr))
    }
  })
}

// ---------------- the links ----------------
// laid out round the middle of the short viewport: the heading's size and letter step, the links' size and step, where
// each line is and how wide the links' block runs
function layout(ctx, K) {
  const n = Math.max(...ROWS.map((r) => r.label.length)) + COL_GAP, cols = Math.max(0, ...ROWS.map((r) => n + r.text.length))
  let fs = Math.max(TEXT_FS[1], Math.min(TEXT_FS[2], TEXT_FS[0] * Math.min(K.W, K.Hs)))
  const step = (q, tr) => { ctx.font = `500 ${q.toFixed(2)}px ${MONO}`; return ctx.measureText('0').width + tr * q }
  const wide = (q) => Math.max(cols * step(q, TRACK), HEADING.length * step(q * TITLE, TITLE_TRACK)) // (as wide as they run)
  fs *= Math.min(1, (FIT * K.W) / wide(fs)) // (smaller on a narrow screen: they scale evenly, so this fits)
  const adv = step(fs, TRACK), tadv = step(fs * TITLE, TITLE_TRACK), h = TITLE_GAP * fs + (ROWS.length - 1) * ROW * fs, y0 = K.Hs / 2 - h / 2
  return { fs, adv, tadv, n, w: wide(fs), h, x0: K.W / 2 - (cols * adv) / 2, y0, rowY: (j) => y0 + TITLE_GAP * fs + j * ROW * fs }
}
// u screens of scroll since they began (reduced: fading in): the heading, then each link, rising and typing in; their
// links over them once typed
function links(ctx, K, u) {
  if (u <= 0) return place(null)
  const L = layout(ctx, K), R = K.reduced, d = K.dpr
  const rise = (j) => smooth((u - j * STAGGER) / (0.6 * TYPE_IN)), typed = (j) => (R ? 1 : c01((u - j * STAGGER) / TYPE_IN))
  const lift = (a) => (R ? 0 : RISE * (1 - a))
  ctx.setTransform(d, 0, 0, d, 0, 0)
  ctx.globalCompositeOperation = 'source-over'
  const back = TEXT_BACK * rise(0), rx = L.w / 2 + 4 * L.fs, ry = L.h / 2 + 3 * L.fs // (the stars dimmed round them, softly)
  if (back > 0.002) {
    ctx.translate(K.W / 2, K.Hs / 2)
    ctx.scale(rx / ry, 1)
    const g = (ctx.fillStyle = ctx.createRadialGradient(0, 0, 0, 0, 0, 1.6 * ry))
    g.addColorStop(0, `rgba(0,0,0,${back.toFixed(3)})`)
    g.addColorStop(0.55, `rgba(0,0,0,${(0.8 * back).toFixed(3)})`)
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillRect(-1.6 * ry, -1.6 * ry, 3.2 * ry, 3.2 * ry)
    ctx.setTransform(d, 0, 0, d, 0, 0)
  }
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `500 ${(L.fs * TITLE).toFixed(2)}px ${MONO}`
  line(ctx, HEADING, K.W / 2, L.y0 + lift(rise(0)), L.tadv, TITLE_RGB, rise(0), typed(0))
  ctx.font = `500 ${L.fs.toFixed(2)}px ${MONO}`
  const boxes = []
  ROWS.forEach((r, i) => {
    const j = i + 1, a = rise(j), k = typed(j), y = L.rowY(i) + lift(a), mid = (col, len) => L.x0 + (col + len / 2) * L.adv
    line(ctx, r.label, mid(0, r.label.length), y, L.adv, LABEL_RGB, a, c01(k / 0.5))
    line(ctx, r.text, mid(L.n, r.text.length), y, L.adv, LINK_RGB, a, c01((k - 0.2) / 0.8))
    boxes.push(k >= 1 && a > 0.5 ? { x0: L.x0 - 0.5 * L.adv, x1: L.x0 + (L.n + r.text.length) * L.adv, y0: L.rowY(i) - (ROW * L.fs) / 2, y1: L.rowY(i) + (ROW * L.fs) / 2 } : null)
  })
  place(boxes)
}

// Over everything, v screens of scroll past the photographs, round the end view E ({ x, y, R }: sweep.js's): the way
// through, then the links
export function over(ctx, K, E, v) {
  if (K.reduced) veil(ctx, K, E.x, E.y, 0, 0, 1 - smooth(Math.abs(v - THROUGH / 2) / FADE))
  else if (VARIANT === 'a') { if (v > A_FALL) pour(ctx, K, E, (v - A_FALL - A_DARK) / A_POUR) }
  else if (v < B_CROWD) crowd(ctx, K, E, v / B_CROWD)
  else if (v < THROUGH) tunnel(ctx, K, E, (v - B_CROWD) / B_TUNNEL)
  links(ctx, K, v - (K.reduced ? THROUGH / 2 + FADE : TEXT_AT))
}
export const hide = () => place(null)

// ---------------- over the canvas ----------------
// D: made once, kept: each link, a real <a> over its line on the canvas (clear but for a ring while it has keyboard
// focus; in the tab order while it shows), and the links as a list for screen readers (there all along, out of the tab order)
let D = null
function dom() {
  if (D || !ROWS.length) return D
  const el = (tag, cls, attrs = {}, text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; for (const k in attrs) e.setAttribute(k, attrs[k]); e.textContent = text; return e }
  const away = (r) => (r.url.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noopener' })
  const root = el('div', 'contact')
  const as = ROWS.map((r) => root.appendChild(el('a', '', { href: r.url, ...away(r) }, `${r.label.toLowerCase()}: ${r.text}`)))
  const list = el('section', 'visually-hidden')
  list.append(el('h2', '', {}, 'Contact'))
  const ul = list.appendChild(el('ul'))
  for (const r of ROWS) ul.appendChild(el('li')).appendChild(el('a', '', { href: r.url, tabindex: '-1', ...away(r) }, `${r.label.toLowerCase()}: ${r.text}`))
  document.body.append(root, list)
  return (D = { as, key: '' })
}
// boxes: each link's box on screen (null: not typed in yet), or null: none showing
function place(boxes) {
  if (!dom()) return
  const key = boxes ? boxes.map((b) => (b ? `${b.x0.toFixed(1)} ${b.y0.toFixed(1)} ${b.x1.toFixed(1)} ${b.y1.toFixed(1)}` : '-')).join('|') : ''
  if (key === D.key) return
  D.key = key
  D.as.forEach((a, i) => {
    const b = boxes?.[i]
    a.style.visibility = b ? 'visible' : 'hidden'
    if (b) Object.assign(a.style, { transform: `translate(${b.x0.toFixed(1)}px, ${b.y0.toFixed(1)}px)`, width: `${(b.x1 - b.x0).toFixed(1)}px`, height: `${(b.y1 - b.y0).toFixed(1)}px` })
  })
}

// (the preview: land just before the way through, once the page is tall enough to)
function land() {
  const H = document.querySelector('.sky')?.clientHeight || innerHeight, room = document.documentElement.scrollHeight - H - 2 // (Skybackground.jsx: its room, in px)
  if (room < (ROOM + LAND + 1) * H) return requestAnimationFrame(land)
  scrollTo(0, room - (ROOM + LAND) * H)
}
if (LOOK === 'contact-a' || LOOK === 'contact-b') requestAnimationFrame(land)
