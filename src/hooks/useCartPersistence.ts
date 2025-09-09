import { useEffect } from 'react'
import { useAppStore } from '@/stores/appStore'

/**
 * Hook to persist cart data to localStorage and handle cart recovery
 */
export const useCartPersistence = () => {
  const {
    cart,
    cartTotal,
    currentTable,
    sessionId,
    clearCart,
  } = useAppStore()

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    if (cart.length > 0 && sessionId) {
      const cartData = {
        cart,
        cartTotal,
        sessionId,
        tableId: currentTable?.id,
        timestamp: Date.now(),
      }
      
      try {
        localStorage.setItem('qr-order-cart', JSON.stringify(cartData))
      } catch (error) {
        console.warn('Failed to save cart to localStorage:', error)
      }
    }
  }, [cart, cartTotal, sessionId, currentTable?.id])

  // Clear cart from localStorage when cart is empty
  useEffect(() => {
    if (cart.length === 0) {
      try {
        localStorage.removeItem('qr-order-cart')
      } catch (error) {
        console.warn('Failed to remove cart from localStorage:', error)
      }
    }
  }, [cart.length])

  // Function to manually clear persisted cart
  const clearPersistedCart = () => {
    try {
      localStorage.removeItem('qr-order-cart')
      clearCart()
    } catch (error) {
      console.warn('Failed to clear persisted cart:', error)
    }
  }

  // Function to check if there's a persisted cart for a different session
  const hasPersistedCartConflict = (): boolean => {
    try {
      const saved = localStorage.getItem('qr-order-cart')
      if (!saved) return false

      const cartData = JSON.parse(saved)
      return cartData.sessionId !== sessionId && cartData.tableId !== currentTable?.id
    } catch {
      return false
    }
  }

  return {
    clearPersistedCart,
    hasPersistedCartConflict,
  }
}