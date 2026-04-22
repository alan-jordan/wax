import { useCollection } from '@/hooks/useCollection'
import { useWishlist } from '@/hooks/useWishlist'
import type { StoredRecord, DiscogsSearchResult } from '@/types/discogs'

function toStoredRecord(r: DiscogsSearchResult | StoredRecord): StoredRecord {
  if ('artist' in r) return r
  const parts = r.title.split(' - ')
  return {
    id: r.id,
    title: r.title,
    artist: parts.length > 1 ? parts[0] : 'Unknown Artist',
    year: r.year ?? '',
    thumb: r.thumb,
    cover_image: r.cover_image,
    resource_url: r.resource_url,
    uri: r.uri,
    added_at: Date.now(),
  }
}

interface CollectionToggleProps {
  record: DiscogsSearchResult | StoredRecord
}

export default function CollectionToggle({ record }: CollectionToggleProps) {
  const { has: inCollection, toggle: toggleCollection } = useCollection()
  const { has: inWishlist, toggle: toggleWishlist } = useWishlist()

  const stored = toStoredRecord(record)
  const owned = inCollection(record.id)
  const wanted = inWishlist(record.id)

  return (
    <div className="flex gap-2">
      <button
        onClick={() => toggleCollection(stored)}
        className={[
          'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
          owned
            ? 'bg-green-600 text-white hover:bg-green-700'
            : 'bg-[--color-wax-surface] border border-[--color-wax-border] text-gray-300 hover:border-green-500 hover:text-green-400',
        ].join(' ')}
        title={owned ? 'Remove from collection' : 'Add to collection'}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill={owned ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
          <path d="M9 12l2 2 4-4" />
          <circle cx="12" cy="12" r="10" />
        </svg>
        {owned ? 'Owned' : 'Own it'}
      </button>

      <button
        onClick={() => toggleWishlist(stored)}
        className={[
          'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
          wanted
            ? 'bg-[--color-wax-accent] text-black hover:bg-yellow-400'
            : 'bg-[--color-wax-surface] border border-[--color-wax-border] text-gray-300 hover:border-[--color-wax-accent] hover:text-[--color-wax-accent]',
        ].join(' ')}
        title={wanted ? 'Remove from wishlist' : 'Add to wishlist'}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill={wanted ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
        {wanted ? 'Wanted' : 'Want it'}
      </button>
    </div>
  )
}
