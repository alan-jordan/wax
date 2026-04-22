import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getRelease } from '@/api/discogs'
import CollectionToggle from './CollectionToggle'
import type { StoredRecord, DiscogsSearchResult } from '@/types/discogs'

type DrawerRecord = StoredRecord | DiscogsSearchResult

interface AlbumDetailDrawerProps {
  record: DrawerRecord | null
  onClose: () => void
}

export default function AlbumDetailDrawer({ record, onClose }: AlbumDetailDrawerProps) {
  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  const { data: release, isLoading } = useQuery({
    queryKey: ['release', record?.id],
    queryFn: () => getRelease(record!.id),
    enabled: !!record,
    staleTime: 1000 * 60 * 10,
  })

  const isOpen = !!record

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        className={[
          'fixed inset-0 bg-black/60 z-40 transition-opacity duration-300',
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none',
        ].join(' ')}
      />

      {/* Drawer */}
      <aside
        className={[
          'fixed top-0 right-0 h-full w-full max-w-md z-50',
          'bg-[--color-wax-surface] border-l border-[--color-wax-border]',
          'overflow-y-auto shadow-2xl',
          'transition-transform duration-300 ease-out',
          isOpen ? 'translate-x-0' : 'translate-x-full',
        ].join(' ')}
        aria-label="Record details"
      >
        {record && (
          <>
            {/* Cover */}
            <div className="relative">
              <img
                src={record.cover_image || record.thumb || '/placeholder.svg'}
                alt={record.title}
                className="w-full aspect-square object-cover"
              />
              <button
                onClick={onClose}
                className="absolute top-3 right-3 p-2 rounded-full bg-black/60 text-white hover:bg-black/80 transition-colors"
                aria-label="Close"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div className="p-5 space-y-4">
              {/* Title & artist */}
              <div>
                <h2 className="text-xl font-bold text-white leading-tight">{record.title}</h2>
                {'year' in record && record.year && (
                  <p className="text-[--color-wax-muted] text-sm mt-0.5">{record.year}</p>
                )}
              </div>

              <CollectionToggle record={record} />

              {/* Detailed info from API */}
              {isLoading && (
                <p className="text-[--color-wax-muted] text-sm animate-pulse">Loading details…</p>
              )}

              {release && (
                <div className="space-y-3 text-sm">
                  {release.genres?.length > 0 && (
                    <div>
                      <span className="text-[--color-wax-muted]">Genre </span>
                      <span className="text-white">{release.genres.join(', ')}</span>
                    </div>
                  )}
                  {release.styles?.length > 0 && (
                    <div>
                      <span className="text-[--color-wax-muted]">Style </span>
                      <span className="text-white">{release.styles.join(', ')}</span>
                    </div>
                  )}
                  {release.labels?.length > 0 && (
                    <div>
                      <span className="text-[--color-wax-muted]">Label </span>
                      <span className="text-white">
                        {release.labels.map(l => `${l.name} (${l.catno})`).join(', ')}
                      </span>
                    </div>
                  )}
                  {release.country && (
                    <div>
                      <span className="text-[--color-wax-muted]">Country </span>
                      <span className="text-white">{release.country}</span>
                    </div>
                  )}

                  {release.tracklist?.length > 0 && (
                    <div>
                      <h3 className="text-[--color-wax-muted] uppercase text-xs tracking-wider mb-2">
                        Tracklist
                      </h3>
                      <ol className="space-y-1">
                        {release.tracklist.map((t, i) => (
                          <li key={i} className="flex gap-2 text-white">
                            <span className="text-[--color-wax-muted] w-6 shrink-0">{t.position}</span>
                            <span className="flex-1">{t.title}</span>
                            {t.duration && (
                              <span className="text-[--color-wax-muted]">{t.duration}</span>
                            )}
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}

                  {release.notes && (
                    <div>
                      <h3 className="text-[--color-wax-muted] uppercase text-xs tracking-wider mb-1">
                        Notes
                      </h3>
                      <p className="text-gray-300 leading-relaxed">{release.notes}</p>
                    </div>
                  )}

                  <a
                    href={`https://www.discogs.com${release.uri}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block text-[--color-wax-accent] hover:underline text-xs"
                  >
                    View on Discogs ↗
                  </a>
                </div>
              )}
            </div>
          </>
        )}
      </aside>
    </>
  )
}
