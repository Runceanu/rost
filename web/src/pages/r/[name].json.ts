// One registry item per built component, per effect in code and per block, plus `rost` (tokens, font, conform.ts).
//   npx @runceanu/rost add button
import type { APIRoute } from 'astro'
import { registryIds, blockIds, baseItem, componentItem, blockItem, json } from '../../lib/registry'

export function getStaticPaths() {
  return ['rost', ...registryIds, ...blockIds].map((name) => ({ params: { name } }))
}

export const GET: APIRoute = ({ params }) => json(params.name === 'rost' ? baseItem() : blockIds.includes(params.name!) ? blockItem(params.name!) : componentItem(params.name!))
