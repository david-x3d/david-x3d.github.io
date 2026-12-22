import { useLayoutEffect, useRef, useState } from 'react'

const WIDEST = 151
// Letters that hang below the line get room underneath, in the line's own size.
const HANGING = /[gjpqyQ]/
const settings = (wdth) => `"wdth" ${wdth.toFixed(1)}, "ROND" 100`

// Sets a line so it always runs exactly from edge to edge. The type isn't scaled to get there:
// the width axis of the font is, so "Nomi" goes extra wide and a long name goes condensed.
//   size    font size to aim for, in px, worked out from the container width
//   grow    how far past `size` a very short word may go to fill the line
export default function FitText({ as: Tag = 'span', text, size, grow = 1.6, narrowest = 36, weight = 900, className = '' }) {
  const box = useRef(null)
  const probe = useRef(null)
  const sizeRef = useRef(size)
  sizeRef.current = size
  const [fit, setFit] = useState(null)

  useLayoutEffect(() => {
    let alive = true
    const measure = (fs, wdth) => {
      probe.current.style.fontSize = `${fs}px`
      probe.current.style.fontVariationSettings = settings(wdth)
      return probe.current.getBoundingClientRect().width
    }
    const run = () => {
      if (!alive || !box.current) return
      // offsetWidth ignores transforms, so entrance animations don't disturb the measurement.
      const width = box.current.offsetWidth
      if (!width) return
      const scale = box.current.getBoundingClientRect().width / width || 1
      const target = width * scale * 0.995
      const fs = sizeRef.current(width)
      const wide = measure(fs, WIDEST)
      const slim = measure(fs, narrowest)
      let next
      if (wide <= target) next = { fs: fs * Math.min(grow, target / wide), wdth: WIDEST }
      else if (slim >= target) next = { fs: (fs * target) / slim, wdth: narrowest }
      else {
        let lo = narrowest
        let hi = WIDEST
        for (let i = 0; i < 9; i++) {
          const mid = (lo + hi) / 2
          if (measure(fs, mid) > target) hi = mid
          else lo = mid
        }
        next = { fs, wdth: lo }
      }
      setFit((prev) => (prev && Math.abs(prev.fs - next.fs) < 0.3 && Math.abs(prev.wdth - next.wdth) < 0.3 ? prev : next))
    }
    run()
    document.fonts?.ready.then(run)
    document.fonts?.load(`${weight} 40px "GSF Display"`).then(run, () => {})
    const ro = new ResizeObserver(run)
    ro.observe(box.current)
    return () => {
      alive = false
      ro.disconnect()
    }
  }, [text, narrowest, grow, weight])

  return (
    <Tag ref={box} className={`relative block overflow-x-clip font-display leading-[0.8] whitespace-nowrap ${className}`} style={{ fontWeight: weight }}>
      <span
        className="fit-line inline-block"
        style={fit ? { fontSize: fit.fs, fontVariationSettings: settings(fit.wdth), paddingBottom: HANGING.test(text) ? '0.16em' : 0 } : { visibility: 'hidden' }}
      >
        {text}
      </span>
      <span ref={probe} aria-hidden className="pointer-events-none invisible absolute top-0 left-0 inline-block" data-text={text}>
        {text}
      </span>
    </Tag>
  )
}
