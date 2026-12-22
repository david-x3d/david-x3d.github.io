import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'motion/react'
import { useLatest, useLoop, useRunning } from '../../lib/hooks'

const RAD = Math.PI / 180
const FOV = 64 // degrees across the screen
const COURSE = 121
const CRUISE = 9500
const FLOOR = 6200
const FONT = '"Google Sans Flex Variable", system-ui, sans-serif'
// The app's own colours: magenta is the route, green normal, amber the aircraft, red a warning.
const ROUTE = '#ff66f0'
const AMBER = '#ffb833'

const wrap = (d) => ((d % 360) + 360) % 360
const turnTo = (from, to) => ((to - from + 540) % 360) - 180
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

// Ridge heights over the full circle, so the mountains line up again after a complete turn.
const ridge = (deg, seed, detail) => {
  const a = deg * RAD
  return (
    0.5 +
    0.22 * Math.sin(a * 5 + seed) +
    0.15 * Math.sin(a * 11 + seed * 2.3) +
    0.09 * Math.sin(a * 23 + seed * 4.1) * detail +
    0.05 * Math.sin(a * 47 + seed * 1.7) * detail +
    0.025 * Math.sin(a * 97 + seed * 3.3) * detail
  )
}
const LAYERS = [
  { seed: 0.4, height: 0.15, base: 0.02, color: '#8fa9c4', detail: 1 },
  { seed: 2.1, height: 0.17, base: -0.03, color: '#7d7b72', detail: 1.1 },
  { seed: 4.7, height: 0.16, base: -0.13, color: '#6d6242', detail: 1 },
  { seed: 1.2, height: 0.12, base: -0.27, color: '#5d6230', detail: 0.7 },
]

// flightfriend: the app's 3D view, and you can fly it. The pointer is the stick: left and right
// bank, up and down pitch. Let go and it turns back to its course and altitude.
export default function Flight({ active }) {
  const canvas = useRef(null)
  const stick = useRef(null)
  const sim = useRef({ w: 0, h: 0, dpr: 1, bank: 0, pitch: 0, hdg: COURSE - 6, alt: CRUISE, gs: 127, dist: 42.6 })
  const running = useRunning(canvas)
  const reduce = useReducedMotion()
  const on = useLatest(active)

  const draw = () => {
    const s = sim.current
    const { w, h, dpr } = s
    if (!w) return
    const ctx = canvas.current.getContext('2d')
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const u = Math.min(w / 620, h / 400)
    const cx = w / 2
    const cy = h * 0.52
    const perDeg = w / FOV
    const low = 1 + (CRUISE - s.alt) / 3600 // mountains grow as you descend
    const reach = Math.hypot(w, h)

    // World, rotated by the bank angle around the aircraft symbol.
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(-s.bank * RAD)
    const horizon = s.pitch * perDeg
    const sky = ctx.createLinearGradient(0, horizon - h * 0.9, 0, horizon)
    sky.addColorStop(0, '#1f5cad')
    sky.addColorStop(1, '#a8cdec')
    ctx.fillStyle = sky
    ctx.fillRect(-reach, -reach * 1.5, reach * 2, reach * 1.5 + horizon + 2)
    ctx.fillStyle = '#4f5a28'
    ctx.fillRect(-reach, horizon, reach * 2, reach * 1.5)
    const step = Math.max(3, w / 220)
    for (const l of LAYERS) {
      ctx.beginPath()
      ctx.moveTo(-reach, reach)
      for (let x = -reach * 0.62; x <= reach * 0.62; x += step) {
        const y = horizon - (l.base + (ridge(s.hdg + x / perDeg, l.seed, l.detail) - 0.32) * l.height * low) * h
        ctx.lineTo(x, y)
      }
      ctx.lineTo(reach, reach)
      ctx.closePath()
      ctx.fillStyle = l.color
      ctx.fill()
    }

    // Route: runs over the ground to the next waypoint.
    const wx = turnTo(s.hdg, COURSE) * perDeg
    ctx.lineCap = 'round'
    ctx.strokeStyle = ROUTE
    ctx.lineWidth = 4 * u
    ctx.beginPath()
    ctx.moveTo(wx * 0.2, h)
    ctx.lineTo(wx, horizon + 6 * u)
    ctx.stroke()
    ctx.fillStyle = '#fff'
    ctx.beginPath()
    ctx.arc(wx, horizon + 4 * u, 6 * u, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()

    // Pitch ladder and horizon line.
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 2 * u
    for (const p of [-10, -5, 5, 10]) {
      const y = horizon - p * perDeg
      const half = (p % 10 ? 22 : 44) * u
      if (Math.abs(y) > h * 0.36) continue
      ctx.beginPath()
      ctx.moveTo(-half, y)
      ctx.lineTo(half, y)
      ctx.stroke()
    }
    ctx.beginPath()
    ctx.moveTo(-130 * u, horizon)
    ctx.lineTo(130 * u, horizon)
    ctx.stroke()

    // Bank scale turns with the world, the pointer above it stays put.
    const R = 118 * u
    for (const a of [-60, -45, -30, -20, -10, 0, 10, 20, 30, 45, 60]) {
      const len = (a % 30 ? 8 : 14) * u
      const sin = Math.sin(a * RAD)
      const cos = -Math.cos(a * RAD)
      ctx.beginPath()
      ctx.moveTo(sin * R, cos * R)
      ctx.lineTo(sin * (R + len), cos * (R + len))
      ctx.stroke()
    }
    ctx.restore()

    ctx.save()
    ctx.translate(cx, cy)
    ctx.fillStyle = '#fff'
    ctx.beginPath()
    ctx.moveTo(0, -R + 2 * u)
    ctx.lineTo(8 * u, -R + 15 * u)
    ctx.lineTo(-8 * u, -R + 15 * u)
    ctx.fill()
    // Aircraft symbol.
    ctx.strokeStyle = '#1b1300'
    ctx.lineJoin = 'round'
    const wings = () => {
      ctx.beginPath()
      for (const d of [-1, 1]) {
        ctx.moveTo(d * 92 * u, 0)
        ctx.lineTo(d * 42 * u, 0)
        ctx.lineTo(d * 42 * u, 11 * u)
      }
      ctx.moveTo(-1.5 * u, 0)
      ctx.lineTo(1.5 * u, 0)
      ctx.stroke()
    }
    ctx.lineWidth = 9 * u
    wings()
    ctx.strokeStyle = AMBER
    ctx.lineWidth = 5.5 * u
    wings()
    ctx.restore()

    // Instruments.
    const text = (str, x, y, size, color = '#fff', align = 'center', weight = 600) => {
      ctx.font = `${weight} ${size * u}px ${FONT}`
      ctx.textAlign = align
      ctx.textBaseline = 'middle'
      ctx.fillStyle = color
      ctx.fillText(str, x, y)
    }
    const panel = (x, y, pw, ph, r, color) => {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.roundRect(x, y, pw, ph, r)
      ctx.fill()
    }
    const readout = (x, y, pw, ph, str, size) => {
      panel(x, y, pw, ph, 7 * u, '#000')
      ctx.strokeStyle = '#fff'
      ctx.lineWidth = 2 * u
      ctx.stroke()
      text(str, x + pw / 2, y + ph / 2 + u, size)
    }

    const tape = (x, value, per, stepSize, label, side) => {
      const tw = 66 * u
      const th = Math.min(h * 0.56, 230 * u)
      const top = cy - th / 2
      panel(x, top - 27 * u, tw, 21 * u, 6 * u, 'rgb(10 22 34 / 0.6)')
      text(label, x + tw / 2, top - 16 * u, 12)
      panel(x, top, tw, th, 8 * u, 'rgb(10 22 34 / 0.48)')
      ctx.save()
      ctx.beginPath()
      ctx.rect(x, top, tw, th)
      ctx.clip()
      const first = Math.ceil((value - th / 2 / per) / stepSize) * stepSize
      for (let v = first; v < value + th / 2 / per; v += stepSize) {
        const y = cy - (v - value) * per
        ctx.fillStyle = '#fff'
        ctx.fillRect(side < 0 ? x + tw - 9 * u : x, y - u, 9 * u, 2 * u)
        text(String(v), side < 0 ? x + tw - 16 * u : x + 16 * u, y, 13, '#fff', side < 0 ? 'right' : 'left')
      }
      ctx.restore()
      readout(x - 3 * u, cy - 17 * u, tw + 6 * u, 34 * u, String(Math.round(value)), 19)
    }
    const m = 14 * u
    tape(m, s.gs, 2.3 * u, 20, 'GS kt', -1)
    tape(w - m - 66 * u, Math.round(s.alt / 10) * 10, 0.24 * u, 200, 'ALT ft', 1)

    // Heading tape.
    const hw = 330 * u
    const hy = 14 * u
    panel(cx - hw / 2, hy, hw, 34 * u, 7 * u, 'rgb(10 22 34 / 0.55)')
    ctx.save()
    ctx.beginPath()
    ctx.rect(cx - hw / 2, hy, hw, 34 * u)
    ctx.clip()
    for (let d = Math.ceil((s.hdg - 32) / 5) * 5; d < s.hdg + 32; d += 5) {
      const x = cx + (d - s.hdg) * 5.4 * u
      ctx.fillStyle = '#fff'
      ctx.fillRect(x - u * 0.8, hy + 27 * u, 1.6 * u, 7 * u)
      const deg = wrap(d)
      if (deg % 30 === 0) text({ 0: 'N', 90: 'E', 180: 'S', 270: 'W' }[deg] ?? String(deg / 10), x, hy + 14 * u, 13)
    }
    const bug = clamp(cx + turnTo(s.hdg, COURSE) * 5.4 * u, cx - hw / 2 + 6 * u, cx + hw / 2 - 6 * u)
    ctx.fillStyle = ROUTE
    ctx.beginPath()
    ctx.moveTo(bug, hy + 25 * u)
    ctx.lineTo(bug + 6 * u, hy + 34 * u)
    ctx.lineTo(bug - 6 * u, hy + 34 * u)
    ctx.fill()
    ctx.restore()
    readout(cx - 30 * u, hy - 2 * u, 60 * u, 27 * u, `${String(Math.round(wrap(s.hdg)) || 360).padStart(3, '0')}°`, 16)

    if (s.alt < 7400) {
      panel(cx - 48 * u, hy + 46 * u, 96 * u, 28 * u, 14 * u, '#ff5048')
      text('Terrain!', cx, hy + 61 * u, 14, '#1a0302', 'center', 700)
    } else {
      panel(cx - 62 * u, hy + 40 * u, 124 * u, 22 * u, 6 * u, 'rgb(10 22 34 / 0.6)')
      text(`LOWI  ${s.dist.toFixed(1)} NM`, cx, hy + 51.5 * u, 13, ROUTE)
    }

    panel(w - m - 44 * u, h - m - 22 * u, 44 * u, 22 * u, 6 * u, AMBER)
    text('SIM', w - m - 22 * u, h - m - 10.5 * u, 12, '#1b1300', 'center', 700)
  }
  const drawRef = useRef(draw)
  drawRef.current = draw

  useEffect(() => {
    const el = canvas.current
    const build = () => {
      const w = el.offsetWidth
      const h = el.offsetHeight
      if (!w || !h) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      el.width = Math.round(w * dpr)
      el.height = Math.round(h * dpr)
      Object.assign(sim.current, { w, h, dpr })
      drawRef.current()
    }
    build()
    document.fonts?.ready.then(build)
    const ro = new ResizeObserver(build)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useLoop((now, dt) => {
    const s = sim.current
    const t = dt / 1000
    const ease = 1 - Math.exp(-t * 3.2)
    let bank
    let pitch
    if (stick.current) {
      bank = stick.current.x * 42
      pitch = -stick.current.y * 11
    } else {
      const drift = on.current ? 13 : 7
      bank = clamp(turnTo(s.hdg, COURSE + Math.sin(now * 0.00022) * drift) * 2.4, -24, 24)
      pitch = clamp((CRUISE - s.alt) / 130, -7, 7)
    }
    s.bank += (bank - s.bank) * ease
    s.pitch += (pitch - s.pitch) * ease
    s.hdg = wrap(s.hdg + s.bank * 0.42 * t)
    s.alt = clamp(s.alt + s.pitch * 62 * t, FLOOR, 12500)
    s.gs += (127 - s.pitch * 1.8 - s.gs) * ease * 0.4
    s.dist = s.dist < 0.3 ? 42.6 : s.dist - (s.gs / 3600) * t
    draw()
  }, running && !reduce)

  const steer = (e) => {
    const r = canvas.current.getBoundingClientRect()
    stick.current = {
      x: clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1),
      y: clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1),
    }
  }
  const release = () => (stick.current = null)

  return (
    <div
      className="absolute inset-0 cursor-crosshair touch-pan-y bg-[#1f5cad]"
      onPointerMove={steer}
      onPointerDown={steer}
      onPointerLeave={release}
      onPointerUp={(e) => e.pointerType !== 'mouse' && release()}
      onPointerCancel={release}
    >
      <canvas ref={canvas} className="block size-full" role="img" aria-label="Simulated 3D terrain view with speed, altitude and heading" />
    </div>
  )
}
