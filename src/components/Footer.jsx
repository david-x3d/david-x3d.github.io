import { discord, githubUser } from '../projects'

// The extra space at the bottom keeps the links clear of the floating toolbar.
export default function Footer() {
  return (
    <footer className="gutter flex flex-wrap items-center justify-between gap-x-8 gap-y-3 pt-16 pb-32 font-semibold">
      <span>© {new Date().getFullYear()} davidx3d</span>
      <div className="flex items-center gap-6">
        <a href={`https://github.com/${githubUser}`} target="_blank" rel="noreferrer" className="py-2 underline-offset-4 hover:underline">
          GitHub
        </a>
        <a href={`https://discord.com/users/${discord.id}`} target="_blank" rel="noreferrer" className="py-2 underline-offset-4 hover:underline">
          Discord
        </a>
        <a href="#top" className="py-2 underline-offset-4 hover:underline">
          Back to top
        </a>
      </div>
    </footer>
  )
}
