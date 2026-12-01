import { useRef } from 'react'
import { useLatest, useLoop, useRunning } from '../../lib/hooks'

const BANDS = 9

// BeamNG-Spotify-Radio: car head-unit with spinning disc, live car-speaker EQ and cabin spatial audio.
export default function Radio({ active }) {
  const root = useRef(null)
  const discRef = useRef(null)
  const progRef = useRef(null)
  const barRefs = useRef([])
  const waveRefs = useRef([])
  const sim = useRef({ angle: 0, phase: 0, prog: 0.34, energy: 0.3 })
  const running = useRunning(root)
  const on = useLatest(active)

  useLoop((_, dt) => {
    const k = dt / 16.67
    const s = sim.current
    s.energy += ((on.current ? 1 : 0.32) - s.energy) * 0.08 * k
    s.angle = (s.angle + dt * (on.current ? 0.085 : 0.032)) % 360
    s.phase += dt * (on.current ? 0.01 : 0.0045)
    s.prog = (s.prog + dt * (on.current ? 0.00008 : 0.00003)) % 1

    if (discRef.current) {
      discRef.current.style.transform = `rotate(${s.angle.toFixed(1)}deg)`
    }
    if (progRef.current) {
      progRef.current.style.width = `${(s.prog * 100).toFixed(1)}%`
    }

    for (let i = 0; i < BANDS; i++) {
      const bar = barRefs.current[i]
      if (!bar) continue
      const v =
        0.2 +
        0.5 * Math.abs(Math.sin(s.phase * 1.3 + i * 0.7)) +
        0.3 * Math.abs(Math.cos(s.phase * 2.1 - i * 0.5))
      const h = 4 + (8 + 22 * s.energy) * v
      bar.style.height = `${h.toFixed(1)}px`
    }

    for (let i = 0; i < 2; i++) {
      const ring = waveRefs.current[i]
      if (!ring) continue
      const p = (s.phase * 0.16 + i * 0.5) % 1
      ring.style.transform = `scale(${(0.85 + p * (0.55 + s.energy * 0.4)).toFixed(3)})`
      ring.style.opacity = ((1 - p) * (0.2 + s.energy * 0.45)).toFixed(3)
    }
  }, running)

  return (
    <div
      ref={root}
      className="absolute inset-0 flex items-center justify-center overflow-hidden px-4 py-4 @md:px-8"
      style={{
        background:
          'radial-gradient(100% 90% at 80% 15%, color-mix(in oklab, var(--warm) 20%, transparent), transparent 60%), radial-gradient(90% 90% at 15% 90%, color-mix(in oklab, var(--accent) 18%, transparent), transparent 60%)',
      }}
    >
      <div className="relative w-full max-w-[300px] rounded-2xl border border-line bg-surface/90 p-3.5 shadow-[var(--shadow)] backdrop-blur-md">
        <div className="mb-3 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-muted">
            <span className={`size-1.5 rounded-full transition-colors ${active ? 'bg-accent' : 'bg-warm'}`} />
            {active ? 'CABIN · 3D STEREO' : 'ENGINE ON · FM/SPOTIFY'}
          </span>
          <span className="font-mono text-[10px] text-muted">{active ? '180%' : '100%'}</span>
        </div>

        <div className="flex items-center gap-3.5">
          <div className="relative grid size-14 shrink-0 place-items-center">
            {[0, 1].map((i) => (
              <span
                key={i}
                ref={(el) => (waveRefs.current[i] = el)}
                className="pointer-events-none absolute inset-0 rounded-full border border-accent/60"
              />
            ))}
            <div
              ref={discRef}
              className="relative grid size-12 place-items-center rounded-full border border-line"
              style={{
                background:
                  'conic-gradient(from 0deg, var(--surface-2), color-mix(in oklab, var(--accent) 45%, var(--surface-2)), var(--surface-2), color-mix(in oklab, var(--warm) 40%, var(--surface-2)), var(--surface-2))',
              }}
            >
              <span className="size-3.5 rounded-full border border-line bg-surface" />
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold tracking-tight">Night Drive</div>
            <div className="truncate font-mono text-[10px] text-muted">West Coast USA · Cabin EQ</div>
            <div className="mt-2.5 flex h-7 items-end gap-1" aria-hidden>
              {Array.from({ length: BANDS }, (_, i) => (
                <span
                  key={i}
                  ref={(el) => (barRefs.current[i] = el)}
                  className="flex-1 rounded-full"
                  style={{
                    height: '8px',
                    background:
                      i > 6 ? 'var(--warm)' : i > 3 ? 'var(--accent)' : 'color-mix(in oklab, var(--accent) 75%, var(--sky))',
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="mt-3 h-1 overflow-hidden rounded-full bg-line">
          <div ref={progRef} className="h-full rounded-full bg-accent" style={{ width: '34%' }} />
        </div>
      </div>
    </div>
  )
}
