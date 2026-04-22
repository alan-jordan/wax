import { useState } from 'react'
import { useWishlist } from '@/hooks/useWishlist'
import AlbumGrid from '@/components/AlbumGrid'
import AlbumDetailDrawer from '@/components/AlbumDetailDrawer'
import type { StoredRecord } from '@/types/discogs'

export default function WishlistPage() {
  const { wishlist } = useWishlist()
  const [selected, setSelected] = useState<StoredRecord | null>(null)

  const sorted = [...wishlist].sort((a, b) => b.added_at - a.added_at)

  return (
    <div className="flex flex-col h-[calc(100vh-57px)]">
      <div className="px-6 py-4 border-b border-[--color-wax-border] flex items-center justify-between">
        <h1 className="text-lg font-semibold">Wishlist</h1>
        <span className="text-sm text-[--color-wax-muted]">
          {wishlist.length} {wishlist.length === 1 ? 'record' : 'records'}
        </span>
      </div>

      <div className="flex-1 overflow-hidden">
        <AlbumGrid
          records={sorted}
          onSelect={r => setSelected(r as StoredRecord)}
          selectedId={selected?.id}
          emptyMessage="Your wishlist is empty. Find records you want and mark them."
        />
      </div>

      <AlbumDetailDrawer record={selected} onClose={() => setSelected(null)} />
    </div>
  )
}
