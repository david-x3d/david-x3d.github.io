// A project's four colours as CSS variables. src/index.css mixes everything else from them.
const KEYS = ['--field', '--deep', '--pop', '--glow']

export const worldStyle = (colors) => Object.fromEntries(KEYS.map((key, i) => [key, colors[i]]))

// The whole page takes on the colours of the project it shows; without one, the site's own.
export function setPageWorld(colors) {
  const { style } = document.documentElement
  KEYS.forEach((key, i) => (colors ? style.setProperty(key, colors[i]) : style.removeProperty(key)))
}
