import { useEffect } from 'react'
import Hero from '../components/Hero'
import About from '../components/About'
import Projects from '../components/Projects'
import Contact from '../components/Contact'

const TITLE = 'davidx3d · Apps and tools'

export default function Home() {
  useEffect(() => {
    document.title = TITLE
  }, [])
  return (
    <>
      <Hero />
      <Projects />
      <About />
      <Contact />
    </>
  )
}
