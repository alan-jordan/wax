# Wax — Record Collection Manager

A fast, local-first vinyl record collection manager powered by the Discogs API.

## Stack

| Layer | Library |
|---|---|
| Framework | React 19 + TypeScript |
| Build | Vite 6 |
| Routing | React Router v7 |
| Data fetching | TanStack Query v5 |
| Virtualised grid | TanStack Virtual v3 |
| Styling | Tailwind CSS v4 |
| Persistence | `localStorage` (no backend) |

## Getting started

### 1. Get a Discogs API token

1. Create a free account at [discogs.com](https://www.discogs.com)
2. Go to **Settings → Developers** → click **Generate new token**
3. Copy the personal access token

### 2. Configure your token

```bash
cp .env.example .env
# then edit .env and paste your token:
# VITE_DISCOGS_TOKEN=your_token_here
```

Without a token the app will still load, but Discogs rate-limits unauthenticated requests to 25/minute. With a token you get 60/minute.

### 3. Install and run

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Project structure

```
src/
├── api/
│   └── discogs.ts          # Discogs REST client
├── components/
│   ├── AlbumCard.tsx        # Single cover-art card
│   ├── AlbumGrid.tsx        # Virtualised grid (TanStack Virtual)
│   ├── AlbumDetailDrawer.tsx # Right-side slide-in drawer
│   ├── CollectionToggle.tsx  # Own it / Want it buttons
│   ├── Nav.tsx              # Top navigation bar
│   └── SearchBar.tsx        # Debounced search input
├── hooks/
│   ├── useCollection.ts     # Collection CRUD + state
│   ├── useWishlist.ts       # Wishlist CRUD + state
│   ├── useDebounce.ts       # Generic debounce hook
│   └── useContainerWidth.ts # ResizeObserver for grid columns
├── pages/
│   ├── SearchPage.tsx       # /search
│   ├── CollectionPage.tsx   # /collection
│   ├── WishlistPage.tsx     # /wishlist
│   └── RecommendationsPage.tsx # /recommendations (placeholder)
├── store/
│   └── localStorage.ts     # Read/write helpers for localStorage
└── types/
    └── discogs.ts           # Discogs API + StoredRecord types
```

## localStorage schema

Both stores use the same shape:

```ts
interface StoredRecord {
  id: number           // Discogs release ID
  title: string
  artist: string
  year: string
  thumb: string        // 150×150 thumbnail URL
  cover_image: string  // Full cover URL
  resource_url: string // Discogs API URL for this release
  uri: string          // Discogs web path
  added_at: number     // Unix ms timestamp
}
```

Keys: `wax_collection` and `wax_wishlist`.

## Building for production

```bash
npm run build
npm run preview
```
