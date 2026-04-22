import { createBrowserRouter, RouterProvider, NavLink, Outlet } from 'react-router'
import SearchPage from '@/pages/SearchPage'
import CollectionPage from '@/pages/CollectionPage'
import WishlistPage from '@/pages/WishlistPage'
import RecommendationsPage from '@/pages/RecommendationsPage'
import InsightsPage from '@/pages/InsightsPage'
import Nav from '@/components/Nav'

function Layout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Nav />
      <main className="flex-1 overflow-hidden">
        <Outlet />
      </main>
    </div>
  )
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <SearchPage /> },
      { path: 'search', element: <SearchPage /> },
      { path: 'collection', element: <CollectionPage /> },
      { path: 'wishlist', element: <WishlistPage /> },
      { path: 'recommendations', element: <RecommendationsPage /> },
      { path: 'insights', element: <InsightsPage /> },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
