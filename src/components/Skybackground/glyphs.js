// The projects section's drawing (showcase.js, sweep.js, ring.js):
// - the pictures, each loaded once, cropped to PIC_ASPECT and read back small, to sample;
// - where the star sky's own Einstein ring is (lensing.js), so a picture behind the hole rings round it in the same place;
// - the glyph lens: pictures lying behind the hole, drawn as the hole bends them, one glyph per cell of the hole's own
//   letter grid (ascii.js), cut where the hole hides them;
// - the real picture, resolving out of its glyphs cell by cell once it lies flat;
// - a project's card, typed in glyph by glyph as the experience section's roles are (grid.js).
import { R0, smooth } from './blackhole'
import { hash, bigger } from './name'

// ---------- the pictures ----------
export const PIC_ASPECT = 1.6 // each is shown this wide against its height (cropped to it, from its middle)
const SAMPLE_W = 192 // and sampled from a copy of it this many px wide
// ---------- the glyphs they are drawn in ----------
const RAMP = ' .:;+*xX#%@' // a cell's glyph by its pixel's brightness, darkest to brightest (the first: none)
const RAMP_GAMMA = 0.6 // below 1 gives dim pixels denser glyphs
const FLOOR = 0.04 // a pixel darker than this draws no glyph (its cell still hides the sky behind it: BACKING)
const LIFT = 1.9 // a dim pixel's colour is lifted toward this many times brighter (its glyph is a small one already)
const BACKING = 0.9 // how much a picture hides the stars behind it, cell by cell (0 = not at all)
const PIC_GLOW = 0.35, PIC_BLUR = 2 // its bloom: how strong, and how far (blur px on a third-size copy)
const SHADOW = 0.97 // nothing shows within this many of the hole's radii: its shadow (blackhole.js frame())
// ---------- the real picture, resolving out of its glyphs (drawReal) ----------
const RESOLVE_SOFT = 0.25 // each cell turns from its glyph to the picture over this much of the way
const RESOLVE_ORDER = 0.75 // what decides a cell's turn: how far it is from the hole (the far side first), against chance (the rest)
// ---------- a card's text (the experience section's look: grid.js) ----------
const TITLE_RGB = [244, 240, 248], LINE_RGB = [196, 192, 204], TAG_RGB = [150, 146, 164], LINK_RGB = [150, 200, 255] // its title, its line, its tags, its links (the roles' company blue)
const HOT_RGB = [255, 250, 242] // a letter as it locks, white hot
const SCRAMBLE = 0.025, SWAPS = 3, SCRAMBLE_ALPHA = 0.4, SCRAMBLE_SET = 'acemnorsuvxz' // before a letter locks it scrambles in its place: screens of scroll, glyphs, brightness
const COOL = 0.1 // once locked it cools to its colour over this, screens of scroll
export const TYPE = 0.18 // a card types out over this many screens of scroll, its first letter to its last
const TEXT_GLOW = 0.25, TEXT_BLUR = 3 // the bloom round it: how strong, and how far (blur px on a third-size copy)
const REDUCED_IN = 0.15 // reduced motion: a card fades in over this many screens of scroll instead
// its size, px: a FONT_W-th of the screen's width or a FONT_H-th of its height, whichever is less (tall screens:
// FONT_W_TALL, FONT_H_TALL, blended), from FONT_MIN to FONT_MAX (growing on big screens, name.js bigger)
const FONT_MIN = 13, FONT_MAX = 22, FONT_W = 62, FONT_H = 40, FONT_W_TALL = 26, FONT_H_TALL = 56
const TITLE = 1.3, SMALL = 0.8 // the title's size and the tags', against the rest
const LINE_GAP = 1.5 // line height, in font sizes
const PART_GAP = 0.45 // extra room between its parts (title, line, tags, links), in lines
const LINK_GAP = 3 // spaces between its links
const WORST_WASTE = 2 // a wrapped line runs at worst this many characters short of the column (cardHeight)
const DRAWN_EASE = 0.3 // cardDrawn eases up to the next px over this much of a px before the text's size rounds up to it
const LIGHT_CLEAR = 0.3 // no letter shows over the hole's light: it fades out over this many of the hole's radii outside it
export const TIPS = 5.1 // the hole's light reaches this many of its radii to each side: its disk's tips

const MONO = '"JetBrains Mono", Menlo, Consolas, monospace'
const lerp = (a, b, k) => a + (b - a) * k
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k))
function canvas(w, h, read = false) {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(w))
  c.height = Math.max(1, Math.round(h))
  return [c, c.getContext('2d', read ? { willReadFrequently: true } : undefined)]
}

// ---------------- the pictures ----------------
const PICS = new Map()
// the picture at url: { ready, w, h, data (its small copy's RGBA), img (the picture), crop (the part of it shown: x, y, w,
// h), aspect }, filled in once it has loaded. aspect: what it is cropped to, width over height (null: its own, uncropped)
export function picture(url, aspect = PIC_ASPECT) {
  const key = aspect ? url : url + '|own'
  let p = PICS.get(key)
  if (p) return p
  PICS.set(key, (p = { ready: false, url }))
  const img = new Image()
  img.onload = () => {
    const iw = img.naturalWidth, ih = img.naturalHeight, a = aspect || iw / ih, cw = Math.min(iw, ih * a), ch = cw / a
    const w = SAMPLE_W, h = Math.round(SAMPLE_W / a), [, x] = canvas(w, h, true)
    x.imageSmoothingQuality = 'high'
    x.drawImage(img, (iw - cw) / 2, (ih - ch) / 2, cw, ch, 0, 0, w, h)
    Object.assign(p, { ready: true, w, h, data: x.getImageData(0, 0, w, h).data, img, crop: [(iw - cw) / 2, (ih - ch) / 2, cw, ch], aspect: a })
  }
  img.src = url
  return p
}

// ---------------- the star sky's Einstein ring ----------------
// lensing.js's maths (not exported there), for one ray at a time: its camera distance (DISTANCE, further back on very
// tall screens: chooseDistance) and how far round the hole a ray swings past straight on (bendTable)
const DISTANCE = 14 // lensing.js DISTANCE
const shadowAngle = (D) => Math.asin((Math.sqrt(27) * Math.sqrt(1 - 2 / D)) / D)
function distanceOf(W, H, S) {
  const rs = 0.98 * R0 * 1.28 * S, want = (rs * 2.4) / Math.hypot(W / 2, H / 2 + 0.02 * S)
  if (shadowAngle(DISTANCE) <= want) return DISTANCE
  let lo = DISTANCE, hi = 400
  for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (shadowAngle(m) > want) lo = m; else hi = m }
  return hi
}
function bend(D, th) {
  const acc = (u) => -u + 3 * u * u, h = 0.01
  let u = 1 / D, v = Math.sqrt(1 - 2 / D) / Math.tan(th) / D, phi = 0, dphi = 30
  for (let k = 0; k < 20000; k++) {
    const k1u = v, k1v = acc(u), k2u = v + 0.5 * h * k1v, k2v = acc(u + 0.5 * h * k1u)
    const k3u = v + 0.5 * h * k2v, k3v = acc(u + 0.5 * h * k2u), k4u = v + h * k3v, k4v = acc(u + h * k3u)
    const un = u + (h / 6) * (k1u + 2 * k2u + 2 * k3u + k4u), vn = v + (h / 6) * (k1v + 2 * k2v + 2 * k3v + k4v)
    if (un <= 0) { dphi = phi + (h * u) / (u - un); break }
    if (un > 0.5) break
    u = un
    v = vn
    phi += h
  }
  return Math.max(dphi - (Math.PI - th), 0)
}
let RING = { D: 0, k: 0 }
// The sky's Einstein ring, in the hole's radii (as drawn): where a ray is bent by just its own angle from the hole, so what
// lies straight behind the hole shows there, all the way round (about 1.8 of its radii; more on very tall screens)
export function ringOf(W, H, S) {
  const D = distanceOf(W, H, S)
  if (D !== RING.D) {
    const sh = shadowAngle(D)
    let lo = sh * 1.0001, hi = Math.PI / 2
    for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (bend(D, m) > m) lo = m; else hi = m }
    RING = { D, k: (0.98 * lo) / sh } // (lensing.js puts the shadow's edge, angle sh, 0.98 of the hole's radius out)
  }
  return RING.k
}

// ---------------- the glyph lens ----------------
// a layer of lensed pictures, on the hole's letter grid (art: ascii.js createArt). Each glyph of RAMP is drawn once, white,
// into a slot of whole device px (at: a cell and PAD px round it), to be stamped cell by cell and then coloured by a
// one-pixel-a-cell image. All of it is worked only inside the box round the cells lit (box, device px), not the whole screen
export function createLens(W, H, dpr, art) {
  const { cols, rows, CW, CH, font } = art
  const [cv, x] = canvas(W * dpr, H * dpr), [cc, cx] = canvas(cols, rows), [bc, bx] = canvas(cols, rows), [gc, gx] = canvas(W / 3, H / 3)
  const sw = 2 * Math.ceil(CW * dpr / 2 + 2), sh = 2 * Math.ceil(CH * dpr / 2 + 2), [at, ax] = canvas(sw * RAMP.length, sh)
  ax.setTransform(dpr, 0, 0, dpr, 0, 0)
  Object.assign(ax, { font, fillStyle: '#fff', textAlign: 'center', textBaseline: 'middle' })
  for (let i = 1; i < RAMP.length; i++) ax.fillText(RAMP[i], (i + 0.5) * (sw / dpr), sh / 2 / dpr)
  const n = cols * rows
  return { W, H, dpr, A: art, cv, x, cc, cx, ci: cx.createImageData(cols, rows), bc, bx, bi: bx.createImageData(cols, rows), gc, gx, at, sw, sh, ks: new Int32Array(n), gs: new Uint8Array(n), key: '', any: false, box: null }
}

// Draws srcs, pictures lying behind the hole h (blackhole.js hole(), as drawn), as it bends them. Each: { pic (picture()),
// x, y: its middle, px from the hole's centre, where it would be seen were there no hole; bx, by: its half width and
// height, px; tE: the Einstein radius, px (0: no bending); a: how much of it shows, 0..1 }. Pictures over one another mix.
// Each cell is traced back to where its light left the plane behind (the lens equation, β = θ − θE² θ/|θ|²), which
// gives every image of a picture at once: the arc, and the counter-image across the hole. Lensing keeps surface
// brightness, so each cell is as bright as the pixel it lands on, however stretched. Redrawn only when something moved
export function drawLens(ctx, L, h, srcs) {
  let key = `${h.cx} ${h.cy} ${h.R}`
  for (const s of srcs) key += `|${s.pic.ready} ${s.pic.url} ${s.x} ${s.y} ${s.bx} ${s.by} ${s.tE} ${s.a}`
  if (key !== L.key) {
    L.key = key
    paint(L, h, srcs)
  }
  if (!L.any) return
  const [bx, by, bw, bh] = L.box, d = L.dpr
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.globalCompositeOperation = 'source-over'
  ctx.drawImage(L.cv, bx, by, bw, bh, bx, by, bw, bh)
  ctx.setTransform(d, 0, 0, d, 0, 0)
  ctx.globalCompositeOperation = 'lighter'
  ctx.globalAlpha = PIC_GLOW
  ctx.drawImage(L.gc, 0, 0, L.W, L.H)
  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'source-over'
}

function paint(L, h, srcs) {
  const { cols, rows, CW, CH, G, mask } = L.A, cd = L.ci.data, bd = L.bi.data, x = L.x, dpr = L.dpr, top = RAMP.length - 1
  L.any = false
  x.setTransform(1, 0, 0, 1, 0, 0)
  if (L.box) x.clearRect(...L.box) // (what the last paint lit)
  L.box = null
  const live = srcs.filter((s) => s.pic.ready && s.a > 0.004 && s.bx > 0.5 && s.by > 0.5)
  if (!live.length) return
  cd.fill(0)
  bd.fill(0)
  // the cells anything can show in: each picture, pushed out by up to its tE (its arc), and within tE of the hole (its counter-image)
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
  for (const s of live) {
    const e = s.tE
    x0 = Math.min(x0, h.cx + s.x - s.bx - e, h.cx - e)
    x1 = Math.max(x1, h.cx + s.x + s.bx + e, h.cx + e)
    y0 = Math.min(y0, h.cy + s.y - s.by - e, h.cy - e)
    y1 = Math.max(y1, h.cy + s.y + s.by + e, h.cy + e)
  }
  const i0 = Math.max(0, Math.floor(x0 / CW)), i1 = Math.min(cols - 1, Math.floor(x1 / CW)), j0 = Math.max(0, Math.floor(y0 / CH)), j1 = Math.min(rows - 1, Math.floor(y1 / CH))
  const r2min = (SHADOW * h.R) ** 2
  let n = 0, li0 = cols, li1 = -1, lj0 = rows, lj1 = -1
  for (let j = j0; j <= j1; j++) {
    const Y = (j + 0.5) * CH - h.cy
    for (let i = i0; i <= i1; i++) {
      const X = (i + 0.5) * CW - h.cx, r2 = X * X + Y * Y
      if (r2 < r2min) continue // (the shadow: those rays fell in)
      let r = 0, g = 0, b = 0, cover = 0
      for (const s of live) {
        const f = (s.tE * s.tE) / r2
        const u = (X * (1 - f) - s.x) / (2 * s.bx) + 0.5, v = (Y * (1 - f) - s.y) / (2 * s.by) + 0.5
        if (!(u >= 0 && u < 1 && v >= 0 && v < 1)) continue
        const P = s.pic, o = 4 * (Math.floor(v * P.h) * P.w + Math.floor(u * P.w))
        r += P.data[o] * s.a
        g += P.data[o + 1] * s.a
        b += P.data[o + 2] * s.a
        if (s.a > cover) cover = s.a
      }
      if (!cover) continue
      const k = j * cols + i, lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
      bd[4 * k + 3] = 255 * BACKING * cover
      if (i < li0) li0 = i
      if (i > li1) li1 = i
      if (j < lj0) lj0 = j
      if (j > lj1) lj1 = j
      if (lum < FLOOR) continue
      const lift = 1 + (LIFT - 1) * (1 - Math.min(1, lum))
      cd[4 * k] = r * lift
      cd[4 * k + 1] = g * lift
      cd[4 * k + 2] = b * lift
      cd[4 * k + 3] = 255
      L.ks[n] = k
      L.gs[n++] = Math.min(top, 1 + Math.floor(lum ** RAMP_GAMMA * top))
    }
  }
  if (li1 < 0) return
  L.cx.putImageData(L.ci, 0, 0)
  L.bx.putImageData(L.bi, 0, 0)
  const { at, sw, sh } = L, gw = cols * CW * dpr, gh = rows * CH * dpr
  // the box round the cells lit, a cell over (the backing's soft edge), in whole device px; everything below stays inside it
  const bx0 = Math.max(0, Math.floor((li0 - 1) * CW * dpr)), by0 = Math.max(0, Math.floor((lj0 - 1) * CH * dpr))
  L.box = [bx0, by0, Math.min(L.cv.width, Math.ceil((li1 + 2) * CW * dpr)) - bx0, Math.min(L.cv.height, Math.ceil((lj1 + 2) * CH * dpr)) - by0]
  x.globalCompositeOperation = 'source-over'
  x.save()
  x.beginPath()
  x.rect(...L.box)
  x.clip()
  for (let q = 0; q < n; q++) { // each glyph's shape, white
    const k = L.ks[q]
    x.drawImage(at, L.gs[q] * sw, 0, sw, sh, Math.round(G.px[k] * dpr) - sw / 2, Math.round(G.py[k] * dpr) - sh / 2, sw, sh)
  }
  x.imageSmoothingEnabled = false
  x.globalCompositeOperation = 'source-in' // coloured, cell by cell
  x.drawImage(L.cc, 0, 0, gw, gh)
  x.imageSmoothingEnabled = true
  x.globalCompositeOperation = 'destination-over' // on the dark the picture is, hiding the stars behind it
  x.drawImage(L.bc, 0, 0, gw, gh)
  x.globalCompositeOperation = 'destination-out' // and cut where the hole hides it: its shadow, and its gas in front (ascii.js mask)
  x.drawImage(mask, 0, 0, gw, gh)
  x.restore()
  const k3 = L.gc.width / L.cv.width, [bx, by, bw, bh] = L.box
  L.gx.clearRect(0, 0, L.gc.width, L.gc.height)
  L.gx.filter = `blur(${PIC_BLUR}px)`
  L.gx.drawImage(L.cv, bx, by, bw, bh, bx * k3, by * k3, bw * k3, bh * k3)
  L.gx.filter = 'none'
  L.any = true
}

// ---------------- the real picture ----------------
// The real picture pic over its glyphs, lying flat in the box P (css px) on screen, u of the way resolved out of them (0:
// all glyphs, 1: all picture), cell by cell on the hole's letter grid (L: createLens): the far side from the hole h first,
// the near side, where its pull lets go last, last (reduced motion: the whole picture fades in instead)
export function drawReal(ctx, L, h, pic, P, u, reduced) {
  if (!pic.ready || u <= 0.002) return
  const { CW, CH } = L.A, d = L.dpr, [sx, sy, sw, sh] = pic.crop
  const X0 = Math.round(P.x * d), Y0 = Math.round(P.y * d), X1 = Math.round((P.x + P.w) * d), Y1 = Math.round((P.y + P.h) * d), kx = sw / (X1 - X0), ky = sh / (Y1 - Y0)
  if (X1 <= X0 || Y1 <= Y0) return
  const put = (x0, y0, x1, y1) => ctx.drawImage(pic.img, sx + (x0 - X0) * kx, sy + (y0 - Y0) * ky, (x1 - x0) * kx, (y1 - y0) * ky, x0, y0, x1 - x0, y1 - y0) // (a box of whole device px, so cells meet with no seams)
  ctx.save() // (all put back as it was: the hole's letters are drawn next, at the dpr scale)
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.globalCompositeOperation = 'source-over'
  if (u >= 1 || reduced) {
    ctx.globalAlpha = Math.min(1, u)
    put(X0, Y0, X1, Y1)
    ctx.restore()
    return
  }
  const far = Math.hypot(Math.max(Math.abs(P.x - h.cx), Math.abs(P.x + P.w - h.cx)), Math.max(Math.abs(P.y - h.cy), Math.abs(P.y + P.h - h.cy)))
  const near = Math.hypot(h.cx - Math.max(P.x, Math.min(h.cx, P.x + P.w)), h.cy - Math.max(P.y, Math.min(h.cy, P.y + P.h)))
  const full = new Path2D()
  for (let j = Math.floor(P.y / CH); j * CH < P.y + P.h; j++) {
    const y0 = Math.max(Y0, Math.round(j * CH * d)), y1 = Math.min(Y1, Math.round((j + 1) * CH * d))
    for (let i = Math.floor(P.x / CW); i * CW < P.x + P.w; i++) {
      const x0 = Math.max(X0, Math.round(i * CW * d)), x1 = Math.min(X1, Math.round((i + 1) * CW * d))
      if (x1 <= x0 || y1 <= y0) continue
      const r = Math.hypot((i + 0.5) * CW - h.cx, (j + 0.5) * CH - h.cy), turn = RESOLVE_ORDER * (r > far ? 0 : (far - r) / Math.max(1, far - near)) + (1 - RESOLVE_ORDER) * hash(j * 4099 + i, 7)
      const a = smooth((u - Math.min(1, turn) * (1 - RESOLVE_SOFT)) / RESOLVE_SOFT)
      if (a > 0.998) full.rect(x0, y0, x1 - x0, y1 - y0)
      else if (a > 0.004) {
        ctx.globalAlpha = a
        put(x0, y0, x1, y1)
      }
    }
  }
  ctx.globalAlpha = 1
  ctx.clip(full)
  put(X0, Y0, X1, Y1)
  ctx.restore()
}

// ---------------- the cards ----------------
// the card text's size on a W x H screen, tw of the way from the wide layout to the tall one (unrounded: drawn at Math.round of it)
export const fontOf = (W, H, tw) => (Math.max(FONT_MIN, Math.min(FONT_MAX * bigger(W, H), lerp(Math.min(W / FONT_W, H / FONT_H), Math.min(W / FONT_W_TALL, H / FONT_H_TALL), tw))))

const wrap = (str, cols, sep = ' ') => { // (grid.js's; sep: what goes between its words on a line)
  const out = [], words = String(str || '').split(/\s+/).filter(Boolean)
  let i = 0
  while (i < words.length) {
    let l = words[i++]
    while (i < words.length && l.length + sep.length + words[i].length <= cols) l += sep + words[i++]
    while (l.length > cols) { out.push(l.slice(0, cols)); l = l.slice(cols) }
    out.push(l)
  }
  return out
}

// Project p's card, its text fs px, laid out in a column colW px wide (mx: any 2D context, to measure with): its glyphs
// ({ ch, rgb, fi: its font, dx, dy: its middle from the card's top left, k: when it types, 0..1 }), its links' boxes
// ({ name, href, x0, y0, x1, y1 } from the same corner), how wide it runs and how tall it is
export function layCard(p, colW, fs, mx) {
  const px = [fs, Math.round(fs * TITLE), Math.round(fs * SMALL)], fonts = px.map((q) => `500 ${q}px ${MONO}`)
  const cw = fonts.map((f) => { mx.font = f; return mx.measureText('M').width })
  const rows = []
  let y = 0
  const add = (fi, rgb, str, gap, sep) => wrap(str, Math.max(8, Math.floor(colW / cw[fi])), sep).forEach((l, n) => {
    const prev = rows.at(-1)
    if (prev) y += ((px[prev.fi] + px[fi]) / 2) * LINE_GAP + (n ? 0 : gap * fs * LINE_GAP)
    rows.push({ fi, rgb, str: l, y })
  })
  add(1, TITLE_RGB, p.title, 0)
  add(0, LINE_RGB, p.line, PART_GAP)
  add(2, TAG_RGB, (p.tags || []).join(' / '), PART_GAP)
  const ls = Object.entries(p.links || {}).filter(([, href]) => href), lr = rows.length
  if (ls.length) add(0, LINK_RGB, ls.map(([name]) => `[${name}]`).join(' '), PART_GAP, ' '.repeat(LINK_GAP))
  const y0 = rows[0].y - 0.75 * px[rows[0].fi], last = rows.at(-1), chars = []
  rows.forEach((r) => [...r.str].forEach((ch, col) => ch !== ' ' && chars.push({ ch, rgb: r.rgb, fi: r.fi, dx: (col + 0.5) * cw[r.fi], dy: r.y - y0 })))
  chars.forEach((q, i) => (q.k = i / Math.max(1, chars.length - 1)))
  let r = lr, from = 0 // (each link's box over its [name] as wrapped: found in its row, the next row if it wrapped)
  const links = ls.map(([name, href]) => {
    const tok = `[${name}]`
    if (r < rows.length - 1 && !rows[r].str.includes(tok, from)) { r++; from = 0 }
    const col = Math.max(0, rows[r].str.indexOf(tok, from)), ry = rows[r].y - y0
    from = col + tok.length
    return { name, href, x0: col * cw[0], x1: from * cw[0], y0: ry - 0.75 * fs, y1: ry + 0.75 * fs }
  })
  return { chars, links, fonts, px, w: Math.max(...rows.map((r) => r.str.length * cw[r.fi])), h: last.y - y0 + 0.75 * px[last.fi] }
}

// About how tall project p's card is in a column colW px wide, its text fs px (unrounded): as layCard lays it out, but
// counting its lines as fractions (plus half a line a part, about what wrapping adds), so it changes smoothly with the
// screen: what's around a card can be sized from this without jumping as its text reflows. worst: about the most it
// could be, as drawn: its text half a px bigger (it's drawn at a whole px), each line WORST_WASTE characters short, and
// a part of x lines' worth taking all it might, smoothly (1 up to half a line, then 2x up to 1, then x + 1)
export function cardHeight(p, colW, fs, worst = false) {
  if (worst) fs += 0.5
  const most = (x) => Math.max(1, Math.min(2 * x, x + 1))
  const lines = (str, k) => (worst ? most(String(str || '').length / Math.max(1, colW / (0.6 * fs * k) - WORST_WASTE)) : (String(str || '').length * 0.6 * fs * k) / colW + 0.5) // (JetBrains Mono: 0.6 of its size across)
  const links = worst ? lines(Object.entries(p.links || {}).filter(([, href]) => href).map(([name]) => `[${name}]`).join(' '.repeat(LINK_GAP)), 1) : 1
  const parts = [[lines(p.title, TITLE), TITLE], [lines(p.line, 1), 1], [lines((p.tags || []).join(' / '), SMALL), SMALL], [links, 1]]
  return parts.reduce((h, [n, k]) => h + n * k * fs * LINE_GAP, 0) + (parts.length - 2) * PART_GAP * fs * LINE_GAP
}

// At least as tall as project p's card as drawn (layCard) in a column colW px wide, its text fs px (unrounded), yet
// changing smoothly with the screen: each part's lines as wrapped, eased from the count a column narrower over its last
// column's width, and the whole eased to the next px up over the last DRAWN_EASE of a px before fs rounds up to it. So
// taller than the card only just before it reflows (cardHeight's worst is about as tall, but can fall a little short)
export function cardDrawn(p, colW, fs) {
  const at = (q) => {
    const px = [q, Math.round(q * TITLE), Math.round(q * SMALL)], ls = Object.entries(p.links || {}).filter(([, href]) => href)
    const parts = [[p.title, 1], [p.line, 0], [(p.tags || []).join(' / '), 2], [ls.map(([name]) => `[${name}]`).join(' '), 0, ' '.repeat(LINK_GAP)]]
    let h = 0, n = 0
    for (const [str, fi, sep] of parts) {
      const c = colW / (0.6 * px[fi]), m = Math.floor(c), lines = (k) => wrap(str, Math.max(8, k), sep).length, l = lines(m) // (0.6: as cardHeight, a hair over layCard's measure, so never more columns than it)
      if (l) h += lerp(lines(m - 1), l, c - m) * px[fi] * LINE_GAP + (n++ ? PART_GAP * q * LINE_GAP : 0)
    }
    return h
  }
  const q = Math.round(fs)
  return lerp(at(q), at(q + 1), smooth((fs + 0.5 - q - (1 - DRAWN_EASE)) / DRAWN_EASE))
}

// the cards' text layer, W x H, redrawn only when it changes, and worked only inside the box round the cards (box, device px)
export function createText(W, H, dpr) {
  const [tc, tx] = canvas(W * dpr, H * dpr), [gc, gx] = canvas(W / 3, H / 3)
  return { W, H, dpr, tc, tx, gc, gx, key: '', box: null }
}

// how far (x, y) is outside the hole h's light, in its radii (< 0: in it): past its disk's tips, or above its arch and disk,
// or below its lower ring (grid.js lightGap, holeTop)
const holeTop = (dx) => { const a = Math.abs(dx); return a < 2.6 ? 1.95 * Math.sqrt(1 - (a / 2.6) ** 2) + 0.15 : a < TIPS ? 0.5 : 0 }
export const lightGap = (h, x, y) => { const ax = Math.abs(x - h.cx) / h.R; return Math.max(ax - TIPS, Math.abs(y - h.cy) / h.R - (y > h.cy ? 0.6 : 1) * holeTop(ax)) }

// Types cards out: each { C (layCard), x, y: its top left on screen, t: screens of scroll since it began typing, a: how
// much of it shows }, each letter scrambling in its place, locking white hot, then cooling to its colour (reduced: the
// whole card fades in instead). None of it shows over the hole h's light
export function drawCards(ctx, T, cards, h, reduced) {
  if (!cards.length) return
  const key = `${h.cx} ${h.cy} ${h.R} ` + cards.map((c) => `${c.x} ${c.y} ${c.t.toFixed(5)} ${c.a.toFixed(4)}`).join('|')
  const { tx: x, tc, dpr } = T
  if (key !== T.key) {
    T.key = key
    x.setTransform(1, 0, 0, 1, 0, 0)
    x.globalCompositeOperation = 'source-over'
    if (T.box) x.clearRect(...T.box)
    const pad = Math.max(...cards.map((c) => c.C.px[1])), x0 = Math.min(...cards.map((c) => c.x)) - pad, y0 = Math.min(...cards.map((c) => c.y)) - pad // (room for the glow)
    const l = Math.max(0, Math.floor(x0 * dpr)), t = Math.max(0, Math.floor(y0 * dpr))
    T.box = [l, t, Math.min(tc.width, Math.ceil((Math.max(...cards.map((c) => c.x + c.C.w)) + pad) * dpr)) - l, Math.min(tc.height, Math.ceil((Math.max(...cards.map((c) => c.y + c.C.h)) + pad) * dpr)) - t]
    x.setTransform(dpr, 0, 0, dpr, 0, 0)
    x.globalCompositeOperation = 'lighter'
    x.textAlign = 'center'
    x.textBaseline = 'middle'
    const snap = (v) => Math.round(v * dpr) / dpr
    for (const c of cards) {
      let font = -1
      for (const [n, q] of c.C.chars.entries()) {
        const a = c.t - TYPE * q.k, qx = snap(c.x + q.dx), qy = snap(c.y + q.dy)
        if (a < -SCRAMBLE && !reduced) continue
        const f = c.C.px[q.fi], gl = Math.min(lightGap(h, qx - 0.3 * f, qy), lightGap(h, qx, qy), lightGap(h, qx + 0.3 * f, qy)) - (0.5 * f) / h.R // (the glyph's edge)
        let al = c.a * smooth(gl / LIGHT_CLEAR), ch = q.ch, rgb = q.rgb
        if (reduced) al *= smooth(c.t / REDUCED_IN)
        else if (a < 0) { // scrambling in its place, dim, then it locks
          ch = SCRAMBLE_SET[Math.floor(hash(n * 977 + 13, Math.min(SWAPS - 1, Math.floor(((a + SCRAMBLE) / SCRAMBLE) * SWAPS))) * SCRAMBLE_SET.length)]
          al *= SCRAMBLE_ALPHA * smooth((a + SCRAMBLE) / (0.3 * SCRAMBLE))
        } else rgb = mix(q.rgb, HOT_RGB, 1 - smooth(a / COOL))
        if (al < 0.02) continue
        if (q.fi !== font) x.font = c.C.fonts[(font = q.fi)]
        x.fillStyle = `rgba(${rgb},${Math.min(1, al).toFixed(3)})`
        x.fillText(ch, qx, qy)
      }
    }
    const k3 = T.gc.width / tc.width, [bx, by, bw, bh] = T.box
    T.gx.clearRect(0, 0, T.gc.width, T.gc.height)
    T.gx.filter = `blur(${TEXT_BLUR}px)`
    T.gx.drawImage(tc, bx, by, bw, bh, bx * k3, by * k3, bw * k3, bh * k3)
    T.gx.filter = 'none'
  }
  const [bx, by, bw, bh] = T.box, k3 = T.gc.width / tc.width
  if (bw < 1 || bh < 1) return
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.globalCompositeOperation = 'source-over'
  ctx.drawImage(tc, bx, by, bw, bh, bx, by, bw, bh)
  ctx.globalCompositeOperation = 'lighter'
  ctx.globalAlpha = TEXT_GLOW
  ctx.drawImage(T.gc, bx * k3, by * k3, bw * k3, bh * k3, bx, by, bw, bh)
  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'source-over'
}
