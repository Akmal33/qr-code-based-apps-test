import React from 'react'
import { MenuItem } from '@/types'
import MenuItemCard from './MenuItemCard'
import { LoadingState, EmptyState } from '@/components/common/ErrorStates'

interface MenuGridProps {
  items: MenuItem[]
  isLoading?: boolean
  onAddToCart: (item: MenuItem, quantity: number, instructions?: string) => void
  className?: string
}

const MenuGrid: React.FC<MenuGridProps> = ({
  items,
  isLoading = false,
  onAddToCart,
  className = '',
}) => {
  if (isLoading) {
    return (
      <div className={`py-8 ${className}`}>
        <LoadingState message="Loading menu items..." />
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className={`py-8 ${className}`}>
        <EmptyState
          title="No menu items found"
          description="There are no items available in this category."
          icon={<div className="text-6xl mb-4">🍽️</div>}
        />
      </div>
    )
  }

  return (
    <div className={`menu-grid ${className}`}>
      {items.map((item) => (
        <MenuItemCard
          key={item.id}
          item={item}
          onAddToCart={onAddToCart}
          isOutOfStock={!item.is_available}
        />
      ))}
    </div>
  )
}

export default MenuGrid