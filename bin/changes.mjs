#!/usr/bin/env node
/**
 * What changed in the contracts, as release-note lines. Read from git, so it
 * says what the YAML says, not what a commit message remembers.
 *
 *   node bin/changes.mjs                  today's changes, the working tree included
 *   node bin/changes.mjs --date 2026-12-03   one day's, from git history
 *   node bin/changes.mjs <from> [<to>]    between two refs (to: the working tree)
 *   node bin/changes.mjs --write          fill the "In the contracts" block under
 *                                         each dated heading in docs/CHANGELOG.md
 *
 * It compares what each variant ends up with, layers applied, so moving values
 * into a layer without changing them isn't a change. Prose (summary, notes,
 * guidance text) is left out: the hand-written notes say what that means.
 */
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import YAML from 'yaml'
import { variantsOf, variantKey } from './lib/kit.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const git = (...a) => execFileSync('git', a, { cwd: root, encoding: 'utf8', maxBuffer: 1 << 28 }).trim()
const WORK = null // the working tree

// ── Reading contracts at a point in history ───────────────────────────────
function contractsAt(ref) {
  const out = {}
  const files = ref === WORK
    ? git('ls-files', '--cached', '--others', '--exclude-standard', 'contracts').split('\n')
    : git('ls-tree', '--name-only', ref, 'contracts/').split('\n')
  for (const f of files.filter((f) => f.endsWith('.contract.yaml'))) {
    const text = ref === WORK ? (existsSync(join(root, f)) ? readFileSync(join(root, f), 'utf8') : null) : git('show', `${ref}:${f}`)
    if (text == null) continue
    try { const c = YAML.parse(text); out[c.id] = c } catch { /* a broken file at some commit: skip it */ }
  }
  return out
}

/** The last commit before a day starts, and the last one by its end. */
const lastBefore = (stamp) => git('rev-list', '-1', `--before=${stamp}`, 'HEAD') || null
const dayRange = (date) => {
  const from = lastBefore(`${date} 00:00:00`)
  const to = lastBefore(`${date} 23:59:59`)
  return { from, to }
}

// ── Formatting ────────────────────────────────────────────────────────────
const plain = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : { value: v })
const show = (v) => {
  const x = plain(v)
  const val = x.value === undefined ? '' : String(x.value)
  if (x.token) return val ? `\`${x.token}\` (${val})` : `\`${x.token}\``
  return val.length > 60 ? `\`${val.slice(0, 57)}…\`` : `\`${val}\``
}
const same = (a, b) => {
  const x = plain(a), y = plain(b)
  return (x.token ?? null) === (y.token ?? null) && String(x.value ?? '') === String(y.value ?? '')
}
const list = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)
const whenText = (w) => Object.entries(w).map(([k, v]) => `${k}: ${v === true ? 'on' : v === false ? 'off' : v}`).join(', ')

// ── What each variant ends up with ────────────────────────────────────────
/** `{ variantKey: { 'part prop': value } }`, the base styles under each variant's own. */
function effective(c) {
  const base = {}
  for (const [p, e] of Object.entries(c.elements ?? {})) for (const [k, v] of Object.entries(e.styles ?? {})) base[`${p}\u0000${k}`] = v
  const vs = variantsOf(c)
  if (!vs.length) return { all: { '': base }, whens: { '': {} } }
  const all = {}, whens = {}
  for (const v of vs) {
    const key = variantKey(v.when)
    const m = { ...base }
    for (const [p, s] of Object.entries(v.elements ?? {})) for (const [k, val] of Object.entries(s)) m[`${p}\u0000${k}`] = val
    all[key] = m
    whens[key] = v.when
  }
  return { all, whens }
}

/** The smallest condition that picks out exactly these variants, if there is one. */
function describeVariants(keys, whens) {
  const every = Object.keys(whens)
  if (keys.length === every.length) return ''
  const common = Object.entries(whens[keys[0]]).filter(([k, v]) => keys.every((x) => whens[x][k] === v))
  const picked = every.filter((x) => common.every(([k, v]) => whens[x][k] === v))
  if (common.length && picked.length === keys.length) return ` when ${whenText(Object.fromEntries(common))}`
  if (keys.length <= 2) return ` in ${list(keys.map((k) => whenText(whens[k])))}`
  return ` in ${keys.length} of ${every.length} variants`
}

function styleChanges(a, b) {
  const A = effective(a), B = effective(b)
  const lines = []
  const keysA = Object.keys(A.all), keysB = Object.keys(B.all)
  const added = keysB.filter((k) => !(k in A.all)), gone = keysA.filter((k) => !(k in B.all))
  const shared = keysB.filter((k) => k in A.all)
  const sharedWhens = Object.fromEntries(shared.map((k) => [k, B.whens[k]]))
  if (keysA.length === 1 && keysA[0] === '' && keysB.length > 1) lines.push(`now has ${keysB.length} variants`)
  else if (keysB.length === 1 && keysB[0] === '' && keysA.length > 1) lines.push('has no variants any more')
  else {
    const v = (w) => `(${whenText(w)})`
    if (added.length) lines.push(added.length > 3 ? `${added.length} new variants` : `new variant${added.length > 1 ? 's' : ''} ${list(added.map((k) => v(B.whens[k])))}`)
    if (gone.length) lines.push(gone.length > 3 ? `${gone.length} variants gone` : `variant${gone.length > 1 ? 's' : ''} ${list(gone.map((k) => v(A.whens[k])))} gone`)
  }
  // Group each change by what it is, then say which variants it touched.
  const groups = new Map()
  const partsA = new Set(), partsB = new Set()
  for (const k of keysA) for (const pk of Object.keys(A.all[k])) partsA.add(pk.split('\u0000')[0])
  for (const k of keysB) for (const pk of Object.keys(B.all[k])) partsB.add(pk.split('\u0000')[0])
  for (const p of Object.keys(b.elements ?? {})) partsB.add(p)
  for (const p of Object.keys(a.elements ?? {})) partsA.add(p)
  const newParts = [...partsB].filter((p) => !partsA.has(p)), goneParts = [...partsA].filter((p) => !partsB.has(p))
  if (newParts.length) lines.push(`new part${newParts.length > 1 ? 's' : ''} ${list(newParts.map((p) => `\`${p}\``))}`)
  if (goneParts.length) lines.push(`part${goneParts.length > 1 ? 's' : ''} ${list(goneParts.map((p) => `\`${p}\``))} gone`)
  for (const k of shared) {
    const x = A.all[k], y = B.all[k]
    for (const pk of new Set([...Object.keys(x), ...Object.keys(y)])) {
      const [part, prop] = pk.split('\u0000')
      if (newParts.includes(part) || goneParts.includes(part)) continue
      if (pk in x && pk in y && same(x[pk], y[pk])) continue
      const sig = `${part}\u0000${prop}\u0000${pk in x ? show(x[pk]) : ''}\u0000${pk in y ? show(y[pk]) : ''}`
      if (!groups.has(sig)) groups.set(sig, { part, prop, from: x[pk], to: y[pk], had: pk in x, has: pk in y, keys: [] })
      groups.get(sig).keys.push(k)
    }
  }
  // A token swapped for another with the same value is a rename, not a change
  // anyone sees. A few are worth naming; many are one line.
  const renames = [...groups.values()].filter((g) => g.had && g.has && plain(g.from).token && plain(g.to).token && String(plain(g.from).value) === String(plain(g.to).value))
  const renamed = new Set(renames)
  if (renames.length > 3) {
    const pairs = [...new Map(renames.map((g) => [`${plain(g.from).token}>${plain(g.to).token}`, g])).values()]
    const e = pairs[0]
    lines.push(`${pairs.length} values moved to other tokens with the same value, like \`${plain(e.from).token}\` → \`${plain(e.to).token}\``)
  } else renamed.clear()
  // One line per part and set of variants.
  const byPart = new Map()
  for (const g of groups.values()) {
    if (renamed.has(g)) continue
    const where = describeVariants(g.keys, sharedWhens)
    const k = `${g.part}\u0000${where}`
    if (!byPart.has(k)) byPart.set(k, { part: g.part, where, bits: [] })
    const prop = `\`${g.prop}\``
    byPart.get(k).bits.push(!g.had ? `new ${prop} ${show(g.to)}` : !g.has ? `no ${prop} (was ${show(g.from)})` : show(g.from) === show(g.to) ? `${prop} changed` : `${prop} ${show(g.from)} → ${show(g.to)}`)
  }
  for (const { part, where, bits } of byPart.values()) lines.push(`\`${part}\`${where}: ${bits.join(', ')}`)
  return lines
}

// ── Everything else that isn't prose ──────────────────────────────────────
function deviationsOf(c) {
  const out = []
  for (const d of c.deviations ?? []) out.push({ app: null, ...d })
  for (const [app, impl] of Object.entries(c.implementations ?? {})) for (const d of impl?.deviations ?? []) out.push({ app, ...d })
  return out
}
const short = (s) => {
  let t = String(s).replace(/\s+/g, ' ').trim()
  t = t.split(/(?<=[a-z0-9)`'"])\. (?=[A-Z])/)[0].replace(/\.$/, '')
  return t.length > 100 ? `${t.slice(0, 100).replace(/\s+\S*$/, '')}…` : t
}

function contractChanges(a, b) {
  const lines = []
  if (a.name !== b.name) lines.push(`renamed from ${a.name}`)
  if (a.status !== b.status) lines.push(`${a.status} → ${b.status}`.replace(/^(.*) → (.*)$/, 'went from `$1` to `$2`'))
  if ((a.guidance?.status ?? null) !== (b.guidance?.status ?? null) && b.guidance?.status) lines.push(`guidance ${b.guidance.status === 'agreed' ? 'signed off' : `is \`${b.guidance.status}\``}`)
  if ((a.partOf ?? null) !== (b.partOf ?? null)) lines.push(b.partOf ? `now part of \`${b.partOf}\`` : 'stands on its own now')
  // Props
  const pa = a.props ?? {}, pb = b.props ?? {}
  const newProps = Object.keys(pb).filter((p) => !(p in pa)), goneProps = Object.keys(pa).filter((p) => !(p in pb))
  if (newProps.length) lines.push(`new prop${newProps.length > 1 ? 's' : ''} ${list(newProps.map((p) => `\`${p}\``))}`)
  if (goneProps.length) lines.push(`prop${goneProps.length > 1 ? 's' : ''} ${list(goneProps.map((p) => `\`${p}\``))} gone`)
  for (const p of Object.keys(pb).filter((p) => p in pa)) {
    const x = pa[p] ?? {}, y = pb[p] ?? {}
    const vx = (x.values ?? []).map((v) => (typeof v === 'object' ? v.value ?? v.name : v)), vy = (y.values ?? []).map((v) => (typeof v === 'object' ? v.value ?? v.name : v))
    const addV = vy.filter((v) => !vx.includes(v)), goneV = vx.filter((v) => !vy.includes(v))
    if (addV.length) lines.push(`\`${p}\` takes ${list(addV.map((v) => `\`${v}\``))}`)
    if (goneV.length) lines.push(`\`${p}\` no longer takes ${list(goneV.map((v) => `\`${v}\``))}`)
    if (x.type !== y.type) lines.push(`\`${p}\` is a ${y.type} now, was a ${x.type}`)
    if (JSON.stringify(x.default) !== JSON.stringify(y.default) && y.default !== undefined) lines.push(`\`${p}\` defaults to \`${y.default}\``)
  }
  lines.push(...styleChanges(a, b))
  // Motion
  const ka = Object.keys(a.keyframes ?? {}), kb = Object.keys(b.keyframes ?? {})
  for (const k of kb.filter((k) => !ka.includes(k))) lines.push(`new animation \`${k}\``)
  for (const k of ka.filter((k) => !kb.includes(k))) lines.push(`animation \`${k}\` gone`)
  for (const k of kb.filter((k) => ka.includes(k))) if (JSON.stringify(a.keyframes[k]) !== JSON.stringify(b.keyframes[k])) lines.push(`animation \`${k}\` changed`)
  const ra = a.reducedMotion?.elements, rb = b.reducedMotion?.elements
  if (!ra && rb) lines.push('says what changes for someone who asks for less motion')
  else if (ra && !rb) lines.push('no longer says what changes for reduced motion')
  else if (ra && rb && JSON.stringify(ra) !== JSON.stringify(rb)) lines.push('changes what happens for reduced motion')
  // Apps
  const ia = Object.keys(a.implementations ?? {}), ib = Object.keys(b.implementations ?? {})
  for (const app of ib.filter((x) => !ia.includes(x))) lines.push(`used in the ${app.replace('-', ' ')}`)
  for (const app of ia.filter((x) => !ib.includes(x))) lines.push(`no longer listed for the ${app.replace('-', ' ')}`)
  // Deviations
  const da = deviationsOf(a), db = deviationsOf(b)
  const key = (d) => `${d.app}\u0000${d.what}`
  const ka2 = new Map(da.map((d) => [key(d), d])), kb2 = new Map(db.map((d) => [key(d), d]))
  const tag = (d) => (d.app ? ` (${d.app.replace('-', ' ')})` : '')
  // A deviation whose text was rewritten still starts the same way: pair them up.
  const goneDev = [...ka2.keys()].filter((k) => !kb2.has(k)).map((k) => ka2.get(k))
  const opening = (d) => short(d.what).slice(0, 40)
  for (const [k, d] of kb2) {
    if (ka2.has(k)) {
      if (!ka2.get(k).raisedWithDesign && d.raisedWithDesign) lines.push(`deviation decided${tag(d)}: ${short(d.what)}`)
      continue
    }
    const i = goneDev.findIndex((o) => o.app === d.app && opening(o) === opening(d))
    if (i >= 0) {
      const [o] = goneDev.splice(i, 1)
      lines.push(`deviation ${!o.raisedWithDesign && d.raisedWithDesign ? 'rewritten and decided' : 'rewritten'}${tag(d)}: ${short(d.what)}`)
    } else lines.push(`new deviation${tag(d)}${d.raisedWithDesign ? ', decided' : ''}: ${short(d.what)}`)
  }
  for (const d of goneDev) lines.push(`deviation gone${tag(d)}: ${short(d.what)}`)
  return lines
}

export function changes(from, to) {
  const A = contractsAt(from), B = contractsAt(to)
  const out = []
  const names = (c) => c.name ?? c.id
  for (const id of Object.keys(B).sort()) {
    const b = B[id]
    if (!A[id]) { out.push({ name: names(b), lines: [`new, \`${b.status}\``] }); continue }
    let lines = contractChanges(A[id], b)
    const MAX = 12
    if (lines.length > MAX) lines = [...lines.slice(0, MAX - 1), `and ${lines.length - MAX + 1} more changes`]
    if (lines.length) out.push({ name: names(b), lines })
  }
  for (const id of Object.keys(A).filter((id) => !B[id]).sort()) out.push({ name: names(A[id]), lines: ['gone'] })
  return out.sort((x, y) => x.name.localeCompare(y.name))
}

/** Markdown: one bullet per contract, its changes after a colon or under it. */
// Old versions of a contract can name a client the current one no longer
// does, and this quotes old versions. The repo is public and clients are
// "Client" here, so a word whose hash is on this list comes out as "Client".
// Hashes, so the list doesn't name them either.
const CLIENTS = new Set(['132ee7fe2adcc48f', 'b9e40e48939d8dca', '4e4c174ce49f9d0c', '190e6572b9b16dba', '96bb68c63151822c', '20837c4c855b0d37', '1f3ee4dc07859158'])
const hash = (w) => createHash('sha256').update(w.toLowerCase()).digest('hex').slice(0, 16)
const unname = (l) => l.replace(/\b[A-Z][A-Za-z]+\b/g, (w) => (CLIENTS.has(hash(w)) ? 'Client' : w))

export function markdown(list, indent = '') {
  const end = (l) => (/[.…]$/.test(l) ? unname(l) : `${unname(l)}.`)
  return list.map(({ name, lines }) =>
    lines.length === 1
      ? `${indent}- **${name}**: ${end(lines[0])}`
      : [`${indent}- **${name}**:`, ...lines.map((l) => `${indent}  - ${end(l)}`)].join('\n'),
  ).join('\n')
}

// ── The changelog ─────────────────────────────────────────────────────────
const CHANGELOG = join(root, 'docs/CHANGELOG.md')
const OPEN = (d) => `<!-- contracts ${d}: written by bin/changes.mjs -->`
const CLOSE = '<!-- /contracts -->'

function block(date, today) {
  const { from, to } = dayRange(date)
  if (!from) return null
  const list = changes(from, date === today ? WORK : to)
  if (!list.length) return null
  return [OPEN(date), '<details><summary>In the contracts</summary>', '', markdown(list), '', '</details>', CLOSE].join('\n')
}

function writeChangelog() {
  if (git('rev-parse', '--is-shallow-repository') === 'true') { console.log('changes: shallow clone, left docs/CHANGELOG.md alone'); return }
  const today = new Date().toLocaleDateString('sv-SE')
  let s = readFileSync(CHANGELOG, 'utf8')
  // Take out what an earlier run wrote, then write it again.
  s = s.replace(/\n<!-- contracts [\d-]+: written by bin\/changes\.mjs -->[\s\S]*?<!-- \/contracts -->\n/g, '\n')
  const parts = s.split(/(?=^## \d{4}-\d{2}-\d{2}\s*$)/m)
  let n = 0
  const out = parts.map((p) => {
    const m = /^## (\d{4}-\d{2}-\d{2})/.exec(p)
    if (!m) return p
    const b = block(m[1], today)
    if (!b) return p
    n++
    return p.replace(/\n*$/, '\n\n') + b + '\n\n'
  }).join('').replace(/\n{3,}/g, '\n\n')
  writeFileSync(CHANGELOG, out)
  console.log(`changes: ${n} dates in docs/CHANGELOG.md`)
}

// ── CLI ───────────────────────────────────────────────────────────────────
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = process.argv.slice(2)
  if (args.includes('--write')) writeChangelog()
  else {
    let from, to = WORK
    const d = args.indexOf('--date')
    if (d >= 0) {
      const r = dayRange(args[d + 1]); from = r.from; to = r.to
      if (args[d + 1] === new Date().toLocaleDateString('sv-SE')) to = WORK
    } else if (args.length) { from = args[0]; to = args[1] ?? WORK }
    else from = dayRange(new Date().toLocaleDateString('sv-SE')).from
    if (!from) { console.error('No commit before that date.'); process.exit(1) }
    const list = changes(from, to)
    console.log(list.length ? markdown(list) : 'No changes in the contracts.')
  }
}
