import type { DiscogsRelease, DiscogsSearchResponse } from '@/types/discogs'

// Set your Discogs personal access token here or via VITE_DISCOGS_TOKEN env var
const TOKEN = import.meta.env.VITE_DISCOGS_TOKEN ?? 'YOUR_DISCOGS_TOKEN_HERE'
const BASE = 'https://api.discogs.com'

const headers = {
  Authorization: `Discogs token=${TOKEN}`,
  'User-Agent': 'WaxApp/0.1 +https://github.com/you/wax',
}

async function apiFetch<T>(path: string, params?: Record<string, string>): Promise<T> {
  const url = new URL(`${BASE}${path}`)
  if (params) {
    Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v))
  }
  const res = await fetch(url.toString(), { headers })
  if (!res.ok) throw new Error(`Discogs ${res.status}: ${res.statusText}`)
  return res.json() as Promise<T>
}

export function searchReleases(
  query: string,
  page = 1,
  perPage = 50,
): Promise<DiscogsSearchResponse> {
  return apiFetch<DiscogsSearchResponse>('/database/search', {
    q: query,
    type: 'release',
    page: String(page),
    per_page: String(perPage),
  })
}

export function getRelease(id: number): Promise<DiscogsRelease> {
  return apiFetch<DiscogsRelease>(`/releases/${id}`)
}

export function getMaster(id: number): Promise<DiscogsRelease> {
  return apiFetch<DiscogsRelease>(`/masters/${id}`)
}
