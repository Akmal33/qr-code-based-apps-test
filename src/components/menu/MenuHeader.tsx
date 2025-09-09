import React from 'react'
import { Restaurant, Table } from '@/types'
import { ShoppingCartIcon } from '@heroicons/react/24/outline'
import { useAppStore, useCartItemCount } from '@/stores/appStore'
import { useResponsive } from '@/hooks/useRealtimeFeatures'

interface MenuHeaderProps {
  restaurant: Restaurant
  table: Table
  onCartClick?: () => void
  className?: string
}

const MenuHeader: React.FC<MenuHeaderProps> = ({
  restaurant,
  table,
  onCartClick,
  className = '',
}) => {
  const cartItemCount = useCartItemCount()
  const { toggleCart } = useAppStore()
  const { isMobile } = useResponsive()

  const handleCartClick = () => {
    if (onCartClick) {
      onCartClick()
    } else {
      toggleCart()
    }
  }

  return (
    <div className={`bg-white shadow-soft ${className}`}>
      <div className={`container mx-auto px-4 ${isMobile ? 'py-4 pt-safe' : 'py-6'}`}>
        <div className="flex items-center justify-between">
          {/* Restaurant info */}
          <div className="flex items-center space-x-3 flex-1 min-w-0">
            {restaurant.logo_url && (
              <img
                src={restaurant.logo_url}
                alt={`${restaurant.name} logo`}
                className={`rounded-full object-cover flex-shrink-0 ${
                  isMobile ? 'h-10 w-10' : 'h-12 w-12'
                }`}
              />
            )}
            <div className="min-w-0 flex-1">
              <h1 className={`font-bold text-neutral-900 truncate ${
                isMobile ? 'text-lg' : 'text-2xl'
              }`}>
                {restaurant.name}
              </h1>
              {restaurant.description && !isMobile && (
                <p className="text-neutral-600 text-sm truncate">
                  {restaurant.description}
                </p>
              )}
            </div>
          </div>

          {/* Table info and cart - Desktop */}
          {!isMobile && (
            <div className="flex items-center space-x-4 flex-shrink-0">
              {/* Table info */}
              <div className="text-right">
                <div className="text-sm text-neutral-500">Table</div>
                <div className="font-semibold text-neutral-900">
                  {table.table_number}
                </div>
              </div>

              {/* Cart button */}
              <button
                onClick={handleCartClick}
                className="btn-primary relative p-3"
              >
                <ShoppingCartIcon className="h-6 w-6" />
                {cartItemCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-accent-500 text-white text-xs rounded-full h-6 w-6 flex items-center justify-center font-medium">
                    {cartItemCount > 99 ? '99+' : cartItemCount}
                  </span>
                )}
              </button>
            </div>
          )}

          {/* Cart button - Mobile (smaller) */}
          {isMobile && (
            <button
              onClick={handleCartClick}
              className="btn-primary relative p-2 flex-shrink-0"
            >
              <ShoppingCartIcon className="h-5 w-5" />
              {cartItemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-accent-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium min-w-5">
                  {cartItemCount > 99 ? '99+' : cartItemCount}
                </span>
              )}
            </button>
          )}
        </div>

        {/* Mobile table info and restaurant description */}
        {isMobile && (
          <div className="mt-3 flex flex-col space-y-2">
            {restaurant.description && (
              <p className="text-neutral-600 text-sm">
                {restaurant.description}
              </p>
            )}
            <div className="bg-neutral-100 rounded-lg px-3 py-2 inline-flex items-center self-start">
              <span className="text-sm text-neutral-600">Table: </span>
              <span className="font-semibold text-neutral-900 ml-1">
                {table.table_number}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default MenuHeader