// PHOTOGRAPHS: the face-on hold at the end of the projects section's way out (sweep.js), inside the hole's big round
// shadow. One photo at a time, its caption under it (where it was, then when and on what), and under that a quiet row:
// an arrow either side of a counter, which stays put from one photo to the next (so a finger or a cursor can keep
// pressing it). A photo renders in as kunaljain.xyz's picture does: pixelated in big blocks, the blocks shrinking down
// to single px, each block size blended into the next so it never steps, the sharp photo showing through a little over
// the second half; its caption typing in under it. Scrolling into the hold that runs on the clock (no faster than the
// scroll brings it in); scrolling on, it pixelates back up and out, so the photos can be scrolled straight past. An
// arrow (a real button over its glyph, in the tab order) pixelates the photo back up and out as the next one comes in
// the same way. All that runs on the clock (the one part of the page that does); scrolled away, it settles at once.
// Reduced motion: a plain crossfade, and the hold fades in and out.
// The photos are every image in src/photos (jpg, jpeg, png, webp, avif). Their captions are in src/photos/captions.json,
// by file name: { "place": where, "details": when and on what (its " · " parts are dropped from the end where it doesn't
// fit), "alt": what it shows, for screen readers }. The ones listed there come first, in its order; the rest by file name
import { picture, drawReal } from './glyphs'
import { hash } from './name'
import CAPTIONS from '../../photos/captions.json'

const FILES = import.meta.glob('../../photos/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}', { eager: true, query: '?url', import: 'default' })
const base = (f) => f.split('/').pop()
const LISTED = Object.keys(CAPTIONS), rank = (f) => { const k = LISTED.indexOf(base(f)); return k < 0 ? LISTED.length : k }
export const PHOTOS = Object.keys(FILES).sort((a, b) => rank(a) - rank(b) || base(a).localeCompare(base(b), undefined, { numeric: true })).map((f) => {
  const c = CAPTIONS[base(f)] || {}
  return { url: FILES[f], place: (c.place || '').toUpperCase(), details: (c.details || '').toUpperCase(), alt: c.alt || c.place || base(f).replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ') }
})
const CAP = Math.max(0, ...PHOTOS.map((p) => !!p.place + !!p.details)) // caption lines kept under every photo (so the counter stays put)

// ---------- the hold, in screens of scroll ----------
export const ROOM = 1.8 // screens of scroll the photographs take (sweep.js holds its face-on view this long): higher = more room to look
const IN = 0.3 // scrolling in, the photo comes in over this (and renders no further than it has come)
const STAGGER = 0.06 // its caption's lines, then the counter, rise in this much apart, after it (One take's rise)
const RISE_IN = 0.15 // each rising in over this,
const RISE = 8 // px, lifting this far as it comes
const OUT = 0.25 // and all of it goes over the last this much of the hold
// ---------- the stage ----------
const PHOTO_R = 0.74 // the photo, its caption and the counter fit a circle this many of the shadow's radii round its middle
const TEXT_FS = [0.032, 10, 13] // the caption's and counter's size: this many of its radii, but between these px
const TRACK = 0.2 // their letter spacing, in font sizes
const LINE = 1.9 // their line height, in font sizes
const GAP = 1.4 // from the photo to its caption, and from that to the counter, in font sizes
const WIDE = 0.9 // a caption line may run this many of the shadow's radii wide, under a narrow photo
const NAV_GAP = 3 // from the counter to each arrow, in characters
const ARROW_FS = 2.2 // the arrows this many times the counter's size: big enough to read as a carousel's
const HIT = 44 // px: an arrow's button, square round its glyph (a fingertip)
const PLACE_RGB = [244, 240, 248], DETAIL_RGB = [150, 146, 164], COUNT_RGB = [196, 192, 204], ARROW_RGB = [150, 200, 255] // (glyphs.js's card title, tags, line and link blue)
const ARROW_DIM = 0.5, NUDGE = 3, HOVER = 0.15 // an arrow at rest this bright; pointed at (or focused), full and nudged this many px outward, over this many seconds
const SCRAMBLE_SET = 'acemnorsuvxz', SCRAMBLE_A = 0.45 // typing in, a letter scrambles in its place, this bright, before it locks (glyphs.js's)
// ---------- a photo rendering in (kunaljain.xyz's, in its proportions): the clock, seconds ----------
const RENDER = 2.4 // it sharpens over this (theirs: 9),
const BIG = 7.5, BIG_MIN = 10 // from blocks its shorter side over this big (but at least this many device px)
const EASE = 1.22 // to one px: shrinking fast at first, then slower (each size blended into the next, so it never steps)
const SHARP = 0.24 // over its second half the sharp photo shows through this much
const FADE_IN = 0.12 // it fades in over the first this much of it
// ---------- an arrow pressed: the clock, seconds ----------
const LEAVE = 0.5 // the photo pixelates back up and out over this,
const SWAP = 0.35 // the next one starting to render in this far into it, its caption typing in from then
const CAPTION_OUT = 0.3 // (the caption fades with its photo over this,
const TYPE_T = 0.7 // and the next one's types in over this)
const FADE = 0.6 // reduced motion: the crossfade

const MONO = '"JetBrains Mono", Menlo, Consolas, monospace'
const c01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x)
const smooth = (x) => { x = c01(x); return x * x * (3 - 2 * x) }
const lerp = (a, b, k) => a + (b - a) * k
const now = () => performance.now() / 1000

// the photo shown (i), and the one going while an arrow's change runs (from: -1 when none; t0: when it began); enter: when
// the photo shown began rendering in (-1: out of the hold); seen: when the hold was last drawn; hov: each arrow's
// [pointed at, since]. Module-wide: a resize keeps it
const S = { i: 0, from: -1, t0: 0, enter: -1, seen: 0, hov: { [-1]: [0, -1e9], [1]: [0, -1e9] } }
const span = (reduced) => (reduced ? FADE : SWAP + Math.max(RENDER, LEAVE - SWAP, TYPE_T))
const hover = (dir, t) => { const [on, t0] = S.hov[dir], f = smooth((t - t0) / HOVER); return on ? f : 1 - f }
// (grid.js busy(): redraw every frame while a photo renders in, a change or an arrow's hover runs)
export const busy = () => { const t = now(); return (S.from >= 0 && t - S.t0 < span(false)) || (S.enter >= 0 && t - S.enter < RENDER) || t - S.hov[-1][1] < HOVER || t - S.hov[1][1] < HOVER }

// the photos' pictures, at their own shapes (glyphs.js picture(), cached)
const pics = () => PHOTOS.map((p) => picture(p.url, null))

// Where things go round the hole h for picture p: the photo's box (as big as fits PHOTO_R with its caption and the counter,
// the two centred in the room above the counter), the text's size and line height, its caption's first line, the counter's
// line (the same for every photo) and how wide a caption line may run
function stage(h, p) {
  const R = h.R, fs = Math.max(TEXT_FS[1], Math.min(TEXT_FS[2], TEXT_FS[0] * R)), lh = LINE * fs, rho = PHOTO_R * R
  const navY = PHOTOS.length > 1 ? h.cy + rho - lh / 2 : h.cy + rho + lh / 2, room = navY - lh / 2 - GAP * fs - (h.cy - rho)
  const ch = CAP ? GAP * fs + CAP * lh : 0, a = p.aspect || 1.5
  const ph = Math.min(2 * rho / Math.sqrt(1 + a * a), room - ch), pw = a * ph, top = h.cy - rho + (room - ph - ch) / 2
  return { box: { x: h.cx - pw / 2, y: top, w: pw, h: ph }, fs, lh, capY: top + ph + GAP * fs + lh / 2, navY, wmax: Math.max(pw, WIDE * R) }
}

// The photo p over its box B pixelated, s of the way sharpened (0: blocks its shorter side over BIG, 1: sharp), a: how
// bright. As kunaljain.xyz's: the photo drawn down to a few px and back up unsmoothed, at the block size either side of
// the one it's at (the finer over the coarser, as far as it's gone toward it), and the sharp photo over both, a little
const PX = [] // (the scratch canvases it's drawn down into, each kept with what it holds: a block size still showing isn't drawn down again)
let used = 0
// a canvas holding photo p drawn down to w x h: one that already does, else the least lately used of four (a photo's two
// block sizes, for the one going and the one coming in) drawn down afresh
function down(p, w, h) {
  let cv = PX.find((c) => c.p === p && c.width === w && c.height === h)
  if (!cv) {
    cv = PX.length < 4 ? PX[PX.push(document.createElement('canvas')) - 1] : PX.reduce((a, b) => (a.used < b.used ? a : b))
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h }
    const g = cv.getContext('2d'), [sx, sy, sw, sh] = p.crop
    g.imageSmoothingEnabled = true
    g.imageSmoothingQuality = 'high'
    g.drawImage(p.img, sx, sy, sw, sh, 0, 0, w, h)
    cv.p = p
  }
  cv.used = ++used
  return cv
}
// photo p drawn once at its box's size in device px, W x H (again only when that changes: a resize, another dpr), to draw
// the sharp photo from: drawn straight from the full-size photo, Chrome decodes its jpeg afresh on the main thread on
// nearly every frame of a render (8-11 ms each, twice a frame). Kept per photo (W x H x 4 bytes: about 0.5 MB on a phone)
function sized(p, W, H) {
  const cv = (p.sized ??= document.createElement('canvas'))
  if (cv.width !== W || cv.height !== H) {
    cv.width = W
    cv.height = H
    const [sx, sy, sw, sh] = p.crop
    cv.getContext('2d').drawImage(p.img, sx, sy, sw, sh, 0, 0, W, H) // (smoothed, at the default quality: as it was drawn straight)
  }
  return cv
}
function pixelated(ctx, K, p, B, s, a) {
  if (!p.ready || a <= 0.002 || s <= 0) return
  const d = K.dpr, X0 = Math.round(B.x * d), Y0 = Math.round(B.y * d), W = Math.round((B.x + B.w) * d) - X0, H = Math.round((B.y + B.h) * d) - Y0
  if (W < 1 || H < 1) return
  const c = 1 + (Math.max(BIG_MIN, Math.round(Math.min(W, H) / BIG)) - 1) * (1 - c01(s)) ** EASE, hi = Math.ceil(c), lo = Math.floor(c)
  const al = a * smooth(s / FADE_IN)
  ctx.save()
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.globalCompositeOperation = 'source-over'
  const sharp = (x) => { ctx.imageSmoothingEnabled = true; ctx.globalAlpha = x; ctx.drawImage(sized(p, W, H), X0, Y0) }
  const blocks = (k, x) => {
    if (x <= 0.002) return
    if (k <= 1) return sharp(x)
    const w = Math.max(1, Math.ceil(W / k)), h = Math.max(1, Math.ceil(H / k)), cv = down(p, w, h)
    ctx.imageSmoothingEnabled = false
    ctx.globalAlpha = x
    ctx.drawImage(cv, 0, 0, w, h, X0, Y0, W, H)
  }
  blocks(hi, al)
  blocks(lo, al * (hi === lo ? 1 : hi - c))
  const f = Math.max(0, (c01(s) - 0.5) / 0.5) * SHARP
  if (f > 0) sharp(al * f)
  ctx.restore()
}

// a photo r of the way rendered in (0..1), a: how bright; reduced: just faded in, a
function render(ctx, K, h, p, B, r, a) {
  if (!p.ready || a <= 0.002 || r <= 0) return
  if (K.reduced) return drawReal(ctx, K.lens, h, p, B, a, true)
  pixelated(ctx, K, p, B, r, a)
}

// Under the hole's letters (inside its shadow there are none): the photo, v screens into the hold, h: the hole as drawn
export function under(ctx, K, h, v) {
  const P = pics(), n = P.length
  if (!n) return
  S.i = ((S.i % n) + n) % n
  const t = now(), e = c01(v / IN) * (1 - c01((v - (ROOM - OUT)) / OUT)) // (in by scrolling, and out again)
  if (e <= 0) return hide()
  if (S.enter < 0) S.enter = t
  if (S.from >= 0 && (e < 1 || t - S.seen > 0.15 || t - S.t0 >= span(K.reduced))) { // (scrolled away, or done: settled)
    if (t - S.t0 < span(K.reduced)) S.enter = Math.min(S.enter, t - RENDER)
    S.from = -1
  }
  S.seen = t
  const p = P[S.i], B = stage(h, p).box, a = smooth(e / 0.4), r = Math.min(c01((t - S.enter) / RENDER), e)
  if (S.from < 0) return render(ctx, K, h, p, B, r, a)
  const q = t - S.t0, o = P[S.from], Bo = stage(h, o).box
  if (K.reduced) {
    const x = smooth(q / FADE)
    render(ctx, K, h, o, Bo, 1, 1 - x)
    return render(ctx, K, h, p, B, 1, x)
  }
  if (q < LEAVE) render(ctx, K, h, o, Bo, 1 - smooth(q / LEAVE), a) // (it pixelates back up and out, the next one rendering in as it goes)
  render(ctx, K, h, p, B, r, a)
}

// s centred on x at y, letter by letter (monospaced, adv apart); k < 1: typing in, each letter scrambling in its place,
// then locking, the first to the last
export function line(ctx, s, x, y, adv, rgb, a, k = 1) {
  if (!s || a < 0.01) return
  const x0 = x - (s.length - 1) * adv / 2, tick = Math.floor(k * 40)
  for (let i = 0; i < s.length; i++) {
    if (s[i] === ' ') continue
    const f = (k - 0.75 * i / s.length) / 0.25
    if (f <= 0) continue
    const c = f < 1 ? SCRAMBLE_SET[(hash(i * 31 + tick, 9) * SCRAMBLE_SET.length) | 0] : s[i]
    ctx.fillStyle = `rgba(${rgb},${(f < 1 ? a * SCRAMBLE_A : a).toFixed(3)})`
    ctx.fillText(c, x0 + i * adv, y)
  }
}
// s cut to m letters, by dropping its sep-parted parts: the place ("Railay Beach, Krabi, Thailand") its middle ones first,
// so it keeps where and the country; the details ("when · on what") their last ones; else an ellipsis
function fit(s, m, sep, middle) {
  if (s.length <= m) return s
  const parts = s.split(sep)
  while (parts.length > 1) { parts.splice(middle && parts.length > 2 ? parts.length - 2 : parts.length - 1, 1); const t = parts.join(sep); if (t.length <= m) return t }
  return s.slice(0, Math.max(0, m - 1)) + '…'
}

// Over everything: the caption and the counter, v screens into the hold (they rise in after the photo, one after another),
// and the buttons over the arrows
export function over(ctx, K, h, v) {
  const P = pics(), n = P.length
  if (!n) return hide()
  const t = now(), p = P[S.i], st = stage(h, p), out = 1 - c01((v - (ROOM - OUT)) / OUT), d = K.dpr, R = K.reduced
  const rise = (k) => smooth((v - IN * 0.6 - k * STAGGER) / RISE_IN) * out // (k: its caption's lines 0, 1, the counter CAP)
  const typed = (k) => (R ? 1 : c01((v - IN * 0.6 - k * STAGGER) / (1.6 * RISE_IN)))
  ctx.setTransform(d, 0, 0, d, 0, 0)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `500 ${st.fs.toFixed(1)}px ${MONO}`
  const adv = ctx.measureText('0').width + TRACK * st.fs, m = Math.floor((st.wmax + TRACK * st.fs) / adv)
  const lift = (a) => (R ? 0 : RISE * (1 - a))
  // (q: a photo's entry in PHOTOS, s: its stage, a(j) and k(j): its line j's brightness and how far typed in)
  const caption = (q, s, a, k) => [[q.place, PLACE_RGB, ', ', true], [q.details, DETAIL_RGB, ' · ', false]].filter(([x]) => x).forEach(([x, rgb, sep, middle], j) => {
    const aj = a(j)
    line(ctx, fit(x, m, sep, middle), h.cx, s.capY + j * s.lh + lift(aj), adv, rgb, aj, k(j))
  })
  const q = S.from >= 0 ? t - S.t0 : -1
  if (q < 0) caption(PHOTOS[S.i], st, rise, typed)
  else { // (a change: the caption goes with its photo, the next one's types in as that renders)
    const x = R ? smooth(q / FADE) : 1
    caption(PHOTOS[S.from], stage(h, P[S.from]), (j) => rise(j) * (R ? 1 - x : 1 - smooth(q / CAPTION_OUT)), () => 1)
    caption(PHOTOS[S.i], st, (j) => rise(j) * x, (j) => (R ? 1 : c01((q - SWAP - 0.08 * j) / TYPE_T)))
  }
  if (n < 2) return place(null)
  const a = rise(CAP), y = st.navY + lift(a), c = `${String(S.i + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`, ax = (c.length - 1) * adv / 2 + NAV_GAP * adv
  line(ctx, c, h.cx, y, adv, COUNT_RGB, a)
  ctx.font = `500 ${(ARROW_FS * st.fs).toFixed(1)}px ${MONO}`
  for (const dir of [-1, 1]) {
    const e = hover(dir, t)
    ctx.fillStyle = `rgba(${ARROW_RGB},${(a * lerp(ARROW_DIM, 1, e)).toFixed(3)})`
    ctx.fillText(dir < 0 ? '←' : '→', h.cx + dir * (ax + NUDGE * e), y)
  }
  place(a > 0.5 ? { x: h.cx, ax, y: st.navY, s: HIT } : null)
}
export const hide = () => { S.from = -1; S.enter = -1; place(null) } // (out of the hold: a change still running is settled, and the photo renders in again next time)

// ---------------- over the canvas ----------------
// D: made once, kept: the two arrows' buttons (over their glyphs; in the tab order, unlike the projects' links), the
// photos as a list for screen readers, and a line read out as the photo changes
let D = null
function dom() {
  if (D || !PHOTOS.length) return D
  pics() // (start loading them now, so the first is there by the time the hold is)
  const el = (tag, cls, attrs = {}, text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; for (const k in attrs) e.setAttribute(k, attrs[k]); e.textContent = text; return e }
  const root = el('div', 'photos')
  const go = (dir) => () => {
    const n = PHOTOS.length
    S.from = S.i // (one still changing: settled, and this one goes from there)
    S.i = (S.i + dir + n) % n
    S.t0 = S.seen = now() // (seen: so it isn't taken for scrolled away, however long since the last redraw)
    S.enter = S.t0 + SWAP // (the next one renders in from then, as this one pixelates out)
    D.say.textContent = `Photo ${S.i + 1} of ${n}: ${PHOTOS[S.i].alt}`
  }
  const prev = root.appendChild(el('button', 'photo-nav', { type: 'button', 'aria-label': 'Previous photo' }))
  const next = root.appendChild(el('button', 'photo-nav', { type: 'button', 'aria-label': 'Next photo' }))
  for (const [b, dir] of [[prev, -1], [next, 1]]) {
    b.addEventListener('click', go(dir))
    const on = (x) => () => { S.hov[dir] = [x, now()] }
    b.addEventListener('pointerenter', on(1))
    b.addEventListener('pointerleave', on(0))
    b.addEventListener('focus', on(1))
    b.addEventListener('blur', on(0))
    b.hidden = true
  }
  const list = el('section', 'visually-hidden')
  list.append(el('h2', '', {}, 'Photographs'))
  const ul = list.appendChild(el('ul'))
  for (const p of PHOTOS) ul.appendChild(el('li')).appendChild(el('img', '', { src: p.url, alt: p.alt, loading: 'lazy' }))
  const say = list.appendChild(el('p', '', { 'aria-live': 'polite' }))
  document.body.append(root, list)
  return (D = { prev, next, say, key: '' })
}
// r: where the arrows are ({ x: the middle, ax: each arrow that far either side, y, s: a button's size }), or null: hidden
function place(r) {
  if (!dom()) return
  const key = r ? `${r.x.toFixed(1)} ${r.ax.toFixed(1)} ${r.y.toFixed(1)} ${r.s.toFixed(1)}` : ''
  if (key === D.key) return
  D.key = key
  for (const [b, k] of [[D.prev, -1], [D.next, 1]]) {
    b.hidden = !r
    if (r) Object.assign(b.style, { transform: `translate(${(r.x + k * r.ax - r.s / 2).toFixed(1)}px, ${(r.y - r.s / 2).toFixed(1)}px)`, width: `${r.s.toFixed(1)}px`, height: `${r.s.toFixed(1)}px` })
  }
}
