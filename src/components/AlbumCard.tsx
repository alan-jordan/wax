import type { StoredRecord, DiscogsSearchResult } from '@/types/discogs'

type CardRecord = StoredRecord | DiscogsSearchResult

function getArtist(r: CardRecord): string {
  if ('artist' in r) return r.artist
  // Discogs search results embed artist in title as "Artist - Album"
  const parts = r.title.split(' - ')
  return parts.length > 1 ? parts[0] : 'Unknown Artist'
}

function getAlbum(r: CardRecord): string {
  if ('artist' in r) return r.title
  const parts = r.title.split(' - ')
  return parts.length > 1 ? parts.slice(1).join(' - ') : r.title
}

interface AlbumCardProps {
  record: CardRecord
  onClick?: (record: CardRecord) => void
  selected?: boolean
}

export default function AlbumCard({ record, onClick, selected = false }: AlbumCardProps) {
  const artist = getArtist(record)
  const album = getAlbum(record)
  const image = record.cover_image || record.thumb || '/placeholder.svg'

  return (
    <button
      onClick={() => onClick?.(record)}
      className={[
        'group relative w-full aspect-square overflow-hidden rounded-lg',
        'bg-[--color-wax-surface] border transition-all duration-150',
        'hover:scale-[1.02] hover:shadow-xl focus-visible:outline-none focus-visible:ring-2',
        'focus-visible:ring-[--color-wax-accent]',
        selected
          ? 'border-[--color-wax-accent] ring-2 ring-[--color-wax-accent]'
          : 'border-[--color-wax-border]',
      ].join(' ')}
    >
      <img
        src={image}
        alt={`${album} by ${artist}`}
        loading="lazy"
        className="w-full h-full object-cover"
        onError={e => {
          ;(e.target as HTMLImageElement).src = '/placeholder.svg'
        }}
      />
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-2 translate-y-full group-hover:translate-y-0 transition-transform duration-200">
        <p className="text-xs font-semibold text-white truncate">{album}</p>
        <p className="text-xs text-gray-300 truncate">{artist}</p>
        {record.year && <p className="text-xs text-gray-400">{record.year}</p>}
      </div>
    </button>
  )
}
