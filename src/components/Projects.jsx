import { useMemo, useRef, useState } from 'react'
import { motion, useInView } from 'motion/react'
import { projects } from '../projects'
import { repoKey, useGitHubRepos } from '../lib/hooks'
import { pointer } from '../lib/pointer'
import { worldStyle } from '../lib/world'
import FitText from './FitText'
import Posters, { posters } from './Posters'
import Shape from './Shape'
import { ArrowRight, Star } from './icons'
import { RollingNumber } from './ui'
import { followLink } from '../lib/router'
import { visuals, Monogram } from './visuals'

const REST = 'The rest'
const rest = projects.filter((p) => !posters.includes(p))

// How many tiles go in each row, repeating. The last row stretches, so the wall never has a hole.
const ROWS = [
  [3, 3],
  [2, 2, 2],
  [2, 4],
  [2, 2, 2],
  [4, 2],
]
function spans(count) {
  const out = []
  for (let r = 0; out.length < count; r++) {
    const row = ROWS[r % ROWS.length]
    const left = count - out.length
    if (left >= row.length && left - row.length !== 1) out.push(...row)
    else out.push(...Array.from({ length: Math.min(left, 3) }, () => 6 / Math.min(left, 3)))
  }
  return out
}
const SPAN = { 2: 'lg:col-span-2', 3: 'lg:col-span-3', 4: 'lg:col-span-4', 6: 'md:col-span-2 lg:col-span-6' }

function Tile({ project, stars, index, span }) {
  const ref = useRef(null)
  const [hovered, setHovered] = useState(false)
  // On touch screens there is no hover, so the tile in the middle of the screen counts as active.
  const centered = useInView(ref, { margin: '-42% 0px -42% 0px' })
  const active = hovered || (!pointer.fine && centered)
  const Visual = visuals[project.visual] ?? Monogram
  const linkProps = project.slug
    ? { href: `/${project.slug}`, onClick: (e) => followLink(e, `/${project.slug}`) }
    : { href: project.github, target: '_blank', rel: 'noreferrer' }

  return (
    <li className={`tile-in ${SPAN[span]}`} style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}>
      <a
        ref={ref}
        {...linkProps}
        data-active={active}
        onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        style={worldStyle(project.world)}
        className="tile world flex h-full flex-col overflow-hidden"
      >
        <div className="vt-stage @container relative h-64 overflow-hidden lg:h-[19rem]" style={{ '--vt': `stage-${project.slug}` }}>
          <Visual active={active} project={project} />
        </div>
        <div className="flex flex-1 flex-col px-6 pt-5 pb-6 sm:px-7">
          <h3 aria-label={project.name}>
            <FitText text={project.name} size={() => (span > 2 ? 92 : 74)} grow={1.3} className="pt-1 pb-[0.16em]" />
          </h3>
          <p className="mt-3 max-w-lg text-lg leading-snug text-muted">{project.description}</p>
          <div className="mt-auto flex items-center gap-4 pt-6 font-semibold">
            <span>{project.platforms.join(' · ')}</span>
            {stars > 0 && (
              <span className="flex items-center gap-1.5">
                <Star className="size-4" />
                <RollingNumber value={stars} />
                <span className="sr-only">stars</span>
              </span>
            )}
            <Shape name={active ? 'cookie7' : 'circle'} turn={active ? 90 : 0} color="var(--text)" className="ml-auto w-12 shrink-0 text-bg">
              <ArrowRight className="size-5" />
            </Shape>
          </div>
        </div>
      </a>
    </li>
  )
}

export default function Projects() {
  const repos = useGitHubRepos()
  const [filter, setFilter] = useState(REST)

  const filters = useMemo(() => {
    const counts = new Map([[REST, rest.length]])
    for (const p of projects) for (const pl of p.platforms) counts.set(pl, (counts.get(pl) ?? 0) + 1)
    return [...counts]
  }, [])

  const shown = filter === REST ? rest : projects.filter((p) => p.platforms.includes(filter))
  const layout = spans(shown.length)

  return (
    <section id="projects" className="relative">
      <Posters />
      {/* Slides over the last poster like the posters do over each other. */}
      <div className="gutter relative z-10 -mt-10 rounded-t-[2.5rem] bg-bg pt-16 pb-24 lg:-mt-16 lg:rounded-t-[4rem] lg:pt-24 lg:pb-32">
        <h2 aria-label="And the rest">
          <FitText text="And the rest" size={(w) => Math.min(w * 0.17, 230)} className="pb-[0.1em]" />
        </h2>
        <div role="group" aria-label="Filter projects by platform" className="mt-8 mb-6 flex flex-wrap gap-2">
          {filters.map(([name, count]) => {
            const on = filter === name
            return (
              <button
                key={name}
                type="button"
                onClick={() => setFilter(name)}
                aria-pressed={on}
                className={`relative h-12 rounded-full px-5 font-semibold transition-colors ${on ? 'text-bg' : 'bg-surface-2 hover:bg-line'}`}
              >
                {on && (
                  <motion.span
                    layoutId="filter-pill"
                    className="absolute inset-0 rounded-full bg-ink"
                    transition={{ type: 'spring', stiffness: 400, damping: 26 }}
                  />
                )}
                <span className="relative">
                  {name} <span className="opacity-65">{count}</span>
                </span>
              </button>
            )
          })}
        </div>
        <ul key={filter} className="grid gap-3 md:grid-cols-2 lg:grid-cols-6 lg:gap-4">
          {shown.map((project, i) => (
            <Tile key={project.github} project={project} index={i} span={layout[i]} stars={repos?.[repoKey(project.github)]?.stars} />
          ))}
        </ul>
      </div>
    </section>
  )
}
