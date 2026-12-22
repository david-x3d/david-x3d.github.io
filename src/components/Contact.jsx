import { useState } from 'react'
import FitText from './FitText'
import Footer from './Footer'
import Shape from './Shape'
import { ArrowUpRight, Check, Copy, DiscordIcon, GitHubIcon } from './icons'
import { worldStyle } from '../lib/world'
import { discord, githubUser } from '../projects'

const WORLD = ['#ff5b3d', '#2b0500', '#4d0a00', '#ff7458']

// One huge row per way to reach me. The icon changes shape while you're on it.
function Row({ icon: Icon, name, detail, shape, other, children, ...link }) {
  const [on, setOn] = useState(false)
  return (
    <div
      onPointerEnter={() => setOn(true)}
      onPointerLeave={() => setOn(false)}
      className="relative flex items-center gap-4 rounded-[2.25rem] bg-ink p-4 text-bg transition-[border-radius] duration-500 ease-[var(--ease-spring)] hover:rounded-[4rem] sm:gap-6 sm:p-6"
    >
      <Shape name={on ? other : shape} turn={on ? 90 : 0} color="var(--bg)" className="w-16 shrink-0 text-ink sm:w-24">
        <Icon className="size-7 sm:size-10" />
      </Shape>
      <a {...link} target="_blank" rel="noreferrer" className="min-w-0 flex-1 rounded-2xl after:absolute after:inset-0">
        <span className="block truncate font-display text-[clamp(1.6rem,3.2vw,3rem)] leading-tight font-black">{name}</span>
        <span className="block text-base opacity-80 sm:text-lg">{detail}</span>
      </a>
      {children}
    </div>
  )
}

// Discord profile links only open for people who share a server, so the username is one click to copy.
function CopyName() {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(discord.username)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // No clipboard access: the username is visible next to the button anyway.
    }
  }
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? 'Username copied' : 'Copy Discord username'}
      className="relative z-10 flex h-14 shrink-0 items-center gap-2 rounded-full bg-bg/20 px-4 font-semibold transition-colors hover:bg-bg hover:text-ink sm:px-5"
    >
      {copied ? <Check className="size-5" /> : <Copy className="size-5" />}
      <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy name'}</span>
    </button>
  )
}

export default function Contact() {
  return (
    <section id="contact" style={worldStyle(WORLD)} className="world relative z-10 -mt-10 overflow-hidden rounded-t-[2.5rem] lg:-mt-16 lg:rounded-t-[4rem]">
      <div className="gutter pt-16 lg:pt-24">
        <h2 aria-label="Say hello">
          <FitText text="Say hello" size={(w) => Math.min(w * 0.27, 420)} className="pb-[0.2em]" />
        </h2>
        <p className="mt-4 max-w-2xl text-[clamp(1.25rem,1.8vw,1.75rem)] leading-snug font-medium">
          A question about one of my apps, an idea or a bug? Open an issue on the project, or message me on Discord.
        </p>
        <div className="mt-10 grid gap-3 lg:grid-cols-2 lg:gap-4">
          <Row icon={GitHubIcon} name={githubUser} detail="on GitHub" shape="cookie6" other="puffy" href={`https://github.com/${githubUser}`}>
            <ArrowUpRight className="mr-2 size-8 shrink-0" />
          </Row>
          <Row
            icon={DiscordIcon}
            name={discord.username}
            detail="on Discord"
            shape="cookie4"
            other="sunny"
            href={`https://discord.com/users/${discord.id}`}
          >
            <CopyName />
          </Row>
        </div>
      </div>
      <Footer />
    </section>
  )
}
