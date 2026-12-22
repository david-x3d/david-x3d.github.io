import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { motion } from 'motion/react'
import { getTheme, setTheme, useTheme } from '../lib/theme'
import { Moon, Sun } from './icons'
import Shape from './Shape'
import { Link, usePath } from '../lib/router'

const LINKS = [
  { id: 'projects', label: 'Projects' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
]
const SECTIONS = ['top', ...LINKS.map((l) => l.id)]

function useActiveSection(path) {
  const [active, setActive] = useState(null)
  useEffect(() => {
    setActive(null)
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id)
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    for (const id of SECTIONS) {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    }
    return () => observer.disconnect()
  }, [path])
  return active
}

function ThemeButton() {
  const theme = useTheme()
  const [turn, setTurn] = useState(0)
  const [hovered, setHovered] = useState(false)

  const toggle = (e) => {
    const next = getTheme() === 'dark' ? 'light' : 'dark'
    const apply = () => {
      setTurn((t) => t + 90)
      setTheme(next)
    }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!document.startViewTransition || reduce) return apply()

    const r = e.currentTarget.getBoundingClientRect()
    const x = r.left + r.width / 2
    const y = r.top + r.height / 2
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    const transition = document.startViewTransition(() => flushSync(apply))
    transition.ready.then(
      () =>
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 700, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' },
        ),
      () => {},
    )
  }

  return (
    <button
      type="button"
      onClick={toggle}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      className="shrink-0 rounded-full"
    >
      <Shape
        name={theme === 'dark' ? (hovered ? 'puffy' : 'cookie7') : hovered ? 'burst' : 'sunny'}
        turn={turn + (hovered ? 24 : 0)}
        color="var(--accent)"
        className="w-15 text-bg"
      >
        {theme === 'dark' ? <Moon className="size-[22px]" /> : <Sun className="size-[24px]" />}
      </Shape>
    </button>
  )
}

// The site navigation: a floating toolbar at the bottom, like in the Android apps on this page.
export default function Toolbar() {
  const path = usePath()
  const home = path === '/' || path === '/index.html'
  const active = useActiveSection(path)

  return (
    <motion.header
      initial={{ y: 110 }}
      animate={{ y: 0 }}
      transition={{ delay: 0.9, type: 'spring', stiffness: 220, damping: 20 }}
      className="vt-toolbar pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center px-3 pb-[max(0.9rem,env(safe-area-inset-bottom))]"
    >
      <div className="pointer-events-auto flex items-center gap-2">
        <nav aria-label="Site" className="flex h-15 items-center rounded-full bg-ink p-1.5 text-bg shadow-[var(--shadow)] ring-1 ring-bg/20">
          <Link
            to="/#top"
            className="grid h-12 place-items-center rounded-full px-4 font-display text-xl font-black tracking-tight transition-colors hover:bg-bg/15 max-[459px]:hidden"
          >
            <span className="sr-only">davidx3d, start page</span>
            <span aria-hidden>dx3d</span>
          </Link>
          <ul className="flex items-center">
            {LINKS.map((link) => (
              <li key={link.id}>
                <Link
                  to={home ? `#${link.id}` : `/#${link.id}`}
                  aria-current={active === link.id ? 'true' : undefined}
                  className={`relative grid h-12 place-items-center rounded-full px-4 text-[15px] font-semibold transition-colors sm:px-5 sm:text-base ${
                    active === link.id ? 'text-ink' : 'hover:bg-bg/15'
                  }`}
                >
                  {active === link.id && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-full bg-bg"
                      transition={{ type: 'spring', stiffness: 380, damping: 26 }}
                    />
                  )}
                  <span className="relative">{link.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <ThemeButton />
      </div>
    </motion.header>
  )
}
