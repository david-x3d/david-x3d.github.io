import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useRunning } from '../../lib/hooks'
import { Check, Copy } from '../icons'

const WORDS = ['Soft,', 'springy', 'motion', 'that', 'keeps', 'every', 'pixel', 'intact.']
const MENU_ITEMS = ['Copy response', 'Read aloud', 'Regenerate']

// chatgpt-smooth: words fade in one by one, a spring menu cascades open, and copy morphs to check.
export default function ChatSpring({ active }) {
  const root = useRef(null)
  const running = useRunning(root)
  const [tick, setTick] = useState(4)

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => setTick((t) => (t >= 11 ? 0 : t + 1)), active ? 360 : 760)
    return () => clearInterval(id)
  }, [running, active])

  const visibleWords = Math.min(WORDS.length, tick)
  const copied = tick >= 9
  const menuOpen = active || tick >= 6
  const spring = { type: 'spring', stiffness: 460, damping: active ? 16 : 24, mass: 0.75 }

  return (
    <div ref={root} className="absolute inset-0 flex flex-col justify-between px-5 py-4 @md:px-9 @md:py-5">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] text-muted">chatgpt.com</span>
        <motion.span
          animate={{ scale: copied ? [1, 1.16, 1] : 1 }}
          transition={spring}
          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] transition-colors ${
            copied ? 'border-accent/40 bg-accent-soft text-accent-strong dark:text-accent' : 'border-line bg-surface text-muted'
          }`}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={copied ? 'ok' : 'cp'}
              initial={{ scale: 0.4, opacity: 0, rotate: -20 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              exit={{ scale: 0.4, opacity: 0, rotate: 20 }}
              transition={spring}
              className="grid place-items-center"
            >
              {copied ? <Check className="size-3" /> : <Copy className="size-3" />}
            </motion.span>
          </AnimatePresence>
          {copied ? 'Copied' : 'Copy'}
        </motion.span>
      </div>

      <div className="relative my-auto py-2">
        <p className="flex flex-wrap gap-x-1.5 gap-y-1 text-base leading-snug font-medium tracking-tight @md:text-lg">
          {WORDS.map((word, i) => {
            const shown = i < visibleWords
            return (
              <motion.span
                key={word}
                animate={{
                  opacity: shown ? 1 : 0.12,
                  y: shown ? 0 : 6,
                  filter: shown ? 'blur(0px)' : 'blur(4px)',
                }}
                transition={{ duration: active ? 0.28 : 0.45, ease: [0.16, 1, 0.3, 1] }}
                className={i < 2 ? 'text-accent' : 'text-ink'}
              >
                {word}
              </motion.span>
            )
          })}
        </p>
      </div>

      <div className="relative flex items-end justify-between">
        <div className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-accent/70" />
          <span className="font-mono text-[10px] text-muted">linear() springs</span>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.72, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 6 }}
              transition={spring}
              style={{ originX: 1, originY: 1 }}
              className="rounded-2xl border border-line bg-surface/95 p-1.5 shadow-[var(--shadow)] backdrop-blur-md"
            >
              {MENU_ITEMS.map((item, i) => (
                <motion.div
                  key={item}
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ ...spring, delay: i * 0.045 }}
                  className={`rounded-lg px-2.5 py-1 font-mono text-[10px] ${
                    i === 0 ? 'bg-accent-soft text-accent-strong dark:text-accent' : 'text-muted'
                  }`}
                >
                  {item}
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
