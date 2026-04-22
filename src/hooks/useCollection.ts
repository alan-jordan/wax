import { useState, useCallback } from 'react'
import {
  getCollection,
  addToCollection,
  removeFromCollection,
  isInCollection,
} from '@/store/localStorage'
import type { StoredRecord } from '@/types/discogs'

export function useCollection() {
  const [collection, setCollection] = useState<StoredRecord[]>(() => getCollection())

  const add = useCallback((record: StoredRecord) => {
    addToCollection(record)
    setCollection(getCollection())
  }, [])

  const remove = useCallback((id: number) => {
    removeFromCollection(id)
    setCollection(getCollection())
  }, [])

  const has = useCallback((id: number) => isInCollection(id), [])

  const toggle = useCallback(
    (record: StoredRecord) => {
      if (isInCollection(record.id)) {
        remove(record.id)
      } else {
        add(record)
      }
    },
    [add, remove],
  )

  return { collection, add, remove, has, toggle }
}
