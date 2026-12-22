import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'motion/react'
import { ArrowDown, GitHubIcon } from './icons'
import Shape from './Shape'
import { EASE } from './ui'
import { useBerlinTime } from '../lib/hooks'
import { githubUser } from '../projects'

// One tile per letter of the name. `nudge` centers letters without ascenders optically, in % of the tile.
const LETTERS = [
  { char: 'd', color: '#ff5233', ink: '#2e0502', shapes: ['cookie9', 'arch', 'sunny', 'pentagon'], nudge: -3 },
  { char: 'a', color: '#2438e0', ink: '#ffffff', shapes: ['clover', 'cookie6', 'square', 'puffy'], nudge: -11 },
  { char: 'v', color: '#ff9fd0', ink: '#3a0425', shapes: ['sunny', 'gem', 'cookie4', 'circle'], nudge: -11 },
  { char: 'i', color: '#0a7a50', ink: '#d9ffe4', shapes: ['pill', 'diamond', 'cookie7', 'arch'], nudge: -3 },
  { char: 'd', color: '#ffffff', ink: '#1f1503', shapes: ['cookie4', 'flower', 'pentagon', 'cookie12'], nudge: -3 },
  { char: 'x', color: '#7a2ce0', ink: '#efe2ff', shapes: ['burst', 'square', 'clover', 'cookie9'], nudge: -11 },
  { char: '3', color: '#ff5233', ink: '#2e0502', shapes: ['circle', 'cookie6', 'slanted', 'flower'], nudge: -5 },
  { char: 'd', color: '#8ed0ff', ink: '#05243f', shapes: ['arch', 'puffy', 'gem', 'sunny'], nudge: -3 },
]
// Three rows on a phone (dav / id / x3d), two everywhere else (david / x3d).
const widths = (i) => (i < 3 ? 'w-1/3 sm:w-1/5' : i < 5 ? 'w-1/2 sm:w-1/5' : 'w-1/3 sm:w-1/4')

function Letter({ letter, index, beat, onPoke }) {
  const [hovered, setHovered] = useState(false)
  const step = beat + (hovered ? 1 : 0)
  return (
    <motion.span
      initial={{ scale: 0, rotate: -40 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 170, damping: 13, delay: 0.08 + index * 0.06 }}
      whileTap={{ scale: 0.86 }}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onPointerDown={onPoke}
      className={`@container block cursor-pointer p-[0.35%] ${widths(index)}`}
    >
      <Shape name={letter.shapes[step % letter.shapes.length]} turn={step * 90} color={letter.color} className="w-full">
        <span
          className="font-display text-[74cqw] leading-none font-black select-none"
          style={{ color: letter.ink, transform: `translateY(${letter.nudge}%)` }}
        >
          {letter.char}
        </span>
      </Shape>
    </motion.span>
  )
}

const fadeUp = (delay) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.9, ease: EASE },
})

export default function Hero() {
  const time = useBerlinTime()
  const root = useRef(null)
  const inView = useInView(root)
  const reduce = useReducedMotion()
  const [beats, setBeats] = useState(() => LETTERS.map(() => 0))
  const poke = (i) => setBeats((b) => b.map((n, j) => (j === i ? n + 1 : n)))

  // Every now and then one of the letters changes shape by itself.
  useEffect(() => {
    if (!inView || reduce) return
    let last = -1
    const id = setInterval(() => {
      let i = Math.floor(Math.random() * LETTERS.length)
      if (i === last) i = (i + 1) % LETTERS.length
      last = i
      poke(i)
    }, 1300)
    return () => clearInterval(id)
  }, [inView, reduce])

  return (
    <section id="top" ref={root} className="gutter relative flex min-h-[100svh] flex-col justify-center overflow-hidden pt-5 pb-28">
      <div className="mx-auto flex w-full max-w-[172svh] flex-wrap items-center justify-center">
        <h1 aria-label="davidx3d" className="contents">
          {LETTERS.map((letter, i) => (
            <Letter key={i} letter={letter} index={i} beat={beats[i]} onPoke={() => poke(i)} />
          ))}
        </h1>
        <div className="mt-7 w-full sm:mt-0 sm:w-1/4 sm:pl-[1.8%]">
          <motion.p {...fadeUp(0.6)} className="text-[clamp(1.35rem,1.75vw,2.1rem)] leading-[1.15] font-semibold text-balance">
            Hobby developer from Germany. I build the apps I want to use.
          </motion.p>
          <motion.div {...fadeUp(0.72)} className="mt-5 flex flex-wrap gap-2.5">
            <a href="#projects" className="btn group">
              Projects
              <ArrowDown className="size-5 transition-transform duration-300 group-hover:translate-y-1" />
            </a>
            <a href={`https://github.com/${githubUser}`} target="_blank" rel="noreferrer" className="btn btn-quiet">
              <GitHubIcon className="size-5" />
              GitHub
            </a>
          </motion.div>
          <motion.p {...fadeUp(0.84)} className="mt-5 text-base text-muted tabular-nums sm:hidden xl:block">
            It’s {time} here.
          </motion.p>
        </div>
      </div>
    </section>
  )
}
