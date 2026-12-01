import { useRef } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useLatest, useLoop, useRunning } from '../../lib/hooks'

const BARS = 18
const ACTIONS = ['Timer · 5m', 'Reply · Signal', 'Weather']

// wisp: live voice orb & reactive multi-band waveform; phone action chips spring in while active.
export default function Wisp({ active }) {
  const root = useRef(null)
  const orbRef = useRef(null)
  const ringARef = useRef(null)
  const ringBRef = useRef(null)
  const barRefs = useRef([])
  const sim = useRef({ t: 0, energy: 0.25 })
  const running = useRunning(root)
  const on = useLatest(active)

  useLoop((_, dt) => {
    const k = dt / 16.67
    const s = sim.current
    s.t += dt * (on.current ? 0.0085 : 0.0032)
    s.energy += ((on.current ? 1 : 0.28) - s.energy) * 0.08 * k

    const breathe = 1 + Math.sin(s.t * 0.9) * (0.04 + s.energy * 0.08)
    if (orbRef.current) {
      orbRef.current.style.transform = `scale(${breathe.toFixed(3)})`
    }
    if (ringARef.current) {
      const r1 = 1 + ((s.t * 0.28) % 1) * (0.45 + s.energy * 0.45)
      const o1 = (1 - ((s.t * 0.28) % 1)) * (0.35 + s.energy * 0.35)
      ringARef.current.style.transform = `scale(${r1.toFixed(3)})`
      ringARef.current.style.opacity = o1.toFixed(3)
    }
    if (ringBRef.current) {
      const p2 = (s.t * 0.28 + 0.5) % 1
      const r2 = 1 + p2 * (0.45 + s.energy * 0.45)
      const o2 = (1 - p2) * (0.35 + s.energy * 0.35)
      ringBRef.current.style.transform = `scale(${r2.toFixed(3)})`
      ringBRef.current.style.opacity = o2.toFixed(3)
    }

    for (let i = 0; i < BARS; i++) {
      const el = barRefs.current[i]
      if (!el) continue
      const center = 1 - Math.abs((i / (BARS - 1)) * 2 - 1)
      const w =
        0.5 +
        0.3 * Math.sin(s.t * 1.9 + i * 0.65) +
        0.2 * Math.cos(s.t * 2.7 - i * 0.45)
      const h = 4 + (8 + 30 * s.energy) * (0.25 + 0.75 * center) * w
      el.style.height = `${h.toFixed(1)}px`
    }
  }, running)

  return (
    <div
      ref={root}
      className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden px-5 py-4"
      style={{
        background:
          'radial-gradient(95% 95% at 50% 45%, color-mix(in oklab, var(--accent) 18%, transparent), transparent 68%)',
      }}
    >
      <div className="relative grid size-24 place-items-center">
        <span
          ref={ringARef}
          className="pointer-events-none absolute inset-0 rounded-full border border-accent/60"
        />
        <span
          ref={ringBRef}
          className="pointer-events-none absolute inset-0 rounded-full border border-sky/50"
        />
        <div
          ref={orbRef}
          className="relative grid size-20 place-items-center rounded-full border border-accent/40 bg-surface/85 shadow-[0_0_32px_color-mix(in_oklab,var(--accent)_28%,transparent)] backdrop-blur-md"
        >
          <div className="flex items-center gap-[2.5px]" aria-hidden>
            {Array.from({ length: BARS }, (_, i) => (
              <span
                key={i}
                ref={(el) => (barRefs.current[i] = el)}
                className="w-[2px] rounded-full bg-accent"
                style={{ height: '8px' }}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 flex min-h-7 flex-wrap items-center justify-center gap-1.5">
        <AnimatePresence mode="popLayout">
          {active ? (
            ACTIONS.map((label, i) => (
              <motion.span
                key={label}
                initial={{ opacity: 0, y: 10, scale: 0.8 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.85 }}
                transition={{ type: 'spring', stiffness: 420, damping: 24, delay: i * 0.06 }}
                className="rounded-full border border-accent/30 bg-surface/90 px-2.5 py-0.5 font-mono text-[10px] text-ink shadow-xs"
              >
                {label}
              </motion.span>
            ))
          ) : (
            <motion.span
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="font-mono text-[11px] text-muted"
            >
              Listening · 30+ actions
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
