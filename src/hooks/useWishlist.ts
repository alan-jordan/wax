import { useState, useCallback } from 'react'
import {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  isInWishlist,
} from '@/store/localStorage'
import type { StoredRecord } from '@/types/discogs'

export function useWishlist() {
  const [wishlist, setWishlist] = useState<StoredRecord[]>(() => getWishlist())

  const add = useCallback((record: StoredRecord) => {
    addToWishlist(record)
    setWishlist(getWishlist())
  }, [])

  const remove = useCallback((id: number) => {
    removeFromWishlist(id)
    setWishlist(getWishlist())
  }, [])

  const has = useCallback((id: number) => isInWishlist(id), [])

  const toggle = useCallback(
    (record: StoredRecord) => {
      if (isInWishlist(record.id)) {
        remove(record.id)
      } else {
        add(record)
      }
    },
    [add, remove],
  )

  return { wishlist, add, remove, has, toggle }
}
