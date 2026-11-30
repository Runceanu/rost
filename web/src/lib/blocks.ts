// The blocks, for the site: src/blocks/blocks.json, plus each block's source and usage.
import list from '../../../src/blocks/blocks.json'
import { readRepo } from './kit'

export interface BlockMeta { id: string; name: string; summary: string; figma?: string }
export const blocks = list as BlockMeta[]
export const blockById = (id: string) => blocks.find((b) => b.id === id)!
const examples = import.meta.glob('../../../src/blocks/*/*.example.tsx', { eager: true }) as Record<string, { usage: string }>
export const blockUsage = (id: string) => Object.entries(examples).find(([p]) => p.includes(`/blocks/${id}/`))?.[1].usage ?? ''
const names: Record<string, string> = { sidebar: 'Sidebar', login: 'Login', dashboard: 'Dashboard' }
export const blockSource = (id: string) => ({ file: `src/blocks/${id}/${names[id]}.tsx`, code: readRepo(`src/blocks/${id}/${names[id]}.tsx`) })
