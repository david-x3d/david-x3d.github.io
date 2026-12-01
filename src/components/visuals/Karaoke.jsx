import { useRef } from 'react'
import { useLatest, useLoop, useRunning } from '../../lib/hooks'

const LINES = [
  ['Mid-', 'night ', 'lights ', 'are ', 'fa-', 'ding ', 'out'],
  ['Sing ', 'it ', 'lou-', 'der ', 'in ', 'the ', 'glow'],
  ['Ev-', 'ery ', 'word ', 'in ', 'per-', 'fect ', 'time'],
]
const BAR_COUNT = 12

// karaoke: syllable-by-syllable light-fill lyric stage with ambient glow and subtle beat bars.
export default function Karaoke({ active }) {
  const root = useRef(null)
  const wordRefs = useRef([])
  const barRefs = useRef([])
  const dotRefs = useRef([])
  const sim = useRef({ progress: 2.2, line: 0, phase: 0 })
  const running = useRunning(root)
  const on = useLatest(active)

  useLoop((_, dt) => {
    const s = sim.current
    const speed = on.current ? 0.0036 : 0.0017
    s.progress += dt * speed
    s.phase += dt * (on.current ? 0.009 : 0.004)

    const words = LINES[1]
    if (s.progress > words.length + 1.4) {
      s.progress = -0.3
    }

    words.forEach((_, i) => {
      const el = wordRefs.current[i]
      if (!el) return
      const fill = Math.max(0, Math.min(1, s.progress - i))
      const lit = fill > 0 && fill < 1
      const pct = (fill * 100).toFixed(1)
      el.style.backgroundImage = `linear-gradient(90deg, var(--accent) 0%, var(--text) ${pct}%, color-mix(in oklab, var(--muted) 42%, transparent) ${pct}%)`
      const lift = lit ? -Math.sin(fill * Math.PI) * (on.current ? 4.5 : 2.2) : 0
      const scale = lit ? 1 + Math.sin(fill * Math.PI) * (on.current ? 0.07 : 0.03) : 1
      el.style.transform = `translateY(${lift.toFixed(2)}px) scale(${scale.toFixed(3)})`
    })

    for (let i = 0; i < BAR_COUNT; i++) {
      const bar = barRefs.current[i]
      if (!bar) continue
      const wave = 0.25 + 0.75 * Math.abs(Math.sin(s.phase + i * 0.55))
      const h = (on.current ? 18 : 10) * wave + 3
      bar.style.height = `${h.toFixed(1)}px`
      bar.style.opacity = (0.35 + wave * 0.65).toFixed(2)
    }

    for (let i = 0; i < 3; i++) {
      const dot = dotRefs.current[i]
      if (!dot) continue
      const pulse = 0.5 + 0.5 * Math.sin(s.phase * 1.2 - i * 0.9)
      dot.style.opacity = (0.3 + pulse * 0.7).toFixed(2)
      dot.style.transform = `scale(${(0.85 + pulse * 0.35).toFixed(2)})`
    }
  }, running)

  return (
    <div
      ref={root}
      className="absolute inset-0 flex flex-col justify-between overflow-hidden px-5 py-4 @md:px-9 @md:py-6"
      style={{
        background:
          'radial-gradient(110% 85% at 20% 10%, color-mix(in oklab, var(--accent) 22%, transparent), transparent 60%), radial-gradient(90% 90% at 85% 90%, color-mix(in oklab, var(--sky) 24%, transparent), transparent 62%)',
      }}
    >
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface/75 px-2.5 py-1 font-mono text-[10px] text-muted backdrop-blur-sm">
          <span className="flex items-center gap-0.5">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                ref={(el) => (dotRefs.current[i] = el)}
                className="size-1 rounded-full bg-accent"
              />
            ))}
          </span>
          SYLLABLE SYNC
        </span>
        <span className="font-mono text-[10px] text-muted">±50 ms</span>
      </div>

      <div className="my-auto space-y-2.5 select-none">
        <p className="truncate text-sm font-medium tracking-tight text-muted/45 blur-[0.4px] @md:text-base">
          {LINES[0].join('')}
        </p>

        <p className="flex flex-wrap items-baseline gap-x-0.5 text-xl leading-tight font-semibold tracking-tight @md:text-2xl">
          {LINES[1].map((syllable, i) => (
            <span
              key={i}
              ref={(el) => (wordRefs.current[i] = el)}
              className="inline-block bg-clip-text text-transparent will-change-transform"
              style={{
                backgroundImage:
                  i < 2
                    ? 'linear-gradient(90deg, var(--accent) 0%, var(--text) 100%, transparent 100%)'
                    : 'linear-gradient(90deg, var(--accent) 0%, var(--text) 0%, color-mix(in oklab, var(--muted) 42%, transparent) 0%)',
              }}
            >
              {syllable}
            </span>
          ))}
        </p>

        <p className="truncate text-sm font-medium tracking-tight text-muted/55 @md:text-base">
          {LINES[2].join('')}
        </p>
      </div>

      <div className="flex items-end justify-between gap-3">
        <div className="flex h-5 items-end gap-1" aria-hidden>
          {Array.from({ length: BAR_COUNT }, (_, i) => (
            <span
              key={i}
              ref={(el) => (barRefs.current[i] = el)}
              className="w-1 rounded-full bg-accent"
              style={{ height: '6px', opacity: 0.5 }}
            />
          ))}
        </div>
        <span
          className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] transition-colors duration-300 ${
            active ? 'border-accent/40 bg-accent-soft text-accent-strong dark:text-accent' : 'border-line bg-surface/60 text-muted'
          }`}
        >
          {active ? 'Up next · Anna' : 'TV Stage'}
        </span>
      </div>
    </div>
  )
}
