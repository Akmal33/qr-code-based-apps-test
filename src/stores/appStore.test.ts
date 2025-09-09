import { describe, it, expect, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useAppStore } from '@/stores/appStore'
import { mockMenuItem, mockTable, mockRestaurant } from '@/test/utils'

describe('App Store', () => {
  beforeEach(() => {
    // Reset store state before each test
    useAppStore.setState({
      currentTable: null,
      currentRestaurant: null,
      sessionId: null,
      isValidSession: false,
      cart: [],
      cartTotal: 0,
      isCartOpen: false,
      isMobile: false,
      currentCategory: 'all',
      isLoading: false,
      previousPath: null,
    })
  })

  describe('Cart Management', () => {
    it('adds item to cart correctly', () => {
      const { result } = renderHook(() => useAppStore())

      act(() => {
        result.current.addToCart(mockMenuItem, 2, 'No onions')
      })

      expect(result.current.cart).toHaveLength(1)
      expect(result.current.cart[0]).toEqual({
        id: mockMenuItem.id,
        name: mockMenuItem.name,
        price: mockMenuItem.price,
        image_url: mockMenuItem.image_url,
        quantity: 2,
        special_instructions: 'No onions',
        total: mockMenuItem.price * 2,
      })
      expect(result.current.cartTotal).toBe(mockMenuItem.price * 2)
    })

    it('updates existing item quantity when same item is added', () => {
      const { result } = renderHook(() => useAppStore())

      act(() => {
        result.current.addToCart(mockMenuItem, 1)
        result.current.addToCart(mockMenuItem, 2)
      })

      expect(result.current.cart).toHaveLength(1)
      expect(result.current.cart[0].quantity).toBe(3)
      expect(result.current.cartTotal).toBe(mockMenuItem.price * 3)
    })

    it('treats items with different instructions as separate items', () => {
      const { result } = renderHook(() => useAppStore())

      act(() => {
        result.current.addToCart(mockMenuItem, 1, 'No onions')
        result.current.addToCart(mockMenuItem, 1, 'Extra cheese')
      })

      expect(result.current.cart).toHaveLength(2)
    })

    it('updates cart item quantity', () => {
      const { result } = renderHook(() => useAppStore())

      act(() => {
        result.current.addToCart(mockMenuItem, 2)
      })

      const itemId = result.current.cart[0].id

      act(() => {
        result.current.updateCartItem(itemId, 5)
      })

      expect(result.current.cart[0].quantity).toBe(5)
      expect(result.current.cartTotal).toBe(mockMenuItem.price * 5)
    })

    it('removes item when quantity is set to 0', () => {
      const { result } = renderHook(() => useAppStore())

      act(() => {
        result.current.addToCart(mockMenuItem, 2)
      })

      const itemId = result.current.cart[0].id

      act(() => {
        result.current.updateCartItem(itemId, 0)
      })

      expect(result.current.cart).toHaveLength(0)
      expect(result.current.cartTotal).toBe(0)
    })

    it('removes item from cart', () => {
      const { result } = renderHook(() => useAppStore())

      act(() => {
        result.current.addToCart(mockMenuItem, 2)
      })

      const itemId = result.current.cart[0].id

      act(() => {
        result.current.removeFromCart(itemId)
      })

      expect(result.current.cart).toHaveLength(0)
      expect(result.current.cartTotal).toBe(0)
    })

    it('clears entire cart', () => {
      const { result } = renderHook(() => useAppStore())

      act(() => {
        result.current.addToCart(mockMenuItem, 2)
        result.current.clearCart()
      })

      expect(result.current.cart).toHaveLength(0)
      expect(result.current.cartTotal).toBe(0)
      expect(result.current.isCartOpen).toBe(false)
    })
  })

  describe('Session Management', () => {
    it('initializes session correctly', () => {
      const { result } = renderHook(() => useAppStore())

      act(() => {
        result.current.initializeSession({
          sessionId: 'test-session',
          isValid: true,
        })
      })

      expect(result.current.sessionId).toBe('test-session')
      expect(result.current.isValidSession).toBe(true)
    })

    it('sets current table and restaurant', () => {
      const { result } = renderHook(() => useAppStore())

      act(() => {
        result.current.setCurrentTable(mockTable)
        result.current.setCurrentRestaurant(mockRestaurant)
      })

      expect(result.current.currentTable).toEqual(mockTable)
      expect(result.current.currentRestaurant).toEqual(mockRestaurant)
    })

    it('clears session and cart', () => {
      const { result } = renderHook(() => useAppStore())

      act(() => {
        result.current.addToCart(mockMenuItem, 1)
        result.current.setCurrentTable(mockTable)
        result.current.clearSession()
      })

      expect(result.current.currentTable).toBeNull()
      expect(result.current.currentRestaurant).toBeNull()
      expect(result.current.sessionId).toBeNull()
      expect(result.current.isValidSession).toBe(false)
      expect(result.current.cart).toHaveLength(0)
      expect(result.current.cartTotal).toBe(0)
    })
  })

  describe('UI State', () => {
    it('toggles cart open state', () => {
      const { result } = renderHook(() => useAppStore())

      expect(result.current.isCartOpen).toBe(false)

      act(() => {
        result.current.toggleCart()
      })

      expect(result.current.isCartOpen).toBe(true)

      act(() => {
        result.current.toggleCart()
      })

      expect(result.current.isCartOpen).toBe(false)
    })

    it('sets cart open state directly', () => {
      const { result } = renderHook(() => useAppStore())

      act(() => {
        result.current.setCartOpen(true)
      })

      expect(result.current.isCartOpen).toBe(true)
    })

    it('sets current category', () => {
      const { result } = renderHook(() => useAppStore())

      act(() => {
        result.current.setCurrentCategory('burgers')
      })

      expect(result.current.currentCategory).toBe('burgers')
    })

    it('sets mobile state', () => {
      const { result } = renderHook(() => useAppStore())

      act(() => {
        result.current.setIsMobile(true)
      })

      expect(result.current.isMobile).toBe(true)
    })
  })
})