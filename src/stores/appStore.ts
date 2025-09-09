import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'
import { 
  CartItem, 
  MenuItem, 
  Table, 
  Restaurant,
  QRSession 
} from '@/types'

interface AppState {
  // Session Management
  currentTable: Table | null
  currentRestaurant: Restaurant | null
  sessionId: string | null
  isValidSession: boolean
  
  // Cart Management
  cart: CartItem[]
  cartTotal: number
  isCartOpen: boolean
  
  // UI State
  isMobile: boolean
  currentCategory: string
  isLoading: boolean
  
  // Navigation State
  previousPath: string | null
  
  // Cart Actions
  addToCart: (item: MenuItem, quantity: number, instructions?: string) => void
  updateCartItem: (itemId: string, quantity: number) => void
  removeFromCart: (itemId: string) => void
  clearCart: () => void
  
  // Session Actions
  initializeSession: (session: QRSession) => void
  setCurrentTable: (table: Table) => void
  setCurrentRestaurant: (restaurant: Restaurant) => void
  clearSession: () => void
  
  // UI Actions
  toggleCart: () => void
  setCartOpen: (isOpen: boolean) => void
  setCurrentCategory: (category: string) => void
  setIsMobile: (isMobile: boolean) => void
  setIsLoading: (isLoading: boolean) => void
  setPreviousPath: (path: string) => void
}

// Helper function to calculate cart total
const calculateCartTotal = (cart: CartItem[]): number => {
  return cart.reduce((total, item) => total + (item.price * item.quantity), 0)
}

// Helper function to convert MenuItem to CartItem
const menuItemToCartItem = (
  item: MenuItem, 
  quantity: number, 
  instructions?: string
): CartItem => ({
  id: item.id,
  name: item.name,
  price: item.price,
  image_url: item.image_url,
  quantity,
  special_instructions: instructions,
  total: item.price * quantity,
})

export const useAppStore = create<AppState>()(
  devtools(
    persist(
      (set, get) => ({
        // Initial state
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
        
        // Cart Actions
        addToCart: (item, quantity, instructions) => {
          const state = get()
          const existingItemIndex = state.cart.findIndex(cartItem => 
            cartItem.id === item.id && 
            cartItem.special_instructions === instructions
          )
          
          let newCart: CartItem[]
          
          if (existingItemIndex !== -1) {
            // Update existing item quantity
            newCart = state.cart.map((cartItem, index) =>
              index === existingItemIndex
                ? { 
                    ...cartItem, 
                    quantity: cartItem.quantity + quantity,
                    total: (cartItem.quantity + quantity) * cartItem.price
                  }
                : cartItem
            )
          } else {
            // Add new item to cart
            const newCartItem = menuItemToCartItem(item, quantity, instructions)
            newCart = [...state.cart, newCartItem]
          }
          
          set({
            cart: newCart,
            cartTotal: calculateCartTotal(newCart),
          })
        },
        
        updateCartItem: (itemId, quantity) => {
          const state = get()
          
          if (quantity <= 0) {
            // Remove item if quantity is 0 or negative
            get().removeFromCart(itemId)
            return
          }
          
          const newCart = state.cart.map(item =>
            item.id === itemId
              ? { 
                  ...item, 
                  quantity,
                  total: quantity * item.price
                }
              : item
          )
          
          set({
            cart: newCart,
            cartTotal: calculateCartTotal(newCart),
          })
        },
        
        removeFromCart: (itemId) => {
          const state = get()
          const newCart = state.cart.filter(item => item.id !== itemId)
          
          set({
            cart: newCart,
            cartTotal: calculateCartTotal(newCart),
          })
        },
        
        clearCart: () => {
          set({
            cart: [],
            cartTotal: 0,
            isCartOpen: false,
          })
        },
        
        // Session Actions
        initializeSession: (session) => {
          set({
            sessionId: session.sessionId,
            isValidSession: session.isValid,
          })
        },
        
        setCurrentTable: (table) => {
          set({ currentTable: table })
        },
        
        setCurrentRestaurant: (restaurant) => {
          set({ currentRestaurant: restaurant })
        },
        
        clearSession: () => {
          set({
            currentTable: null,
            currentRestaurant: null,
            sessionId: null,
            isValidSession: false,
            cart: [],
            cartTotal: 0,
            isCartOpen: false,
          })
        },
        
        // UI Actions
        toggleCart: () => {
          set((state) => ({ isCartOpen: !state.isCartOpen }))
        },
        
        setCartOpen: (isOpen) => {
          set({ isCartOpen: isOpen })
        },
        
        setCurrentCategory: (category) => {
          set({ currentCategory: category })
        },
        
        setIsMobile: (isMobile) => {
          set({ isMobile })
        },
        
        setIsLoading: (isLoading) => {
          set({ isLoading })
        },
        
        setPreviousPath: (path) => {
          set({ previousPath: path })
        },
      }),
      {
        name: 'qr-order-app',
        partialize: (state) => ({
          // Only persist cart and session data
          cart: state.cart,
          cartTotal: state.cartTotal,
          currentTable: state.currentTable,
          currentRestaurant: state.currentRestaurant,
          sessionId: state.sessionId,
        }),
      }
    ),
    {
      name: 'QR Order App Store',
    }
  )
)

// Selectors for computed values
export const useCartItemCount = () => 
  useAppStore(state => state.cart.reduce((count, item) => count + item.quantity, 0))

export const useCartItems = () => useAppStore(state => state.cart)
export const useCartTotal = () => useAppStore(state => state.cartTotal)
export const useIsCartOpen = () => useAppStore(state => state.isCartOpen)
export const useCurrentTable = () => useAppStore(state => state.currentTable)
export const useCurrentRestaurant = () => useAppStore(state => state.currentRestaurant)
export const useCurrentCategory = () => useAppStore(state => state.currentCategory)
export const useIsValidSession = () => useAppStore(state => state.isValidSession)