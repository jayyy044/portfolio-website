import { useEffect, useRef } from 'react'
import { createStars, drawStars } from './stars'
import { createNebula, drawNebula } from './nebula'
import { reveal, hole, rest, smooth, INTRO_END } from './blackhole'
import { createLensing } from './lensing'
import { createArt, drawArt, composeArt } from './ascii'
import { createName, drawName, nameMoving, REVEAL_END } from './name'
import { createAsteroid, drawAsteroidUnder, drawAsteroidOver, impactOf, asteroidBusy, ENTER } from './asteroid'
import * as EXP from './grid' // the experience section after the story: the spacetime sheet, adds EXP.ROOM screens of scroll after ROOM_END
import { createAbout, drawAbout, cameraAt, storyOf, farOf, steerOf, knockOf, ROOM_END, ABOUT } from './about'
import './Skybackground.css'

// ?tune on the dev server: sliders for the wide-colour screens' colour (tune.js); a build drops this
if (import.meta.env.DEV && new URLSearchParams(location.search).has('tune')) addEventListener('load', () => import('./tune.js').then((m) => m.default()))

const FPS = 30 // redraws a second: the letters and the sky's motion are both slow enough; scrolling, the shock front and the name coming out redraw every frame
const SPEED = 1.75 // how fast the clock runs: 2 = twice as fast, 0.5 = half
const SWAY_X = 14, SWAY_Y = 9 // how far the whole sky sways, in px
const MOVE_ROOM = 1 // screens of scroll, after the intro, that take the hole down to its resting place
const ROOM = Math.max(MOVE_ROOM, REVEAL_END, ROOM_END + EXP.ROOM) // the page's scroll room, in screens: the hole settles, the name comes out of it (name.js), the asteroid smashes it and, falling on, writes the about-me (about.js), then the asteroid falls into the hole (asteroid.js)
const SCROLL_EASE = 8 // how quickly the hole catches up with the scroll, per second: higher follows tighter, lower glides more
const STORY_SPEED = 1.2 // the fastest the asteroid's story plays (from its entrance to the end), in screens of scroll a second: scroll faster and it plays at this pace, catching up after, so the camera never whips; lower = calmer, Infinity = follows the scroll however fast
const STORY_LAG = 2.15 // the furthest the story may trail the scroll, in screens: falling behind, it is let go faster than STORY_SPEED, smoothly, the further behind it is, never this far, so it never plays on for seconds after you stop or turn back; Infinity = no limit
const STORY_EASE_IN = 0.3 // coming down, the story slows to STORY_SPEED over this many screens before the asteroid's entrance (nothing moves there yet), so it starts with no jolt (0 = none)
const HINT_AFTER = 0 // the "scroll" hint at the bottom comes in this long after the intro ends, in clock seconds (SPEED)
const HINT_FADE = 0 // and fades in over this long
const HINT_GONE = 0.12 // screens of scroll that fade it out (it comes back at the top)
const SKIP_INTRO = false // true, for tuning: start at the end of the intro, hole already where the scroll puts it
// too slow a device for the experience section's way out gets its lite one (grid.js LITE), for the rest of the visit: once the
// median of the last LITE_N frame times (rAF to rAF, after a frame that drew) is over LITE_MS. Over iOS Low Power Mode's 30 fps
// (33 ms), 60/120 Hz frames and 24 Hz screens (42 ms). The median shrugs off a hitch or a hidden tab's gap; left out: the
// intro, and LITE_GRACE after it and after a resize
const LITE_MS = 45, LITE_N = 24, LITE_GRACE = 1000

// dev only: the sky is set up once, in an effect that hot updates don't re-run, so a knob edit
// would change nothing on screen. Reload instead (with SKIP_INTRO the scroll position survives it)
import.meta.hot?.on('vite:beforeUpdate', () => location.reload())

// Fixed full-screen canvas behind the page: the sky (ray-traced around the hole,
// or a flat 2D one if WebGL isn't there), the black hole, and later the comet.
// Owns sizing, the intro clock and the frame loop; each layer lives in its own module.
export default function Skybackground() {
  const canvasRef = useRef(null)
  const probeRef = useRef(null)
  const hintRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const probe = probeRef.current // 100svh: the short viewport, a phone's toolbar showing
    const hint = hintRef.current
    const ctx = canvas.getContext('2d')
    const bg = document.createElement('canvas') // the flat sky's still parts
    const bctx = bg.getContext('2d')
    const lens = createLensing()
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    let t = reduced || SKIP_INTRO ? INTRO_END : 0 // the intro clock, in seconds; reduced motion skips the intro
    // no scrolling until the intro is over (index.css: html.locked)
    const root = document.documentElement
    let locked = t < INTRO_END
    root.classList.toggle('locked', locked)
    // the intro starts the story from the top, so the page does too: a reload would otherwise land mid-page
    // and, the intro over, the story would play itself down to there. Skipping the intro, the reload keeps its place
    history.scrollRestoration = locked ? 'manual' : 'auto'
    if (locked) window.scrollTo(0, 0)
    let W = 0, H = 0, dpr = 1, S, nebula, stars, art, line, ast, ab, ex, cam, raf, dprQuery, buildTimer
    let last = 0, acc = 0, lastScroll = 0, flatReady = false, hintO = '0', sAt = 0 // sAt: where in the story the reader's last scroll put it, in screens
    let B, sS = 0, lastTarget = null // the hole's resting place (rest()); the scroll it follows, eased, in screens; the scroll it followed last frame
    let drew = false, calm = 0, laps = [] // (lite: did the last frame draw; no frame times kept until calm; the last LITE_N kept)
    root.classList.toggle('lite', EXP.LITE.on) // (?lite; the class only tells the outside: nothing styles it)

    // the hole at clock ti, as far toward its resting place as the eased scroll has taken it, seen through the camera
    const holeAt = (ti) => farOf(hole(ti, W, H, S, smooth(sS / MOVE_ROOM), B), cam)

    // the camera: the story's, then the experience section's
    const camAt = (s) => EXP.camera(ex, s, cameraAt(ab, ast, s))

    // w, h: the canvas in css px; pw, ph: in device px
    function resize(w, h, pw, ph) {
      const first = !W
      calm = performance.now() + LITE_GRACE
      W = w
      H = h
      dpr = pw / w // the real scale, so whole device pixels really are whole
      S = Math.min(H, W / 1.35) // one unit of the black hole's maths, in px
      B = rest(W, Math.min(H, probe.clientHeight || H), S) // it rests inside the short viewport, so a toolbar never hides it
      if (first && t >= INTRO_END) sS = Math.min(Math.max(window.scrollY / H, 0), ROOM) // no intro: start where the scroll is, no glide
      line = createName(W, H, dpr, B)
      canvas.width = pw
      canvas.height = ph
      flatReady = false // the fallback sky is only built if it's needed
      art = createArt(W, H, dpr, S)
      ast = createAsteroid(W, H, dpr, B, line, art)
      ab = createAbout(W, H, dpr, line, ast, reduced)
      ex = EXP.create(W, H, dpr, B, art, S, reduced)
      cam = camAt(sS)
      lens.fit(W, H, S, dpr)
      // updates up front so the letters' trail is already there; one is enough mid-resize
      for (let i = first ? 0 : 3; i < 4; i++) {
        const ti = t - (3 - i) / FPS
        drawArt(art, ti, 1 / FPS, holeAt(ti))
      }
      acc = 1 / FPS // redraw on the very next frame
    }

    // the fallback sky (no WebGL): built the first time it's needed at this size
    function buildFlatSky() {
      // the background overhangs the screen by the sway, and is drawn 1:1 so the faint stars stay sharp
      const bw = W + 2 * SWAY_X, bh = H + 2 * SWAY_Y
      bg.width = Math.round(bw * dpr)
      bg.height = Math.round(bh * dpr)
      bctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const grad = bctx.createRadialGradient(bw / 2, bh / 2, 0, bw / 2, bh / 2, Math.hypot(bw, bh) / 2)
      grad.addColorStop(0, '#04060c')
      grad.addColorStop(1, '#000000')
      bctx.fillStyle = grad
      bctx.fillRect(0, 0, bw, bh)
      stars = createStars(bctx, W, H, dpr, SWAY_X, SWAY_Y)
      nebula = createNebula(W, H, S)
      flatReady = true
    }

    // h: the hole now
    function draw(rv, scroll, h) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.globalCompositeOperation = 'source-over' // start clean, whatever a layer left behind
      ctx.globalAlpha = 1
      ctx.filter = 'none'
      ctx.fillStyle = '#000'
      ctx.fillRect(0, 0, W, H)
      // the sky stays dark until the flash's shock front sweeps out and uncovers it
      let lensed = false
      if (rv) {
        if (!lens.tried) lens.init() // normally built already, while the ring was drawing
        // reduced motion: the sky holds still (near the hole the lensing turns a slow spin into a lot of motion)
        lensed = lens.draw(h, farOf(hole(t, W, H, S), cam), reduced ? INTRO_END : t)
        if (lensed) ctx.drawImage(lens.canvas, 0, 0, W, H)
        else drawFlatSky(scroll)
        if (!rv.full) {
          const soft = Math.max(24, 0.1 * S)
          const g = ctx.createRadialGradient(rv.cx, rv.cy, Math.max(0, rv.r - soft), rv.cx, rv.cy, rv.r)
          g.addColorStop(0, 'rgba(0,0,0,0)')
          g.addColorStop(1, 'rgba(0,0,0,1)')
          ctx.fillStyle = g
          ctx.fillRect(0, 0, W, H)
        }
      }
      // the name goes under the gas, and whatever of the asteroid is behind the hole; the rest of the asteroid over it.
      // reduced motion: no sweep over the landed name, and the rock's tumble, its fire and its gas hold still
      // the asteroid and the name's pieces run on the story's own time, which slows while the camera is in (about.js)
      const ta = reduced ? INTRO_END : t, sa = storyOf(sS), knock = knockOf(ab, sS) // knock: the field parts round the about-me
      composeArt(ctx, art, t, lensed, () => {
        drawName(ctx, line, h, sa, reduced ? null : t, impactOf(ast, sa), cam, steerOf(ab, ast, sS))
        drawAsteroidUnder(ctx, ast, h, sa, ta, cam, knock)
        EXP.drawUnder(ctx, ex, h, sS, ta, cam)
      }, () => {
        drawAsteroidOver(ctx, ast, h, sa, ta, cam, knock)
        drawAbout(ctx, ab, ast, sS, cam)
        EXP.drawOver(ctx, ex, h, sS, ta, cam)
      })
    }

    // the fallback sky: gradient, faint stars, nebula and twinkling stars, swaying slowly
    function drawFlatSky(scroll) {
      if (!flatReady) buildFlatSky()
      const ox = Math.sin(t * 0.6 * 0.031) * SWAY_X, oy = Math.cos(t * 0.6 * 0.023) * SWAY_Y
      const snap = (v) => Math.round(v * dpr) / dpr
      ctx.drawImage(bg, snap(ox - SWAY_X), snap(oy - SWAY_Y), bg.width / dpr, bg.height / dpr)
      drawNebula(ctx, nebula, t, ox, oy)
      drawStars(ctx, stars, t, ox, oy, scroll)
    }

    function loop(now) {
      if (drew && !locked && !EXP.LITE.on && now > calm) {
        laps.push(now - last)
        if (laps.length > LITE_N) laps.shift()
        const m = [...laps].sort((a, b) => a - b)
        if (laps.length === LITE_N && (m[LITE_N / 2 - 1] + m[LITE_N / 2]) / 2 > LITE_MS) {
          EXP.LITE.on = true
          root.classList.add('lite')
        }
      }
      drew = false
      const dt = Math.min((now - last) / 1000, 0.1) // capped, so a hidden tab doesn't jump ahead
      last = now
      t += dt * SPEED
      if (locked && t >= INTRO_END) {
        locked = false
        root.classList.remove('locked')
        calm = now + LITE_GRACE
      }
      acc += dt // real time: FPS redraws a real second whatever the speed
      const scroll = window.scrollY
      // after the intro the hole, then the name, follow the scroll, eased (at the same pace whatever the frame rate) so they glide
      const target = t >= INTRO_END ? Math.min(Math.max(scroll / H, 0), ROOM) : 0
      const prev = sS, was = Math.min(prev, MOVE_ROOM), wasCam = cam
      if (sS !== target) {
        const next = Math.abs(target - sS) < 2e-4 ? target : sS + (target - sS) * (1 - Math.exp(-dt * SCROLL_EASE))
        // the asteroid's story no faster than STORY_SPEED, but faster the further behind the scroll it is, so it never gets
        // STORY_LAG behind (smoothly: no jolt as it catches on). Coming down to it, as fast as the scroll, slowing to that pace
        // over STORY_EASE_IN before its entrance (no one-frame drop as it starts); going back up, held to it all the way to the
        // top (else it lunges once it is out of the story). How far behind: before this frame's own scroll (last frame's),
        // else a long frame, scrolling further, loosens the pace for that frame alone: a lurch, then a lag
        const most = (STORY_SPEED * dt) / Math.max(1e-3, 1 - Math.abs((lastTarget ?? target) - sS) / STORY_LAG), into = smooth(1 - (ENTER - sS) / Math.max(1e-6, STORY_EASE_IN))
        sS = next > sS ? Math.min(next, sS + most / Math.max(1e-3, into)) : Math.max(next, sS - most)
        sS = Math.min(Math.max(sS, target - STORY_LAG), target + STORY_LAG) // (a jump in the scroll: dragging the scroll bar, End)
      }
      lastTarget = target
      if (sS !== prev) cam = camAt(sS)
      // the scroll hint: in once the intro is over, out as soon as the scroll moves
      const o = (smooth((t - INTRO_END - HINT_AFTER) / Math.max(HINT_FADE, 1e-3)) * (1 - smooth(sS / HINT_GONE))).toFixed(3)
      if (o !== hintO) hint.style.opacity = hintO = o
      // the hole moves over the first MOVE_ROOM screens, and while the camera does
      const moving = Math.min(sS, MOVE_ROOM) !== was || cam.kf !== wasCam.kf || cam.fox !== wasCam.fox || cam.foy !== wasCam.foy
      const h = holeAt(t), rv = reveal(t, W, H, S)
      // the letters update FPS times a second, and on every frame while the hole is moving
      const update = moving || acc >= 1 / FPS - 0.004
      if (update) {
        drawArt(art, t, acc, h, moving)
        acc = 0
      }
      // the shock front, the name coming out and the asteroid are the other fast things: while they move, redraw
      // every frame (a name parked mid-reveal only scrambles, and the landed one's sweep is slow enough: the FPS
      // tick covers both; the asteroid tumbles and burns on its own, so it redraws every frame while it is on screen; once it has gone
      // into the hole the page is back to the FPS tick)
      const busy = asteroidBusy(ast, storyOf(sS)) || EXP.busy(ex, sS)
      if (update || scroll !== lastScroll || (rv && !rv.full) || (sS !== prev && (nameMoving(sS) || busy)) || (busy && !reduced)) {
        lastScroll = scroll
        draw(rv, scroll, h)
        drew = true
      }
      raf = requestAnimationFrame(loop)
    }

    // Size the canvas to exactly the device pixels it covers, or the browser
    // rescales it and everything goes soft. Past 2x costs a lot for little, so cap there.
    function fit(w, h, box) {
      if (!w || !h) return // hidden or not laid out yet; the observer reports again once it is
      const real = window.devicePixelRatio || 1, d = Math.min(real, 2)
      // trust the exact size only when it agrees with css size x density (DevTools emulation reports the real screen's)
      const exact = d === real && box && Math.abs(box.inlineSize - w * d) < 2 && Math.abs(box.blockSize - h * d) < 2
      const pw = exact ? box.inlineSize : Math.round(w * d), ph = exact ? box.blockSize : Math.round(h * d)
      if (w === W && h === H && pw === canvas.width && ph === canvas.height) return
      if (!W) {
        resize(w, h, pw, ph)
        sAt = window.scrollY / H // (a scroll restored on reload before this was laid out: its event came while there was no H)
        raf = requestAnimationFrame((now) => {
          last = now
          loop(now)
        })
        return
      }
      // Rebuild for the new size straight away, on every frame the window is being
      // resized, so the black hole follows it smoothly. No timer: browsers can hold
      // timers back during a drag, which made it wait until the drag was let go.
      rebuild(w, h, pw, ph)
    }

    // resize, then draw at once: setting the canvas size clears it, and this can run
    // just before the browser paints, so it must never be left blank
    function rebuild(w, h, pw, ph) {
      // where the story is (the same px at the new height would be somewhere else in it): where the reader's last scroll put
      // it, not window.scrollY, which a shorter page has already pulled up to its new end by now (so far down, shrinking
      // the window would throw you back); kept exact, not read back from the rounded px it scrolls to, or a run of resizes
      // drifts it a px at a time
      const s = sAt
      resize(w, h, pw, ph)
      if (t >= INTRO_END) window.scrollTo(0, Math.round(s * H))
      lastScroll = window.scrollY
      const now = holeAt(t)
      draw(reveal(t, W, H, S), lastScroll, now)
    }

    // Chrome and Firefox report the exact device-pixel size too. A change of pixel
    // density alone (another monitor, browser zoom) doesn't always resize anything,
    // so listen for it and re-observe, which makes the observer report afresh.
    const exactBox = 'devicePixelContentBoxSize' in ResizeObserverEntry.prototype
    const ro = new ResizeObserver(([e]) => fit(e.contentRect.width, e.contentRect.height, e.devicePixelContentBoxSize?.[0]))
    const observe = () => (exactBox ? ro.observe(canvas, { box: 'device-pixel-content-box' }) : ro.observe(canvas))
    function watchDpr() {
      dprQuery?.removeEventListener('change', onDpr)
      dprQuery = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`)
      dprQuery.addEventListener('change', onDpr)
    }
    function onDpr() {
      ro.unobserve(canvas)
      observe()
      watchDpr()
    }

    // the letters and the name use it; nothing else on the page asks for it yet. The name's
    // layout measures it, so lay that out again once it's in (or has failed to load)
    const relayout = () => {
      if (!W) return
      line = createName(W, H, dpr, B)
      ast = createAsteroid(W, H, dpr, B, line, art)
      ab = createAbout(W, H, dpr, line, ast, reduced)
      ex = EXP.create(W, H, dpr, B, art, S, reduced)
      cam = camAt(sS)
    }
    document.fonts?.load('500 12px "JetBrains Mono"').then(relayout, relayout)
    // (left out: one landing where sAt already is, to the px (a resize's own scroll, which would round it); and any while
    // the canvas is laid out at a new height the observer hasn't rebuilt for yet: a shorter page pulling the scroll up)
    const onScroll = () => {
      if (W && Math.abs(canvas.clientHeight - H) < 1 && window.scrollY !== Math.round(sAt * H)) sAt = window.scrollY / H
    }
    addEventListener('scroll', onScroll, { passive: true })
    observe()
    watchDpr()
    buildTimer = setTimeout(() => lens.init(), 500) // build the lensed sky while only the ring is drawing
    return () => {
      clearTimeout(buildTimer)
      root.classList.remove('locked')
      lens.dispose()
      cancelAnimationFrame(raf)
      ro.disconnect()
      dprQuery?.removeEventListener('change', onDpr)
      removeEventListener('scroll', onScroll)
    }
  }, [])

  return (
    <>
      <canvas ref={canvasRef} className="sky" aria-hidden="true" />
      <div ref={probeRef} className="sky-probe" />
      {/* tells you to scroll once the intro is over; its opacity is set by the frame loop (HINT_*) */}
      <div ref={hintRef} className="scroll-hint" aria-hidden="true">
        scroll<span>v</span>
      </div>
      {/* what the sky spells out, for screen readers and search engines (about.js ABOUT) */}
      <section className="visually-hidden">
        <h2>{ABOUT.kicker}</h2>
        <p>{ABOUT.text}</p>
      </section>
      {/* room to scroll the hole down into place, the name out of it and the asteroid into it; the content sections will take this over.
          2px spare: the browser rounds the scroll, and a fraction of a px short of ROOM the name never quite lands */}
      <div style={{ height: `calc(${(1 + ROOM) * 100}lvh + 2px)` }} aria-hidden="true" />
    </>
  )
}
