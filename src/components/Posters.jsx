import { useRef, useState } from 'react'
import { motion, useInView, useReducedMotion, useScroll, useTransform } from 'motion/react'
import FitText from './FitText'
import Shape from './Shape'
import { ArrowRight, ArrowUpRight } from './icons'
import { Link } from '../lib/router'
import { pointer } from '../lib/pointer'
import { worldStyle } from '../lib/world'
import { projects } from '../projects'
import { visuals, Monogram } from './visuals'
import { DeviceFrame } from './Device'

export const posters = projects.filter((p) => p.featured)

// What each poster shows, and the big shape turning behind it.
const ART = {
  flightfriend: { shape: 'cookie9', Art: FlightArt },
  tools: { shape: 'clover', Art: StageArt },
  nomi: { shape: 'sunny', Art: PhonesArt },
  cascade: { shape: 'cookie12', Art: StageArt },
}

function FlightArt({ project, active }) {
  const Visual = visuals[project.visual]
  return (
    <DeviceFrame frame="tablet" className="w-full lg:w-[min(64vw,92svh)] lg:max-w-none">
      <Visual active={active} project={project} />
    </DeviceFrame>
  )
}

function PhonesArt({ project }) {
  const [a, b, c] = [project.page.features[1], project.page.features[0], project.page.features[2]]
  return (
    <div className="flex items-end justify-center">
      {[a, b, c].map((f, i) => (
        <motion.div
          key={f.screen}
          initial={{ y: 120, rotate: 0 }}
          whileInView={{ y: i === 1 ? 0 : 30, rotate: (i - 1) * 7 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ type: 'spring', stiffness: 120, damping: 14, delay: i * 0.08 }}
          whileHover={{ y: -14, rotate: 0 }}
          className={i === 1 ? 'relative z-10' : i ? '-ml-[7%]' : '-mr-[7%]'}
        >
          <DeviceFrame frame="phone" className={i === 1 ? 'w-[min(46vw,25.5svh)] sm:w-[min(16rem,25.5svh)]' : 'w-[min(36vw,21.5svh)] sm:w-[min(13.5rem,21.5svh)]'}>
            <img src={f.screen} alt={f.title} loading="lazy" className="absolute inset-x-0 top-0 w-full" draggable={false} />
          </DeviceFrame>
        </motion.div>
      ))}
    </div>
  )
}

function StageArt({ project, active }) {
  const Visual = visuals[project.visual] ?? Monogram
  return (
    <div className="@container relative h-[min(24rem,96vw)] w-full lg:h-[min(62svh,44rem)] lg:w-[min(52vw,58rem)]">
      <Visual active={active} project={project} count={project.page.playground ? 130 : undefined} colors={project.page.playground?.colors.Azure} />
    </div>
  )
}

function Poster({ project, index, progress }) {
  const ref = useRef(null)
  const [hovered, setHovered] = useState(false)
  const centered = useInView(ref, { margin: '-40% 0px -40% 0px' })
  const active = hovered || (!pointer.fine && centered)
  const reduce = useReducedMotion()
  const { shape, Art } = ART[project.slug] ?? { shape: 'cookie7', Art: StageArt }
  // While the next poster slides over it, this one leans back a little.
  const n = posters.length
  const scale = useTransform(progress, [index / n, (index + 1) / n], [1, reduce || index === n - 1 ? 1 : 0.93])
  const spin = useTransform(progress, [0, 1], [0, reduce ? 0 : index % 2 ? -200 : 200])

  return (
    <article ref={ref} className="poster world overflow-hidden" style={{ ...worldStyle(project.world), zIndex: index + 1 }}>
      <motion.div
        style={{ scale, transformOrigin: '50% 0%' }}
        className="gutter flex h-full flex-col gap-8 pt-10 pb-24 lg:gap-4 lg:pt-[4svh] lg:pb-[calc(env(safe-area-inset-bottom)+5.6rem)]"
      >
        <div className="relative grid min-h-0 flex-1 items-center gap-10 lg:grid-cols-[minmax(17rem,4fr)_8fr] lg:gap-14">
          <div className="relative z-10 order-2 min-w-0 max-w-md self-end lg:order-1 lg:pb-[2svh]">
            <p className="text-[clamp(1.5rem,2.1vw,2.3rem)] leading-[1.12] font-semibold text-balance">{project.page.tagline}</p>
            <p className="mt-4 text-lg leading-snug text-muted">{project.description}</p>
            <p className="mt-4 text-base font-semibold">{project.platforms.join(' and ')}</p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link to={`/${project.slug}`} className="btn group">
                Take a look
                <ArrowRight className="size-5 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              {project.page.open && (
                <a href={project.page.open.href} className="btn btn-quiet" target="_blank" rel="noreferrer">
                  {project.page.open.label}
                  <ArrowUpRight className="size-5" />
                </a>
              )}
            </div>
          </div>
          <div
            className="relative order-1 flex min-h-0 min-w-0 items-center justify-center lg:order-2 lg:h-full"
            onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
            onPointerLeave={() => setHovered(false)}
          >
            <motion.div style={{ rotate: spin }} className="absolute w-[118%] sm:w-[80%] lg:w-[min(56vw,86svh)]" aria-hidden>
              <Shape name={active ? 'flower' : shape} color="color-mix(in oklab, var(--accent) 22%, var(--bg))" stiffness={90} className="w-full" />
            </motion.div>
            <div className="relative w-full lg:grid lg:w-auto lg:place-items-center">
              <Art project={project} active={active} />
            </div>
          </div>
        </div>
        <h3 className="order-first lg:order-none">
          <Link to={`/${project.slug}`} tabIndex={-1} className="block pt-2">
            <FitText text={project.name} size={(w) => Math.min(w * 0.3, window.innerHeight * 0.24)} grow={1.25} className="-mb-[0.02em] pb-[0.14em]" />
          </Link>
        </h3>
      </motion.div>
    </article>
  )
}

export default function Posters() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  return (
    <div ref={ref} className="relative pt-10 lg:pt-16">
      {posters.map((project, i) => (
        <Poster key={project.slug} project={project} index={i} progress={scrollYProgress} />
      ))}
    </div>
  )
}
