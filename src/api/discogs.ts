import type {
  DiscogsCollectionResponse,
  DiscogsMarketplaceStats,
  DiscogsRelease,
  DiscogsSearchResponse,
  StoredRecord,
} from '@/types/discogs'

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

export function fetchMarketplaceStats(releaseId: number): Promise<DiscogsMarketplaceStats> {
  return apiFetch<DiscogsMarketplaceStats>(`/marketplace/stats/${releaseId}`)
}

export function fetchReleaseCountry(releaseId: number): Promise<string | null> {
  return apiFetch<DiscogsRelease>(`/releases/${releaseId}`).then(r => r.country ?? null)
}

export async function fetchUserCollection(username: string): Promise<StoredRecord[]> {
  const records: StoredRecord[] = []
  let page = 1
  let totalPages = 1

  while (page <= totalPages) {
    const data = await apiFetch<DiscogsCollectionResponse>(
      `/users/${username}/collection/folders/0/releases`,
      { page: String(page), per_page: '100', sort: 'added', sort_order: 'desc' },
    )
    totalPages = data.pagination.pages
    for (const item of data.releases) {
      const info = item.basic_information
      records.push({
        id: info.id,
        title: info.title,
        artist: info.artists.map(a => a.name).join(', '),
        year: String(info.year),
        thumb: info.thumb,
        cover_image: info.cover_image,
        resource_url: info.resource_url,
        uri: info.uri,
        added_at: new Date(item.date_added).getTime(),
        genres: info.genres ?? [],
        styles: info.styles ?? [],
        formats: info.formats?.map(f => f.name) ?? [],
        labels: info.labels?.map(l => l.name) ?? [],
      })
    }
    page++
  }

  return records
}
