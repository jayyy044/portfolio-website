// Dev only (Skybackground.jsx loads it on ?tune, never in a build): sliders for the wide-colour screens' colour
// (Skybackground.css --sky-*), live, whether this screen counts as wide-colour, and an off switch to compare. The values
// to keep are printed under the sliders: put them in Skybackground.css :root
const KNOBS = [
  ['--sky-vivid', 'saturation', 0.8, 1.6],
  ['--sky-punch', 'contrast', 0.8, 1.4],
  ['--sky-bright', 'brightness', 0.7, 1.4],
] // its CSS variable, its name, its slider's range

export default function tune() {
  const root = document.documentElement, css = getComputedStyle(root)
  const el = (tag, parent, text = '') => { const e = parent.appendChild(document.createElement(tag)); e.textContent = text; return e }
  const box = el('div', document.body)
  box.style.cssText = 'position:fixed;right:12px;top:12px;z-index:9;padding:10px 12px;font:12px/1.7 ui-monospace,Menlo,monospace;color:#ddd;background:rgb(10 10 16 / .88);border-radius:6px'
  const wide = matchMedia('(color-gamut: p3)'), head = el('div', box)
  const show = () => { head.textContent = 'this screen: ' + (wide.matches ? 'wide colour, boost on' : 'ordinary, boost off') }
  wide.addEventListener('change', show) // (moving the window to the other screen)
  show()
  const out = el('div', box)
  const print = () => { out.textContent = KNOBS.map(([v]) => `${v}: ${root.style.getPropertyValue(v)};`).join(' ') }
  for (const [v, name, lo, hi] of KNOBS) {
    const row = el('label', box), s = el('input', row), n = el('span', row)
    row.style.display = 'block'
    Object.assign(s, { type: 'range', min: lo, max: hi, step: 0.01, value: parseFloat(css.getPropertyValue(v)) })
    const set = () => { root.style.setProperty(v, s.value); n.textContent = ` ${name} ${(+s.value).toFixed(2)}`; print() }
    s.addEventListener('input', set)
    set()
  }
  const off = el('label', box), c = el('input', off)
  el('span', off, ' off (compare)')
  off.style.display = 'block'
  c.type = 'checkbox'
  c.addEventListener('change', () => { document.querySelector('.sky').style.filter = c.checked ? 'none' : '' })
  box.appendChild(out)
}
