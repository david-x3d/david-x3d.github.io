import { useRef } from 'react'
import { useLatest, useLoop, useRunning } from '../../lib/hooks'
import { Check } from '../icons'

// s400-bridge: Xiaomi S400 scale reading streaming smoothly across a bridge arc into Health Connect.
export default function Scale({ active }) {
  const root = useRef(null)
  const pulseRefs = useRef([])
  const weightRef = useRef(null)
  const fatRef = useRef(null)
  const sim = useRef({ t: 0, weight: 72.4 })
  const running = useRunning(root)
  const on = useLatest(active)

  useLoop((_, dt) => {
    const k = dt / 16.67
    const s = sim.current
    s.t += dt * (on.current ? 0.0014 : 0.00055)
    const targetW = on.current ? 71.8 : 72.4
    s.weight += (targetW - s.weight) * 0.05 * k

    if (weightRef.current) weightRef.current.textContent = s.weight.toFixed(1)
    if (fatRef.current) fatRef.current.textContent = (16.4 - (72.4 - s.weight) * 0.5).toFixed(1)

    for (let i = 0; i < 3; i++) {
      const dot = pulseRefs.current[i]
      if (!dot) continue
      const u = (s.t + i / 3) % 1
      const x = 44 + u * 132
      const y = 32 - Math.sin(u * Math.PI) * 18
      dot.setAttribute('cx', x.toFixed(1))
      dot.setAttribute('cy', y.toFixed(1))
      dot.setAttribute('opacity', Math.sin(u * Math.PI).toFixed(2))
    }
  }, running)

  return (
    <div
      ref={root}
      className="absolute inset-0 flex flex-col justify-center gap-4 px-5 py-4 @md:px-9"
      style={{
        background:
          'radial-gradient(90% 80% at 15% 20%, color-mix(in oklab, var(--sky) 16%, transparent), transparent 60%), radial-gradient(90% 80% at 85% 80%, color-mix(in oklab, var(--accent) 18%, transparent), transparent 60%)',
      }}
    >
      <div className="flex items-baseline justify-between">
        <div>
          <span className="font-display text-3xl font-semibold tracking-tight tabular-nums @md:text-4xl">
            <span ref={weightRef}>72.4</span>
            <span className="ml-1 text-base font-normal text-muted">kg</span>
          </span>
          <span className="ml-3 font-mono text-xs text-muted tabular-nums">
            <span ref={fatRef}>16.4</span>% fat
          </span>
        </div>
        <span
          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] transition-colors duration-300 ${
            active ? 'border-accent/40 bg-accent-soft text-accent-strong dark:text-accent' : 'border-line bg-surface/75 text-muted'
          }`}
        >
          <Check className="size-2.5" />
          {active ? 'Synced' : '06:00–07:30'}
        </span>
      </div>

      <div className="relative flex items-center justify-between">
        <div className="z-10 flex flex-col items-center gap-1 rounded-2xl border border-line bg-surface/90 px-3 py-2 shadow-xs">
          <span className="font-mono text-[10px] font-medium text-ink">S400</span>
          <span className="font-mono text-[9px] text-muted">EU Cloud</span>
        </div>

        <svg viewBox="0 0 220 50" className="pointer-events-none absolute inset-x-0 top-1/2 h-14 w-full -translate-y-1/2" aria-hidden>
          <path
            d="M 44 32 Q 110 -4 176 32"
            fill="none"
            stroke="var(--line)"
            strokeWidth="2"
            strokeDasharray="4 4"
          />
          {[0, 1, 2].map((i) => (
            <circle
              key={i}
              ref={(el) => (pulseRefs.current[i] = el)}
              cx="110"
              cy="14"
              r="3.5"
              fill="var(--accent)"
              opacity="0"
            />
          ))}
        </svg>

        <div
          className={`z-10 flex flex-col items-center gap-1 rounded-2xl border px-3 py-2 shadow-xs transition-colors duration-300 ${
            active ? 'border-accent/45 bg-accent-soft/80' : 'border-line bg-surface/90'
          }`}
        >
          <span className="font-mono text-[10px] font-medium text-accent-strong dark:text-accent">Health</span>
          <span className="font-mono text-[9px] text-muted">Connect</span>
        </div>
      </div>
    </div>
  )
}
