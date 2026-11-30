// PREVIEW (showcase.js serves this on /sweep in place of ring.js): the projects section with the hole sweeping across.
// Everything as ring.js lays it out (its create(): the hole's place and size, each picture and its card), and that
// mirrored: the hole's place reflected through the screen's middle, and the room the picture and its card share
// reflected with it (laid out in it as in ring.js's own: the picture still over its card). The hole goes alone to
// ring.js's place; then it crosses to the reflected place, project 1's ring forming behind it as it sets off, and
// project 1 comes out from behind it (as in ring.js) into the reflected room, trailing after the hole as it does: its
// side nearest the hole lags, so it is drawn out back from the hole to where it lies, and bent as much as that side,
// till the hole is across and it lies flat; its card types in. There the one before (if any) narrows into the shadow, and the
// next one's ring forms behind the hole; crossing back, the hole leaves that one in ring.js's room and bends the one
// before back into its ring. So on, odd projects in the reflected room, even ones in ring.js's; after the last it goes
// back for that one too, and is left alone on ring.js's place. Wide screens: left and right; tall ones: top and
// bottom. Reduced motion: the hole stays on ring.js's place and each project fades from its ring into ring.js's room,
// as ring.js does. The beats are showcase.js's; same interface as ring.js, plus beatAt and room()
import { PROJECTS } from './projects'
import { ARRIVE, UNBEND, REST, CARD_OUT, RESOLVE_IN, RESOLVE_OUT, OUTRO, END_HOLD, ROOM } from './showcase'
import ring, { behind } from './ring'
import { drawLens, drawReal, drawCards, cardDrawn, lightGap, TYPE } from './glyphs'

// ---------- added to showcase.js's beats ----------
const TO_SIDE = 0.4 // first the hole, alone, goes to ring.js's place (and its size there) over this
const RING_FIRST = 0.15 // then project 1's ring forms behind it over this, as it sets off across
// each project: UNBEND (the hole crosses: this one comes out from behind it, the one before goes back behind it),
// then REST (its card types and goes, as showcase.js), and in REST, at the hole: the one before narrows into the shadow
// over OUTRO, then the next one's ring forms over ARRIVE. After the last: UNBEND, OUTRO, END_HOLD
const per = () => UNBEND + REST // screens each project takes (a function: showcase.js's beats are only there once it has run, and it imports this)
const INTO = 1 // swallowed, its ring closes in to this many of the hole's radii (its shadow's edge) as it narrows
const TRAVEL_SIZE = 1 // crossing, the hole is this much of its size halfway (1: as it rests)
// the one coming out trails after the hole (its side nearest the hole coming out behind the rest of it, as far as ring.js's behind() has it):
const WAKE_LAG = 0.2 // that side only starts coming out this many screens of scroll after the rest (< UNBEND), catching up as the hole gets across
const WAKE_REACH = 1 // and is drawn out this much of the way back to where that lag has it (0: no trail; 1: all the way), bent as much as it is there
const CLEAR = 0.28 // the reflected room's card keeps its letters this far off the hole's light, as glyphs.js drawCards measures it (fading them under its LIGHT_CLEAR, 0.3: by 0.28, under 2%)
// ---------- as ring.js ----------
const RING_IN = 0.4, GLYPHS_OUT = 0.85, CARD_LEAD = 0.05

const c01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x)
const smooth = (x) => { x = c01(x); return x * x * (3 - 2 * x) }
const lerp = (a, b, k) => a + (b - a) * k
const room = () => TO_SIDE + PROJECTS.length * per() + UNBEND + OUTRO + END_HOLD // screens of scroll the section adds (showcase.js ROOM)

// Where the section is at v (screens of scroll into it). to: how far the hole has gone to ring.js's place (from < 0
// till it is there); then the hole crosses from place `from` to place `to` (0: ring.js's, 1: reflected), k of the way
// (even with the scroll: ring.js eases it). pics: the pictures showing, each { i: its project, k: how far out from
// behind the hole (ring.js behind()), kn: how far its side nearest the hole is (trailing: WAKE_*; else k), g: how much
// of its ring there is (forming 0..1, narrowing 1..0), sw:
// how far it is swallowed, u: how far its glyphs have resolved into the real picture }; cards: { i, t, a } (ring.js over())
export function beatAt(v) {
  const n = PROJECTS.length, PER = per()
  if (v < TO_SIDE) return { from: -1, to: c01(v / TO_SIDE), k: 0, pics: [], cards: [] }
  const w = v - TO_SIDE, c = Math.min(n, Math.floor(w / PER)), f = w - c * PER, k = c01(f / UNBEND), t = f - UNBEND, out = f - PER // (t: screens since the hole got there; out: < 0 till it sets off again)
  const pics = [], cards = []
  if (c < n) { // this one, coming out and resting (as showcase.js beatAt)
    pics.push({ i: c, k, kn: c01((f - WAKE_LAG) / (UNBEND - WAKE_LAG)), g: c ? 1 : smooth(f / RING_FIRST), sw: 0, u: smooth(t / RESOLVE_IN) * smooth(-out / RESOLVE_OUT) })
    cards.push({ i: c, t, a: 1 - smooth((out + CARD_OUT) / CARD_OUT) })
  }
  if (c > 0) { const sw = c01(t / OUTRO); pics.push({ i: c - 1, k: 1 - k, kn: 1 - k, g: 1 - smooth(sw), sw, u: 0 }) } // the one before, its card gone: back behind the hole, then swallowed
  if (c + 1 < n) pics.push({ i: c + 1, k: 0, kn: 0, g: smooth((t - OUTRO) / ARRIVE), sw: 0, u: 0 }) // the next one's ring
  return { from: c % 2, to: (c + 1) % 2, k, pics, cards }
}

// ring.js's layout, and its mirror: places[0] is ring.js's (the hole's place, the picture, the card), places[1] the
// hole's place reflected through the middle of the screen (inside the short viewport, Hs: a phone's toolbar showing) and
// ring.js's room reflected with it, its picture and card in it just where they lie in ring.js's room. Project i lies
// in places[(i + 1) % 2]: the far side from where the hole was when it came out
let landed = false
function create(K) {
  // PREVIEW: opened at the top (not reloaded), start just before this section
  if (!landed) {
    landed = true
    if (!scrollY && performance.getEntriesByType?.('navigation')[0]?.type === 'navigate') scrollTo(0, document.documentElement.scrollHeight - innerHeight - (ROOM + 0.25) * innerHeight)
  }
  const V = ring.create(K), { W, Hs } = K, [x0, y0, x1, y1] = V.roomBox, dx = W - x1 - x0, dy = Hs - y1 - y0 // (the reflected room's top left less the room's)
  // (ring.js keeps its room clear of the hole's light; reflected, the hole's arch, taller than its lower ring, can reach
  // the card: then the reflected picture and card rise just as far as clears it, no higher than that room's top. The
  // card as ring.js sizes things round it (its column, glyphs.js cardDrawn), so it doesn't jump as its text reflows)
  const s = V.side, B = { cx: W - s.x, cy: Hs - s.y, R: s.R }, x = V.card.x + dx, y = V.card.y + dy, ch = Math.max(...PROJECTS.map((p) => cardDrawn(p, V.colW, V.fs)))
  const off = (up) => { for (let i = 0; i <= 16; i++) for (const [u, v] of [[i / 16, 1], [0, i / 16], [1, i / 16]]) if (lightGap(B, x + u * V.colW, y - up + v * ch) - (0.5 * V.fs) / B.R < CLEAR) return false; return true } // (round its sides and bottom, a letter's half height in: drawCards' measure)
  let up = 0
  if (!off(0)) { let lo = 0, hi = Math.max(0, V.pic.y + dy - (Hs - y1)); for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (off(m)) hi = m; else lo = m } up = hi }
  const move = (p) => ({ ...p, x: p.x + dx, y: p.y + dy - up })
  return { ...V, places: [{ K, side: s, pic: V.pic, card: V.card }, { K, side: { x: B.cx, y: B.cy, R: s.R }, pic: move(V.pic), card: move(V.card) }] }
}

// the hole, b (beatAt) of the way: alone from where the experience section left it (h0) to ring.js's place (as ring.js
// hole() takes it there), then across between the places, eased as ring.js eases its move; reduced motion: it stays
function hole(V, b, h0) {
  const A = V.places[0].side
  if (b.from < 0) { const m = smooth(b.to); return { x: lerp(h0.x, A.x, m), y: lerp(h0.y, A.y, m), R: h0.R * (A.R / h0.R) ** m } }
  if (V.K.reduced) return { ...A }
  const S = V.places[b.from].side, Z = V.places[b.to].side, m = smooth(b.k)
  return { x: lerp(S.x, Z.x, m), y: lerp(S.y, Z.y, m), R: A.R * (1 - (1 - TRAVEL_SIZE) * Math.sin(Math.PI * m)) }
}

// each picture as ring.js draws it (behind(): out from behind the hole toward where it lies, the hole moving toward
// its own place for it); trailing: its side toward the hole as behind() has it at kn, the rest at k, so it is drawn out
// along the way the hole went, back from the hole to where it lies (WAKE_*); swallowed: its ring closing in to the shadow
// as it narrows (g). Reduced motion: as ring.js
function under(ctx, V, h, b) {
  const { K } = V, srcs = [], real = []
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

// the cards, each where its picture lies (reduced motion: ring.js's room), and the links of the one fully typed
function over(ctx, V, h, b) {
  const { K } = V, at = (i) => V.places[K.reduced ? 0 : (i + 1) % 2].card
  const show = b.cards.filter((c) => c.a > 0.002 && c.t > -CARD_LEAD).map((c) => ({ C: V.cards[c.i], ...at(c.i), t: c.t, a: c.a }))
  if (show.length) drawCards(ctx, K.text, show, h, K.reduced)
  const r = b.cards.find((c) => c.a > 0.99 && c.t > TYPE)
  if (!r) return null
  const { x, y } = at(r.i)
  return { i: r.i, links: V.cards[r.i].links.map((l) => ({ x0: x + l.x0, y0: y + l.y0, x1: x + l.x1, y1: y + l.y1 })) }
}

export default { create, hole, under, over, beatAt, room }
