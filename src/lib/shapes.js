// The shape library behind the whole site: Material 3 Expressive style shapes, stored as one
// radius per angle. Because every shape has the same number of samples, any two can be blended
// into each other, and a spring that overshoots simply keeps going past the target.
const N = 240
const TAU = Math.PI * 2

// Fit the shape into the -1..1 square.
function normalize(radii) {
  let max = 0
  for (let i = 0; i < N; i++) {
    const a = (i / N) * TAU
    max = Math.max(max, Math.abs(Math.cos(a) * radii[i]), Math.abs(Math.sin(a) * radii[i]))
  }
  return radii.map((r) => r / max)
}

// Averages neighbouring radii, which rounds off corners.
function soften(radii, width) {
  let out = radii
  for (let pass = 0; pass < 2; pass++) {
    const src = out
    out = src.map((_, i) => {
      let sum = 0
      for (let k = -width; k <= width; k++) sum += src[(i + k + N) % N]
      return sum / (width * 2 + 1)
    })
  }
  return out
}

const polar = (fn, round = 0) => {
  const radii = Array.from({ length: N }, (_, i) => fn((i / N) * TAU))
  return normalize(round ? soften(radii, round) : radii)
}

const wavy = (n, depth, turn = 0) => polar((a) => 1 - depth * (0.5 - 0.5 * Math.cos(n * (a - turn))))
const petals = (n, depth, turn = 0, round = 1) => polar((a) => 1 - depth * (1 - Math.abs(Math.cos((n * (a - turn)) / 2))), round)
const spikes = (n, depth, round) =>
  polar((a) => {
    const t = ((a * n) / TAU) % 1
    return 1 - depth * (1 - Math.abs(t * 2 - 1))
  }, round)
const ngon = (n, turn, round) =>
  polar((a) => {
    const step = TAU / n
    const local = ((((a - turn) % step) + step) % step) - step / 2
    return Math.cos(step / 2) / Math.cos(local)
  }, round)

// Any outline where every ray from the middle leaves the shape once: search for the exit.
const outline = (inside, round = 2) =>
  polar((a) => {
    let lo = 0
    let hi = 2
    for (let i = 0; i < 22; i++) {
      const mid = (lo + hi) / 2
      if (inside(Math.cos(a) * mid, Math.sin(a) * mid)) lo = mid
      else hi = mid
    }
    return lo
  }, round)

export const shapes = {
  circle: polar(() => 1),
  square: ngon(4, Math.PI / 4, 7),
  diamond: ngon(4, 0, 7),
  pentagon: ngon(5, -Math.PI / 2, 5),
  gem: ngon(6, 0, 5),
  cookie4: wavy(4, 0.2, Math.PI / 4),
  cookie6: wavy(6, 0.17),
  cookie7: wavy(7, 0.16, -Math.PI / 2),
  cookie9: wavy(9, 0.13, -Math.PI / 2),
  cookie12: wavy(12, 0.1),
  clover: petals(4, 0.42, Math.PI / 4, 2),
  flower: petals(8, 0.32, 0, 1),
  puffy: petals(12, 0.2, 0, 1),
  sunny: spikes(8, 0.24, 3),
  burst: spikes(12, 0.26, 1),
  arch: outline((x, y) => (y < 0 ? x * x + y * y < 1 : Math.abs(x) < 1 && y < 0.92), 4),
  pill: outline((x, y) => {
    const u = (x + y) * Math.SQRT1_2
    const v = (y - x) * Math.SQRT1_2
    return Math.hypot(Math.max(0, Math.abs(u) - 0.42), v) < 0.72
  }),
  slanted: outline((x, y) => Math.abs(x + y * 0.22) < 0.86 && Math.abs(y) < 0.94, 5),
}

export const shapeNames = Object.keys(shapes)

export function blend(from, to, t, out = new Array(N)) {
  for (let i = 0; i < N; i++) out[i] = from[i] + (to[i] - from[i]) * t
  return out
}

const COS = Array.from({ length: N }, (_, i) => Math.cos((i / N) * TAU))
const SIN = Array.from({ length: N }, (_, i) => Math.sin((i / N) * TAU))

// SVG path data in a -100..100 box.
export function toPath(radii) {
  let d = ''
  for (let i = 0; i < N; i++) d += `${i ? 'L' : 'M'}${(COS[i] * radii[i] * 100).toFixed(2)} ${(SIN[i] * radii[i] * 100).toFixed(2)}`
  return `${d}Z`
}
