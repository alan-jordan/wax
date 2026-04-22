import type { StoredRecord } from '@/types/discogs'

const COLLECTION_KEY = 'wax_collection'
const WISHLIST_KEY = 'wax_wishlist'

function readList(key: string): StoredRecord[] {
  try {
    return JSON.parse(localStorage.getItem(key) ?? '[]') as StoredRecord[]
  } catch {
    return []
  }
}

function writeList(key: string, records: StoredRecord[]): void {
  localStorage.setItem(key, JSON.stringify(records))
}

// ── Collection ──────────────────────────────────────────────

export function getCollection(): StoredRecord[] {
  return readList(COLLECTION_KEY)
}

export function addToCollection(record: StoredRecord): void {
  const list = readList(COLLECTION_KEY)
  if (!list.some(r => r.id === record.id)) {
    writeList(COLLECTION_KEY, [...list, { ...record, added_at: Date.now() }])
  }
}

export function removeFromCollection(id: number): void {
  writeList(COLLECTION_KEY, readList(COLLECTION_KEY).filter(r => r.id !== id))
}

export function isInCollection(id: number): boolean {
  return readList(COLLECTION_KEY).some(r => r.id === id)
}

// ── Wishlist ─────────────────────────────────────────────────

export function getWishlist(): StoredRecord[] {
  return readList(WISHLIST_KEY)
}

export function addToWishlist(record: StoredRecord): void {
  const list = readList(WISHLIST_KEY)
  if (!list.some(r => r.id === record.id)) {
    writeList(WISHLIST_KEY, [...list, { ...record, added_at: Date.now() }])
  }
}

export function removeFromWishlist(id: number): void {
  writeList(WISHLIST_KEY, readList(WISHLIST_KEY).filter(r => r.id !== id))
}

export function isInWishlist(id: number): boolean {
  return readList(WISHLIST_KEY).some(r => r.id === id)
}
