import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView, useMotionValue, useReducedMotion, useSpring } from 'motion/react'
import { DeviceFrame } from '../components/Device'
import FitText from '../components/FitText'
import Footer from '../components/Footer'
import Shape from '../components/Shape'
import { ArrowRight, ArrowUpRight, Check, Copy, Download, GitHubIcon } from '../components/icons'
import { EASE, Reveal, RollingNumber } from '../components/ui'
import { visuals, Monogram } from '../components/visuals'
import { useCommits, useReleases, useRepo } from '../lib/github'
import { shortAgo, timeAgo, useNow } from '../lib/hooks'
import { repoName as repoOf } from '../lib/github-data'
import { pointer } from '../lib/pointer'
import { Link } from '../lib/router'
import { worldStyle } from '../lib/world'
import { projects } from '../projects'

const fadeUp = (delay) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.9, ease: EASE },
})

const monthYear = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' })

function formatSize(bytes) {
  return bytes > 1e6 ? `${(bytes / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1e3))} KB`
}

// Assets people download, not checksums and update manifests.
const isFile = (a) => !/\.(sha256|txt|json|xml|crx)$/i.test(a.name)

function latestRelease(list) {
  const r = list?.find((r) => !r.prerelease) ?? list?.[0]
  return r && { ...r, assets: r.assets.filter(isFile) }
}

function CodeBlock({ label, code }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      // No clipboard access: the text can still be selected by hand.
    }
  }
  return (
    <div>
      <p className="mb-2 font-semibold">{label}</p>
      <div className="group/code relative rounded-3xl bg-ink text-bg">
        <pre className="overflow-x-auto p-5 pr-16 font-mono text-sm leading-relaxed">
          {code.split('\n').map((line) => (
            <span key={line} className="block">
              <span className="opacity-50 select-none">$ </span>
              {line}
            </span>
          ))}
        </pre>
        <button
          type="button"
          onClick={copy}
          aria-label={copied ? 'Copied' : `Copy: ${label}`}
          className="absolute top-2.5 right-2.5 grid size-11 place-items-center rounded-full bg-bg/15 transition-colors hover:bg-bg hover:text-ink"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={copied ? 'check' : 'copy'}
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.4, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 500, damping: 26 }}
              className="grid place-items-center"
            >
              {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
            </motion.span>
          </AnimatePresence>
        </button>
      </div>
    </div>
  )
}

// Leans its child a little towards the mouse.
function Tilt({ strength = 8, className = '', children }) {
  const ref = useRef(null)
  const rx = useSpring(useMotionValue(0), { stiffness: 140, damping: 18 })
  const ry = useSpring(useMotionValue(0), { stiffness: 140, damping: 18 })
  const onMove = (e) => {
    if (e.pointerType !== 'mouse') return
    const r = ref.current.getBoundingClientRect()
    ry.set(((e.clientX - r.left) / r.width - 0.5) * strength)
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * strength)
  }
  const reset = () => {
    rx.set(0)
    ry.set(0)
  }
  return (
    <div ref={ref} onPointerMove={onMove} onPointerLeave={reset} className={`[perspective:1600px] ${className}`}>
      <motion.div style={{ rotateX: rx, rotateY: ry }}>{children}</motion.div>
    </div>
  )
}

// A large screenshot on a tablet, in a desktop window or in a browser.
function Preview({ preview }) {
  const image = <img src={preview.src} alt={preview.alt} className="block w-full" loading="lazy" />
  const browser = preview.frame === 'browser'
  return (
    <section className="gutter relative pt-6 pb-10">
      <motion.div
        initial={{ y: 80, scale: 0.94 }}
        whileInView={{ y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ type: 'spring', stiffness: 90, damping: 16 }}
        className="mx-auto max-w-[88rem]"
      >
        <Tilt strength={4}>
          {preview.frame === 'tablet' ? (
            <DeviceFrame frame="tablet">{image}</DeviceFrame>
          ) : (
            <figure className="overflow-hidden rounded-[1.75rem] bg-ink text-bg shadow-[var(--shadow)] sm:rounded-[2.25rem]">
              <div className="flex h-12 items-center gap-4 px-5 sm:h-14">
                <span className="flex gap-2" aria-hidden>
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="size-3 rounded-full bg-bg/45" />
                  ))}
                </span>
                {browser && (
                  <span className="mx-auto truncate rounded-full bg-bg/15 px-5 py-1 text-sm">{preview.url ?? 'claude.ai'}</span>
                )}
                {browser && <span className="hidden w-13 sm:block" />}
              </div>
              <div className={browser && preview.src.endsWith('.svg') ? 'bg-[#f5f4ef]' : ''}>{image}</div>
            </figure>
          )}
        </Tilt>
      </motion.div>
    </section>
  )
}

// The project's animation, big and live. Cascade gets colour and count controls.
// With a mouse it plays on hover; on touch screens it plays while centered and a tap toggles it.
function Stage({ project }) {
  const ref = useRef(null)
  const [hovered, setHovered] = useState(false)
  const [tapped, setTapped] = useState(false)
  const centered = useInView(ref, { margin: '-30% 0px -30% 0px' })
  const Visual = visuals[project.visual] ?? Monogram
  const { playground } = project.page
  const names = playground ? Object.keys(playground.colors) : []
  const [color, setColor] = useState(names[0])
  const [count, setCount] = useState(playground?.count[2])
  const active = !!playground || hovered || (!pointer.fine && centered !== tapped)

  return (
    <div
      className="overflow-hidden rounded-[2.5rem] bg-surface lg:rounded-[3.5rem]"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <div
        ref={ref}
        onClick={() => !pointer.fine && setTapped((t) => !t)}
        className="vt-stage @container relative h-[22rem] overflow-hidden sm:h-[28rem] lg:h-[min(34rem,58svh)]"
        style={{ '--vt': `stage-${project.slug}` }}
      >
        <Visual active={active} project={project} count={count} colors={playground?.colors[color]} />
      </div>

      {playground && (
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 px-6 pb-6 sm:px-8">
          <div role="radiogroup" aria-label="Bead colour" className="flex items-center gap-1">
            {names.map((name) => (
              <button
                key={name}
                type="button"
                role="radio"
                aria-checked={color === name}
                aria-label={name}
                title={name}
                onClick={() => setColor(name)}
                className="grid size-12 place-items-center rounded-full"
              >
                <Shape name={color === name ? 'cookie7' : 'circle'} turn={color === name ? 60 : 0} color={playground.colors[name][0]} className={color === name ? 'w-11' : 'w-8'} />
              </button>
            ))}
            <span className="ml-2 font-semibold">{color}</span>
          </div>
          <label className="flex min-w-56 flex-1 items-center gap-4 font-semibold sm:max-w-80">
            <span className="w-24 shrink-0 whitespace-nowrap tabular-nums">{count} beads</span>
            <input
              type="range"
              min={playground.count[0]}
              max={playground.count[1]}
              value={count}
              onChange={(e) => setCount(+e.target.value)}
              className="h-8 w-full cursor-pointer accent-[var(--accent)]"
            />
          </label>
        </div>
      )}
    </div>
  )
}

function LiveStat({ value, label, suffix, children }) {
  return (
    <div>
      <dd className="font-display text-[clamp(2.6rem,5.4vw,5rem)] leading-none font-black">
        {children ?? (value == null ? <span className="opacity-30">–</span> : <RollingNumber value={value} />)}
        {suffix}
      </dd>
      <dt className="mt-1 text-lg font-medium">{label}</dt>
    </div>
  )
}

function Hero({ project, repo, releases }) {
  const now = useNow(30_000)
  const latest = latestRelease(releases)
  const hasFiles = releases?.some((r) => r.assets.length)
  const downloads = releases?.reduce((sum, r) => sum + r.assets.reduce((s, a) => s + a.downloads, 0), 0)
  // One page holds 100 releases; past that, both numbers are a floor.
  const more = releases?.length >= 100 ? '+' : ''
  const { open, install } = project.page
  const cta = open
    ? { ...open, external: true, icon: ArrowUpRight }
    : latest?.assets.length
      ? { href: latest.url, label: `Get ${latest.tag}`, external: true, icon: Download }
      : install
        ? { href: '#install', label: 'Install', icon: Download }
        : { href: `${project.github}/releases`, label: 'Releases', external: true, icon: Download }

  return (
    <section id="top" className="gutter relative overflow-hidden pt-6 pb-16 lg:pt-8 lg:pb-20">
      <h1 aria-label={project.name}>
        <FitText text={project.name} size={(w) => Math.min(w * 0.3, window.innerHeight * 0.34)} grow={1.3} className="pt-[0.05em] pb-[0.18em]" />
      </h1>

      <div className="mt-6 grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
        <div className="lg:col-span-5">
          <motion.p {...fadeUp(0.2)} className="text-[clamp(1.75rem,3vw,3rem)] leading-[1.06] font-semibold text-balance">
            {project.page.tagline}
          </motion.p>
          <motion.p {...fadeUp(0.28)} className="mt-5 max-w-xl text-lg leading-relaxed text-muted lg:text-xl">
            {project.page.intro}
          </motion.p>
          <motion.div {...fadeUp(0.36)} className="mt-8 flex flex-wrap items-center gap-2.5">
            <a href={cta.href} {...(cta.external ? { target: '_blank', rel: 'noreferrer' } : {})} className="btn">
              <cta.icon className="size-5" />
              {cta.label}
            </a>
            <a href={project.github} target="_blank" rel="noreferrer" className="btn btn-quiet">
              <GitHubIcon className="size-5" />
              Source
            </a>
          </motion.div>
          <motion.p {...fadeUp(0.44)} className="mt-7 font-semibold">
            For {project.platforms.join(' and ')}
            {repo?.created && `, since ${monthYear.format(new Date(repo.created))}`}
          </motion.p>
        </div>
        <motion.div
          initial={{ scale: 0.9, y: 40 }}
          animate={{ scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 120, damping: 15, delay: 0.1 }}
          className="min-w-0 lg:col-span-7"
        >
          <Stage project={project} />
        </motion.div>
      </div>

      <dl className="mt-14 grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-4 lg:mt-16">
        <LiveStat value={repo?.stars} label={repo?.stars === 1 ? 'star' : 'stars'} />
        {hasFiles || !releases ? (
          <LiveStat value={downloads} suffix={more} label="downloads" />
        ) : (
          <LiveStat value={repo?.forks} label={repo?.forks === 1 ? 'fork' : 'forks'} />
        )}
        {releases?.length || !releases ? (
          <LiveStat value={releases?.length} suffix={more} label={releases?.length === 1 ? 'release' : 'releases'} />
        ) : (
          <LiveStat value={repo?.issues} label={repo?.issues === 1 ? 'open issue' : 'open issues'} />
        )}
        <LiveStat label="since the last push">
          {repo?.pushed ? (
            <span title={new Date(repo.pushed).toLocaleString('en-GB')}>{shortAgo(repo.pushed, now)}</span>
          ) : (
            <span className="opacity-30">–</span>
          )}
        </LiveStat>
      </dl>
    </section>
  )
}

// One screenshot crossfading into the next, inside the frame it was taken on.
function Screen({ feature, duration, className, fit }) {
  const [ratio, setRatio] = useState(0)
  const reduce = useReducedMotion()
  // A screenshot much taller than the phone scrolls slowly to show its bottom.
  const tall = fit === 'scroll' && ratio > 2.3 ? 1 - 2.167 / ratio : 0
  return (
    <AnimatePresence initial={false} mode="popLayout">
      <motion.img
        key={feature.screen}
        src={feature.screen}
        alt={feature.title}
        onLoad={(e) => setRatio(e.currentTarget.naturalHeight / e.currentTarget.naturalWidth)}
        initial={{ opacity: 0, scale: 1.06, filter: 'blur(6px)' }}
        animate={{ opacity: 1, scale: 1, filter: 'blur(0px)', y: tall && !reduce ? ['0%', '0%', `${-tall * 100}%`] : '0%' }}
        exit={{ opacity: 0, scale: 0.97, filter: 'blur(6px)' }}
        transition={{
          default: { duration: 0.6, ease: EASE },
          y: { duration: duration / 1000, times: [0, 0.25, 1], ease: 'easeInOut' },
        }}
        className={className}
        draggable={false}
      />
    </AnimatePresence>
  )
}

// Phone, tablet, watch or bare image, with a big shape behind it that changes with every feature.
const BACKDROPS = ['cookie9', 'clover', 'sunny', 'cookie4', 'flower', 'cookie7']

function Device({ feature, index, duration, height }) {
  const frame = feature.frame ?? 'phone'
  return (
    <div className={`relative flex items-center justify-center ${height}`}>
      <Shape
        name={BACKDROPS[index % BACKDROPS.length]}
        turn={index * 50}
        color="color-mix(in oklab, var(--accent) 24%, var(--bg))"
        stiffness={110}
        className="absolute! w-[min(100%,40rem)]"
      />
      <Tilt strength={12} className="relative flex w-full justify-center *:flex *:w-full *:justify-center">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div
            key={frame}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 220, damping: 22 }}
            className="flex w-full justify-center"
          >
            {frame === 'phone' && (
              <DeviceFrame frame="phone" className="w-[16rem] sm:w-[18.5rem]">
                <Screen feature={feature} duration={duration} fit="scroll" className="absolute inset-x-0 top-0 w-full" />
              </DeviceFrame>
            )}
            {frame === 'tablet' && (
              <DeviceFrame frame="tablet" className="w-full">
                <Screen feature={feature} duration={duration} className="absolute inset-0 size-full object-cover" />
              </DeviceFrame>
            )}
            {frame === 'watch' && (
              <DeviceFrame frame="watch" className="w-[17rem] sm:w-[20rem]">
                <Screen feature={feature} duration={duration} className="absolute inset-0 size-full object-cover" />
              </DeviceFrame>
            )}
            {frame === 'plain' && (
              <Screen
                feature={feature}
                duration={duration}
                className="max-h-[30rem] w-full max-w-[46rem] rounded-[1.5rem] object-contain drop-shadow-[0_30px_40px_rgb(0_0_0/0.35)]"
              />
            )}
          </motion.div>
        </AnimatePresence>
      </Tilt>
    </div>
  )
}

const FEATURE_TIME = 6500

// Features next to a device. It moves on by itself while in view; hovering pauses it.
function FeatureShowcase({ features }) {
  const ref = useRef(null)
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const inView = useInView(ref, { margin: '-25% 0px -25% 0px' })
  const reduce = useReducedMotion()
  const running = inView && !paused && !reduce
  const next = () => setActive((a) => (a + 1) % features.length)
  const frames = features.map((f) => f.frame ?? 'phone')
  const tall = frames.includes('phone')

  return (
    <div ref={ref} className="grid items-center gap-8 lg:grid-cols-12 lg:gap-14">
      <div className="min-w-0 lg:order-2 lg:col-span-7">
        <Device
          feature={features[active]}
          index={active}
          duration={FEATURE_TIME}
          height={tall ? 'h-[36rem] sm:h-[42rem]' : 'h-[min(24rem,82vw)] sm:h-[34rem] lg:h-[38rem]'}
        />
      </div>
      <ol className="grid gap-2 lg:col-span-5" onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>
        {features.map((f, i) => {
          const on = i === active
          return (
            <li key={f.title}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-expanded={on}
                className={`relative w-full overflow-hidden px-6 py-5 text-left transition-[border-radius,background-color,color] duration-500 ease-[var(--ease-spring)] sm:px-8 ${
                  on ? 'rounded-[2.25rem] bg-ink text-bg' : 'rounded-2xl hover:bg-surface-2'
                }`}
              >
                <span className="block text-[clamp(1.35rem,2vw,1.9rem)] leading-tight font-semibold">{f.title}</span>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.span
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.45, ease: EASE }}
                      className="block overflow-hidden"
                    >
                      <span className="block max-w-lg pt-2 text-lg leading-relaxed opacity-85">{f.text}</span>
                      {!reduce && (
                        <span className="mt-4 mb-1 block h-1.5 overflow-hidden rounded-full bg-bg/20">
                          <span
                            onAnimationEnd={next}
                            className="block h-full origin-left rounded-full bg-bg [animation:feature-progress_linear_forwards]"
                            style={{ animationDuration: `${FEATURE_TIME}ms`, animationPlayState: running ? 'running' : 'paused' }}
                          />
                        </span>
                      )}
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

function Feature({ feature, index }) {
  const [on, setOn] = useState(false)
  const shape = BACKDROPS[index % BACKDROPS.length]
  return (
    <li
      onPointerEnter={() => setOn(true)}
      onPointerLeave={() => setOn(false)}
      className="flex flex-col rounded-[2.25rem] bg-surface p-7 transition-[border-radius] duration-500 ease-[var(--ease-spring)] hover:rounded-[4rem_2.25rem_4rem_2.25rem] sm:p-8"
    >
      <Shape name={on ? BACKDROPS[(index + 2) % BACKDROPS.length] : shape} turn={on ? 90 : 0} color="var(--accent)" className="w-16" />
      <h3 className="mt-10 text-[1.7rem] leading-tight font-semibold">{feature.title}</h3>
      <p className="mt-2 text-lg leading-relaxed text-muted">{feature.text}</p>
    </li>
  )
}

function FeatureGrid({ features }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
      {features.map((f, i) => (
        <Feature key={f.title} feature={f} index={i} />
      ))}
    </ul>
  )
}

// A word that flips through a list, like the app's "Today" in every language it speaks.
function Cycle({ words }) {
  const [i, setI] = useState(0)
  const ref = useRef(null)
  const inView = useInView(ref)
  const reduce = useReducedMotion()
  useEffect(() => {
    if (!inView || reduce) return
    const id = setInterval(() => setI((n) => (n + 1) % words.length), 1400)
    return () => clearInterval(id)
  }, [inView, reduce, words.length])

  return (
    <span ref={ref} className="relative inline-flex h-[1.4em] overflow-hidden align-bottom">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={words[i]}
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '-100%' }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          className="inline-block"
        >
          {words[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

function Spec({ spec }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-10%' })
  return (
    <div ref={ref} className="@container min-w-0">
      <div className="font-display text-[clamp(2.6rem,min(6vw,24cqw),6rem)] leading-none font-black whitespace-nowrap">
        {typeof spec.value === 'number' ? <RollingNumber value={inView ? spec.value : 0} /> : spec.value}
        {spec.suffix && <span className="text-[0.55em]">{spec.suffix}</span>}
      </div>
      <div className="mt-2 text-xl leading-tight font-semibold">{spec.label}</div>
      {spec.cycle && (
        <div className="mt-2 text-lg font-semibold">
          <Cycle words={spec.cycle} />
        </div>
      )}
      <p className="mt-2 max-w-72 text-base leading-relaxed opacity-80">{spec.note}</p>
    </div>
  )
}

function Skeleton({ rows = 3 }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="h-14 animate-pulse rounded-3xl bg-surface-2" style={{ animationDelay: `${i * 120}ms` }} />
      ))}
    </div>
  )
}

function Unavailable({ project }) {
  return (
    <p className="text-lg">
      GitHub didn't answer just now.{' '}
      <a href={project.github} target="_blank" rel="noreferrer" className="text-ink underline decoration-accent/40 underline-offset-4">
        See it on GitHub
      </a>
    </p>
  )
}

function Releases({ project, releases }) {
  const now = useNow(30_000)
  const list = releases.data
  const latest = latestRelease(list)
  const { install, open } = project.page

  return (
    <div className="flex h-full flex-col rounded-[2.5rem] bg-surface p-6 sm:p-9">
      {latest ? (
        <>
          <a href={latest.url} target="_blank" rel="noreferrer" className="self-start font-display text-[clamp(2.6rem,6vw,5rem)] leading-none font-black break-all hover:text-accent">
            {latest.tag}
          </a>
          <p className="mt-2 text-lg">
            Released {timeAgo(latest.at, now)}
            {!latest.assets.length && ', source only'}
          </p>
          {latest.assets.length > 0 && (
            <ul className="mt-6 space-y-2">
              {latest.assets.map((a) => (
                <li key={a.name}>
                  <a
                    href={a.url}
                    className="group flex items-center gap-4 rounded-3xl bg-bg p-3 pr-5 transition-[border-radius,background-color,color] duration-500 ease-[var(--ease-spring)] hover:rounded-xl hover:bg-ink hover:text-bg"
                  >
                    <Shape name="cookie6" color="var(--accent)" className="w-13 shrink-0 text-bg">
                      <Download className="size-5" />
                    </Shape>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{a.name}</span>
                      <span className="block text-[15px] opacity-80">
                        {formatSize(a.size)}, {a.downloads.toLocaleString('en-US')} {a.downloads === 1 ? 'download' : 'downloads'}
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </>
      ) : list && !list.length ? (
        <p className="text-xl font-semibold">
          {open ? 'Nothing to install. It runs in the browser.' : install ? 'No releases yet. Install it from source:' : 'No releases yet.'}
        </p>
      ) : releases.error ? (
        <Unavailable project={project} />
      ) : (
        <Skeleton rows={2} />
      )}

      {install && (
        <div className="mt-7 space-y-5">
          {install.map((step) => (
            <CodeBlock key={step.label} label={step.label} code={step.code} />
          ))}
        </div>
      )}

      <dl className="mt-8 grid gap-x-8 gap-y-1 text-lg sm:grid-cols-[auto_1fr] sm:gap-y-2">
        {[...(project.page.requirements ?? []), ...(project.page.license ? [['License', project.page.license]] : [])].map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="mt-2 font-semibold sm:mt-0">{k}</dt>
            <dd className="text-muted">{v}</dd>
          </div>
        ))}
      </dl>
      {project.page.note && <p className="mt-7 rounded-3xl bg-accent-soft p-5 leading-relaxed">{project.page.note}</p>}
    </div>
  )
}

function Commits({ project, commits }) {
  const now = useNow(30_000)
  const list = commits.data

  return (
    <div className="py-2 lg:px-4">
      <h3 className="text-[clamp(1.6rem,2.4vw,2.2rem)] leading-tight font-semibold">What changed lately</h3>
      {list ? (
        <>
          <ol className="mt-6 grid gap-1">
            {list.map((c, i) => (
              <li key={c.sha}>
                <a
                  href={c.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group -mx-3 flex gap-4 rounded-3xl p-3 transition-colors hover:bg-surface-2"
                >
                  <Shape name={i ? 'circle' : 'sunny'} color={i ? 'var(--line)' : 'var(--accent)'} className="mt-1 w-5 shrink-0 self-start" />
                  <span className="min-w-0">
                    <span className="line-clamp-2 text-lg leading-snug font-medium">{c.message}</span>
                    <span className="mt-0.5 block text-[15px] text-muted">{timeAgo(c.at, now)}</span>
                  </span>
                </a>
              </li>
            ))}
          </ol>
          <a href={`${project.github}/commits`} target="_blank" rel="noreferrer" className="btn btn-quiet mt-5">
            All commits
            <ArrowUpRight className="size-5" />
          </a>
        </>
      ) : commits.error ? (
        <div className="mt-6">
          <Unavailable project={project} />
        </div>
      ) : (
        <div className="mt-6">
          <Skeleton rows={4} />
        </div>
      )}
    </div>
  )
}

// The next project's colours take over the bottom of the page.
function NextProject({ project }) {
  const pages = projects.filter((p) => p.slug)
  const next = pages[(pages.indexOf(project) + 1) % pages.length]
  const [on, setOn] = useState(false)
  return (
    <section style={worldStyle(next.world)} className="world relative overflow-hidden rounded-t-[2.5rem] lg:rounded-t-[4rem]">
      <Link
        to={`/${next.slug}`}
        onPointerEnter={() => setOn(true)}
        onPointerLeave={() => setOn(false)}
        className="gutter block pt-12 lg:pt-20"
      >
        <span className="flex items-end justify-between gap-6">
          <span className="max-w-2xl text-[clamp(1.35rem,2.2vw,2.2rem)] leading-tight font-semibold">
            Next: {next.page.tagline}
          </span>
          <Shape name={on ? 'cookie9' : 'circle'} turn={on ? 120 : 0} color="var(--text)" className="w-20 shrink-0 text-bg sm:w-28">
            <ArrowRight className="size-8 sm:size-11" />
          </Shape>
        </span>
        <FitText text={next.name} size={(w) => Math.min(w * 0.3, 380)} grow={1.3} className="mt-6 pt-[0.05em] pb-[0.18em]" />
      </Link>
      <Footer />
    </section>
  )
}

export default function ProjectPage({ project }) {
  const repoName = repoOf(project.github)
  const repo = useRepo(repoName)
  const releases = useReleases(repoName)
  const commits = useCommits(repoName)
  const { features, specs, preview } = project.page
  const hasScreens = features?.some((f) => f.screen)

  useEffect(() => {
    const before = document.title
    document.title = `${project.name} · davidx3d`
    return () => {
      document.title = before
    }
  }, [project.name])

  return (
    <>
      <Hero project={project} repo={repo.data} releases={releases.data} />
      {preview && <Preview preview={preview} />}

      {features && (
        <section className="gutter py-16 lg:py-24">
          {hasScreens ? <FeatureShowcase features={features} /> : <FeatureGrid features={features} />}
        </section>
      )}

      {specs && (
        <section className="gutter bg-ink py-16 text-bg lg:py-24">
          <div className="grid gap-x-8 gap-y-12 min-[480px]:grid-cols-2 lg:grid-cols-4">
            {specs.map((spec) => (
              <Spec key={spec.label} spec={spec} />
            ))}
          </div>
        </section>
      )}

      <section id="install" className="gutter py-16 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <Reveal className="min-w-0 lg:col-span-7">
            <Releases project={project} releases={releases} />
          </Reveal>
          <Reveal delay={0.1} className="min-w-0 lg:col-span-5">
            <Commits project={project} commits={commits} />
          </Reveal>
        </div>
      </section>

      <NextProject project={project} />
    </>
  )
}
