// PROJECTS: the page's last section. The experience section's way out (grid.js) drains its sheet into the hole and leaves
// the hole alone in the sky; from there the hole sweeps from side to side, leaving each project (projects.js) behind it
// as it lenses out, swallowing the one before, and on its way out comes to the middle and dives in, its disk tipping up
// face-on (sweep.js: the timeline, where everything goes and how it moves; ring.js: the layout, and how a picture comes
// out from behind the hole). grid.js hands over: its ROOM adds this section's, its camera() passes the hole through
// camera() here, and past its own end its drawUnder and drawOver draw this section instead. A pure function of the
// scroll, so scrolling back undoes it.
// Here: the layout's blend from wide screens to tall ones (tw), the pictures (glyphs.js), the cards' links over the
// canvas, and the projects as plain text for screen readers
import { PROJECTS } from './projects'
import { rest } from './blackhole'
import { picture, ringOf, createLens, createText, fontOf } from './glyphs'
import sweep from './sweep'
import { hide as hidePhotos } from './photos'
import { hide as hideContact } from './contact'
export { ROOM } from './sweep' // screens of scroll this section adds (with the photographs in its end view, photos.js)
export { busy } from './photos' // (grid.js busy(): the photographs' arrows run on the clock)
// ---------- the layout ----------
// screens narrower than TALL_FROM (width against height) ease from the wide layout toward the tall one, all the way by
// TALL_AT: every [wide, tall] pair in ring.js and sweep.js blends by this (tw), no size snapping from one to the other
const UNDERLINE = 0.62 // pointed at, a link gets a line under its name: this far below the text's middle, in font sizes
const TALL_FROM = 1.45, TALL_AT = 0.95

const smoother = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * x * (x * (6 * x - 15) + 10) }

// W, H, dpr: the screen; B: the hole's resting place (blackhole.js rest()); art: its letter grid (ascii.js createArt); S:
// the sky's unit; reduced: prefers reduced motion. K: what sweep.js and ring.js get, with Hs: the height of the short viewport (a
// phone's toolbar showing) B was found in: rest() sets B's centre a fixed lift, in its radii, above Hs; one more rest() gives the lift
export function create(W, H, dpr, B, art, S, reduced) {
  dom()
  const tw = smoother((TALL_FROM - W / H) / (TALL_FROM - TALL_AT)), r = rest(W, H, S), Hs = Math.min(H, B.cy + ((H - r.cy) / r.R) * B.R)
  const K = { W, H, Hs, dpr, B, art, S, reduced, tw, fs: fontOf(W, H, tw), ring: ringOf(W, H, S), pics: PROJECTS.map((p) => picture(p.image)), lens: createLens(W, H, dpr, art), text: createText(W, H, dpr) }
  return { K, V: sweep.create(K) }
}

// The camera, v screens into the section: the experience section's at its end (cam: about.js cameraAt's, the hole at rest
// at (cx, cy), R big, seen through it) with the hole moved where sweep.js has it, from where that left it
export function camera(P, v, cam, cx, cy, R) {
  if (!P || v <= 0) return cam
  const h = sweep.hole(P.V, sweep.beatAt(v), { x: cx * cam.kf + cam.fox, y: cy * cam.kf + cam.foy, R: R * cam.kf }), kf = h.R / R
  return { ...cam, kf, fox: h.x - cx * kf, foy: h.y - cy * kf }
}

// under the hole's letters (the pictures: its gas in front of them), v screens into the section; h: the hole as drawn
export function drawUnder(ctx, P, h, v) {
  if (P && v > 0) sweep.under(ctx, P.V, h, sweep.beatAt(v))
}
// over everything (the cards), and the links put where they show
export function drawOver(ctx, P, h, v) {
  place(P && v > 0 ? sweep.over(ctx, P.V, h, sweep.beatAt(v)) : null)
  if (!(P && v > 0)) {
    hidePhotos()
    hideContact()
  }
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
  // each one's underline (Skybackground.css), under its name inside the brackets: its box is [name], 1.5 font sizes tall round the text's middle (glyphs.js layCard)
  for (const a of links.flat()) { const n = a.textContent.length + 2; a.style.cssText = `--ux: ${100 / n}%; --uw: ${(100 * (n - 2)) / n}%; --uy: ${(100 * (0.75 + UNDERLINE)) / 1.5}%` }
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
// r: what sweep.js shows (its over()): { i: the project, links: their boxes on screen (layCard's, moved) once they
// are typed, else null }; null: nothing
function place(r) {
  if (!D) return
  const key = JSON.stringify(r)
  if (key === D.key) return
  D.key = key
  const put = (e, b) => { e.style.transform = `translate(${b.x0}px, ${b.y0}px)`; e.style.width = `${b.x1 - b.x0}px`; e.style.height = `${b.y1 - b.y0}px`; e.style.visibility = 'visible' }
  D.links.forEach((ls, i) => ls.forEach((a, n) => (r?.links && i === r.i ? put(a, r.links[n]) : (a.style.visibility = 'hidden'))))
}
