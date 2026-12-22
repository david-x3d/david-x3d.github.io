import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useRunning } from '../../lib/hooks'
import Shape from '../Shape'

// Category colours and tool names are the ones from the app.
const KINDS = {
  pdf: { color: '#ffa68b', shape: 'cookie4', icon: 'M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5' },
  image: { color: '#d8ed96', shape: 'flower', icon: 'M4 5h16v14H4zM4 16l5-5 4 4 3-2 4 4M15.5 9.5h.01' },
  media: { color: '#cab8ff', shape: 'sunny', icon: 'M4 10v4M8 6v12M12 9v6M16 4v16M20 10v4' },
  files: { color: '#ffda8c', shape: 'pentagon', icon: 'M3 6h6l2 3h10v10H3z' },
  dev: { color: '#a5d9fa', shape: 'cookie7', icon: 'M8 7l-5 5 5 5M16 7l5 5-5 5' },
}
const SEARCHES = [
  { query: 'merge', hits: [['pdf', 'Merge PDFs', 'Join documents in order'], ['pdf', 'PDF Studio', 'Annotate, sign & organize pages'], ['pdf', 'Images to PDF', 'Combine images into a document']] },
  { query: 'trim', hits: [['media', 'Media Studio', 'Trim, convert, resize & extract audio'], ['image', 'Image Studio', 'Transform, adjust & compose images'], ['files', 'Text utilities', 'Clean up and count text']] },
  { query: 'qr', hits: [['dev', 'QR code maker & scanner', 'Export QR codes or decode an image'], ['image', 'Convert & compress', 'Batch export PNG, JPEG or WebP'], ['dev', 'Hash generator', 'Text and file hashes']] },
  { query: 'json', hits: [['dev', 'JSON, XML, YAML & TOML', 'Validate and convert'], ['files', 'CSV & JSON', 'Convert tables both ways'], ['dev', 'Code formatter', 'Format code in place']] },
]

function KindIcon({ kind, className = '', turn = 0 }) {
  const k = KINDS[kind]
  return (
    <Shape name={k.shape} turn={turn} color={k.color} className={className}>
      <svg viewBox="0 0 24 24" className="size-[1.1em] text-[#151a06]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={k.icon} />
      </svg>
    </Shape>
  )
}

// David's Tools: the search palette types a query and the matching tools drop in.
export default function Toolbox({ active }) {
  const root = useRef(null)
  const running = useRunning(root)
  const [state, setState] = useState({ i: 0, typed: SEARCHES[0].query.length })
  const search = SEARCHES[state.i]
  const done = state.typed >= search.query.length

  useEffect(() => {
    if (!running) return
    const wait = done ? (active ? 1500 : 2800) : active ? 80 : 130
    const id = setTimeout(
      () => setState((s) => (done ? { i: (s.i + 1) % SEARCHES.length, typed: 0 } : { ...s, typed: s.typed + 1 })),
      wait,
    )
    return () => clearTimeout(id)
  }, [running, done, state, active])

  return (
    <div ref={root} className="absolute inset-0 flex items-center justify-center overflow-hidden px-[5cqw]">
      <div className="pointer-events-none absolute inset-0 hidden @lg:block" aria-hidden>
        {[
          ['pdf', 'top-[8%] left-[4%] text-[3.2cqw] w-[13cqw]', -12],
          ['media', 'bottom-[7%] left-[9%] text-[2.6cqw] w-[11cqw]', 10],
          ['dev', 'top-[5%] right-[7%] text-[2.6cqw] w-[11cqw]', 14],
          ['image', 'right-[3%] bottom-[12%] text-[3.4cqw] w-[14cqw]', -8],
        ].map(([kind, pos, turn], n) => (
          <KindIcon key={kind} kind={kind} className={`absolute! ${pos}`} turn={turn + state.i * (n % 2 ? -60 : 60)} />
        ))}
      </div>
      <div className="relative w-full max-w-[min(30rem,86cqw)] overflow-hidden rounded-[1.6rem] bg-[#151514] text-[#ededeb] shadow-[0_30px_60px_-30px_rgb(21_26_6/0.9)]">
        <div className="flex h-14 items-center gap-3 border-b border-white/10 px-5">
          <svg viewBox="0 0 24 24" className="size-5 shrink-0 text-[#c6f450]" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
            <circle cx="11" cy="11" r="6.5" />
            <path d="m16 16 4.5 4.5" />
          </svg>
          <span className="text-lg font-medium">{search.query.slice(0, state.typed)}</span>
          <span className="-ml-2.5 h-5 w-0.5 bg-[#c6f450] [animation:caret_1s_steps(1)_infinite]" />
        </div>
        <ul className="h-[11.4rem] p-2">
          <AnimatePresence mode="popLayout" initial={false}>
            {state.typed > 0 &&
              search.hits.map(([kind, name, text], n) => (
                <motion.li
                  key={state.i + name}
                  initial={{ opacity: 0, y: 14, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.12 } }}
                  transition={{ type: 'spring', stiffness: 480, damping: 24, delay: n * 0.05 }}
                  className={`flex h-[3.45rem] items-center gap-3 rounded-2xl px-3 ${n ? '' : 'bg-white/8'}`}
                >
                  <KindIcon kind={kind} className="w-9 shrink-0 text-base" />
                  <span className="min-w-0">
                    <span className="block truncate text-[15px] leading-tight font-semibold">{name}</span>
                    <span className="block truncate text-[13px] text-[#a8a69f]">{text}</span>
                  </span>
                </motion.li>
              ))}
          </AnimatePresence>
        </ul>
      </div>
    </div>
  )
}
