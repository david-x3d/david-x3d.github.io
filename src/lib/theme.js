import { useSyncExternalStore } from 'react'

const listeners = new Set()

// Resolved token colours for canvas drawing, as seen by `el`. Projects have their own colours,
// so the answer depends on where the canvas sits.
const KEYS = ['bg', 'text', 'accent', 'sky', 'warm', 'line', 'surface']
export function readPalette(el) {
  const probe = document.createElement('span')
  probe.hidden = true
  el.parentElement.append(probe)
  const palette = {}
  for (const key of KEYS) {
    probe.style.color = `var(--${key})`
    palette[key] = getComputedStyle(probe).color
  }
  probe.remove()
  return palette
}

// The address bar on phones follows the page colour.
export function syncThemeColor() {
  const color = getComputedStyle(document.body).backgroundColor
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color)
}

export function getTheme() {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
}

export function setTheme(theme) {
  document.documentElement.dataset.theme = theme
  try {
    localStorage.setItem('theme', theme)
  } catch {
    // Private mode or blocked storage: the switch still works for this visit.
  }
  syncThemeColor()
  listeners.forEach((fn) => fn())
}

function subscribe(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function useTheme() {
  return useSyncExternalStore(subscribe, getTheme, () => 'dark')
}
