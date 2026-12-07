#!/usr/bin/env node
/**
 * How much of Rost each app uses, as numbers I can put side by side over time.
 *
 *   node bin/measure.mjs accounting-app=<dir> portfolio-site=<dir>          print today's numbers
 *   node bin/measure.mjs accounting-app=<dir> portfolio-site=<dir> --write  and keep them
 *
 * The key is the app's key in the contracts' `implementations`, so the
 * deviations can be counted. The folder is only read, never stored: the
 * history in `registry/adoption.json` holds numbers and the key, nothing else.
 * Running it twice on one day replaces that day's numbers.
 *
 * Per app:
 *   copied     Rost components in src/rost/
 *   used       how many of those the app's own code imports (the rest came
 *              along because a component needs them)
 *   behind     copies that differ from Rost now, component or contract
 *   open, decided   the app's deviations in Rost's contracts
 *   undefined, hex, unknown   the audit (bin/audit.mjs), skipping what the
 *              app's own CI skips
 *   offScale   width queries that aren't on the breakpoint scale
 *   kept       ones the app keeps on purpose, marked `off-scale:` with a reason
 */
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { join, resolve, relative } from 'node:path'
import { homedir } from 'node:os'
import { fileURLToPath } from 'node:url'
import YAML from 'yaml'
import { audit } from './audit.mjs'

const rost = fileURLToPath(new URL('..', import.meta.url))
const historyAt = join(rost, 'registry/adoption.json')
const args = process.argv.slice(2)
const write = args.includes('--write')
const apps = args.filter((a) => a.includes('=')).map((a) => {
  const [key, dir] = a.split('=')
  return { key, dir: resolve(dir.replace(/^~/, homedir())) }
})
if (!apps.length) { console.log('Usage: node bin/measure.mjs <app-key>=<app-dir> [...] [--write]'); process.exit(1) }

const files = (dir) => existsSync(dir)
  ? readdirSync(dir, { recursive: true }).filter((f) => !f.endsWith('.fixtures.tsx') && statSync(join(dir, f)).isFile()).sort()
  : []
const same = (a, b) => {
  const fa = files(a), fb = files(b)
  return fa.join() === fb.join() && fa.every((f) => readFileSync(join(a, f), 'utf8') === readFileSync(join(b, f), 'utf8'))
}
const read = (p) => existsSync(p) ? readFileSync(p, 'utf8') : null

const built = readdirSync(join(rost, 'src/components')).filter((d) => statSync(join(rost, 'src/components', d)).isDirectory())
const contracts = readdirSync(join(rost, 'contracts')).filter((f) => f.endsWith('.contract.yaml'))
  .map((f) => YAML.parse(readFileSync(join(rost, 'contracts', f), 'utf8')))

const code = (dir, out = []) => {
  for (const e of readdirSync(dir)) {
    if (e.startsWith('.') || ['node_modules', 'dist', 'coverage'].includes(e)) continue
    const p = join(dir, e)
    if (statSync(p).isDirectory()) code(p, out)
    else if (/\.(jsx?|tsx?|astro|svelte|vue|mdx?)$/.test(p)) out.push(p)
  }
  return out
}

function measure({ key, dir }) {
  const copiedAt = join(dir, 'src/rost')
  const copied = existsSync(copiedAt) ? readdirSync(copiedAt).filter((d) => built.includes(d)) : []
  // Imports from the app's own code only. One Rost component importing another
  // doesn't make the second one used.
  const imported = new Set()
  for (const f of code(dir)) {
    if (relative(dir, f).startsWith('src/rost/')) continue
    for (const m of readFileSync(f, 'utf8').matchAll(/['"][^'"]*\/rost\/([a-z0-9-]+)/g)) imported.add(m[1])
  }
  const used = copied.filter((id) => imported.has(id))
  const behind = copied.filter((id) =>
    !same(join(copiedAt, id), join(rost, 'src/components', id)) ||
    read(join(dir, 'contracts/rost', `${id}.contract.yaml`)) !== read(join(rost, 'contracts', `${id}.contract.yaml`)))
  const deviations = contracts.flatMap((c) => c.implementations?.[key]?.deviations ?? [])
  // What the app's CI leaves out (`--skip` in its rost-audit workflow), so
  // these numbers are the ones its CI sees.
  const ci = read(join(dir, '.github/workflows/rost-audit.yml')) ?? ''
  const skip = [...ci.matchAll(/--skip\s+(\S+)/g)].map((m) => m[1])
  const a = audit(dir, { skip })
  return {
    copied: copied.length, used: used.length, behind: behind.length,
    open: deviations.filter((d) => !d.raisedWithDesign).length,
    decided: deviations.filter((d) => d.raisedWithDesign).length,
    undefined: a.undef.length, hex: a.hex.length, unknown: a.unknown.length, offScale: a.offScale.length, kept: a.kept.length,
    _behind: behind,
  }
}

const date = new Date().toISOString().slice(0, 10)
const history = existsSync(historyAt) ? JSON.parse(readFileSync(historyAt, 'utf8')) : { built: {}, apps: {} }
console.log(`Rost on ${date}: ${built.length} components in code\n`)
for (const app of apps) {
  const { _behind, ...n } = measure(app)
  console.log(`${app.key}`)
  console.log(`  ${n.copied} copied, ${n.used} used directly, ${n.behind} behind Rost${_behind.length ? ` (${_behind.join(', ')})` : ''}`)
  console.log(`  deviations: ${n.open} open, ${n.decided} decided`)
  console.log(`  audit: ${n.undefined} undefined vars, ${n.hex} raw hex, ${n.unknown} unknown token names, ${n.offScale} widths off the breakpoint scale (${n.kept} kept, with a reason)\n`)
  const rows = (history.apps[app.key] ??= []).filter((r) => r.date !== date)
  history.apps[app.key] = [...rows, { date, ...n }].sort((x, y) => x.date.localeCompare(y.date))
}
history.built[date] = built.length
if (write) {
  writeFileSync(historyAt, JSON.stringify(history, null, 2) + '\n')
  console.log(`Kept in ${relative(rost, historyAt)}. \`npm run docs\` puts it in docs/ADOPTION.md.`)
}
