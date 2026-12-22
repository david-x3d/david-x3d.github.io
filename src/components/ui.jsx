import { useEffect, useRef, useState } from 'react'
import { animate, motion } from 'motion/react'
import { useLatest } from '../lib/hooks'

export const EASE = [0.16, 1, 0.3, 1]

// Fades and lifts its children in the first time they scroll into view.
export function Reveal({ children, delay = 0, y = 28, className = '' }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.9, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  )
}

const defaultFormat = (v) => Math.round(v).toLocaleString('en-US')

// Counts smoothly from the previous value to the new one.
// The text is written straight to the DOM so React never fights the tween.
export function AnimatedNumber({ value, from, format = defaultFormat, duration = 1.1, className = '' }) {
  const ref = useRef(null)
  const prev = useRef(from ?? value)
  const [initial] = useState(() => format(from ?? value))
  const fmt = useLatest(format)

  useEffect(() => {
    const controls = animate(prev.current, value, {
      duration,
      ease: EASE,
      onUpdate: (v) => {
        prev.current = v
        if (ref.current) ref.current.textContent = fmt.current(v)
      },
    })
    return () => controls.stop()
  }, [value, duration, fmt])

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {initial}
    </span>
  )
}

function Digit({ digit, delay }) {
  return (
    <span className="relative inline-block overflow-hidden">
      <span className="invisible">0</span>
      <motion.span
        className="digit-strip absolute inset-x-0 top-0 text-center"
        initial={{ y: '0%' }}
        animate={{ y: `${-digit * 10}%` }}
        transition={{ type: 'spring', stiffness: 70, damping: 16, mass: 1, delay }}
      />
    </span>
  )
}

// Odometer: each digit is a strip of 0 to 9 (drawn in CSS, see .digit-strip) that springs into place.
// When a live value changes, only the digits that changed roll.
export function RollingNumber({ value, className = '' }) {
  const text = Math.round(value).toLocaleString('en-US')
  const chars = [...text]
  return (
    <span className={`inline-flex tabular-nums ${className}`}>
      <span aria-hidden className="inline-flex">
        {chars.map((c, i) => {
          // Keyed from the right, so a new leading digit doesn't make the others jump.
          const pos = chars.length - i
          return /\d/.test(c) ? <Digit key={pos} digit={+c} delay={pos * 0.05} /> : <span key={`s${pos}`}>{c}</span>
        })}
      </span>
      <span className="sr-only">{text}</span>
    </span>
  )
}
