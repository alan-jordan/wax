import { useState } from 'react'
import { useCollection } from '@/hooks/useCollection'
import AlbumGrid from '@/components/AlbumGrid'
import AlbumDetailDrawer from '@/components/AlbumDetailDrawer'
import type { StoredRecord } from '@/types/discogs'

export default function CollectionPage() {
  const { collection } = useCollection()
  const [selected, setSelected] = useState<StoredRecord | null>(null)

  const sorted = [...collection].sort((a, b) => b.added_at - a.added_at)

  return (
    <div className="flex flex-col h-[calc(100vh-57px)]">
      <div className="px-6 py-4 border-b border-[--color-wax-border] flex items-center justify-between">
        <h1 className="text-lg font-semibold">Collection</h1>
        <span className="text-sm text-[--color-wax-muted]">
          {collection.length} {collection.length === 1 ? 'record' : 'records'}
        </span>
      </div>

      <div className="flex-1 overflow-hidden">
        <AlbumGrid
          records={sorted}
          onSelect={r => setSelected(r as StoredRecord)}
          selectedId={selected?.id}
          emptyMessage="Your collection is empty. Search for records to add them."
        />
      </div>

      <AlbumDetailDrawer record={selected} onClose={() => setSelected(null)} />
    </div>
  )
}
