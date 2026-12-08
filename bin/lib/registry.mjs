/**
 * Rost as a registry: one JSON item per built component, which Rost's own
 * installer reads: `npx @runceanu/rost add button` (bin/rost.mjs).
 *
 * Every file is a plain file with a target, so it lands where `bin/add.mjs`
 * puts it: `src/rost/<id>/` and `contracts/rost/<id>.contract.yaml`. Nothing
 * is rewritten on the way. The components import each other with relative
 * paths (`../badge/Badge`), and those keep working because they all sit side
 * by side in `src/rost/`.
 *
 * The site serves these from /r/ (web/src/pages/r/). The repo root is passed
 * in, because Astro bundles this file somewhere else.
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import YAML from 'yaml'

export const SITE = 'https://rost.build'

const filesIn = (dir) => readdirSync(dir, { recursive: true })
  .filter((f) => statSync(join(dir, f)).isFile() && !f.endsWith('.fixtures.tsx'))
  .sort()

/** The components that are in code, by folder name. */
export function builtIds(repo) {
  const dir = join(repo, 'src/components')
  return readdirSync(dir).filter((d) => statSync(join(dir, d)).isDirectory()).sort()
}

/**
 * The other components a component needs: the ones it imports
 * (`from '../badge/Badge'`), and its parts, the contracts that say they're
 * `partOf` it. Tabs doesn't import TabItem, but you can't use one without the other.
 */
export function needsOf(repo, id) {
  const dir = join(repo, 'src/components', id)
  const imports = filesIn(dir).filter((f) => f.endsWith('.tsx'))
    .flatMap((f) => [...readFileSync(join(dir, f), 'utf8').matchAll(/from '\.\.\/([\w-]+)\//g)].map((m) => m[1]))
  const built = builtIds(repo)
  const parts = built.filter((p) => {
    const path = join(repo, 'contracts', `${p}.contract.yaml`)
    return existsSync(path) && YAML.parse(readFileSync(path, 'utf8')).partOf === id
  })
  return [...new Set([...imports, ...parts])].filter((d) => d !== id && built.includes(d)).sort()
}

const file = (path, target, content) => ({ path, type: 'registry:file', target: `~/${target}`, content })

/** The item every component needs: the tokens, the font, the conformance check. */
export function baseItem(repo) {
  return {
    name: 'rost',
    type: 'registry:lib',
    title: 'Rost',
    description: "Rost's tokens (dark and light), its font, and conform.ts, the check that keeps a copied component true to its contract. Import src/rost/fonts.css and src/rost/tokens.css once, at the root of the app. src/rost/brands.css is there too, for a brand other than green.",
    docs: `${SITE}/tokens/`,
    files: [
      file('rost/tokens.css', 'src/rost/tokens.css', readFileSync(join(repo, 'tokens/tokens.css'), 'utf8')),
      file('rost/fonts.css', 'src/rost/fonts.css', readFileSync(join(repo, 'tokens/fonts.css'), 'utf8')),
      file('rost/brands.css', 'src/rost/brands.css', readFileSync(join(repo, 'tokens/brands.css'), 'utf8')),
      file('rost/conform.ts', 'src/rost/conform.ts', readFileSync(join(repo, 'src/conform.ts'), 'utf8')),
      file('rost/assets.d.ts', 'src/rost/assets.d.ts', readFileSync(join(repo, 'src/assets.d.ts'), 'utf8')),
    ],
  }
}

/** One component as a registry item. `base` is where the other items are served. */
export function componentItem(repo, id, base = `${SITE}/r`) {
  const dir = join(repo, 'src/components', id)
  const contractPath = join(repo, 'contracts', `${id}.contract.yaml`)
  const contract = existsSync(contractPath) ? readFileSync(contractPath, 'utf8') : null
  const c = contract ? YAML.parse(contract) : {}
  const summary = String(c.summary ?? '').trim().replace(/\s+/g, ' ')
  return {
    name: id,
    type: 'registry:ui',
    title: c.name ?? id,
    description: summary,
    docs: `${SITE}/components/${c.partOf ?? id}/`,
    registryDependencies: [`${base}/rost.json`, ...needsOf(repo, id).map((n) => `${base}/${n}.json`)],
    files: [
      ...filesIn(dir).map((f) => file(`rost/${id}/${f}`, `src/rost/${id}/${f}`, readFileSync(join(dir, f), 'utf8'))),
      ...(contract ? [file(`contracts/${id}.contract.yaml`, `contracts/rost/${id}.contract.yaml`, contract)] : []),
    ],
  }
}

/** The blocks: screens made only of Rost's components, from src/blocks/blocks.json. */
export function blocks(repo) {
  return JSON.parse(readFileSync(join(repo, 'src/blocks/blocks.json'), 'utf8'))
}

/**
 * One block as a registry item. It lands in src/rost/<id>/ next to the
 * components, so its imports lose the `components/` step on the way:
 * `../../components/button/Button` becomes `../button/Button`.
 */
export function blockItem(repo, id, base = `${SITE}/r`) {
  const b = blocks(repo).find((x) => x.id === id)
  const dir = join(repo, 'src/blocks', id)
  const names = filesIn(dir).filter((f) => !f.endsWith('.example.tsx'))
  const read = (f) => readFileSync(join(dir, f), 'utf8').replaceAll("from '../../components/", "from '../")
  const needs = new Set(names.filter((f) => f.endsWith('.tsx')).flatMap((f) => [...read(f).matchAll(/from '\.\.\/([\w-]+)\//g)].map((m) => m[1])))
  return {
    name: id,
    type: 'registry:block',
    title: b.name,
    description: b.summary,
    docs: `${SITE}/blocks/${id}/`,
    registryDependencies: [`${base}/rost.json`, ...[...needs].sort().map((n) => `${base}/${n}.json`)],
    files: names.map((f) => file(`rost/${id}/${f}`, `src/rost/${id}/${f}`, read(f))),
  }
}

/**
 * The effects that are in code: a contract `effect-<name>` with a
 * `src/effects/<name>.ts` beside it. Only Paper so far. The others are CSS
 * values that live in tokens.css already.
 */
export function effectIds(repo) {
  return readdirSync(join(repo, 'contracts'))
    .map((f) => f.match(/^(effect-[\w-]+)\.contract\.yaml$/)?.[1])
    .filter((id) => id && existsSync(join(repo, 'src/effects', `${id.slice(7)}.ts`)))
    .sort()
}

/** One effect as a registry item: its script and its contract, in src/rost/<id>/. */
export function effectItem(repo, id, base = `${SITE}/r`) {
  const name = `${id.slice(7)}.ts`
  const contract = readFileSync(join(repo, 'contracts', `${id}.contract.yaml`), 'utf8')
  const c = YAML.parse(contract)
  return {
    name: id,
    type: 'registry:lib',
    title: c.name ?? id,
    description: String(c.summary ?? '').trim().replace(/\s+/g, ' '),
    docs: `${SITE}/components/${id}/`,
    registryDependencies: [`${base}/rost.json`],
    files: [
      file(`rost/${id}/${name}`, `src/rost/${id}/${name}`, readFileSync(join(repo, 'src/effects', name), 'utf8')),
      file(`contracts/${id}.contract.yaml`, `contracts/rost/${id}.contract.yaml`, contract),
    ],
  }
}

/** The index at /r/registry.json: every item, without its files. */
export function registryIndex(repo, base = `${SITE}/r`) {
  const strip = ({ $schema, files, ...rest }) => ({ ...rest, files: files.map(({ content, ...f }) => f) })
  return {
    name: 'rost',
    homepage: SITE,
    items: [strip(baseItem(repo)), ...builtIds(repo).map((id) => strip(componentItem(repo, id, base))), ...effectIds(repo).map((id) => strip(effectItem(repo, id, base))), ...blocks(repo).map((b) => strip(blockItem(repo, b.id, base)))],
  }
}
