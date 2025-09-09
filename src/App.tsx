import React from 'react'
import { 
  createBrowserRouter, 
  RouterProvider, 
  Navigate 
} from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'

// Pages
import MenuPage from '@/pages/MenuPage'
import OrderStatusPage from '@/pages/OrderStatusPage'
import AdminDashboard from '@/pages/AdminDashboard'
import MenuManagement from '@/pages/admin/MenuManagement'
import OrderManagement from '@/pages/admin/OrderManagement'
import TableManagement from '@/pages/admin/TableManagement'

// Components
import ErrorBoundary, { RouteErrorBoundary } from '@/components/common/ErrorBoundary'
import RootLayout from '@/components/common/RootLayout'

// Loaders
import { validateTableAccess } from '@/utils/loaders'

// Create React Query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 1,
    },
  },
})

// Router configuration
const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />,
    errorElement: <RouteErrorBoundary />,
    children: [
      {
        index: true,
        element: <Navigate to="/admin" replace />,
      },
      {
        path: "table/:tableId",
        element: <MenuPage />,
        loader: validateTableAccess,
        errorElement: <RouteErrorBoundary />,
      },
      {
        path: "order/:orderId",
        element: <OrderStatusPage />,
        errorElement: <RouteErrorBoundary />,
      },
      {
        path: "admin",
        element: <AdminDashboard />,
        errorElement: <RouteErrorBoundary />,
        children: [
          {
            index: true,
            element: <Navigate to="orders" replace />,
          },
          {
            path: "menu",
            element: <MenuManagement />,
          },
          {
            path: "orders",
            element: <OrderManagement />,
          },
          {
            path: "tables",
            element: <TableManagement />,
          },
        ],
      },
    ],
  },
])

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
        <Toaster 
          position="top-center"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#363636',
              color: '#fff',
            },
            success: {
              duration: 3000,
              style: {
                background: '#10b981',
              },
            },
            error: {
              duration: 5000,
              style: {
                background: '#ef4444',
              },
            },
          }}
        />
      </QueryClientProvider>
    </ErrorBoundary>
  )
}

export default App