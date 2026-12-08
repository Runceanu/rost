#!/usr/bin/env node
/**
 * Validates every contract: the schema, then what a schema can't see:
 * references between files, variant conditions against declared props, and
 * token paths against tokens.css. Exits 1 on any error, so CI can gate on it.
 */
import { readFileSync } from 'node:fs'
import Ajv from 'ajv/dist/2020.js'
import { read, ids } from './lib/contract-io.mjs'
import { loadTokens, valuesOf, variantsOf, isColour } from './lib/kit.mjs'

const schema = JSON.parse(readFileSync(new URL('../schema/component-contract.schema.json', import.meta.url), 'utf8'))
const validate = new Ajv({ allErrors: true, validateFormats: false, allowUnionTypes: true }).compile(schema)

const { tokens, resolves } = loadTokens()
// #999 and #999999 are the same colour.
const longHex = (h) => { const s = String(h).trim().toLowerCase(); return /^#[0-9a-f]{3}$/.test(s) ? `#${[...s.slice(1)].map((c) => c + c).join('')}` : s }

// The same value written two ways: `0` and `0px`, extra spaces, a font stack
// and the first family in it (contracts name the family, tokens.css carries
// the fallbacks).
const plain = (s) => String(s).trim().toLowerCase().replace(/\s+/g, ' ').replace(/(^|[\s(,])0(px|ms|s)(?=$|[\s),])/g, '$10')
const firstFamily = (s) => plain(s).split(',')[0].replace(/['"]/g, '').trim()
const sameValue = (token, value, prop) => prop === 'font-family' ? firstFamily(token) === firstFamily(value) : plain(token) === plain(value)

const all = ids()
const errors = []
const warnings = []
const proposals = []

for (const id of all) {
  const c = read(id)
  const err = (m) => errors.push(`${id}: ${m}`)

  if (!validate(c)) for (const e of validate.errors) err(`${e.instancePath || '/'} ${e.message}${e.params?.allowedValues ? ` (${e.params.allowedValues.join(', ')})` : ''}`)
  if (c.id !== id) err(`id "${c.id}" does not match its file name`)
  for (const r of c.related ?? []) if (!all.includes(r)) err(`related "${r}" is not a contract`)

  for (const [i, v] of (c.variants ?? []).entries()) {
    for (const [k, val] of Object.entries(v.when ?? {})) {
      if (k === 'state') { if (!c.states?.includes(val)) err(`variants[${i}] state "${val}" is not in states`); continue }
      const p = c.props?.[k]
      if (!p) err(`variants[${i}] "${k}" is not a prop`)
      else if (p.type === 'boolean' && typeof val !== 'boolean') err(`variants[${i}] "${k}" must be true or false`)
      else if (p.type === 'enum' && !p.values.includes(val)) err(`variants[${i}] ${k}: "${val}" is not one of ${p.values.join(', ')}`)
    }
    for (const part of Object.keys(v.elements ?? {})) if (!c.elements?.[part]) err(`variants[${i}] styles "${part}", which is not in elements`)
    // Two entries with the same `when` are one variant written twice: which wins is only the order.
    const same = (c.variants ?? []).findIndex((x) => Object.keys(x.when).length === Object.keys(v.when).length && Object.entries(x.when).every(([k, val]) => v.when[k] === val))
    if (same !== i) err(`variants[${i}] has the same when as variants[${same}]: merge them`)
    // A layer is part of several Figma variants, so it can't be one of them.
    if (v.figmaNode && !variantsOf(c).some((x) => x.figmaNode === v.figmaNode)) err(`variants[${i}] is a layer, so it can't have a figmaNode`)
  }

  const values = valuesOf(c)
  for (const t of new Set(values.map(({ v }) => v.token).filter(Boolean))) if (!resolves(t)) warnings.push(`${id}: token ${t} isn't in tokens.css`)
  // A value has to be what its token gives (a colour: what it gives in dark).
  // When a token changes and the contract keeps the old value, an app's
  // conform test fails on the new one; when the contract names the wrong
  // token, the CSS gets that token and the docs say something else.
  for (const { part, prop, v, variant } of values) {
    const now = v.token && tokens[v.token]?.value
    if (now == null || v.value == null) continue
    const differ = isColour(now) ? isColour(v.value) && longHex(now) !== longHex(v.value) : sameValue(now, v.value, prop) === false
    if (differ) err(`${variant ? `${variant} ` : ''}${part}.${prop}: value ${v.value}, but ${v.token} is ${now}`)
  }
  // A suggestion of a token that doesn't exist is a proposal for a new one.
  for (const t of new Set(values.map(({ v }) => v.suggest).filter(Boolean))) if (!resolves(t)) proposals.push(`${id}: proposes new token ${t}`)

  // The checker finds an app's parts by these names, so they have to exist.
  for (const [app, impl] of Object.entries(c.implementations ?? {}))
    for (const part of Object.keys(impl.parts ?? {})) if (!c.elements?.[part]) err(`implementations.${app}.parts names "${part}", which is not in elements`)

  // Motion has to have its quieter version, and only on parts that exist.
  if (c.keyframes && !c.reducedMotion) err('has keyframes but no reducedMotion')
  for (const part of Object.keys(c.reducedMotion?.elements ?? {})) if (!c.elements?.[part]) err(`reducedMotion styles "${part}", which is not in elements`)
  if (c.status === 'stable' && c.guidance?.status !== 'agreed') err('is stable, but its guidance is not agreed')
  if (c.status === 'stable' && c.pending) err('is stable, but still has pending reads')
}

for (const p of proposals) console.log(`  new   ${p}`)
for (const w of warnings) console.log(`  warn  ${w}`)
for (const e of errors) console.log(`  error ${e}`)
console.log(`${all.length} contracts: ${errors.length} errors, ${warnings.length} warnings`)
process.exit(errors.length ? 1 : 0)
