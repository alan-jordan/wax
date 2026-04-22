export interface DiscogsSearchResult {
  id: number
  title: string
  thumb: string
  cover_image: string
  year: string
  country?: string
  format?: string[]
  label?: string[]
  genre?: string[]
  style?: string[]
  catno?: string
  barcode?: string[]
  type: 'release' | 'master' | 'artist' | 'label'
  resource_url: string
  uri: string
  master_id?: number
  master_url?: string
}

export interface DiscogsSearchResponse {
  results: DiscogsSearchResult[]
  pagination: {
    page: number
    pages: number
    per_page: number
    items: number
    urls: {
      first?: string
      prev?: string
      next?: string
      last?: string
    }
  }
}

export interface DiscogsRelease {
  id: number
  title: string
  artists: { name: string; id: number }[]
  year: number
  genres: string[]
  styles: string[]
  labels: { name: string; catno: string }[]
  tracklist: { position: string; title: string; duration: string }[]
  images: { type: string; uri: string; width: number; height: number }[]
  notes?: string
  country?: string
  released?: string
  uri: string
}

export interface DiscogsCollectionRelease {
  id: number
  date_added: string
  basic_information: {
    id: number
    title: string
    year: number
    thumb: string
    cover_image: string
    resource_url: string
    uri: string
    artists: { name: string; id: number }[]
    genres: string[]
    styles: string[]
    formats: { name: string; qty: string; descriptions?: string[] }[]
    labels: { name: string; catno: string; id: number }[]
  }
}

export interface DiscogsMarketplaceStats {
  lowest_price: { currency: string; value: number } | null
  num_for_sale: number
  blocked_from_sale: boolean
}

export interface DiscogsCollectionResponse {
  releases: DiscogsCollectionRelease[]
  pagination: {
    page: number
    pages: number
    per_page: number
    items: number
  }
}

/** Flat record stored in localStorage */
export interface StoredRecord {
  id: number
  title: string
  artist: string
  year: string
  thumb: string
  cover_image: string
  resource_url: string
  uri: string
  added_at: number
  genres?: string[]
  styles?: string[]
  formats?: string[]
  labels?: string[]
}
