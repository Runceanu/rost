#!/usr/bin/env node
/**
 * Brands. Rost's accent is green. A brand swaps it for another colour and
 * changes nothing else.
 *
 * A brand is a hue. Each of the nine steps of the green scale is rebuilt in
 * that hue with exactly the same luminance as the green step it replaces, so
 * every contrast ratio in Rost stays what it is with green: a label that
 * passes on the green button passes on the blue one. The price is that a
 * brand can't be darker or lighter than Rost's green. A navy blue isn't
 * possible, a bright sky blue is.
 *
 * Only the tokens that point at the green scale change, and not those that
 * mean "positive": success stays green whatever the brand.
 *
 *   node bin/brand.mjs                 write tokens/brands.css from registry/brands.json
 *   node bin/brand.mjs --check         exit 1 if tokens/brands.css is out of date
 *   node bin/brand.mjs <name> <hex>    print one brand's CSS, from any colour's hue
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

// ── Colour ────────────────────────────────────────────────────────────────
const toLinear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
const toGamma = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)
const parse = (hex) => { const h = hex.replace('#', ''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) }
const format = (rgb) => '#' + rgb.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('')
/** WCAG relative luminance, the number contrast ratios are made from. */
export const luminance = (hex) => { const [r, g, b] = parse(hex).map(toLinear); return 0.2126 * r + 0.7152 * g + 0.0722 * b }

function toOklch(hex) {
  const [r, g, b] = parse(hex).map(toLinear)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return { L, C: Math.hypot(A, B), H: ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360 }
}
/** Linear sRGB, unclamped, so the caller can tell when it's out of gamut. */
function oklchToLinear(L, C, H) {
  const a = C * Math.cos((H * Math.PI) / 180), b = C * Math.sin((H * Math.PI) / 180)
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]
}
const inGamut = (rgb) => rgb.every((v) => v >= -1e-6 && v <= 1 + 1e-6)
function maxChroma(L, H) {
  let lo = 0, hi = 0.4
  for (let i = 0; i < 30; i++) { const mid = (lo + hi) / 2; if (inGamut(oklchToLinear(L, mid, H))) lo = mid; else hi = mid }
  return lo
}
const yOf = (rgb) => 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]

/**
 * One step: the hue given, as much of the green step's chroma as the gamut
 * allows, and the lightness that lands on the green step's luminance. The
 * hex is rounded, so the luminance it ends on is checked, not assumed.
 */
function step(green, hue) {
  const target = luminance(green)
  const { C } = toOklch(green)
  const at = (L) => oklchToLinear(L, Math.min(C, maxChroma(L, hue)), hue)
  let lo = 0, hi = 1
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (yOf(at(mid)) < target) lo = mid; else hi = mid }
  const linear = at((lo + hi) / 2)
  // Round to the hex that's closest in luminance among the neighbours.
  const base = linear.map((v) => Math.round(toGamma(Math.min(1, Math.max(0, v))) * 255))
  let best = format(base.map((v) => v / 255))
  for (const d of [[0, 0, 0], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) {
    const hex = format(base.map((v, i) => (v + d[i]) / 255))
    if (Math.abs(luminance(hex) - target) < Math.abs(luminance(best) - target)) best = hex
  }
  return best
}

// ── Tokens ────────────────────────────────────────────────────────────────
const tokens = JSON.parse(readFileSync(join(root, 'tokens/tokens.json'), 'utf8')).tokens
const STEPS = [100, 200, 300, 400, 500, 600, 700, 800, 900]
const green = { dark: STEPS.map((n) => tokens[`color/dark/primary/${n}`].value), light: STEPS.map((n) => tokens[`color/light/primary/${n}`].value) }

export const hueOf = (hex) => toOklch(hex).H
export const scale = (hue) => ({ dark: green.dark.map((g) => step(g, hue)), light: green.light.map((g) => step(g, hue)) })

/**
 * The tokens a brand changes. Both theme blocks list every one of them, so a
 * token that's green in one theme only gets its plain value back in the other
 * (brands.css loads after tokens.css, and would otherwise win in both).
 */
const PRIM = /^color\/(dark|light)\/primary\/(\d+)$/
function affected() {
  const out = []
  for (const [name, t] of Object.entries(tokens)) {
    if (/positive/.test(name)) continue
    const own = PRIM.exec(name)
    if (own) { out.push({ css: t.cssVar, both: { theme: own[1], i: STEPS.indexOf(+own[2]) } }); continue }
    const d = PRIM.exec(t.alias ?? ''), l = PRIM.exec(t.lightAlias ?? '')
    if (!d && !l) continue
    out.push({
      css: t.cssVar,
      dark: d ? { theme: d[1], i: STEPS.indexOf(+d[2]) } : t.value,
      light: l ? { theme: l[1], i: STEPS.indexOf(+l[2]) } : t.light ?? t.value,
    })
  }
  return out
}

export function brandCss(name, hue, note = '') {
  const s = scale(hue)
  const list = affected()
  const pick = (ref) => (typeof ref === 'string' ? ref : s[ref.theme][ref.i])
  const prims = list.filter((t) => t.both).map((t) => `  ${t.css}: ${pick(t.both)};`)
  const dark = list.filter((t) => !t.both).map((t) => `  ${t.css}: ${pick(t.dark)};`)
  const light = list.filter((t) => !t.both).map((t) => `  ${t.css}: ${pick(t.light)};`)
  const b = `[data-brand="${name}"]`
  return [
    `/* ── ${name}${note ? `: ${note}` : ''} (hue ${Math.round(hue)}) ── */`,
    `${b} {`, ...prims, '}',
    `${b}, ${b} [data-theme="dark"] {`, ...dark, '}',
    `${b}[data-theme="light"], ${b} [data-theme="light"], [data-theme="light"] ${b} {`, ...light, '}',
  ].join('\n')
}

// ── CLI ───────────────────────────────────────────────────────────────────
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = process.argv.slice(2).filter((a) => a !== '--check')
  if (args.length === 2) {
    const [name, hex] = args
    if (!/^[a-z][a-z0-9-]*$/.test(name) || !/^#?[0-9a-f]{6}$/i.test(hex)) { console.error('Usage: node bin/brand.mjs <name> <#rrggbb>'); process.exit(1) }
    console.log(brandCss(name, hueOf(hex.startsWith('#') ? hex : `#${hex}`), `from ${hex}`))
    process.exit(0)
  }
  const brands = JSON.parse(readFileSync(join(root, 'registry/brands.json'), 'utf8')).brands
  const css = [
    "/* Generated by bin/brand.mjs from registry/brands.json and tokens/tokens.json. Don't edit by hand: npm run tokens.",
    ' *',
    ' * Brands swap Rost\'s green for another hue. Each step has the same luminance',
    ' * as the green step it replaces, so contrast is unchanged. "Positive" stays',
    ' * green. Set data-brand on <html> next to data-theme, after tokens.css:',
    ' *',
    ' *   <html data-theme="light" data-brand="blue">',
    ' */',
    '',
    ...Object.entries(brands).map(([n, b]) => brandCss(n, b.hue ?? hueOf(b.from), b.note) + '\n'),
  ].join('\n')
  const path = join(root, 'tokens/brands.css')
  if (process.argv.includes('--check')) {
    if (!existsSync(path) || readFileSync(path, 'utf8') !== css) { console.error('tokens/brands.css is out of date: npm run tokens'); process.exit(1) }
    console.log(`brands: up to date (${Object.keys(brands).length})`)
  } else {
    writeFileSync(path, css)
    console.log(`brands: ${Object.keys(brands).join(', ')} → tokens/brands.css (${affected().length} tokens each)`)
  }
}
