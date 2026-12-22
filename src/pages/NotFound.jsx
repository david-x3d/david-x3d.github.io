import FitText from '../components/FitText'
import { ArrowLeft } from '../components/icons'
import { Link } from '../lib/router'

export default function NotFound() {
  return (
    <section id="top" className="gutter flex min-h-[100svh] flex-col justify-center overflow-hidden pt-10 pb-28">
      <h1 aria-label="404">
        <FitText text="404" size={(w) => Math.min(w * 0.42, window.innerHeight * 0.6)} grow={1.2} className="pb-[0.1em]" />
      </h1>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-6">
        <p className="text-[clamp(1.4rem,2.4vw,2.4rem)] leading-tight font-semibold">There’s no page at this address.</p>
        <Link to="/" className="btn group">
          <ArrowLeft className="size-5 transition-transform duration-300 group-hover:-translate-x-1" />
          Go to the start page
        </Link>
      </div>
    </section>
  )
}
