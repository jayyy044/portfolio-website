// CONTACT: the page's end, through the hole. Past the last photograph (photos.js, in the face-on view sweep.js holds)
// the camera pushes on into the shadow (the hole grows past the screen, its disk parting round us, its middle coming to
// the screen's) until the screen is all shadow; as it gathers speed the light round it smears into streaks along the way
// we fall, each as long as the light moves across the screen in one exposure (it all moves straight out from the middle
// as we close in), longer, brighter and bluer the faster we go. Inside, the throat: the hole as a wormhole, its wall the
// real shape of one (Flamm's paraboloid, r = a + z^2 / 4a, narrowest at the throat, flaring out again past it), drawn in
// the hole's glyphs, one per letter cell, by tracing each cell's ray to the wall. Light comes up it from the throat,
// hotter and bluer the nearer the throat (blueshift), in rings that rush past and filaments twisted round the way the hole
// turns (frame dragging); where a ray just grazes the wall the light piles up into a bright rim round the throat, like the
// photon ring. Through the throat a small round window shows the far side's stars, growing as we fall. Out of it we are
// flung on through them: the nearest rush at us from the middle and past, streaking out, as we slow to rest among the
// rest, their streaks shortening to points. One star is just ahead: as we come to rest a viewfinder's corners open from
// it, in the middle of the screen, and the contact card types out in them (each letter scrambles in its place, locks
// white hot, cools); its links are real ones over it (src/contact.json). A pure function of the scroll and the clock (the
// clock only turns and twinkles things): scrolling back rewinds it. Reduced motion: no push, no streaks, no throat; the
// hole fades to black, the new sky fades in, still, and the card fades in. (The experience section's spike, dive.js,
// ported to start from the face-on view)
import { smooth, POOLS } from './blackhole'
import { hash, bigger } from './name'
import { put, render, addLayer, canvas, glowsOf, stroke, poolOf } from './asteroid'
import LINKS from '../../contact.json'

// ---------- the beats, in screens of scroll after the photographs ----------
const DIVE = [0.05, 0.85] // the camera pushes into the shadow: from, over
const AIM_FIRST = 0.55 // the hole's middle comes to the screen's in this share of that, while the push builds
const TUNNEL = 0.25 // it starts falling down the throat here (inside the shadow, while the push goes on),
const THROAT = 1.3 // and comes out of it this much later,
const FLY = 0.6 // then is flung on through the stars and slows to rest over this
const TUNNEL_IN = 0.3 // the throat's light fades in over this, from TUNNEL
const CARD_AT = 0.5 // the card's star comes to rest this far through FLY (the stars still slowing round it)
const OPEN_LEAD = 0.14, OPEN = 0.14 // the card's corners open this long before its star comes to rest, over this
const TYPE = 0.3 // the card types out over this, from when its star comes to rest
const END_HOLD = 0.35 // then it holds this long, and the page ends
const EXIT_AT = TUNNEL + THROAT, REST0 = EXIT_AT + CARD_AT * FLY
export const ROOM = REST0 + TYPE + END_HOLD // screens of scroll this section adds (sweep.js)
const LAND = 0.15 // the preview (/contact) lands this many screens of scroll before the push
// ---------- the streaks, as we are sucked in ----------
const STREAKS = 420 // how many (on a 1700 px diagonal screen; fewer on smaller ones), each light round the hole smeared by our fall
const REACH = 3.2 // they start from the ring (the shadow's edge) out to this many of the hole's radii
const EXPOSURE = 0.16 // how long each is: how far its light moves in this many screens of scroll (longer = more smeared)
const STREAK_LONG = 0.22 // but no longer than this, in screen diagonals
const STREAK_LUM = 1.15 // how bright they are at the fastest
const STREAK_BLUE = 0.9 // the share of them gone blue at the fastest (the light ahead blueshifted; slow, they are the hole's own colours)
const STREAK_DIM = 0.3 // the disk dims this much behind them at the fastest, so they read
const SOFT = 1.4 // they build up gently: their brightness goes as our speed to this power
// ---------- the push into the shadow ----------
const COVER = 1.15 // it stops once the shadow is this much bigger than it needs to be to cover the screen
// ---------- the throat (lengths in throat radii) ----------
const FROM_Z = -30 // where the fall starts, before the throat (negative): further = a smaller window and a longer funnel
const FOCAL = 0.8 // the camera's focal length, in half screen diagonals: smaller = a wider view (the wall stays in view longer past the throat)
const GLOW_FALL = 2.6 // the light up the wall falls off over about this far from the throat
const RIM = 1.6, RIM_W = 0.55 // the bright rim where the rays graze the wall round the throat: how much brighter, and how tight
const RING_DZ = 0.7 // from one ring of light to the next, along the throat
const RING_W = 0.08 // how thick a ring is
const SMEAR = 0.012 // how much the rings smear along the throat as it rushes past: how far it moves in one exposure, in screens of scroll
const RING_K = 1.1, FIL_K = 0.55 // how bright the rings are, and the filaments of light between them
const FIL_N = [9, 17] // how many filaments round the throat, in two sets
const TWIST = 2.2 // how far the filaments twist round as they go down through the throat, radians (frame dragging)
const SPIN = 0.25 // how fast they turn, radians a clock second
const BLUE_SHIFT = 0.75, BLUE_FALL = 1.8 // how much of the light near the throat is blue (the infalling light blueshifted), and over how far
const WALL_LUM = 1.05 // how bright it all is
const FLOOR = 0.07 // glyphs dimmer than this are left out
// ---------- the far side's sky ----------
const STARS = 1800 // how many stars round where we come to rest (on a 1700 px diagonal screen; fewer on smaller ones) (dive.js had 900: with NEAR 3.5 that lit one star at rest)
const DEPTH = [0, 68] // they lie this far past a point 4 throat radii behind where we come to rest, from, to
const RUSH = 320 // and how many between the throat and there, close round the way we go, to rush past us
const RUSH_SPAN = 2.2 // how far off the way we go they lie, at most, in throat radii (lower = closer: they streak out from nearer the middle)
const EXIT_Z = 1.5 // where we leave the throat behind (its wall is off the screen by then), in throat radii past it
const FLY_SPEED = 30 // how fast we are flung on through the stars at the most, in throat radii a screen of scroll
const FLY_RAMP = 0.08 // up to that over this, out of the throat
const NEAR = 25 // a star at this distance is at full brightness; further ones dim as the square of the distance (higher = more of them show)
const STAR_FAR = 0.8 // the farthest share of them fades in as they come nearer
const STAR_MIN = 0.12 // the faintest a star is drawn at
const WARM_STARS = 0.18 // the share of them in the hole's warm colours (the rest blue-white)
const STREAK = 0.05, STREAK_MAX = 0.3 // their streaks while the camera moves: how long (screens of scroll of travel), and the most, in screen diagonals
const TWINKLE = 0.18 // how much they twinkle
// ---------- the card's star and the card ----------
const ROLE_D = 5 // its star comes to rest this far away
const ROLE_LUM = 1.1 // how bright it is at rest
const FLARE = 0.6 // how much brighter it flares as the card opens, then settles
const CARD_FIT = 0.86 // the card, in the middle of the screen, is at most this much of its width across
const FONT_MIN = 14, FONT_MAX = 22 // its size, px: as big as fits, up to a FONT_W-th of the screen's width or a FONT_H-th of its height
const FONT_W = [62, 25], FONT_H = [40, 52] // ([wide, tall], blended by showcase.js's tw)
const FONT_FIT = 10 // but smaller, down to this, where its longest line wouldn't fit CARD_FIT across
const TITLE = 1.7 // the title's size ("contact"), against the rest
const LINE_GAP = 1.55 // line height, in font sizes
const LINK_GAP = 1.35 // from one link to the next, in lines (each link's box is this tall)
const DESC_GAP = 0.6 // extra room above the links, in lines
const COL_GAP = 3 // characters between a link's name and where it goes
const UNDERLINE = 0.62 // pointed at, a link gets a line under where it goes: this far below the text's middle, in font sizes
const PAD = 1.4 // the corners stand this far off the text, in font sizes
const ARM = 2 // how long their arms are, in characters
const KICKER = 'contact' // its title (its star is the cell before it)
const CORNER_RGB = [150, 170, 205], CORNER_A = 0.7 // the corners' colour and brightness
const KICK_RGB = [255, 177, 90], NAME_RGB = [128, 132, 150], LINK_RGB = [150, 200, 255] // the title (the about-me's kicker
// colour), a link's name, where it goes (the projects' link blue)
const HOT_RGB = [255, 250, 242] // a letter as it locks, white hot
const SCRAMBLE = 0.025, SWAPS = 3, SCRAMBLE_ALPHA = 0.4, SCRAMBLE_SET = 'acemnorsuvxz' // before a letter locks it scrambles in its place: screens of scroll, glyphs, brightness
const COOL = 0.1 // screens of scroll a locked letter takes to cool to its colour
const GLOW = 0.25 // the bloom round the text
const CLEAR = 1.2 // the stars part round the open card: this far past its corners they are back to full, in font sizes
// ---------- reduced motion ----------
const VEIL = [0.05, 0.5] // the hole fades to black: from, over
const SKY_IN = [0.45, 0.4] // then the new sky fades in
const REDUCED_REST = 0.9 // and the card fades in from here

const MONO = '"JetBrains Mono", Menlo, Consolas, monospace'
const c01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x)
const smoother = (x) => { x = c01(x); return x * x * x * (x * (6 * x - 15) + 10) }
const lerp = (a, b, k) => a + (b - a) * k
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k))
const now = () => performance.now() / 1000

// the links shown: contact.json's, those with a url, each { label, url, text: where it goes, as shown }
const ROWS = LINKS.filter((l) => l.url).map((l) => ({ label: l.label, url: l.url, text: l.url.replace(/^mailto:/, '').replace(/^https?:\/\/(www\.)?/, '').replace(/^\/+|\/+$/g, '').replace(/\.pdf$/i, '') }))

// ---------------- layout ----------------
// made once per screen (sweep.js's K: W, H, Hs, dpr, art: the hole's letter grid, reduced, tw: wide 0 .. tall 1)
let X = null
function make(K) {
  if (X?.K === K) return X
  const { W, H, Hs, dpr, art, reduced, tw } = K, snap = (v) => Math.round(v * dpr) / dpr, bl = (p) => lerp(p[0], p[1], tw)
  const [cv, x] = canvas(Math.round(W * dpr), Math.round(H * dpr)), [tc, tx] = canvas(Math.round(W * dpr), Math.round(H * dpr)), [gc, gx] = canvas(Math.max(1, Math.round(W / 3)), Math.max(1, Math.round(H / 3)))
  X = { K, W, H, dpr, A: art, reduced, F: { s: NaN }, key: '', tc, tx, gc, gx }
  X.T = { A: art, buckets: new Map(), cv, x, glows: glowsOf(W, H), dpr, W, H, knock: null } // the glyph layer (asteroid.js put, render)

  // the throat, and the way on past it: through the throat (from FROM_Z to EXIT_Z, easing in), then flung on, up to
  // FLY_SPEED and slowing to rest, as a table of how far past EXIT_Z we are through FLY
  X.f = (FOCAL * Math.hypot(W, H)) / 2
  X.th0 = Math.atan(FROM_Z / 2)
  X.thX = Math.atan(EXIT_Z / 2)
  const out = (2 * (1 + (EXIT_Z / 2) ** 2) * (X.thX - X.th0)) / THROAT // (our speed out of the throat)
  X.fly = new Float64Array(FLY_N + 1)
  for (let i = 1; i <= FLY_N; i++) { const w = ((i - 0.5) / FLY_N) * FLY; X.fly[i] = X.fly[i - 1] + (lerp(out, FLY_SPEED, smooth(w / FLY_RAMP)) * (1 - smooth(w / FLY)) ** 2 * FLY) / FLY_N }
  X.zRest = EXIT_Z + X.fly[FLY_N]

  // the far side's stars: round where we come to rest, scattered through a cone as many at each distance as cover the
  // screen there; and between the throat and there, close round the way we go, the ones we rush past
  const sc = Math.min(1.2, Math.max(0.45, Math.hypot(W, H) / 1700)), nc = Math.round(STARS * sc), n = nc + Math.round(RUSH * sc), apex = X.zRest - 4
  const lo = DEPTH[0] ** 3, hi = DEPTH[1] ** 3
  X.st = { n, x: new Float32Array(n), y: new Float32Array(n), z: new Float32Array(n), m: new Float32Array(n), warm: new Uint8Array(n), ph: new Float32Array(n) }
  for (let k = 0; k < n; k++) {
    const cone = k < nc, z = cone ? apex + Math.cbrt(lo + hash(k, 1) * (hi - lo)) : lerp(EXIT_Z + 0.5, X.zRest + 1, hash(k, 1)), span = cone ? 1.7 * (z - apex) : RUSH_SPAN
    X.st.z[k] = z
    X.st.x[k] = (2 * hash(k, 2) - 1) * span
    X.st.y[k] = (2 * hash(k, 3) - 1) * span
    X.st.m[k] = cone ? 0.35 + 0.65 * hash(k, 4) ** 3 : 0.5 + 0.5 * hash(k, 4) ** 2 // mostly faint (the near ones a little brighter)
    X.st.warm[k] = hash(k, 5) < WARM_STARS ? 1 : 0
    X.st.ph[k] = hash(k, 6) * 6.283
  }
  // the streaks round the hole: each an angle round it and how far out, in its radii
  X.sk = Array.from({ length: Math.round(STREAKS * sc) }, (_, k) => ({ a: 6.2832 * hash(k, 11), g: 0.98 + (REACH - 0.98) * hash(k, 12) ** 1.6, m: 0.35 + 0.65 * hash(k, 13), blue: hash(k, 14) }))

  // the card: its title, then a line a link (its name, then where it goes)
  const nameW = Math.max(0, ...ROWS.map((r) => r.label.length)) + COL_GAP
  const longest = Math.max((KICKER.length + 2) * TITLE, ...ROWS.map((r) => nameW + r.text.length)) // (in characters of the body's size)
  const fs = Math.round(Math.max(FONT_FIT, Math.min(Math.max(FONT_MIN, Math.min(FONT_MAX * bigger(W, H), W / bl(FONT_W), H / bl(FONT_H))), (CARD_FIT * W) / (0.6 * longest)))) // (JetBrains Mono: 0.6 of its size across)
  const ft = Math.round(fs * TITLE)
  X.font = `500 ${fs}px ${MONO}`
  X.fontT = `500 ${ft}px ${MONO}`
  tx.font = X.font
  const cw = tx.measureText('M').width
  tx.font = X.fontT
  const cwT = tx.measureText('M').width, lh = fs * LINE_GAP, lhT = ft * 1.3
  const rows = [], add = (str, rgb, T, y, c0 = 0, link = -1) => rows.push({ str, rgb, T, y, c0, link })
  let y = lhT / 2
  add(KICKER, KICK_RGB, 1, y, 2) // (its star is the first cell of this line)
  y += lhT / 2 + lh * (0.5 + DESC_GAP)
  ROWS.forEach((r, i) => {
    add(r.label, NAME_RGB, 0, y + i * lh * LINK_GAP, 0, i)
    add(r.text, LINK_RGB, 0, y + i * lh * LINK_GAP, nameW, i)
  })
  const h = rows.at(-1).y + lh / 2, top = Hs / 2 - h / 2, wMax = Math.max(...rows.map((row) => (row.c0 + row.str.length) * (row.T ? cwT : cw))), left = W / 2 - wMax / 2 // (in the middle)
  const rest = reduced ? REDUCED_REST : REST0
  X.slots = []
  rows.forEach((row) => {
    const w = row.T ? cwT : cw
    ;[...row.str].forEach((ch, c) => ch !== ' ' && X.slots.push({ ch, T: row.T, rgb: row.rgb, x: snap(left + (row.c0 + c + 0.5) * w), y: snap(top + row.y), link: row.link }))
  })
  X.slots.forEach((q, k) => {
    q.k = k / Math.max(1, X.slots.length - 1)
    q.at = rest - 0.03 + TYPE * (0.05 + 0.95 * q.k) // in reading order
  })
  const pad = PAD * fs
  X.card = {
    rest,
    star: [left + 0.5 * cwT, top + lhT / 2], // where its star comes to rest: the first cell of its title line
    box: [left - pad, top - pad * 0.8, left + wMax + pad, top + h + pad * 0.8],
    // each link's box over its line, and when its last letter locks
    links: ROWS.map((r, i) => ({ u: [(0.3 + nameW) * cw, r.text.length * cw, (lh * LINK_GAP) / 2 + UNDERLINE * fs], x0: left - 0.3 * cw, x1: left + (nameW + r.text.length + 0.3) * cw, y0: top + y + i * lh * LINK_GAP - (lh * LINK_GAP) / 2, y1: top + y + i * lh * LINK_GAP + (lh * LINK_GAP) / 2, at: Math.max(...X.slots.filter((q) => q.link === i).map((q) => q.at)) })),
  }
  Object.assign(X, { fs, cw })
  // its star: as far ahead as puts it at its place on screen when the camera comes to rest
  X.roleStar = [((X.card.star[0] - W / 2) * ROLE_D) / X.f, ((X.card.star[1] - H / 2) * ROLE_D) / X.f, X.zRest + ROLE_D]
  return X
}

// ---------------- the camera ----------------
const FLY_N = 256 // (the table's steps)
// where the camera is at u (screens of scroll after the photographs), in throat radii along the way we go (the throat at
// 0): down the throat at an even pace as it sees it (each wall ring takes as long to pass), easing in; then flung on
// through the stars and slowing to rest (make()'s table)
function zcOf(X, u) {
  if (X.reduced) return X.zRest
  if (u < EXIT_AT) { const q = c01((u - TUNNEL) / THROAT); return 2 * Math.tan(lerp(X.th0, X.thX, q * q * (2 - q))) }
  const w = (Math.min(FLY, u - EXIT_AT) / FLY) * FLY_N, i = Math.min(FLY_N - 1, Math.floor(w))
  return EXIT_Z + lerp(X.fly[i], X.fly[i + 1], w - i)
}
// how fast the push is closing in, d ln(the hole's size) / d scroll, at p (0..1 through DIVE), against its fastest
const pushRate = (p) => { const x = c01(p), s = smoother(x); return s > 0 ? 1.6 * s ** 0.6 * 30 * x * x * (1 - x) ** 2 : 0 }
let PUSH_MAX = 0
for (let i = 1; i < 400; i++) PUSH_MAX = Math.max(PUSH_MAX, pushRate(i / 400))

// the shadow's radius once the push is done: as covers the screen round its middle, with COVER to spare
const bigOf = (K) => (COVER * Math.hypot(K.W / 2, K.H / 2)) / 0.95

// The hole, v screens of scroll past the photographs, from where the end view (h: { x, y, R }) has it: it grows past the
// screen till the shadow covers it with COVER to spare, its middle coming to the screen's, and stays so. Reduced motion:
// as it is (it fades out instead: over())
export function hole(K, h, v) {
  const p = (v - DIVE[0]) / DIVE[1]
  if (K.reduced || p <= 0) return h
  const big = bigOf(K), a = smoother(p / AIM_FIRST)
  return { x: lerp(h.x, K.W / 2, a), y: lerp(h.y, K.H / 2, a), R: h.R * Math.max(1, big / h.R) ** (smoother(p) ** 1.6) }
}

// ---------------- the throat ----------------
// Every letter cell's ray traced to the wall (r = 1 + z^2 / 4 in throat radii, the camera at zc on its axis): it hits it
// d ahead where d^2 + (2zc - 4s) d + 4 + zc^2 = 0 (s: the ray's slope, its distance from the view's centre over the focal
// length), or goes through the throat. Lit by the light coming up from the throat, in rings and twisted filaments
function drawThroat(X, h, zc, v, vx, vy, t, a) {
  const { CW, CH, cols, rows } = X.A, f = X.f, T = X.T
  const clip = h.R < 4 * Math.hypot(X.W, X.H) // the shadow's edge may still be on screen: the throat is only inside it
  const blur = Math.abs(v) * SMEAR, w = Math.hypot(RING_W, blur), peak = RING_W / w, mean = (RING_W * 1.772) / RING_DZ
  const streak = blur / (blur + 4 * RING_W) // how much of it is streaked the way we fall, 0..1
  const spin = X.reduced ? 0 : SPIN * t, C = 4 + zc * zc
  for (let j = 0; j < rows; j++) {
    const py = (j + 0.5) * CH, dy = py - vy
    for (let i = 0; i < cols; i++) {
      const px = (i + 0.5) * CW, dx = px - vx, s = Math.sqrt(dx * dx + dy * dy) / f
      const B = 2 * zc - 4 * s, disc = B * B - 4 * C
      if (disc < 0 || B >= 0) continue // through the throat: the far side's sky
      const sq = Math.sqrt(disc), d = (-B - sq) / 2, z = zc + d, az = Math.abs(z)
      let L = a * WALL_LUM * Math.exp(-az / GLOW_FALL) * (1 + RIM * Math.exp(-sq / RIM_W))
      if (clip) { const e = Math.hypot(px - h.cx, py - h.cy) / h.R; L *= smooth((0.94 - e) / 0.12) }
      if (L < FLOOR) continue
      // the rings: fixed along the wall, so they rush past; smeared as they do; evened out where they crowd closer than a cell or two
      const q = z / RING_DZ, dr = (q - Math.round(q)) * RING_DZ, sp = (RING_DZ * f * sq) / (4 * d), res = smooth((sp - CH) / (2.5 * CH))
      const ring = res * peak * Math.exp(-((dr / w) ** 2)) + (1 - res) * mean
      // the filaments, twisted round through the throat and turning
      const ph = Math.atan2(dy, dx) - TWIST * Math.atan(z / 2) - spin
      const fil = 0.5 + 0.3 * Math.sin(FIL_N[0] * ph + 1.3 * z) + 0.2 * Math.sin(FIL_N[1] * ph - 0.8 * z + 2)
      const I = L * (RING_K * ring + FIL_K * fil * fil)
      if (I < FLOOR) continue
      const hc = hash(i + 911, j + 3301)
      let ch
      if (hc < streak * (0.4 + 0.6 * res)) ch = stroke(dx, dy) // streaked the way we fall
      else if (RING_K * ring > FIL_K * fil * fil && res > 0.5 && I > 0.25) ch = stroke(-dy, dx) // along a ring
      else { const P = POOLS[poolOf(Math.min(1, I) * 0.8)]; ch = P[Math.floor(hash(i + 17, j + Math.floor(z * 4)) * P.length)] }
      const heat = Math.min(1, 0.12 + 0.95 * Math.exp(-az / (1.4 * GLOW_FALL)) * Math.min(1.4, I))
      const blue = hash(i + 77, j + 1201) < BLUE_SHIFT * Math.exp(-az / BLUE_FALL) + (z > 0 ? 0.35 : 0) ? 0 : 1 // blueshifted near the throat
      put(T, ch, px, py, heat, Math.min(1.25, 0.2 + 0.85 * I), 0, blue)
    }
  }
}

// ---------------- the streaks ----------------
// As the push closes in, everything round the hole moves straight out from its middle, faster the further out (the hole,
// and all of it with it, grows at k = d ln R / d scroll): each light round it smears back toward the middle, as far as
// it moves in EXPOSURE of scroll, a line of strokes fading back from it. h: the hole as drawn; e: our speed, against the
// fastest (the faster, the brighter and the bluer)
function drawStreaks(X, h, k, e) {
  const { T, W, H } = X, { CH } = X.A, diag = Math.hypot(W, H), b = STREAK_LUM * e ** SOFT
  if (b < STAR_MIN) return
  for (const q of X.sk) {
    const r = q.g * h.R, ux = Math.cos(q.a), uy = Math.sin(q.a), px = h.cx + ux * r, py = h.cy + uy * r
    const len = Math.min(STREAK_LONG * diag, r * k * EXPOSURE), n = Math.floor(len / (0.8 * CH)), tx = px - ux * len, ty = py - uy * len
    if (n < 1 || Math.max(px, tx) < -CH || Math.min(px, tx) > W + CH || Math.max(py, ty) < -CH || Math.min(py, ty) > H + CH) continue
    const warm = q.blue < STREAK_BLUE * e ? 0 : 1, ch = stroke(ux, uy), lum = b * q.m
    for (let i = 0; i <= n; i++) {
      const l = lum * (1 - i / (n + 1)), x = px - ux * i * 0.8 * CH, y = py - uy * i * 0.8 * CH
      if (l < STAR_MIN) break
      if (x > -CH && x < W + CH && y > -CH && y < H + CH) put(T, ch, x, y, warm ? 0.45 + 0.45 * l : 0.5 + 0.45 * l, 0.15 + 0.85 * l, 0, warm)
    }
  }
}

// ---------------- the far side's sky ----------------
// how far the card's corners have opened, 0..1
const openOf = (X, u) => (X.reduced ? smooth : smoother)((u - X.card.rest + OPEN_LEAD) / OPEN)
// how much the open card hides the stars at x, y: 1 under its text, 0 clear of it
function cardMask(X, u, x, y) {
  const o = openOf(X, u)
  if (o <= 0) return 0
  const [x0, y0, x1, y1] = X.card.box, F = CLEAR * X.fs
  return o * smooth((x - x0 + F) / F) * smooth((x1 + F - x) / F) * smooth((y - y0 + F) / F) * smooth((y1 + F - y) / F)
}

// The stars, seen from zc with the view's centre at vx, vy; v: how fast the camera is going (throat radii a screen of
// scroll), which streaks them out from the centre. Hidden by the throat's wall until we are through. a: how much shows
function drawStars(X, u, zc, v, vx, vy, t, a, walls) {
  const { st, f, T, W, H } = X, { CH } = X.A, diag = Math.hypot(W, H), C = 4 + zc * zc
  const tw = X.reduced ? 0 : TWINKLE
  const one = (x3, y3, z3, m, warm, ph, role) => {
    const d = z3 - zc
    if (d < 0.4) return
    const sx = (f * x3) / d, sy = (f * y3) / d, px = vx + sx, py = vy + sy
    if (px < -0.3 * W || px > 1.3 * W || py < -0.3 * H || py > 1.3 * H) return
    if (walls) { // behind the wall?
      const B = 2 * zc - (4 * Math.hypot(sx, sy)) / f, disc = B * B - 4 * C
      if (disc >= 0 && B < 0 && (-B - Math.sqrt(disc)) / 2 < d) return
    }
    let lum = a * m * Math.min(1, (NEAR / d) ** 2) * smooth((DEPTH[1] - z3 + zc - 2) / (STAR_FAR * (DEPTH[1] - DEPTH[0]))) * (1 - tw + tw * Math.sin(1.7 * t + ph))
    if (!role) lum *= 1 - cardMask(X, u, px, py)
    if (lum < STAR_MIN) return
    const g = lum > 0.85 ? '*' : lum > 0.5 ? '+' : lum > 0.3 ? "'" : '.'
    const heat = warm ? 0.55 + 0.3 * lum : 0.5 + 0.45 * lum
    put(T, g, px, py, heat, 0.15 + 0.85 * lum, 0, warm)
    // its streak, back toward the view's centre: as far as it moves on screen in STREAK of scroll
    const r = Math.hypot(sx, sy), len = Math.min(STREAK_MAX * diag, (r / d) * Math.abs(v) * STREAK), n = Math.floor(len / (0.8 * CH))
    if (n < 1 || r < 1) return
    const ux = sx / r, uy = sy / r, ch = stroke(ux, uy)
    for (let k = 1; k <= n; k++) {
      const w = 1 - k / (n + 1), l = lum * w * 0.85
      if (l < STAR_MIN) break
      put(T, ch, px - ux * k * 0.8 * CH, py - uy * k * 0.8 * CH, heat * w, 0.15 + 0.85 * l, 0, warm)
    }
  }
  for (let k = 0; k < st.n; k++) one(st.x[k], st.y[k], st.z[k], st.m[k], st.warm[k], st.ph[k], false)
  // the card's star: brighter, warm white; it flares as the card opens
  const c = X.card, o = openOf(X, u), fl = 1 + FLARE * smooth((u - c.rest + OPEN_LEAD) / 0.08) * (1 - smooth((u - c.rest) / 0.25))
  if (X.reduced) { if (o > 0.01) put(T, '*', c.star[0], c.star[1], 0.95, 0.15 + ROLE_LUM * o, 0, 1) } // (still: only at its card, while it shows)
  else one(...X.roleStar, (ROLE_LUM * fl) / Math.min(1, (NEAR / ROLE_D) ** 2), 1, 0, true)
}

// this frame's glyphs, worked out once
function prep(X, h, u, t, E) {
  const F = X.F
  if (F.s === u && F.t === t && F.h === h) return F
  F.s = u
  F.t = t
  F.h = h
  for (const b of X.T.buckets.values()) b.n = 0
  const zc = zcOf(X, u), v = X.reduced ? 0 : (zcOf(X, u + 1e-3) - zcOf(X, u - 1e-3)) / 2e-3, vx = X.W / 2, vy = X.H / 2
  // is any of the wall still on screen? (past the throat it is only where the view's slope s > 1 and s^2 - 1 > s zc)
  const sMax = Math.max(Math.hypot(vx, vy), Math.hypot(X.W - vx, vy), Math.hypot(vx, X.H - vy), Math.hypot(X.W - vx, X.H - vy)) / X.f
  const walls = !X.reduced && u > TUNNEL && (zc < 0 || sMax * sMax - 1 > sMax * zc)
  const p = (u - DIVE[0]) / DIVE[1], e = X.reduced ? 0 : pushRate(p) / PUSH_MAX
  if (e > 0) drawStreaks(X, h, (Math.log(Math.max(1, bigOf(X.K) / E.R)) * pushRate(p)) / DIVE[1], e)
  if (walls) drawThroat(X, h, zc, v, vx, vy, t, smooth((u - TUNNEL) / TUNNEL_IN))
  const a = X.reduced ? smooth((u - SKY_IN[0]) / SKY_IN[1]) : smooth((u - TUNNEL) / TUNNEL_IN)
  if (a > 0) drawStars(X, u, zc, v, vx, vy, t, a, walls)
  F.front = render(X.T, 0)
  return F
}

// Over everything, v screens of scroll past the photographs, h: the hole as drawn (E: as the end view had it): the
// streaks, the throat and the far side's sky, then the card, and its links over it
export function over(ctx, K, h, v, E) {
  const X = make(K), dark = X.reduced ? smooth((v - VEIL[0]) / VEIL[1]) : STREAK_DIM * (pushRate((v - DIVE[0]) / DIVE[1]) / PUSH_MAX) ** SOFT // (reduced: the hole fades to black; else it dims behind the streaks)
  if (dark > 0.002) {
    ctx.setTransform(X.dpr, 0, 0, X.dpr, 0, 0)
    ctx.globalCompositeOperation = 'source-over'
    ctx.globalAlpha = dark
    ctx.fillStyle = '#000'
    ctx.fillRect(0, 0, X.W, X.H)
    ctx.globalAlpha = 1
  }
  const F = prep(X, h, v, X.reduced ? 0 : now(), E)
  if (F.front) addLayer(ctx, X.T, X.T.cv, X.T.glows, 1)
  drawCard(ctx, X, v)
}
export const hide = () => place(null)

// ---------------- the card ----------------
// its corners and its text, typed as its star comes to rest; its links put over their lines once they have typed
function drawCard(ctx, X, u) {
  if (u < X.card.rest - OPEN_LEAD - 0.01) return place(null)
  const { tx: x, tc, dpr, W, H } = X, key = u.toFixed(5)
  if (key !== X.key) { // it only changes with the scroll, so it is redrawn only then
    X.key = key
    x.setTransform(1, 0, 0, 1, 0, 0)
    x.globalCompositeOperation = 'source-over'
    x.globalAlpha = 1
    x.clearRect(0, 0, tc.width, tc.height)
    x.setTransform(dpr, 0, 0, dpr, 0, 0)
    x.globalCompositeOperation = 'lighter'
    x.textAlign = 'center'
    x.textBaseline = 'middle'
    x.font = X.font
    // the corners: they open out from its star to round its text
    const c = X.card, o = openOf(X, u)
    if (o >= 0.01) {
      const e = X.reduced ? 1 : o, [sx, sy] = c.star, [x0, y0, x1, y1] = c.box.map((v, k) => lerp(k % 2 ? sy : sx, v, e))
      x.fillStyle = `rgba(${CORNER_RGB},${(CORNER_A * o).toFixed(3)})`
      const cw = X.cw, lh = X.fs * 1.05
      for (const [cx, cy, ix, iy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) {
        x.fillText('+', cx, cy)
        for (let k = 1; k <= ARM; k++) {
          if (Math.abs(x1 - x0) > 2 * (k + 0.5) * cw) x.fillText('-', cx + ix * k * cw, cy)
          if (Math.abs(y1 - y0) > 2 * (k + 0.5) * lh && k < ARM) x.fillText('|', cx, cy + iy * k * lh)
        }
      }
    }
    // the letters
    for (const T of [0, 1]) {
      x.font = T ? X.fontT : X.font
      for (const q of X.slots) {
        if (q.T !== T) continue
        const a = u - q.at
        let ch = q.ch, rgb = q.rgb, al = 1
        if (X.reduced) al = smooth((u - c.rest + 0.05) / 0.15) // the whole card fades in as its star arrives
        else if (a < -SCRAMBLE) continue
        else if (a < 0) { // scrambling in its place, dim, then it locks
          ch = SCRAMBLE_SET[Math.floor(hash(Math.round(q.k * 1e4), Math.min(SWAPS - 1, Math.floor(((a + SCRAMBLE) / SCRAMBLE) * SWAPS))) * SCRAMBLE_SET.length)]
          al *= SCRAMBLE_ALPHA * smooth((a + SCRAMBLE) / (0.3 * SCRAMBLE))
        } else rgb = mix(q.rgb, HOT_RGB, 1 - smooth(a / COOL)) // white hot, cooling
        if (al < 0.02) continue
        x.fillStyle = `rgba(${rgb},${Math.min(1, al).toFixed(3)})`
        x.fillText(ch, q.x, q.y)
      }
    }
    const { gc, gx } = X
    gx.clearRect(0, 0, gc.width, gc.height)
    gx.filter = 'blur(3px)'
    gx.drawImage(tc, 0, 0, gc.width, gc.height)
    gx.filter = 'none'
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.globalCompositeOperation = 'source-over'
  ctx.drawImage(tc, 0, 0, W, H)
  ctx.globalCompositeOperation = 'lighter'
  ctx.globalAlpha = GLOW
  ctx.drawImage(X.gc, 0, 0, W, H)
  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'source-over'
  place(X.card.links.map((l) => (X.reduced ? u > X.card.rest + 0.1 : u > l.at + 0.02) ? l : null))
}

// ---------------- over the canvas ----------------
// D: made once, kept: each link, a real <a> over its line on the canvas (clear but for a ring while it has keyboard
// focus; in the tab order while it shows), and the links as a list for screen readers (there all along, out of the tab order)
let D = null
function dom() {
  if (D || !ROWS.length) return D
  const el = (tag, cls, attrs = {}, text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; for (const k in attrs) e.setAttribute(k, attrs[k]); e.textContent = text; return e }
  const out = (r) => (r.url.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noopener' })
  const root = el('div', 'contact')
  const as = ROWS.map((r) => root.appendChild(el('a', '', { href: r.url, ...out(r) }, `${r.label}: ${r.text}`)))
  for (const a of as) a.addEventListener('click', () => a.blur()) // (so coming back from the tab it opened doesn't ring it: keyboard focus still does)
  const list = el('section', 'visually-hidden')
  list.append(el('h2', '', {}, 'Contact'))
  const ul = list.appendChild(el('ul'))
  for (const r of ROWS) ul.appendChild(el('li')).appendChild(el('a', '', { href: r.url, tabindex: '-1', ...out(r) }, `${r.label}: ${r.text}`))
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
    if (b) ['--ux', '--uw', '--uy'].forEach((k, n) => a.style.setProperty(k, `${b.u[n].toFixed(1)}px`)) // (its underline: Skybackground.css)
  })
}

// ponytail: preview, /contact lands the page just before the push (once it is tall enough to). Delete once signed off
function land() {
  const H = document.querySelector('.sky')?.clientHeight || innerHeight, room = document.documentElement.scrollHeight - H - 2 // (Skybackground.jsx: its room, in px)
  if (room < (ROOM + LAND + 1) * H) return requestAnimationFrame(land)
  scrollTo(0, room - (ROOM + LAND) * H)
}
if (location.pathname.replace(/\/+$/, '').split('/').pop() === 'contact') requestAnimationFrame(land)
