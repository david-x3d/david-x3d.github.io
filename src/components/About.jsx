import { useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView } from 'motion/react'
import FitText from './FitText'
import Shape from './Shape'
import { EASE, Reveal, RollingNumber } from './ui'
import { useEvents, useRepos } from '../lib/github'
import { timeAgo, useNow } from '../lib/hooks'
import { Link } from '../lib/router'
import { shapes, toPath } from '../lib/shapes'
import { worldStyle } from '../lib/world'
import { projects } from '../projects'

const WORLD = ['#ffb3dc', '#2e0320', '#b3005c', '#ff93cb']

// Words wrapped in *stars* are set in the big rounded headline type.
const TEXT =
  "I'm David. I mostly build *Android apps* in Kotlin and Jetpack Compose, usually because I wanted them myself: a food diary, a speed test, a thermometer for my phone's battery. Lately there's also an *iPad flight bag* and a *browser toolbox*, next to smaller things for Wear OS, KDE Plasma and the web."

// `match` is checked against each project's tech and platforms to show where a tool was used.
const TOOLBOX = [
  { name: 'Kotlin', match: ['Kotlin'] },
  { name: 'Jetpack Compose', match: ['Jetpack Compose'] },
  { name: 'Material 3 Expressive', match: ['M3 Expressive', 'Material 3', 'Material You'] },
  { name: 'Wear OS', match: ['Wear OS'] },
  { name: 'Swift & SwiftUI', match: ['Swift', 'SwiftUI'] },
  { name: 'JavaScript', match: ['JavaScript', 'WebExtension'] },
  { name: 'TypeScript & React', match: ['TypeScript', 'React'] },
  { name: 'QML & KDE Plasma', match: ['QML', 'KDE Plasma', 'Plasma 6'] },
  { name: 'Python', match: ['Python'] },
]

// A number on a big shape. It rolls up when it scrolls into view and changes shape when you touch it.
function Stat({ value, label, note, shape, other, color, ink }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-10%' })
  const [on, setOn] = useState(false)
  return (
    <div ref={ref} onPointerEnter={() => setOn(true)} onPointerLeave={() => setOn(false)} className="@container">
      <Shape name={on ? other : shape} turn={on ? 45 : inView ? 0 : -60} color={color} className="w-full">
        <span className="grid max-w-[74cqw] justify-items-center text-center" style={{ color: ink }}>
          <span className="font-display text-[33cqw] leading-[0.95] font-black">
            <RollingNumber value={inView ? value : 0} />
          </span>
          <span className="text-[max(1rem,6.4cqw)] leading-tight font-semibold">{label}</span>
          {note && <span className="mt-1 text-[max(0.875rem,4.6cqw)] leading-tight opacity-80">{note}</span>}
        </span>
      </Shape>
    </div>
  )
}

// Repos per language as one thick bar.
function Languages({ repos }) {
  const [picked, setPicked] = useState(0)
  const langs = useMemo(() => {
    const counts = new Map()
    for (const r of repos) if (r.language) counts.set(r.language, (counts.get(r.language) ?? 0) + 1)
    return [...counts].sort((a, b) => b[1] - a[1])
  }, [repos])
  if (!langs.length) return null
  const total = langs.reduce((sum, [, n]) => sum + n, 0)
  const [name, count] = langs[picked] ?? langs[0]

  return (
    <div>
      <p className="text-xl font-semibold">
        {name}, {count} of {total} repos
      </p>
      <div className="mt-4 flex h-16 gap-1.5" role="group" aria-label="Languages by number of repos">
        {langs.map(([lang, n], i) => (
          <button
            key={lang}
            type="button"
            aria-label={`${lang}: ${n} repos`}
            aria-pressed={picked === i}
            onPointerEnter={() => setPicked(i)}
            onFocus={() => setPicked(i)}
            onClick={() => setPicked(i)}
            style={{ flexGrow: n, flexBasis: 0 }}
            className={`min-w-2 transition-all duration-500 ease-[var(--ease-spring)] ${
              picked === i ? 'rounded-[2rem] bg-ink' : 'rounded-xl bg-accent/35 hover:bg-accent/50'
            }`}
          />
        ))}
      </div>
    </div>
  )
}

const EVENT_NAMES = {
  PushEvent: ['push', 'pushes'],
  ReleaseEvent: ['release', 'releases'],
  CreateEvent: ['new branch or repo', 'new branches or repos'],
  PullRequestEvent: ['pull request', 'pull requests'],
  IssuesEvent: ['issue', 'issues'],
  IssueCommentEvent: ['comment', 'comments'],
  WatchEvent: ['star given', 'stars given'],
  ForkEvent: ['fork', 'forks'],
}
const DAYS = 30
const dayFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })

function startOfDay(t) {
  const d = new Date(t)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

// Quiet days are small dots; the busier a day was, the bigger and more jagged its shape.
const LEVELS = ['circle', 'circle', 'cookie4', 'cookie7', 'sunny', 'burst'].map((name) => toPath(shapes[name]))

function Activity({ events }) {
  const [active, setActive] = useState(null)
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-10%' })

  const days = useMemo(() => {
    const today = startOfDay(Date.now())
    const list = Array.from({ length: DAYS }, (_, i) => ({ t: today - (DAYS - 1 - i) * 86_400_000, total: 0, kinds: {} }))
    // A full page of 100 may not reach back 30 days; days before the oldest event are unknown.
    const cutoff = events && events.length >= 100 ? startOfDay(events[events.length - 1].at) : -Infinity
    for (const e of events ?? []) {
      const i = Math.round((startOfDay(e.at) - list[0].t) / 86_400_000)
      if (i < 0 || i >= DAYS) continue
      list[i].total++
      list[i].kinds[e.type] = (list[i].kinds[e.type] ?? 0) + 1
    }
    for (const d of list) d.unknown = d.t < cutoff
    return list
  }, [events])

  const max = Math.max(1, ...days.map((d) => d.total))
  const total = days.reduce((sum, d) => sum + d.total, 0)
  const shown = active != null ? days[active] : null

  const describe = (d) => {
    if (d.unknown) return 'Not loaded'
    if (!d.total) return 'Nothing public'
    return Object.entries(d.kinds)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([type, n]) => `${n} ${(EVENT_NAMES[type] ?? ['other', 'other'])[n === 1 ? 0 : 1]}`)
      .join(' · ')
  }

  return (
    <div ref={ref}>
      <p className="min-h-[3.2em] text-xl leading-snug font-semibold sm:min-h-0">
        {shown ? (
          <>
            {dayFormat.format(shown.t)}: {describe(shown)}
          </>
        ) : events ? (
          `${total} public events on GitHub in the last 30 days`
        ) : (
          'The last 30 days on GitHub'
        )}
      </p>
      <div
        className="mt-5 grid touch-pan-y grid-cols-10 lg:grid-cols-[repeat(30,minmax(0,1fr))]"
        onPointerLeave={() => setActive(null)}
        role="img"
        aria-label={`${total} public GitHub events in the last 30 days`}
      >
        {days.map((d, i) => {
          const busy = d.total ? Math.sqrt(d.total / max) : 0
          const level = d.total ? Math.max(1, Math.round(busy * (LEVELS.length - 1))) : 0
          const size = d.total ? 0.42 + busy * 0.56 : 0.16
          return (
            <div
              key={d.t}
              onPointerEnter={() => setActive(i)}
              onPointerDown={() => setActive(i)}
              className="aspect-square cursor-default"
            >
              <svg
                viewBox="-100 -100 200 200"
                className="size-full transition-transform duration-700 ease-[var(--ease-spring)]"
                style={{
                  transform: inView ? `scale(${active === i ? Math.min(1.15, size + 0.2) : size}) rotate(${active === i ? 60 : 0}deg)` : 'scale(0)',
                  transitionDelay: active == null ? `${i * 18}ms` : '0ms',
                }}
                aria-hidden
              >
                <path
                  d={LEVELS[level]}
                  style={{ fill: active === i ? 'var(--text)' : d.total ? 'var(--accent)' : 'var(--dot)', opacity: d.unknown ? 0.4 : 1 }}
                />
              </svg>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function Toolbox() {
  const [picked, setPicked] = useState(TOOLBOX[0].name)
  const usedIn = useMemo(
    () =>
      Object.fromEntries(
        TOOLBOX.map((tool) => [
          tool.name,
          projects.filter((p) => [...(p.tech ?? []), ...p.platforms].some((t) => tool.match.includes(t))),
        ]),
      ),
    [],
  )

  return (
    <div>
      <ul className="flex flex-wrap gap-2">
        {TOOLBOX.map(({ name }) => {
          const on = picked === name
          return (
            <li key={name}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => setPicked(name)}
                onPointerEnter={(e) => e.pointerType === 'mouse' && setPicked(name)}
                className={`h-13 px-5 text-lg font-semibold transition-all duration-500 ease-[var(--ease-spring)] ${
                  on ? 'rounded-2xl bg-ink text-bg' : 'rounded-[1.7rem] bg-surface-2'
                }`}
              >
                {name}
              </button>
            </li>
          )
        })}
      </ul>
      <div className="mt-6 min-h-24 text-xl leading-snug sm:min-h-14">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={picked}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: EASE }}
          >
            Used in{' '}
            {usedIn[picked].map((p, i, list) => (
              <span key={p.name}>
                {i > 0 && (i === list.length - 1 ? ' and ' : ', ')}
                <Link to={`/${p.slug}`} className="font-semibold underline decoration-accent decoration-2 underline-offset-4 hover:text-accent">
                  {p.name}
                </Link>
              </span>
            ))}
            .
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  )
}

export default function About() {
  const repos = useRepos()
  const events = useEvents()
  const now = useNow(30_000)
  const own = repos.data ? repos.data.filter((r) => !r.fork) : null
  const stars = own ? own.reduce((sum, r) => sum + r.stars, 0) : null
  const latest = own?.reduce((a, b) => (new Date(b.pushed) > new Date(a.pushed) ? b : a), own[0])
  const topStarred = own?.reduce((a, b) => (b.stars > a.stars ? b : a), own[0])

  return (
    <section id="about" style={worldStyle(WORLD)} className="world gutter relative z-10 rounded-t-[2.5rem] pt-16 pb-28 lg:rounded-t-[4rem] lg:pt-24 lg:pb-36">
      <h2 aria-label="Who makes this">
        <FitText text="Who makes this" size={(w) => Math.min(w * 0.17, 230)} className="pb-[0.12em]" />
      </h2>
      <div className="mt-12 grid items-start gap-14 lg:mt-16 lg:grid-cols-12 lg:gap-12">
        <p className="text-[clamp(1.6rem,3vw,3.1rem)] leading-[1.18] font-medium text-pretty lg:col-span-7">
          {TEXT.split(/(\*[^*]+\*)/).map((part, i) =>
            part.startsWith('*') ? (
              <span key={i} className="font-display font-black text-accent">
                {part.slice(1, -1)}
              </span>
            ) : (
              part
            ),
          )}
        </p>
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:col-span-5">
          <Stat
            value={own ? own.length : projects.length}
            label={own ? 'public repos' : 'projects'}
            note={latest && `last push ${timeAgo(latest.pushed, now)}`}
            shape="cookie9"
            other="clover"
            color="var(--text)"
            ink="var(--bg)"
          />
          {stars != null && (
            <div className="mt-[34%]">
              <Stat
                value={stars}
                label="stars"
                note={topStarred?.stars > 0 && `most on ${topStarred.name}`}
                shape="sunny"
                other="puffy"
                color="var(--accent)"
                ink="var(--bg)"
              />
            </div>
          )}
        </div>
      </div>
      <Reveal className="mt-20 lg:mt-28">
        <Activity events={events.data} />
      </Reveal>
      <div className="mt-20 grid gap-16 lg:mt-24 lg:grid-cols-2 lg:gap-12">
        <Reveal>
          <Toolbox />
        </Reveal>
        {own && (
          <Reveal delay={0.08}>
            <Languages repos={own} />
          </Reveal>
        )}
      </div>
    </section>
  )
}
