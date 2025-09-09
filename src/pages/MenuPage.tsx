import React, { useState } from 'react'
import { useParams, useLoaderData } from 'react-router-dom'
import { useQRSession, useMenuItems, useCategories, useMenuSearch } from '@/hooks'
import { useAppStore } from '@/stores/appStore'
import { MenuItem } from '@/types'
import toast from 'react-hot-toast'

// Components
import MenuHeader from '@/components/menu/MenuHeader'
import CategoryTabs from '@/components/menu/CategoryTabs'
import MenuGrid from '@/components/menu/MenuGrid'
import MenuSearch from '@/components/menu/MenuSearch'
import CartSidebar from '@/components/cart/CartSidebar'
import FloatingCartButton from '@/components/cart/FloatingCartButton'
import { LoadingState, ErrorMessage, OfflineNotice } from '@/components/common/ErrorStates'

interface LoaderData {
  table: any
}

const MenuPage: React.FC = () => {
  const { tableId } = useParams<{ tableId: string }>()
  const { table } = useLoaderData() as LoaderData
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  
  const {
    isValidSession,
    isLoading: sessionLoading,
    tableInfo,
    restaurantInfo,
    sessionError,
  } = useQRSession(tableId)
  
  const {
    addToCart,
    currentCategory,
    setCurrentCategory,
    isCartOpen,
  } = useAppStore()

  // Use the selected category from component state or store
  const activeCategory = selectedCategory || currentCategory

  // Fetch menu data
  const {
    data: menuItems = [],
    isLoading: menuLoading,
    error: menuError,
    refetch: refetchMenu,
  } = useMenuItems(restaurantInfo?.id || '', isValidSession)

  const {
    data: categories = [],
    isLoading: categoriesLoading,
    error: categoriesError,
  } = useCategories(restaurantInfo?.id || '', isValidSession)

  // Search functionality
  const {
    data: searchResults = [],
    isLoading: searchLoading,
  } = useMenuSearch(
    restaurantInfo?.id || '',
    searchQuery,
    isValidSession && searchQuery.length >= 2
  )

  // Filter menu items based on category and search
  const filteredItems = React.useMemo(() => {
    let items = menuItems

    // If searching, use search results
    if (searchQuery.length >= 2) {
      items = searchResults
    } else if (activeCategory && activeCategory !== 'all') {
      // Filter by category
      items = menuItems.filter(item => item.category_id === activeCategory)
    }

    return items
  }, [menuItems, searchResults, activeCategory, searchQuery])

  const handleCategoryChange = (categoryId: string) => {
    setSelectedCategory(categoryId)
    setCurrentCategory(categoryId)
    setSearchQuery('') // Clear search when changing categories
  }

  const handleSearch = (query: string) => {
    setSearchQuery(query)
    if (query.length >= 2) {
      setSelectedCategory('all') // Reset category when searching
    }
  }

  const handleAddToCart = (item: MenuItem, quantity: number, instructions?: string) => {
    addToCart(item, quantity, instructions)
  }

  // Loading states
  if (sessionLoading) {
    return <LoadingState message="Validating QR code..." className="min-h-screen" />
  }

  // Error states
  if (sessionError || !isValidSession) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
        <ErrorMessage
          title="Invalid QR Code"
          message={sessionError || 'This QR code is not valid or has expired.'}
          onRetry={() => window.location.reload()}
        />
      </div>
    )
  }

  if (menuError || categoriesError) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
        <ErrorMessage
          title="Failed to Load Menu"
          message="Unable to load the menu. Please try again."
          onRetry={refetchMenu}
        />
      </div>
    )
  }

  if (!tableInfo || !restaurantInfo) {
    return <LoadingState message="Loading restaurant information..." className="min-h-screen" />
  }

  const isLoading = menuLoading || categoriesLoading || searchLoading

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Offline notice */}
      <OfflineNotice className="mx-4 mt-4" />
      
      {/* Header */}
      <MenuHeader
        restaurant={restaurantInfo}
        table={tableInfo}
      />

      {/* Search */}
      <div className="container mx-auto px-4 py-4">
        <MenuSearch
          onSearch={handleSearch}
          placeholder="Search for dishes, ingredients..."
        />
      </div>

      {/* Category tabs */}
      {!searchQuery && (
        <CategoryTabs
          categories={categories}
          activeCategory={activeCategory}
          onCategoryChange={handleCategoryChange}
        />
      )}

      {/* Search results header */}
      {searchQuery && (
        <div className="container mx-auto px-4 py-4 border-b border-neutral-200">
          <h2 className="text-lg font-semibold text-neutral-900">
            Search results for "{searchQuery}"
          </h2>
          <p className="text-sm text-neutral-600">
            {filteredItems.length} item{filteredItems.length !== 1 ? 's' : ''} found
          </p>
        </div>
      )}

      {/* Menu grid */}
      <div className="container mx-auto pb-20">
        <MenuGrid
          items={filteredItems}
          isLoading={isLoading}
          onAddToCart={handleAddToCart}
        />
      </div>

      {/* Cart sidebar */}
      <CartSidebar />
      
      {/* Floating cart button for mobile */}
      <FloatingCartButton />
    </div>
  )
}

export default MenuPage