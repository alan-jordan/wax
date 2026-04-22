import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { searchReleases } from '@/api/discogs'
import { useDebounce } from '@/hooks/useDebounce'
import SearchBar from '@/components/SearchBar'
import AlbumGrid from '@/components/AlbumGrid'
import AlbumDetailDrawer from '@/components/AlbumDetailDrawer'
import type { DiscogsSearchResult } from '@/types/discogs'

export default function SearchPage() {
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<DiscogsSearchResult | null>(null)

  const debouncedQuery = useDebounce(query, 400)

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['search', debouncedQuery],
    queryFn: () => searchReleases(debouncedQuery),
    enabled: debouncedQuery.trim().length > 1,
    placeholderData: prev => prev,
  })

  const results = data?.results ?? []

  return (
    <div className="flex flex-col h-[calc(100vh-57px)]">
      <div className="px-6 py-4">
        <SearchBar value={query} onChange={setQuery} autoFocus />
        {data && (
          <p className="text-xs text-[--color-wax-muted] mt-2 text-center">
            {data.pagination.items.toLocaleString()} results
          </p>
        )}
      </div>

      <div className="flex-1 overflow-hidden">
        {!debouncedQuery.trim() && (
          <div className="flex flex-col items-center justify-center h-full gap-2 text-[--color-wax-muted]">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <p>Search for an artist, album, or label</p>
          </div>
        )}

        {isLoading && (
          <div className="flex items-center justify-center h-full text-[--color-wax-muted] animate-pulse">
            Searching…
          </div>
        )}

        {isError && (
          <div className="flex items-center justify-center h-full text-red-400 text-sm">
            {(error as Error).message}
          </div>
        )}

        {!isLoading && results.length > 0 && (
          <AlbumGrid
            records={results}
            onSelect={r => setSelected(r as DiscogsSearchResult)}
            selectedId={selected?.id}
          />
        )}

        {!isLoading && debouncedQuery && results.length === 0 && (
          <div className="flex items-center justify-center h-full text-[--color-wax-muted]">
            No results for &ldquo;{debouncedQuery}&rdquo;
          </div>
        )}
      </div>

      <AlbumDetailDrawer record={selected} onClose={() => setSelected(null)} />
    </div>
  )
}
