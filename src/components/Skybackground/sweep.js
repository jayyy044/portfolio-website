// The projects section's choreography (showcase.js hands it the screen and the hole): its timeline, where the hole goes
// and how each picture and card moves. Each project lies where ring.js lays it out (create(): the hole's place and size,
// the picture, its card), or in that mirrored: the hole's place reflected through the screen's middle, and the room the
// picture and card share reflected with it (laid out in it as in ring.js's own: the picture still over its card).
// The hole goes alone to ring.js's place; then it crosses to the reflected place, project 1's ring forming behind it as
// it sets off, and project 1 comes out from behind it (ring.js behind()) into the reflected room, trailing after the
// hole as it does: its side nearest the hole lags, so it is drawn out back from the hole to where it lies, and bent as
// much as that side, till the hole is across and it lies flat; its card types in. There the one before (if any)
// narrows into the shadow, and the next one's ring forms behind the hole; crossing back, the hole leaves that one in
// ring.js's room and bends the one before back into its ring. So on, odd projects in the reflected room, even ones in
// ring.js's. After the last it goes back for that one too; then, alone, it comes to the middle of the screen, as big as
// its light fits there, and the camera dives at it: it grows till its shadow nearly fills the screen as its disk tips up
// from edge-on to face-on, the sky turning with the camera, and the page holds there: the photographs, inside its
// shadow (photos.js), then the way on through it to the page's end, the contact links (contact.js).
// Wide screens: left and right; tall ones: top and bottom. Reduced motion: the hole stays on ring.js's place and each
// project fades from its ring into ring.js's room; on the way out the screen fades to black and back up on the end view.
// A pure function of the scroll: scrolling back undoes it
import { PROJECTS } from './projects'
import { REST_INC, HOLE_VIEW } from './blackhole'
import { SKY_VIEW } from './lensing'
import { create as layout, behind } from './ring'
import { drawLens, drawReal, drawCards, cardDrawn, lightGap, TYPE, TIPS } from './glyphs'
import * as photos from './photos'
import * as contact from './contact'

// ---------- the beats, in screens of scroll from where the experience section's room ends ----------
const TO_SIDE = 0.4 // first the hole, alone, goes to ring.js's place (and its size there) over this
const RING_FIRST = 0.15 // then project 1's ring forms behind it over this, as it sets off across
// then each project takes its turn:
const UNBEND = 0.39 // the hole crosses: this one comes out from behind it, the one before goes back behind it
const REST = 1 // this one rests, its card typing in (glyphs.js TYPE), its picture resolving: higher = more scroll to get past each project
// (and in REST, at the hole, the one before narrows into the shadow over OUTRO, then the next one's ring forms over ARRIVE)
const OUTRO = 0.4 // swallowed, a ring narrows into the shadow and fades over this
const ARRIVE = 0.35 // a ring forms behind the hole over this, thin, then widening
const PER = UNBEND + REST // screens each project takes
const CARD_OUT = 0.06 // a card goes over this, just before the hole sets off again
const RESOLVE_IN = 0.12, RESOLVE_OUT = 0.08 // resting, its glyphs resolve into the real picture over the first of these screens, and back over the last before it leaves
// after the last (UNBEND, OUTRO: the hole goes back for that one too), the way out:
const TO_MIDDLE = 0.6 // the hole comes to the middle of the screen, growing, over this
const ZOOM = 0.9 // then the camera dives at it over this, its disk tipping up to face-on
// and the page holds on that view: the photographs (photos.js ROOM); then on through the hole to the contact links (contact.js ROOM)
export const ROOM = TO_SIDE + PROJECTS.length * PER + UNBEND + OUTRO + TO_MIDDLE + ZOOM + photos.ROOM + contact.ROOM // screens of scroll this section adds
// ---------- the trail, the swallow, the crossing ----------
// the one coming out trails after the hole (its side nearest the hole coming out behind the rest of it, as far as ring.js's behind() has it):
const WAKE_LAG = 0.2 // that side only starts coming out this many screens of scroll after the rest (< UNBEND), catching up as the hole gets across
const WAKE_REACH = 1 // and is drawn out this much of the way back to where that lag has it (0: no trail; 1: all the way), bent as much as it is there
const INTO = 1 // swallowed, its ring closes in to this many of the hole's radii (its shadow's edge) as it narrows
const TRAVEL_SIZE = 1 // crossing, the hole is this much of its size halfway (1: as it rests)
const CLEAR = 0.28 // the reflected room's card keeps its letters this far off the hole's light, as glyphs.js drawCards measures it (fading them under its LIGHT_CLEAR, 0.3: by 0.28, under 2%)
const RING_IN = 0.4 // a ring fades in over this much of its forming (and out over the last of its narrowing)
const GLYPHS_OUT = 0.85 // resolving into the real picture, a picture's glyphs go from this much of the way on, so none peek round its edges once it has
const CARD_LEAD = 0.05 // a card is drawn from this many screens of scroll before its first letter types (its scramble: glyphs.js SCRAMBLE)
// ---------- the way out ----------
const MID_SIZE = 1 // in the middle, the hole this much of the size at which its light just fits the screen (its disk's tips EDGE in from its sides, MID_ARCH of its radii above it, MID_BELOW below)
const EDGE = 0.02, MID_ARCH = 2.3, MID_BELOW = 1.6
const END_R = [0.3, 0.46], END_RH = 0.4 // at the end, its shadow's radius: this much of the screen's width ([wide, tall], by showcase.js's tw) or of its height (Hs), whichever is less
const FACE_ON = 0.86 // and its disk this face-on (blackhole.js frame()'s inc, its height over its width: REST_INC, 0.08, is nearly edge-on; 0.9 about face-on)
const FLIP = [0.15, 0.85] // tipping up over this part of the dive
const SKY_FLIP = 1 // the sky turns as the camera rises over the disk (lensing.js SKY_VIEW pitch): 1 = as far as it rises (asin of inc), 0 = not at all
const EXIT_FADE = 0.2 // reduced motion: no dive; the screen fades to black over this much of the way out, cuts to the end view, and fades back up

const c01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x)
const smooth = (x) => { x = c01(x); return x * x * (3 - 2 * x) }
const lerp = (a, b, k) => a + (b - a) * k

// Where the section is at v (screens of scroll into it). to: how far the hole has gone to ring.js's place (from < 0
// till it is there); then the hole crosses from place `from` to place `to` (0: ring.js's, 1: reflected), k of the way
// (even with the scroll: ring.js eases it); out: how far along the way out it is (0 till then, 1 at the end view); hold:
// screens since the end view was reached (< 0 till then: the photographs' own beats, photos.js).
// pics: the pictures showing, each { i: its project, k: how far out from behind the hole (ring.js behind()), kn: how far
// its side nearest the hole is (trailing: WAKE_*; else k), g: how much of its ring there is (forming 0..1, narrowing
// 1..0), sw: how far it is swallowed, u: how far its glyphs have resolved into the real picture }; cards: { i, t, a }
export function beatAt(v) {
  const n = PROJECTS.length
  if (v < TO_SIDE) return { from: -1, to: c01(v / TO_SIDE), k: 0, out: 0, hold: -1, pics: [], cards: [] }
  const w = v - TO_SIDE, c = Math.min(n, Math.floor(w / PER)), f = w - c * PER, k = c01(f / UNBEND), t = f - UNBEND, end = f - PER // (t: screens since the hole got there; end: < 0 till it sets off again)
  const pics = [], cards = []
  if (c < n) { // this one, coming out and resting
    pics.push({ i: c, k, kn: c01((f - WAKE_LAG) / (UNBEND - WAKE_LAG)), g: c ? 1 : smooth(f / RING_FIRST), sw: 0, u: smooth(t / RESOLVE_IN) * smooth(-end / RESOLVE_OUT) })
    cards.push({ i: c, t, a: 1 - smooth((end + CARD_OUT) / CARD_OUT) })
  }
  if (c > 0) { const sw = c01(t / OUTRO); pics.push({ i: c - 1, k: 1 - k, kn: 1 - k, g: 1 - smooth(sw), sw, u: 0 }) } // the one before, its card gone: back behind the hole, then swallowed
  if (c + 1 < n) pics.push({ i: c + 1, k: 0, kn: 0, g: smooth((t - OUTRO) / ARRIVE), sw: 0, u: 0 }) // the next one's ring
  return { from: c % 2, to: (c + 1) % 2, k, out: c < n ? 0 : c01((t - OUTRO) / (TO_MIDDLE + ZOOM)), hold: c < n ? -1 : t - OUTRO - TO_MIDDLE - ZOOM, pics, cards }
}

// ring.js's layout, and its mirror: places[0] is ring.js's (the hole's place, the picture, the card), places[1] the
// hole's place reflected through the middle of the screen (inside the short viewport, Hs: a phone's toolbar showing) and
// ring.js's room reflected with it, its picture and card in it just where they lie in ring.js's room. Project i lies
// in places[(i + 1) % 2]: the far side from where the hole was when it came out. mid, end: the hole on the way out
function create(K) {
  const V = layout(K), { W, Hs, tw } = K, [x0, y0, x1, y1] = V.roomBox, dx = W - x1 - x0, dy = Hs - y1 - y0 // (the reflected room's top left less the room's)
  // (ring.js keeps its room clear of the hole's light; reflected, the hole's arch, taller than its lower ring, can reach
  // the card: then the reflected picture and card rise just as far as clears it, no higher than that room's top. The
  // card as ring.js sizes things round it (its column, glyphs.js cardDrawn), so it doesn't jump as its text reflows)
  const s = V.side, B = { cx: W - s.x, cy: Hs - s.y, R: s.R }, x = V.card.x + dx, y = V.card.y + dy, ch = Math.max(...PROJECTS.map((p) => cardDrawn(p, V.colW, V.fs)))
  const off = (up) => { for (let i = 0; i <= 16; i++) for (const [u, v] of [[i / 16, 1], [0, i / 16], [1, i / 16]]) if (lightGap(B, x + u * V.colW, y - up + v * ch) - (0.5 * V.fs) / B.R < CLEAR) return false; return true } // (round its sides and bottom, a letter's half height in: drawCards' measure)
  let up = 0
  if (!off(0)) { let lo = 0, hi = Math.max(0, V.pic.y + dy - (Hs - y1)); for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (off(m)) hi = m; else lo = m } up = hi }
  const move = (p) => ({ ...p, x: p.x + dx, y: p.y + dy - up })
  const mid = { x: W / 2, y: Hs / 2, R: MID_SIZE * Math.min(((0.5 - EDGE) * W) / TIPS, Hs / 2 / MID_ARCH, Hs / 2 / MID_BELOW) }
  const end = { ...mid, R: Math.max(mid.R, Math.min(END_RH * Hs, lerp(END_R[0], END_R[1], tw) * W)) }
  return { ...V, mid, end, places: [{ K, side: s, pic: V.pic, card: V.card }, { K, side: { x: B.cx, y: B.cy, R: s.R }, pic: move(V.pic), card: move(V.card) }] }
}

// the hole, b (beatAt) of the way: alone from where the experience section left it (h0) to ring.js's place (as ring.js
// hole() takes it there), then across between the places, eased as ring.js eases its move; reduced motion: it stays.
// On the way out: to the middle, growing (to mid), then the dive (to end), its disk tipping up to FACE_ON (blackhole.js
// HOLE_VIEW) and the sky turning with the camera (lensing.js SKY_VIEW pitch: up as it looks down at it), both of which
// grid.js camera() sets afresh just before this; reduced motion: cut to the end view, under the fade (over())
function hole(V, b, h0) {
  const A = V.places[0].side
  if (b.from < 0) { const m = smooth(b.to); return { x: lerp(h0.x, A.x, m), y: lerp(h0.y, A.y, m), R: h0.R * (A.R / h0.R) ** m } }
  const S = V.places[b.from].side, Z = V.places[b.to].side, m = smooth(b.k)
  let h = V.K.reduced ? { ...A } : { x: lerp(S.x, Z.x, m), y: lerp(S.y, Z.y, m), R: A.R * (1 - (1 - TRAVEL_SIZE) * Math.sin(Math.PI * m)) }
  if (!(b.out > 0)) return h
  const q = b.out * (TO_MIDDLE + ZOOM), go = smooth(q / TO_MIDDLE), dive = c01((q - TO_MIDDLE) / ZOOM), { mid: M, end: E } = V
  let flip = smooth((dive - FLIP[0]) / (FLIP[1] - FLIP[0]))
  if (V.K.reduced) { flip = b.out < 0.5 ? 0 : 1; h = flip ? { ...E } : h }
  else {
    h = { x: lerp(h.x, M.x, go), y: lerp(h.y, M.y, go), R: h.R * (M.R / h.R) ** go }
    h.R *= (E.R / M.R) ** smooth(dive)
  }
  if (flip > 0) {
    const base = REST_INC + HOLE_VIEW.inc, inc = lerp(base, FACE_ON, flip)
    HOLE_VIEW.inc = inc - REST_INC
    SKY_VIEW.pitch += SKY_FLIP * (Math.asin(Math.min(1, inc)) - Math.asin(Math.min(1, base)))
  }
  if (b.hold > photos.ROOM) return contact.hole(V.K, h, b.hold - photos.ROOM) // (past the photographs: on through it)
  return h
}

// each picture as ring.js draws it (behind(): out from behind the hole toward where it lies, the hole moving toward
// its own place for it); trailing: its side toward the hole as behind() has it at kn, the rest at k, so it is drawn out
// along the way the hole went, back from the hole to where it lies (WAKE_*); swallowed: its ring closing in to the shadow
// as it narrows (g). Reduced motion: it fades from its ring into ring.js's room, where it lies flat. In the end view: the photographs
function under(ctx, V, h, b) {
  const { K } = V, srcs = [], real = []
  if (b.hold >= 0) return photos.under(ctx, K, h, b.hold) // (no project left by then)
  for (const q of b.pics) {
    const L = V.places[K.reduced ? 0 : (q.i + 1) % 2], pic = K.pics[q.i], a = smooth(q.g / RING_IN), out = 1 - smooth((q.u - GLYPHS_OUT) / (1 - GLYPHS_OUT))
    const at = behind(L, h, K.reduced ? 0 : q.k, q.g), tE = K.reduced ? at.tE : lerp(at.tE, INTO * h.R, smooth(q.sw)), P = L.pic
    if (K.reduced) srcs.push({ pic, ...at, tE, a: a * (1 - q.k) }, { pic, x: P.x + P.w / 2 - h.cx, y: P.y + P.h / 2 - h.cy, bx: P.w / 2, by: P.h / 2, tE: 0, a: a * q.k * out })
    else {
      let { x, y, bx, by } = at, te = tE
      if (q.kn < q.k) { // (along each axis as far as the hole's way runs along it: the edge toward the hole out to kn's)
        const an = behind(L, h, q.kn, q.g), S = V.places[b.from].side, Z = V.places[b.to].side, dl = Math.hypot(Z.x - S.x, Z.y - S.y) || 1
        const pull = (c, r, cn, rn, d) => { const w = Math.abs(d) * WAKE_REACH, lo = d < 0 ? lerp(c - r, Math.min(c - r, cn - rn), w) : c - r, hi = d > 0 ? lerp(c + r, Math.max(c + r, cn + rn), w) : c + r; return [(lo + hi) / 2, (hi - lo) / 2] }
        ;[x, bx] = pull(x, bx, an.x, an.bx, (Z.x - S.x) / dl)
        ;[y, by] = pull(y, by, an.y, an.by, (Z.y - S.y) / dl)
        te = lerp(tE, an.tE, WAKE_REACH)
      }
      srcs.push({ pic, x, y, bx, by, tE: te, a: a * out })
    }
    if (q.u > 0) real.push([pic, K.reduced ? P : { x: h.cx + at.x - at.bx, y: h.cy + at.y - at.by, w: 2 * at.bx, h: 2 * at.by }, q.u]) // (u > 0 only once it lies flat)
  }
  drawLens(ctx, K.lens, h, srcs)
  for (const [pic, P, u] of real) drawReal(ctx, K.lens, h, pic, P, u, K.reduced)
}

// the cards, each where its picture lies (reduced motion: ring.js's room), and the links of the one fully typed;
// reduced motion, on the way out: the fade to black and back (hole() cuts to the end view in the dark); in the end
// view, the photographs' arrows and counter (photos.js)
function over(ctx, V, h, b) {
  const { K } = V, at = (i) => V.places[K.reduced ? 0 : (i + 1) % 2].card
  const show = b.cards.filter((c) => c.a > 0.002 && c.t > -CARD_LEAD).map((c) => ({ C: V.cards[c.i], ...at(c.i), t: c.t, a: c.a }))
  if (show.length) drawCards(ctx, K.text, show, h, K.reduced)
  const dark = K.reduced && b.out > 0 ? 1 - smooth(Math.abs(b.out - 0.5) / EXIT_FADE) : 0
  if (dark > 0.002) {
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.fillStyle = `rgba(0,0,0,${dark.toFixed(3)})`
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height)
  }
  if (b.hold >= 0 && b.hold < photos.ROOM) photos.over(ctx, K, h, b.hold) // (the photographs' arrows and counter)
  else photos.hide()
  if (b.hold > photos.ROOM) contact.over(ctx, K, h, b.hold - photos.ROOM, V.end) // (then on through the hole, and the contact card)
  else contact.hide()
  const r = b.cards.find((c) => c.a > 0.99 && c.t > TYPE)
  if (!r) return null
  const { x, y } = at(r.i)
  return { i: r.i, links: V.cards[r.i].links.map((l) => ({ x0: x + l.x0, y0: y + l.y0, x1: x + l.x1, y1: y + l.y1 })) }
}

export default { create, hole, under, over, beatAt, room: () => ROOM }
