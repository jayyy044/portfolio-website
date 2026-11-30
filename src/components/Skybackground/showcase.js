// PROJECTS: the page's last section. The experience section's way out (grid.js) drains its sheet into the hole and leaves
// the hole alone in the sky; from there each project (projects.js) takes its turn with the hole (ring.js), and after the
// last the hole is left alone again. grid.js hands over: its ROOM adds this section's, its camera() passes the hole
// through camera() here, and past its own end its drawUnder and drawOver draw this section instead. A pure function of
// the scroll, so scrolling back undoes it.
// Here: the timeline (beatAt), the scroll room, the layout's blend from wide screens to tall ones (tw), the pictures
// (glyphs.js), the cards' links over the canvas, and the projects as plain text for screen readers.
// ring.js: where everything goes and how it moves: { create(K), hole(V, b, h0), under(ctx, V, h, b), over(ctx, V, h, b) }
import { PROJECTS } from './projects'
import { smooth, rest } from './blackhole'
import { picture, ringOf, createLens, createText, fontOf } from './glyphs'
import ring from './ring'
import sweep from './sweep'
// PREVIEW: on /sweep the sweep variant (sweep.js: its own timeline and room) stands in for ring.js. Once one is picked,
// delete this, the import above and L (calling ring and beatAt again), ROOM's SWEEP, the beats' export below, sweep.js,
// and ring.js's three PREVIEW bits (roomBox, colW and fs out of create(), behind() exported)
const SWEEP = location.pathname.replace(/\/+$/, '') === '/sweep'
const L = SWEEP ? sweep : { ...ring, beatAt }

// ---------- the beats, in screens of scroll from where the experience section's room ends ----------
const ARRIVE = 0.35 // the first picture comes in behind the hole over this: its ring forms, thin, then widens
// then each project takes its turn, in four beats (screens):
const RING = 0.13 // its picture behind the hole, an Einstein ring (the one before crossing into it over the first XFADE of this)
const UNBEND = 0.39 // it comes out from behind the hole to lie flat beside it, as the hole moves aside
const REST = 1 // it rests, its card typing in (glyphs.js TYPE), its picture resolving: higher = more scroll to get past each project
const LEAVE = 0.312 // its card goes (over CARD_OUT screens just before), and it goes back behind the hole
export const PER = RING + UNBEND + REST + LEAVE // screens each project takes
const XFADE = 0.7, CARD_OUT = 0.06
const RESOLVE_IN = 0.12, RESOLVE_OUT = 0.08 // resting, its glyphs resolve into the real picture over the first of these screens, and back over the last before it leaves
const OUTRO = 0.4 // after the last, the ring narrows to nothing and fades, over this
const END_HOLD = 0.3 // then the hole holds alone this long, and the page ends
export { ARRIVE, RING, UNBEND, REST, CARD_OUT, RESOLVE_IN, RESOLVE_OUT, OUTRO, END_HOLD } // (PREVIEW: for sweep.js)
export const ROOM = SWEEP ? sweep.room() : ARRIVE + PROJECTS.length * PER + OUTRO + END_HOLD // (PREVIEW: SWEEP) screens of scroll this section adds
// ---------- the layout ----------
// screens narrower than TALL_FROM (width against height) ease from the wide layout toward the tall one, all the way by
// TALL_AT: every [wide, tall] pair in ring.js blends by this (tw), no size snapping from one to the other
const TALL_FROM = 1.45, TALL_AT = 0.95

const c01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x)
const smoother = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * x * (x * (6 * x - 15) + 10) }

// Where the section is at v (screens of scroll into it): project i, its picture mixed with the one before it, j (x: how
// much is i's); how far its picture has come out from behind the hole (k: 0 behind it, 1 flat beside it; even with the
// scroll, for ring.js to ease as it likes); how much of the ring there is at all (g: 0..1 as the first arrives, 1..0
// after the last); how long its card has been typing (t, screens) and how much of it shows (a); how far its glyphs
// have resolved into the real picture (u: 0 unless it lies flat)
export function beatAt(v) {
  const n = PROJECTS.length, w = (v - ARRIVE) / PER, i = Math.max(0, Math.min(n - 1, Math.floor(w))), f = (w - i) * PER, out = f - RING - UNBEND - REST // (f, out: screens)
  return {
    i, j: Math.max(0, i - 1), x: i ? smooth(f / (XFADE * RING)) : 1,
    k: c01((f - RING) / UNBEND) * (1 - c01(out / LEAVE)),
    g: smooth(v / ARRIVE) * (1 - smooth(((w - n) * PER) / OUTRO)),
    t: f - RING - UNBEND, a: 1 - smooth((out + CARD_OUT) / CARD_OUT),
    u: smooth((f - RING - UNBEND) / RESOLVE_IN) * smooth(-out / RESOLVE_OUT),
  }
}

// W, H, dpr: the screen; B: the hole's resting place (blackhole.js rest()); art: its letter grid (ascii.js createArt); S:
// the sky's unit; reduced: prefers reduced motion. K: what ring.js gets, with Hs: the height of the short viewport (a
// phone's toolbar showing) B was found in: rest() sets B's centre a fixed lift, in its radii, above Hs; one more rest() gives the lift
export function create(W, H, dpr, B, art, S, reduced) {
  dom()
  const tw = smoother((TALL_FROM - W / H) / (TALL_FROM - TALL_AT)), r = rest(W, H, S), Hs = Math.min(H, B.cy + ((H - r.cy) / r.R) * B.R)
  const K = { W, H, Hs, dpr, B, art, S, reduced, tw, fs: fontOf(W, H, tw), ring: ringOf(W, H, S), pics: PROJECTS.map((p) => picture(p.image)), lens: createLens(W, H, dpr, art), text: createText(W, H, dpr) }
  return { K, V: L.create(K) }
}

// The camera, v screens into the section: the experience section's at its end (cam: about.js cameraAt's, the hole at rest
// at (cx, cy), R big, seen through it) with the hole moved where ring.js has it, from where that left it
export function camera(P, v, cam, cx, cy, R) {
  if (!P || v <= 0) return cam
  const h = L.hole(P.V, L.beatAt(v), { x: cx * cam.kf + cam.fox, y: cy * cam.kf + cam.foy, R: R * cam.kf }), kf = h.R / R
  return { ...cam, kf, fox: h.x - cx * kf, foy: h.y - cy * kf }
}

// under the hole's letters (the pictures: its gas in front of them), v screens into the section; h: the hole as drawn
export function drawUnder(ctx, P, h, v) {
  if (P && v > 0) L.under(ctx, P.V, h, L.beatAt(v))
}
// over everything (the cards), and the links put where they show
export function drawOver(ctx, P, h, v) {
  place(P && v > 0 ? L.over(ctx, P.V, h, L.beatAt(v)) : null)
}

// ---------------- over the canvas ----------------
// D: made once, kept: a layer over the canvas (hidden from screen readers: the list below reads the same) holding each
// project's links, over where its card shows them; and the projects as a plain list for screen readers
let D = null
const el = (tag, cls, attrs = {}, text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; for (const k in attrs) e.setAttribute(k, attrs[k]); e.textContent = text; return e }
function dom() {
  if (D) return
  const root = el('div', 'proj', { 'aria-hidden': 'true' })
  const links = PROJECTS.map((p) => Object.entries(p.links || {}).filter(([, href]) => href).map(([name, href]) => root.appendChild(el('a', 'proj-link', { href, tabindex: '-1', target: '_blank', rel: 'noopener' }, name))))
  const list = el('section', 'visually-hidden proj-list') // (its item with keyboard focus shows: Skybackground.css)
  list.append(el('h2', '', {}, 'Projects'))
  const ul = list.appendChild(el('ul'))
  for (const p of PROJECTS) {
    const li = ul.appendChild(el('li'))
    li.append(el('h3', '', {}, p.title), el('p', '', {}, p.line))
    li.append(el('p', '', {}, 'Built with ' + (p.tags || []).join(', ')))
    for (const [name, href] of Object.entries(p.links || {})) if (href) li.append(el('a', '', { href, target: '_blank', rel: 'noopener' }, `${p.title}: ${name}`))
  }
  document.body.append(root, list)
  D = { links, key: '' }
}
// r: what ring.js shows (its over()): { i: the project, links: their boxes on screen (layCard's, moved) once they
// are typed, else null }; null: nothing
function place(r) {
  if (!D) return
  const key = JSON.stringify(r)
  if (key === D.key) return
  D.key = key
  const put = (e, b) => { e.style.transform = `translate(${b.x0}px, ${b.y0}px)`; e.style.width = `${b.x1 - b.x0}px`; e.style.height = `${b.y1 - b.y0}px`; e.style.visibility = 'visible' }
  D.links.forEach((ls, i) => ls.forEach((a, n) => (r?.links && i === r.i ? put(a, r.links[n]) : (a.style.visibility = 'hidden'))))
}
