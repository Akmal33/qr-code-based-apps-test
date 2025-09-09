import React, { ReactElement } from 'react'
import { render, RenderOptions } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'

// Test wrapper with providers
const AllTheProviders = ({ children }: { children: React.ReactNode }) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        cacheTime: 0,
      },
      mutations: {
        retry: false,
      },
    },
  })

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        {children}
        <Toaster />
      </BrowserRouter>
    </QueryClientProvider>
  )
}

const customRender = (
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) => render(ui, { wrapper: AllTheProviders, ...options })

export * from '@testing-library/react'
export { customRender as render }

// Mock data factories
export const mockMenuItem = {
  id: '1',
  name: 'Test Burger',
  description: 'Delicious test burger',
  price: 12.99,
  image_url: 'https://example.com/burger.jpg',
  category_id: 'burgers',
  restaurant_id: 'restaurant-1',
  is_available: true,
  dietary_restrictions: ['gluten-free'],
  ingredients: ['beef', 'lettuce', 'tomato'],
  created_at: '2023-01-01T00:00:00Z',
  updated_at: '2023-01-01T00:00:00Z',
}

export const mockCartItem = {
  id: '1',
  name: 'Test Burger',
  price: 12.99,
  quantity: 2,
  total: 25.98,
  image_url: 'https://example.com/burger.jpg',
  special_instructions: 'No onions',
}

export const mockTable = {
  id: 'table-1',
  table_number: '5',
  restaurant_id: 'restaurant-1',
  qr_code: 'qr-code-123',
  is_occupied: false,
  created_at: '2023-01-01T00:00:00Z',
  updated_at: '2023-01-01T00:00:00Z',
}

export const mockRestaurant = {
  id: 'restaurant-1',
  name: 'Test Restaurant',
  description: 'A great test restaurant',
  logo_url: 'https://example.com/logo.jpg',
  created_at: '2023-01-01T00:00:00Z',
  updated_at: '2023-01-01T00:00:00Z',
}

export const mockOrder = {
  id: 'order-1',
  table_id: 'table-1',
  items: [mockCartItem],
  total_amount: 25.98,
  status: 'pending' as const,
  customer_notes: 'Test notes',
  estimated_time: 15,
  created_at: '2023-01-01T00:00:00Z',
  updated_at: '2023-01-01T00:00:00Z',
  table: mockTable,
}