import { useState } from 'react'
import { useCollection } from '@/hooks/useCollection'
import AlbumGrid from '@/components/AlbumGrid'
import AlbumDetailDrawer from '@/components/AlbumDetailDrawer'
import { fetchUserCollection } from '@/api/discogs'
import { bulkAddToCollection } from '@/store/localStorage'
import type { StoredRecord } from '@/types/discogs'

const DISCOGS_USERNAME = import.meta.env.VITE_DISCOGS_USERNAME as string | undefined

export default function CollectionPage() {
  const { collection } = useCollection()
  const [selected, setSelected] = useState<StoredRecord | null>(null)
  const [importing, setImporting] = useState(false)
  const [importError, setImportError] = useState<string | null>(null)

  const sorted = [...collection].sort((a, b) => b.added_at - a.added_at)

  async function handleImport() {
    if (!DISCOGS_USERNAME) return
    setImporting(true)
    setImportError(null)
    try {
      const records = await fetchUserCollection(DISCOGS_USERNAME)
      bulkAddToCollection(records)
      window.location.reload()
    } catch (err) {
      setImportError((err as Error).message)
    } finally {
      setImporting(false)
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-57px)]">
      <div className="px-6 py-4 border-b border-wax-border flex items-center justify-between">
        <h1 className="text-lg font-semibold">Collection</h1>
        <div className="flex items-center gap-3">
          <span className="text-sm text-wax-muted">
            {collection.length} {collection.length === 1 ? 'record' : 'records'}
          </span>
          {DISCOGS_USERNAME && (
            <button
              onClick={handleImport}
              disabled={importing}
              className="text-sm px-3 py-1 rounded bg-wax-accent text-black disabled:opacity-50"
            >
              {importing ? 'Importing…' : 'Import from Discogs'}
            </button>
          )}
        </div>
      </div>
      {importError && (
        <div className="px-6 py-2 text-sm text-red-400">{importError}</div>
      )}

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
