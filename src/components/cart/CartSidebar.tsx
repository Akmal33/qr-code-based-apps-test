import React, { useEffect } from 'react'
import { XMarkIcon } from '@heroicons/react/24/outline'
import { useAppStore } from '@/stores/appStore'
import { useCartPersistence, useResponsive } from '@/hooks'
import CartItem from './CartItem'
import CheckoutButton from './CheckoutButton'
import { EmptyState } from '@/components/common/ErrorStates'

interface CartSidebarProps {
  className?: string
}

const CartSidebar: React.FC<CartSidebarProps> = ({ className = '' }) => {
  const { isMobile } = useResponsive()
  const { hasPersistedCartConflict } = useCartPersistence()
  
  const {
    cart,
    cartTotal,
    isCartOpen,
    setCartOpen,
    updateCartItem,
    removeFromCart,
    clearCart,
  } = useAppStore()

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price)
  }

  const handleClose = () => {
    setCartOpen(false)
  }

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      handleClose()
    }
  }

  // Prevent body scroll when cart is open on mobile
  useEffect(() => {
    if (isMobile && isCartOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }

    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isMobile, isCartOpen])

  // Check for cart conflicts
  useEffect(() => {
    if (hasPersistedCartConflict()) {
      // Could show a modal asking if user wants to restore previous cart
      console.log('Cart conflict detected - previous cart from different session')
    }
  }, [])

  if (!isCartOpen) {
    return null
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black bg-opacity-50 z-50 transition-opacity duration-300 ${
          isMobile ? 'bg-opacity-75' : ''
        }`}
        onClick={handleBackdropClick}
      />
      
      {/* Sidebar */}
      <div
        className={`fixed top-0 right-0 h-full ${
          isMobile 
            ? 'w-full' 
            : 'w-full max-w-md'
        } bg-white z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${
          isCartOpen ? 'translate-x-0' : 'translate-x-full'
        } ${isMobile ? 'pb-safe' : ''} ${className}`}
      >
        {/* Header */}
        <div className={`flex items-center justify-between border-b border-neutral-200 ${
          isMobile ? 'p-4 pt-safe' : 'p-4'
        }`}>
          <h2 className="text-lg font-semibold text-neutral-900">
            Your Order ({cart.length})
          </h2>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-neutral-100 rounded-full transition-colors min-h-12 min-w-12 flex items-center justify-center"
          >
            <XMarkIcon className="h-6 w-6 text-neutral-600" />
          </button>
        </div>

        {/* Cart content */}
        <div className="flex-1 overflow-y-auto scrollbar-thin">
          {cart.length === 0 ? (
            <div className={isMobile ? 'p-6' : 'p-4'}>
              <EmptyState
                title="Your cart is empty"
                description="Add some delicious items from the menu to get started!"
                icon={<div className="text-6xl mb-4">🛒</div>}
                action={{
                  label: 'Continue Browsing',
                  onClick: handleClose,
                }}
              />
            </div>
          ) : (
            <div className={isMobile ? 'p-6 pb-4' : 'p-4'}>
              {/* Cart items */}
              <div className="space-y-4 mb-6">
                {cart.map((item) => (
                  <CartItem
                    key={`${item.id}-${item.special_instructions}`}
                    item={item}
                    onUpdateQuantity={updateCartItem}
                    onRemoveItem={removeFromCart}
                  />
                ))}
              </div>

              {/* Clear cart button */}
              <button
                onClick={clearCart}
                className={`w-full text-sm text-red-600 hover:text-red-700 font-medium border border-red-200 hover:border-red-300 rounded-lg transition-colors ${
                  isMobile ? 'py-3 min-h-12' : 'py-2'
                }`}
              >
                Clear Cart
              </button>
            </div>
          )}
        </div>

        {/* Footer with checkout */}
        {cart.length > 0 && (
          <div className={`border-t border-neutral-200 bg-white ${
            isMobile ? 'p-6 pb-safe' : 'p-4'
          }`}>
            {/* Total */}
            <div className="flex items-center justify-between mb-4">
              <span className={`font-semibold text-neutral-900 ${
                isMobile ? 'text-xl' : 'text-lg'
              }`}>
                Total
              </span>
              <span className={`font-bold text-primary-600 ${
                isMobile ? 'text-xl' : 'text-lg'
              }`}>
                {formatPrice(cartTotal)}
              </span>
            </div>
            
            {/* Checkout button */}
            <CheckoutButton />
          </div>
        )}
      </div>
    </>
  )
}

export default CartSidebar