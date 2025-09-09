import { useEffect, useState } from 'react'
import { orderService } from '@/services'
import { Order, OrderStatus } from '@/types'
import toast from 'react-hot-toast'

/**
 * Hook to handle real-time order status updates
 */
export const useOrderUpdates = (orderId: string) => {
  const [orderStatus, setOrderStatus] = useState<OrderStatus>('pending')
  const [estimatedTime, setEstimatedTime] = useState<number | null>(null)

  useEffect(() => {
    if (!orderId) return

    const subscription = orderService.subscribeToOrderUpdates(orderId, (updatedOrder) => {
      const previousStatus = orderStatus
      const newStatus = updatedOrder.status

      setOrderStatus(newStatus)
      setEstimatedTime(updatedOrder.estimated_time || null)

      // Show notification based on status change
      if (previousStatus !== newStatus) {
        switch (newStatus) {
          case 'confirmed':
            toast.success('Your order has been confirmed!')
            break
          case 'preparing':
            toast.success('Your order is being prepared')
            break
          case 'ready':
            toast.success('🎉 Your order is ready for pickup!')
            // You could add sound notification here
            break
          case 'delivered':
            toast.success('Order delivered. Thank you!')
            break
          case 'cancelled':
            toast.error('Your order has been cancelled')
            break
        }
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [orderId, orderStatus])

  return {
    orderStatus,
    estimatedTime,
  }
}

/**
 * Hook to listen for new orders (Admin)
 */
export const useNewOrdersListener = (restaurantId: string, onNewOrder?: (order: Order) => void) => {
  useEffect(() => {
    if (!restaurantId) return

    const subscription = orderService.subscribeToNewOrders(restaurantId, (newOrder) => {
      // Show notification for new order
      toast.success(`New order from Table ${newOrder.table?.table_number}!`, {
        duration: 6000,
        icon: '🔔',
      })

      // Call callback if provided
      if (onNewOrder) {
        onNewOrder(newOrder)
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [restaurantId, onNewOrder])
}

/**
 * Hook to manage responsive design and mobile detection
 */
export const useResponsive = () => {
  const [isMobile, setIsMobile] = useState(false)
  const [isTablet, setIsTablet] = useState(false)
  const [windowSize, setWindowSize] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 0,
    height: typeof window !== 'undefined' ? window.innerHeight : 0,
  })

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth
      const height = window.innerHeight

      setWindowSize({ width, height })
      setIsMobile(width < 768)
      setIsTablet(width >= 768 && width < 1024)
    }

    // Set initial values
    handleResize()

    // Add event listener
    window.addEventListener('resize', handleResize)

    // Cleanup
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return {
    isMobile,
    isTablet,
    isDesktop: !isMobile && !isTablet,
    windowSize,
  }
}

/**
 * Hook to handle local storage operations safely
 */
export const useLocalStorage = <T>(key: string, initialValue: T) => {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      if (typeof window === 'undefined') {
        return initialValue
      }
      
      const item = window.localStorage.getItem(key)
      return item ? JSON.parse(item) : initialValue
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error)
      return initialValue
    }
  })

  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value
      setStoredValue(valueToStore)
      
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(valueToStore))
      }
    } catch (error) {
      console.warn(`Error setting localStorage key "${key}":`, error)
    }
  }

  const removeValue = () => {
    try {
      setStoredValue(initialValue)
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(key)
      }
    } catch (error) {
      console.warn(`Error removing localStorage key "${key}":`, error)
    }
  }

  return [storedValue, setValue, removeValue] as const
}

/**
 * Hook to debounce a value
 */
export const useDebounce = <T>(value: T, delay: number): T => {
  const [debouncedValue, setDebouncedValue] = useState<T>(value)

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    return () => {
      clearTimeout(handler)
    }
  }, [value, delay])

  return debouncedValue
}