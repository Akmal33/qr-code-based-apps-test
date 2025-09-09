import React from 'react'
import { ShoppingCartIcon } from '@heroicons/react/24/outline'
import { useAppStore } from '@/stores/appStore'
import { useResponsive } from '@/hooks/useRealtimeFeatures'

interface FloatingCartButtonProps {
  className?: string
}

const FloatingCartButton: React.FC<FloatingCartButtonProps> = ({ className = '' }) => {
  const { isMobile } = useResponsive()
  const {
    cart,
    cartTotal,
    toggleCart,
    isCartOpen,
  } = useAppStore()

  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0)

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price)
  }

  // Only show on mobile when cart has items and cart is not open
  if (!isMobile || itemCount === 0 || isCartOpen) {
    return null
  }

  return (
    <button
      onClick={toggleCart}
      className={`fixed bottom-6 right-6 z-40 bg-primary-600 hover:bg-primary-700 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200 flex items-center space-x-3 px-6 py-4 min-h-16 ${className}`}
      style={{ 
        paddingBottom: 'calc(1rem + env(safe-area-inset-bottom))' 
      }}
    >
      {/* Cart icon with badge */}
      <div className="relative">
        <ShoppingCartIcon className="h-6 w-6" />
        {itemCount > 0 && (
          <div className="absolute -top-2 -right-2 bg-accent-500 text-white text-xs font-bold rounded-full min-w-5 h-5 flex items-center justify-center px-1">
            {itemCount > 99 ? '99+' : itemCount}
          </div>
        )}
      </div>

      {/* Cart total */}
      <div className="flex flex-col items-start">
        <span className="text-sm font-medium">
          {itemCount} item{itemCount !== 1 ? 's' : ''}
        </span>
        <span className="text-lg font-bold">
          {formatPrice(cartTotal)}
        </span>
      </div>
    </button>
  )
}

export default FloatingCartButton