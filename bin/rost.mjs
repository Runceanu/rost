#!/usr/bin/env node
/**
 * Rost's own installer. It reads the registry on rost.build and copies the
 * components into your app: the files are yours after that. Any React app
 * works.
 *
 *   npx github:Runceanu/rost add button input   add these, and what they need
 *   npx github:Runceanu/rost add                update every component the app already has
 *   npx github:Runceanu/rost list               what's in the registry
 *   npx github:Runceanu/rost skill              teach the app's agents Rost (.claude/skills/rost/)
 *   npx github:Runceanu/rost audit [--strict]   find undefined tokens, raw hex and unknown names
 *   npx github:Runceanu/rost brand <name> <hex> your own brand, from a colour's hue (src/rost/brand-<name>.css)
 *
 *   --cwd <dir>        the app (default: here)
 *   --registry <url>   somewhere other than https://rost.build/r (a folder works too)
 *
 * Components land in src/rost/<id>/ and their contracts in contracts/rost/.
 * Running it again replaces them with the current version.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, statSync } from 'node:fs'
import { join, resolve, dirname, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const args = process.argv.slice(2)
const opt = (name, fallback) => { const i = args.indexOf(name); return i < 0 ? fallback : args.splice(i, 2)[1] }
const cwd = resolve(opt('--cwd', '.'))
const registry = opt('--registry', 'https://rost.build/r').replace(/\/$/, '')
const [command, ...names] = args

const isUrl = /^https?:/.test(registry)
const load = async (ref) => {
  // An item names its dependencies by full URL. Keep only the name, so a
  // local or staging registry serves its own copy of each one.
  const name = ref.replace(/^.*\//, '').replace(/\.json$/, '')
  if (!isUrl) return JSON.parse(readFileSync(join(registry, `${name}.json`), 'utf8'))
  const res = await fetch(`${registry}/${name}.json`)
  if (!res.ok) throw new Error(res.status === 404 ? `"${name}" isn't in Rost. \`npx github:Runceanu/rost list\` says what is.` : `${registry}/${name}.json: ${res.status}`)
  return res.json()
}

if (command === 'list') {
  const index = isUrl ? await (await fetch(`${registry}/registry.json`)).json() : JSON.parse(readFileSync(join(registry, 'registry.json'), 'utf8'))
  const width = Math.max(...index.items.map((i) => i.name.length))
  for (const i of index.items) console.log(`${i.name.padEnd(width)}  ${i.description.split('. ')[0].replace(/\.$/, '')}`)
  process.exit(0)
}

const here = dirname(fileURLToPath(import.meta.url))

// The skill is a plain file an agent reads before it touches the app's UI.
// Running it again replaces it with the current version.
if (command === 'skill') {
  const to = join(cwd, '.claude/skills/rost/SKILL.md')
  const text = readFileSync(join(here, '../skill/SKILL.md'), 'utf8')
  const before = existsSync(to) ? readFileSync(to, 'utf8') : null
  if (before === text) { console.log('Rost skill: already up to date'); process.exit(0) }
  mkdirSync(dirname(to), { recursive: true })
  writeFileSync(to, text)
  console.log(`Rost skill: ${before === null ? 'created' : 'updated'} ${relative(cwd, to)}`)
  process.exit(0)
}

if (command === 'audit') {
  const r = spawnSync(process.execPath, [join(here, 'audit.mjs'), ...names, ...(names.some((n) => !n.startsWith('--')) ? [] : [cwd])], { stdio: 'inherit' })
  process.exit(r.status ?? 1)
}

// A brand of the app's own: the hue of the colour given, at the luminance of
// each of Rost's green steps, so contrast stays what it is.
if (command === 'brand') {
  const [name, hex] = names
  if (!/^[a-z][a-z0-9-]*$/.test(name ?? '') || !/^#?[0-9a-f]{6}$/i.test(hex ?? '')) { console.log('Usage: npx github:Runceanu/rost brand <name> <#rrggbb>, like `brand acme #ff6a00`'); process.exit(1) }
  const { brandCss, hueOf } = await import('./brand.mjs')
  const to = join(cwd, `src/rost/brand-${name}.css`)
  const color = hex.startsWith('#') ? hex : `#${hex}`
  mkdirSync(dirname(to), { recursive: true })
  writeFileSync(to, `/* Made by \`npx github:Runceanu/rost brand ${name} ${color}\`. Import it after tokens.css and set data-brand="${name}" on <html>. */\n\n${brandCss(name, hueOf(color), `from ${color}`)}\n`)
  console.log(`Rost brand: wrote ${relative(cwd, to)}\nImport it after tokens.css, then set data-brand="${name}" on <html>.`)
  process.exit(0)
}

if (command !== 'add') {
  console.log('Usage: npx github:Runceanu/rost add [component ...] [--cwd <app>] [--registry <url>]\n       npx github:Runceanu/rost list\n       npx github:Runceanu/rost skill\n       npx github:Runceanu/rost audit [--strict]\n       npx github:Runceanu/rost brand <name> <#rrggbb>')
  process.exit(command ? 1 : 0)
}

// With no names, update what's there.
const had = existsSync(join(cwd, 'src/rost')) ? readdirSync(join(cwd, 'src/rost')).filter((d) => statSync(join(cwd, 'src/rost', d)).isDirectory()) : []
const wanted = names.length ? names : had
if (!wanted.length) { console.log('Name a component to add, like `npx github:Runceanu/rost add button`.'); process.exit(1) }

const items = new Map()
const visit = async (ref) => {
  const item = await load(ref)
  if (items.has(item.name)) return
  items.set(item.name, item)
  for (const dep of item.registryDependencies ?? []) await visit(dep)
}
try { for (const n of wanted) await visit(n) } catch (e) { console.log(e.message); process.exit(1) }

const report = { created: [], updated: [], same: 0 }
for (const item of items.values()) {
  for (const f of item.files) {
    const path = join(cwd, f.target.replace(/^~\//, ''))
    if (relative(cwd, path).startsWith('..')) throw new Error(`${item.name} wants to write outside the app: ${f.target}`)
    const before = existsSync(path) ? readFileSync(path, 'utf8') : null
    if (before === f.content) { report.same++; continue }
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, f.content)
    report[before === null ? 'created' : 'updated'].push(relative(cwd, path))
  }
}

const extra = [...items.keys()].filter((n) => n !== 'rost' && !wanted.includes(n))
console.log(`Rost: ${wanted.join(', ')}${extra.length ? ` (with ${extra.join(', ')})` : ''}`)
for (const k of ['created', 'updated']) if (report[k].length) console.log(`  ${k}:\n${report[k].map((p) => `    ${p}`).join('\n')}`)
if (!report.created.length && !report.updated.length) console.log('  already up to date')
if (report.created.some((p) => p.endsWith('tokens.css'))) console.log("\nImport these once, at the root of the app:\n  import './rost/fonts.css'\n  import './rost/tokens.css'")
