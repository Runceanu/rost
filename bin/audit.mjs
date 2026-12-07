#!/usr/bin/env node
/**
 * Auditing a codebase against the design system.
 *
 * Three checks, each for a failure that ships silently:
 *
 *  1. UNDEFINED VARS. `var(--gap-7xlarge)` with no such token resolves to
 *     nothing: no error, no warning, the rule just does not apply. On the portfolio site
 *     this produced sections with no padding at all and looked like a layout
 *     bug rather than a typo.
 *  2. RAW HEX. A literal colour cannot follow a theme or a token retune, and
 *     will not show up in any token audit later.
 *  3. UNKNOWN TOKENS. A local token that's neither a Figma variable nor one of
 *     Rost's own tokens is either a name invented in code, or a real design decision
 *     that never made it back into the kit. Both are worth knowing.
 *
 *  4. OFF-SCALE BREAKPOINTS. A media query on a width that isn't one of the
 *     `breakpoint/*` tokens (a pixel either side is fine: `max-width: 767px`).
 *     A width the layout really needs (the content stops fitting there) can
 *     stay, with a comment on that line or the one above starting `off-scale:`
 *     and the reason. Those are listed as kept, and don't fail anything.
 *
 * Undefined vars always fail the run. With --strict, raw hex, unknown
 * tokens and widths off the scale fail it too: for an app that's already clean and should stay so.
 *
 * --skip leaves out a folder, relative to the app: something the app serves
 * as it is but that isn't styled with Rost, like a standalone page with its
 * own tokens. It can be given more than once.
 *
 *   node bin/audit.mjs [--strict] [--skip <folder>]... <app-dir> [<app-dir>...]
 */
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { homedir } from 'node:os'
import { fileURLToPath } from 'node:url'

const here = fileURLToPath(new URL('.', import.meta.url))
const registry = JSON.parse(readFileSync(join(here, '../registry/figma-variables.json'), 'utf8'))
// The kit's names: every Figma variable, plus the tokens Rost made in code
// (the effects, the shadow, aliases). Both are real; neither is an invention.
const rostTokens = [...readFileSync(join(here, '../tokens/tokens.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1].slice(2))
const kitPaths = new Set([...Object.keys(registry.variables), ...rostTokens].map((p) => p.replace(/[/\-\s]/g, '').toLowerCase()))

const walk = (dir, skip = [], out = []) => {
  for (const e of readdirSync(dir)) {
    // dot-dirs skipped too: CI checks out the kit itself into .rost
    if (e.startsWith('.') || ['node_modules', 'dist', 'coverage'].includes(e)) continue
    const p = join(dir, e)
    if (skip.includes(p)) continue
    if (statSync(p).isDirectory()) walk(p, skip, out)
    else if (/\.(s?css|jsx?|tsx?|astro|svelte|vue)$/.test(p)) out.push(p)
  }
  return out
}

const breakpoints = Object.entries(registry.variables).filter(([n]) => n.startsWith('breakpoint/')).map(([, v]) => v.value).sort((a, b) => a - b)
const onScale = (px) => breakpoints.some((b) => Math.abs(b - px) <= 1)
const WIDTH_QUERY = /@media[^{]*/g
const WIDTH_NUMBER = /(?:(?:min|max)-width\s*:|width\s*[<>]=?)\s*([\d.]+)px/g

const ALLOW_HEX = /#(fff|ffffff|000|000000|0000)\b/i
// Block comments blanked out, line breaks kept, so line numbers stay right.
const stripComments = (src) => src.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '))

export function audit(root, { skip = [] } = {}) {
  const files = walk(root, skip.map((s) => resolve(root, s)))
  const defined = new Set()
  for (const f of files.filter((f) => /\.s?css$/.test(f))) {
    // Comments stripped first, or a comment between two declarations hides the
    // second. Anchored on { or ; so a modifier class (.x--selected::before)
    // is not mistaken for a token definition.
    const body = readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
    for (const m of body.matchAll(/[{;]\s*(--[\w-]+)\s*:/g)) defined.add(m[1])
  }

  const undef = [], hex = [], offScale = [], kept = []
  for (const f of files) {
    const raw = readFileSync(f, 'utf8')
    const rawLines = raw.split('\n')
    const src = stripComments(raw)
    const rel = relative(root, f)
    src.split('\n').forEach((line, i) => {
      if (/^\s*\/\//.test(line)) return
      for (const m of line.matchAll(/var\(\s*(--[\w-]+)\s*(,[^)]*)?\)/g)) {
        if (!defined.has(m[1]) && !m[2]) undef.push({ file: rel, line: i + 1, token: m[1] })
      }
      for (const q of line.matchAll(WIDTH_QUERY)) {
        // The query's own line and the comment right above it, however many lines.
        const above = [rawLines[i]]
        for (let j = i - 1; j >= 0 && j >= i - 8 && rawLines[j].trim() && !/[{};]\s*$/.test(rawLines[j]); j--) above.unshift(rawLines[j])
        const why = above.join(' ').replace(/\s+/g, ' ').match(/off-scale:\s*(.*?)\s*\*\//)
        for (const m of q[0].matchAll(WIDTH_NUMBER)) {
          if (onScale(Number(m[1]))) continue
          ;(why ? kept : offScale).push({ file: rel, line: i + 1, value: `${m[1]}px`, why: why?.[1].trim() })
        }
      }
      if (/\.s?css$/.test(f)) {
        for (const m of line.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) {
          if (!ALLOW_HEX.test(m[0]) && !/^\s*--/.test(line)) hex.push({ file: rel, line: i + 1, value: m[0] })
        }
      }
    })
  }
  const unknown = [...defined].filter((d) => !kitPaths.has(d.slice(2).replace(/[/\-\s]/g, '').toLowerCase())).sort()
  return { root, files: files.length, defined: defined.size, undef, hex, unknown, offScale, kept }
}

// Run as a script, not when bin/measure.mjs imports audit().
if (resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) {
const args = process.argv.slice(2)
const strict = args.includes('--strict')
const skip = args.filter((a, i) => args[i - 1] === '--skip')
const paths = args.filter((a, i) => a !== '--strict' && a !== '--skip' && args[i - 1] !== '--skip')
const targets = (paths.length ? paths : ['.'])
  .map((p) => resolve(p.replace(/^~/, homedir())))

let failed = false
for (const t of targets) {
  const r = audit(t, { skip })
  console.log(`\n\x1b[1m${r.root}\x1b[0m  ${r.files} files, ${r.defined} tokens defined${skip.length ? `, skipping ${skip.join(', ')}` : ''}`)

  console.log(`\n  UNDEFINED VARS (resolve to nothing, silently): ${r.undef.length}`)
  for (const u of r.undef.slice(0, 20)) console.log(`    ${u.file}:${u.line}  ${u.token}`)
  if (r.undef.length > 20) console.log(`    …and ${r.undef.length - 20} more`)
  if (r.undef.length) failed = true
  if (strict && (r.hex.length || r.unknown.length || r.offScale.length)) failed = true

  console.log(`\n  RAW HEX outside token definitions: ${r.hex.length}`)
  const byVal = {}
  for (const h of r.hex) (byVal[h.value] ??= []).push(`${h.file}:${h.line}`)
  for (const [v, at] of Object.entries(byVal).slice(0, 15)) console.log(`    ${v}  ${at.slice(0, 3).join(', ')}${at.length > 3 ? ` +${at.length - 3}` : ''}`)

  console.log(`\n  TOKEN NAMES THE KIT DOESN'T HAVE: ${r.unknown.length}`)
  for (const u of r.unknown.slice(0, 25)) console.log(`    ${u}`)
  if (r.unknown.length > 25) console.log(`    …and ${r.unknown.length - 25} more`)

  console.log(`\n  WIDTHS OFF THE BREAKPOINT SCALE (${breakpoints.join(', ')}): ${r.offScale.length}`)
  const byWidth = {}
  for (const o of r.offScale) (byWidth[o.value] ??= []).push(`${o.file}:${o.line}`)
  for (const [v, at] of Object.entries(byWidth)) console.log(`    ${v}  ${at.slice(0, 3).join(', ')}${at.length > 3 ? ` +${at.length - 3}` : ''}`)
  if (r.kept.length) console.log(`  kept on purpose, with a reason: ${r.kept.length}`)
  for (const k of r.kept) console.log(`    ${k.value}  ${k.file}:${k.line}  ${k.why}`)
}
process.exit(failed ? 1 : 0)
}
