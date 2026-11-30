// The projects section's pictures and cards (showcase.js). Each project's picture lies straight behind the hole, so the hole
// bends it into an Einstein ring of glyphs, in the picture's own colours, round its shadow, just where the star sky's own
// ring is (glyphs.js ringOf). Scrolling, the picture slides out sideways in the plane behind the hole: the ring breaks
// into a bright arc and, across the hole, a faint counter-image; the arc straightens and grows into a flat picture beside
// the hole as the hole moves to its side of the layout, and the project's card types in beside it; lying flat, its glyphs
// resolve into the real picture, the far side from the hole first (glyphs.js drawReal), and back before it goes. Then it slides back
// behind the hole, into the ring, and the next project's ring takes over; after the last, the ring narrows to nothing.
// Reduced motion: nothing slides; the ring fades out as the flat picture fades in. Wide screens: the hole on the left, the
// picture and its card on the right; tall ones: the hole at the top, the picture in the middle, its card below
import { PROJECTS } from './projects'
import { PIC_ASPECT, layCard, cardHeight, cardDrawn, drawLens, drawReal, drawCards, TYPE, TIPS } from './glyphs'

// ---------- where things go once a picture lies flat: [wide screens, tall ones], blended by showcase.js's tw ----------
const SIDE_X = [0.12, 0.5], SIDE_Y = [0.5, 0.17] // the hole beside it: screen widths, screen heights from the top left
const SIDE_TOP = 2.3 // (but on tall screens never nearer the top than this many of its radii, so its arch stays on screen)
const SIDE_R = [0.28, 0.38] // and its size then, against its resting size (blackhole.js rest())
const SIDE_CELLS = 9 // but its radius at least this many of its letter cells (ascii.js), or its letters go coarse (phones)
const EDGE = 0.02 // and its light, out to its disk's tips (glyphs.js TIPS), at least this many screen widths inside the screen's edges
// the room the picture and its card share: the screen, less these margins (left, top, right, bottom: screen widths,
// heights), kept clear of the hole's light: right of it on wide screens, below it on tall ones. Between, its top left
// corner goes round the light: down past its disk's tip, round an ellipse LIGHT_X by LIGHT_Y of its radii (its light,
// with room to spare: glyphs.js lightGap), then under it, out to the left margin
const MARGIN = [0.05, 0.07, 0.05, 0.07]
const LIGHT_X = 5.6, LIGHT_Y = 1.76
// (from wide screens to tall ones, by the screen's shape: 0 at showcase.js's TALL_FROM, 1 at TALL_AT, evenly, so a window
// resized at a steady pace moves everything at a steady pace: the hole rises over RISE and moves across over ACROSS; the
// room's corner goes down from CORNER[0] to CORNER[1], round the light to CORNER[2], then under it to the end)
const RISE = [0.21, 0.5], ACROSS = [0.55, 1], CORNER = [0.22, 0.46, 0.78]
const PIC_MAX = 0.6 // the picture takes at most this much of the room's height, its card the rest
const PIC_LEAST = [150, 0.2] // but at least this many px wide, or this much of the screen's width if less (small screens give way for it: SQUEEZE_*)
const PIC_MIN = 4 // and, when even that won't fit, this many of the hole's letter rows (ascii.js)
const CARD_COLS = [44, 72] // the card's lines run to at most this many characters: in a room as tall as wide, then in one WIDE_ROOM times wider (so a wide, low room's card takes fewer lines, leaving the picture more height)
const WIDE_ROOM = 1.8
const CARD_MIN = 20 // and never fewer than this many
const GAP = 1.2 // from the picture to its card, in the card's lines
// ---------- small screens: where the picture and its card won't fit, they give way, just as much as they must (create
// finds how much for each screen, from none at all), evenly over its part of that way, [from, to]: each starts at once,
// so the least squeeze gives way a little everywhere, and nothing jumps as a screen starts to need it ----------
const SQUEEZE_HOLE = [0, 0.4], TIGHT_CELLS = 5 // the hole's size down to this many of its letter cells
const SQUEEZE_MARGIN = [0, 0.1], TIGHT_MARGIN = 0.5 // the room's margins (MARGIN) down to this much of theirs
const SQUEEZE_FONT = [0, 1], TIGHT_FONT = 0.7 // the card's text down to this much of its size (glyphs.js fontOf): from 13 px, 12 by 0.26 of the way, 11 by 0.51
const SQUEEZE_PIC = [0.4, 0.6] // the picture's least size (PIC_LEAST) down to PIC_MIN's
const SQUEEZE_PIC_MIN = [0.8, 1] // and that down to nothing
// (fitting: its card, as tall as it could be as drawn (glyphs.js cardHeight's worst), ends FIT_MARGIN of the short
// viewport's height above its bottom, the picture at its least. With less than FIT_EASE of that height to spare, the
// picture at PIC_MIN, the picture eases to leaving room for that card, not just for the one it is likely to be; and all
// the way as it falls FIT_SHORT of that height short, the picture at PIC_LEAST. And however much room there is, the
// picture never grows so big that its card as drawn (glyphs.js cardDrawn) ends within FIT_EDGE of that height of the bottom)
const FIT_MARGIN = 0.02, FIT_EASE = 0.1, FIT_SHORT = 0.05, FIT_EDGE = 0.005
// ---------- the ring ----------
const RING_IN = 0.4 // it fades in over this much of the first's coming in (showcase.js beatAt g)
const RING_SRC = 0.55 // the picture behind the hole: its half width, in Einstein radii (its height from glyphs.js PIC_ASPECT)
// (but less on screens too short or narrow for its ring, so the ring keeps EDGE inside the screen: very wide, low ones)
// ---------- coming out from behind the hole: when each part of it happens, [from, to] as fractions of the way ----------
const MOVE = [0, 1] // the hole moves to its side (from the start, so the arc has room on the screen), and the picture slides out
// with it, in the plane behind it, straight toward its place beside it, in the same one ease: on screen, straight from where
// the hole set out to where the picture will lie, never doubling back; early on its ring breaks into an arc on that side,
// with a faint counter-image across the hole
const GROW = [0.2, 1] // growing to its size there (from early on, so the arc is thick enough to see past the hole's light)
const FLAT = [0.6, 1] // as the bending lets go, so it lies flat
const GLYPHS_OUT = 0.85 // resolving into the real picture (showcase.js beatAt u), its glyphs go from this much of the way on, so none peek round its edges once it has
const CARD_LEAD = 0.05 // a card is drawn from this many screens of scroll before its first letter types (its first letter's scramble: glyphs.js SCRAMBLE)

const smooth = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x) }
const ease = (k, [a, b]) => smooth((k - a) / (b - a))
const lerp = (a, b, k) => a + (b - a) * k

// the screen's shape, 0 (wide) to 1 (tall), evenly: showcase.js's tw before it is smoothed (smootherstep, undone)
const shapeOf = (tw) => { let a = 0, b = 1; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (m * m * m * (m * (6 * m - 15) + 10) < tw) a = m; else b = m } return (a + b) / 2 }
const span = (s, [a, b]) => Math.max(0, Math.min(1, (s - a) / (b - a)))
// the angle round the light's ellipse (LIGHT_X by LIGHT_Y) u of the way round it by length, so a room's corner goes round
// it evenly (evenly across, it drops infinitely fast as it starts; evenly by angle, it sweeps across 1.6 times as fast at the end)
const ARC = [0]
for (let i = 1; i <= 64; i++) { const t = ((i - 0.5) / 64) * (Math.PI / 2); ARC[i] = ARC[i - 1] + Math.hypot(LIGHT_X * Math.sin(t), LIGHT_Y * Math.cos(t)) }
const angleAt = (u) => { const L = u * ARC[64]; let i = 1; while (i < 64 && ARC[i] < L) i++; return ((i - 1 + (L - ARC[i - 1]) / (ARC[i] - ARC[i - 1])) / 64) * (Math.PI / 2) }

// the layout for K (showcase.js create), z of the way squeezed (SQUEEZE_*), the picture w of the way to leaving room for
// its card at worst (FIT_*). fit: the px its card has to spare at worst, the picture at its least; margin: that or the px
// the room is wider than its card's least, whichever is less (< 0: they won't fit); spare: fit, the picture at PIC_MIN
function lay(K, z, w) {
  const { W, H, Hs, B, tw, art } = K, s = shapeOf(tw), by = (v, k) => lerp(v[0], v[1], k)
  const R = Math.min(lerp(Math.max(by(SIDE_R, tw) * B.R, SIDE_CELLS * art.CW), TIGHT_CELLS * art.CW, span(z, SQUEEZE_HOLE)), ((0.5 - EDGE) * W) / TIPS)
  const sideX = (k) => Math.max(by(SIDE_X, k) * W, EDGE * W + TIPS * R) // (k of the way across)
  const side = { x: sideX(span(s, ACROSS)), y: lerp(SIDE_Y[0] * H, Math.max(SIDE_Y[1] * H, SIDE_TOP * R), span(s, RISE)), R }
  const [ml, mt, mr, mb] = MARGIN.map((m) => m * lerp(1, TIGHT_MARGIN, span(z, SQUEEZE_MARGIN))), x1 = (1 - mr) * W, y1 = (1 - mb) * Hs, yf = (1 - FIT_MARGIN) * Hs // (its bottom inside the short viewport: a phone's toolbar showing)
  // (round: evenly along the ellipse, angleAt; under: from where the hole was as it came round, as the hole moves on across)
  const ax = LIGHT_X * R, ay = LIGHT_Y * R, down = span(s, CORNER.slice(0, 2)), round = span(s, CORNER.slice(1, 3)), under = span(s, [CORNER[2], 1]), th = angleAt(round)
  const x0 = round < 1 ? side.x + ax * Math.cos(th) : lerp(sideX(span(CORNER[2], ACROSS)), ml * W, under), y0 = down < 1 ? lerp(mt * H, side.y, down) : side.y + ay * Math.sin(th)
  // (the picture sized from how tall its card is about to be, not how tall it is: so it never jumps as the card's text reflows)
  const fs = K.fs * lerp(1, TIGHT_FONT, span(z, SQUEEZE_FONT)), cmin = CARD_MIN * 0.6 * fs, bw = x1 - x0, bh = y1 - y0
  const colW = Math.max(cmin, Math.min(bw, lerp(CARD_COLS[0], CARD_COLS[1], smooth((bw / Math.max(1, bh) - 1) / (WIDE_ROOM - 1))) * 0.6 * fs))
  const card = (worst) => Math.max(...PROJECTS.map((p) => cardHeight(p, colW, fs, worst))), ch = card(), room = yf - y0 - card(true) // (room: for the picture over its card at worst)
  const edge = (1 - FIT_EDGE) * Hs - y0 - Math.max(...PROJECTS.map((p) => cardDrawn(p, colW, fs))) // (edge: for it over its card as drawn)
  const rows = PIC_MIN * art.CH, least = lerp(Math.max(rows, Math.min(PIC_LEAST[0], PIC_LEAST[1] * W) / PIC_ASPECT), rows, span(z, SQUEEZE_PIC))
  const gap = GAP * 1.5 * fs, pmin = lerp(least, 0, span(z, SQUEEZE_PIC_MIN)), most = bh - ch - gap
  const ph = Math.max(pmin, Math.min(PIC_MAX * bh, most - w * Math.max(0, most - room + gap), bw / PIC_ASPECT, edge - gap)), pw = ph * PIC_ASPECT // (as big as fits, its card under it)
  const mid = (bh - ph - gap - ch) / 2, left = x0 + (bw - Math.max(pw, colW)) / 2, top = y0 + Math.max(0, Math.min(edge - ph - gap, mid - w * Math.max(0, mid - (room - ph - gap))))
  const fit = room - pmin - gap
  return { side, fs, colW, pic: { x: left, y: top, w: pw, h: ph }, card: { x: left, y: top + ph + gap }, fit, margin: Math.min(bw - cmin, fit), spare: room - rows - gap, roomBox: [x0, y0, x1, y1] } // (PREVIEW: roomBox, for sweep.js)
}
function create(K) {
  const L0 = lay(K, 0, 0), w = lerp(smooth(1 - L0.spare / (FIT_EASE * K.Hs)), 1, smooth(-L0.fit / (FIT_SHORT * K.Hs)))
  let lo = 0, hi = L0.margin < 0 ? 1 : 0 // (squeezed as little as fits: everything in lay() gives way as z grows, so halving the way finds it)
  if (hi) for (let n = 0; n < 30; n++) { const z = (lo + hi) / 2; if (lay(K, z, w).margin < 0) lo = z; else hi = z }
  const L = lay(K, hi, w)
  const cards = PROJECTS.map((p) => layCard(p, L.colW, Math.round(L.fs), K.text.tx))
  return { K, side: L.side, cards, pic: L.pic, card: L.card, roomBox: L.roomBox, colW: L.colW, fs: L.fs } // (PREVIEW: roomBox (the room's x0, y0, x1, y1), colW, fs: for sweep.js)
}

// the hole, b (showcase.js beatAt) of the way: from where the experience section left it (h0) to its side
function hole(V, b, h0) {
  const m = ease(b.k, MOVE), s = V.side
  return { x: lerp(h0.x, s.x, m), y: lerp(h0.y, s.y, m), R: h0.R * (s.R / h0.R) ** m }
}

// the picture behind the hole h, k of the way out from behind it, g of its size there: its middle (from the hole's
// centre), its half size and the bending (glyphs.js drawLens)
export function behind(V, h, k, g) { // (PREVIEW: exported for sweep.js)
  // (tE: its Einstein radius, but no further out than keeps its ring inside the screen, as on very wide, short screens, W/H past ~4)
  const { K } = V, tE = Math.min(K.ring * h.R, Math.max(1.1 * h.R, (Math.min(h.cx, K.W - h.cx, h.cy, K.H - h.cy) - EDGE * K.W) / 1.05)), P = V.pic, gr = ease(k, GROW), m = ease(k, MOVE) // (m: as far as the hole has moved, hole())
  // (a source edge β Einstein radii out shows (β + √(β² + 4)) / 2 out, so β ≤ r − 1/r keeps the ring within r of the hole)
  const fit = (d) => { const r = Math.max(1.05, d / tE); return r - 1 / r }
  const b0 = Math.min(RING_SRC, PIC_ASPECT * fit(Math.min(h.cy, K.H - h.cy) - EDGE * K.W), fit(Math.min(h.cx, K.W - h.cx) - EDGE * K.W)) * tE * g
  return { x: m * (P.x + P.w / 2 - V.side.x), y: m * (P.y + P.h / 2 - V.side.y), bx: lerp(b0, P.w / 2, gr), by: lerp(b0 / PIC_ASPECT, P.h / 2, gr), tE: tE * (1 - ease(k, FLAT)) }
}

function under(ctx, V, h, b) {
  const { K } = V, pics = K.pics, a = smooth(b.g / RING_IN), P = V.pic
  // the ring (the picture before mixed in as it hands over), coming out from behind the hole; reduced motion: it stays a
  // ring, fading as the flat picture fades in where it rests
  const at = behind(V, h, K.reduced ? 0 : b.k, b.g), ring = K.reduced ? a * (1 - b.k) : a, out = 1 - ease(b.u, [GLYPHS_OUT, 1])
  const srcs = [{ pic: pics[b.j], ...at, a: ring * (1 - b.x) }, { pic: pics[b.i], ...at, a: ring * b.x * (K.reduced ? 1 : out) }]
  if (K.reduced) srcs.push({ pic: pics[b.i], x: P.x + P.w / 2 - h.cx, y: P.y + P.h / 2 - h.cy, bx: P.w / 2, by: P.h / 2, tE: 0, a: a * b.k * out })
  drawLens(ctx, K.lens, h, srcs)
  // the real picture, just where its glyphs lie flat (b.u > 0 only once they do)
  if (b.u > 0) drawReal(ctx, K.lens, h, pics[b.i], K.reduced ? P : { x: h.cx + at.x - at.bx, y: h.cy + at.y - at.by, w: 2 * at.bx, h: 2 * at.by }, b.u, K.reduced)
}

function over(ctx, V, h, b) {
  const { K } = V, C = V.cards[b.i], { x, y } = V.card
  if (b.a > 0.002 && b.t > -CARD_LEAD) drawCards(ctx, K.text, [{ C, x, y, t: b.t, a: b.a }], h, K.reduced)
  const typed = b.a > 0.99 && b.t > TYPE
  return { i: b.i, links: typed ? C.links.map((l) => ({ x0: x + l.x0, y0: y + l.y0, x1: x + l.x1, y1: y + l.y1 })) : null }
}

export default { create, hole, under, over }
