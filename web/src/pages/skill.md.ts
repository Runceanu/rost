// /skill.md: the agent skill, the same file as skill/SKILL.md in the repo.
import type { APIRoute } from 'astro'
import { readRepo } from '../lib/kit'
import { markdown } from '../lib/markdown'

export const GET: APIRoute = () => markdown(readRepo('skill/SKILL.md'))
