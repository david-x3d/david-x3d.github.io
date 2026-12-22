import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'motion/react'
import { blend, shapes, toPath } from '../lib/shapes'

// One shape that springs into the next whenever `name` or `turn` changes.
// `turn` is in degrees; the overshoot of the spring is what makes it feel soft.
// Nothing runs between changes. Children sit centered on top and stay upright.
export default function Shape({ name = 'circle', turn = 0, color = 'var(--accent)', stiffness = 190, damping = 13, className = '', children, ...props }) {
  const path = useRef(null)
  const state = useRef(null)
  const reduce = useReducedMotion()
  state.current ??= { radii: shapes[name], turn, raf: 0, first: true }

  useEffect(() => {
    const s = state.current
    if (s.first) {
      s.first = false
      return
    }
    const to = shapes[name]
    const from = s.radii.slice()
    const fromTurn = s.turn
    const paint = (p) => {
      s.radii = blend(from, to, p)
      s.turn = fromTurn + (turn - fromTurn) * p
      path.current?.setAttribute('d', toPath(s.radii))
      path.current?.setAttribute('transform', `rotate(${s.turn.toFixed(2)})`)
    }
    if (reduce) {
      paint(1)
      return
    }
    let p = 0
    let v = 0
    let last = performance.now()
    const tick = (now) => {
      let dt = Math.min((now - last) / 1000, 0.05)
      last = now
      // Small fixed steps keep the spring stable on slow frames.
      while (dt > 0) {
        const h = Math.min(dt, 1 / 120)
        v += (stiffness * (1 - p) - damping * v) * h
        p += v * h
        dt -= h
      }
      if (Math.abs(1 - p) < 0.001 && Math.abs(v) < 0.01) {
        paint(1)
        return
      }
      paint(p)
      s.raf = requestAnimationFrame(tick)
    }
    s.raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(s.raf)
  }, [name, turn, reduce, stiffness, damping])

  return (
    <span className={`relative grid aspect-square place-items-center ${className}`} {...props}>
      <svg viewBox="-104 -104 208 208" className="absolute inset-0 size-full overflow-visible" aria-hidden>
        <path ref={path} d={toPath(state.current.radii)} transform={`rotate(${state.current.turn})`} style={{ fill: color }} />
      </svg>
      {children && <span className="relative grid place-items-center">{children}</span>}
    </span>
  )
}
