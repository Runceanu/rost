// /brands.css: the same file as tokens/brands.css, for a page with no build step.
import type { APIRoute } from 'astro'
import { readRepo } from '../lib/kit'

export const GET: APIRoute = () => new Response(readRepo('tokens/brands.css'), { headers: { 'Content-Type': 'text/css; charset=utf-8' } })
