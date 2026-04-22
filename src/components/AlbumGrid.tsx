import { useVirtualizer } from '@tanstack/react-virtual'
import { useContainerWidth } from '@/hooks/useContainerWidth'
import AlbumCard from './AlbumCard'
import type { StoredRecord, DiscogsSearchResult } from '@/types/discogs'

type GridRecord = StoredRecord | DiscogsSearchResult

const CARD_MIN_WIDTH = 180
const CARD_HEIGHT = 200
const GAP = 12

interface AlbumGridProps {
  records: GridRecord[]
  onSelect?: (record: GridRecord) => void
  selectedId?: number
  emptyMessage?: string
}

export default function AlbumGrid({
  records,
  onSelect,
  selectedId,
  emptyMessage = 'Nothing here yet.',
}: AlbumGridProps) {
  const { ref: containerRef, width } = useContainerWidth()

  const columns = Math.max(1, Math.floor((width + GAP) / (CARD_MIN_WIDTH + GAP)))
  const rowCount = Math.ceil(records.length / columns)
  const rowHeight = CARD_HEIGHT + GAP

  const rowVirtualizer = useVirtualizer({
    count: rowCount,
    getScrollElement: () => containerRef.current,
    estimateSize: () => rowHeight,
    overscan: 3,
  })

  if (records.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-[--color-wax-muted]">
        {emptyMessage}
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="h-full overflow-y-auto px-4 pt-4"
      style={{ contain: 'strict' }}
    >
      <div
        style={{
          height: rowVirtualizer.getTotalSize(),
          width: '100%',
          position: 'relative',
        }}
      >
        {rowVirtualizer.getVirtualItems().map(virtualRow => {
          const startIndex = virtualRow.index * columns
          const rowItems = records.slice(startIndex, startIndex + columns)

          return (
            <div
              key={virtualRow.key}
              style={{
                position: 'absolute',
                top: virtualRow.start,
                left: 0,
                right: 0,
                display: 'grid',
                gridTemplateColumns: `repeat(${columns}, 1fr)`,
                gap: GAP,
                height: CARD_HEIGHT,
              }}
            >
              {rowItems.map(record => (
                <AlbumCard
                  key={record.id}
                  record={record}
                  onClick={onSelect}
                  selected={record.id === selectedId}
                />
              ))}
            </div>
          )
        })}
      </div>
    </div>
  )
}
