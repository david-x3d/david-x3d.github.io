import { useLayoutEffect } from 'react'
import { MotionConfig } from 'motion/react'
import Toolbar from './components/Toolbar'
import Home from './pages/Home'
import ProjectPage from './pages/ProjectPage'
import NotFound from './pages/NotFound'
import { usePath } from './lib/router'
import { syncThemeColor } from './lib/theme'
import { setPageWorld } from './lib/world'
import { projects } from './projects'

export default function App() {
  const path = usePath()
  const slug = path.replace(/^\/+|\/+$/g, '').toLowerCase()
  const project = slug && projects.find((p) => p.slug === slug && p.page)

  useLayoutEffect(() => {
    setPageWorld(project ? project.world : null)
    syncThemeColor()
  }, [project])

  let page = <NotFound />
  if (!slug || slug === 'index.html') page = <Home />
  else if (project) page = <ProjectPage key={slug} project={project} />

  return (
    <MotionConfig reducedMotion="user">
      <main>{page}</main>
      <Toolbar />
    </MotionConfig>
  )
}
