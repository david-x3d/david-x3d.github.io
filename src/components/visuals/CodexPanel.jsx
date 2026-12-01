import { AnimatePresence, motion } from 'motion/react'
import { useBerlinTime } from '../../lib/hooks'

const ACCOUNTS = [
  { name: 'Personal', fiveH: 24, week: 48, reset: '3 h 12 m' },
  { name: 'Hub · Team', fiveH: 68, week: 74, reset: '1 h 45 m' },
]

function QuotaBar({ label, value, tone = 'accent' }) {
  return (
    <div>
      <div className="mb-0.5 flex justify-between font-mono text-[9px]">
        <span className="text-muted">{label}</span>
        <span>{value}%</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-line">
        <motion.div
          className={`h-full rounded-full ${tone === 'warm' ? 'bg-warm' : 'bg-accent'}`}
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>
    </div>
  )
}

// plasma-codex-usage: KDE Plasma 6 panel widget with multi-account Codex quota popup.
export default function CodexPanel({ active }) {
  const time = useBerlinTime()

  return (
    <div
      className="absolute inset-0 overflow-hidden"
      style={{
        background:
          'radial-gradient(120% 90% at 85% 0%, color-mix(in oklab, var(--sky) 28%, transparent), transparent 60%), radial-gradient(90% 90% at 10% 25%, color-mix(in oklab, var(--accent) 26%, transparent), transparent 60%)',
      }}
    >
      <div
        className="absolute top-4 left-4 w-[52%] rounded-xl border border-line bg-surface/80 p-3 shadow-[var(--shadow)] backdrop-blur-sm transition-transform duration-500 ease-[var(--ease-out-expo)]"
        style={{ transform: active ? 'translate(-4px, -3px)' : 'none' }}
      >
        <div className="mb-2 flex items-center justify-between">
          <span className="font-mono text-[10px] font-medium">codex</span>
          <span className="size-1.5 rounded-full bg-accent" />
        </div>
        <div className="space-y-1.5">
          <div className="h-1.5 w-4/5 rounded-full bg-line" />
          <div className="h-1.5 w-3/5 rounded-full bg-line" />
        </div>
      </div>

      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 380, damping: 26 }}
            style={{ originX: 0.85, originY: 1 }}
            className="absolute right-3 bottom-12 w-52 space-y-2.5 rounded-2xl border border-line bg-surface/95 p-3 shadow-[var(--shadow)] backdrop-blur-md"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold">Codex quota</span>
              <span className="rounded-full bg-accent-soft px-1.5 py-0.5 font-mono text-[9px] text-accent-strong dark:text-accent">
                2 accounts
              </span>
            </div>
            {ACCOUNTS.map((acc) => (
              <div key={acc.name} className="space-y-1 rounded-xl border border-line bg-surface-2/60 p-2">
                <div className="flex items-center justify-between font-mono text-[9px]">
                  <span className="font-medium text-ink">{acc.name}</span>
                  <span className="text-muted">{acc.reset}</span>
                </div>
                <QuotaBar label="5 h" value={acc.fiveH} tone={acc.fiveH > 60 ? 'warm' : 'accent'} />
                <QuotaBar label="Week" value={acc.week} tone={acc.week > 70 ? 'warm' : 'accent'} />
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="absolute inset-x-0 bottom-0 flex h-10 items-center gap-1.5 border-t border-line bg-[color-mix(in_oklab,var(--surface)_82%,transparent)] px-2.5 backdrop-blur-md">
        <span className="grid size-6 place-items-center rounded-md bg-accent">
          <span className="size-2 rounded-full bg-bg" />
        </span>
        {[0, 1].map((i) => (
          <span key={i} className={`size-6 rounded-md border border-line ${i === 0 ? 'bg-surface-2' : ''}`} />
        ))}
        <span className="flex-1" />
        <span
          className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 font-mono text-[10px] transition-colors ${
            active ? 'border-accent/40 bg-accent-soft text-accent-strong dark:text-accent' : 'border-line bg-surface/70 text-ink'
          }`}
        >
          <span className="size-1.5 rounded-full bg-accent" />
          24%
        </span>
        <span className="px-1 font-mono text-[11px]">{time}</span>
      </div>
    </div>
  )
}
