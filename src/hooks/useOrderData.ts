import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { orderService } from '@/services'
import { Order, CreateOrderData, UpdateOrderData, OrderStatus } from '@/types'
import { useAppStore } from '@/stores/appStore'
import toast from 'react-hot-toast'

/**
 * Hook to create a new order
 */
export const useCreateOrder = () => {
  const queryClient = useQueryClient()
  const { clearCart } = useAppStore()

  return useMutation({
    mutationFn: (orderData: CreateOrderData) => orderService.createOrder(orderData),
    onSuccess: (newOrder) => {
      // Clear cart after successful order
      clearCart()
      
      // Update cache
      queryClient.setQueryData(['order', newOrder.id], newOrder)
      
      // Invalidate orders lists
      queryClient.invalidateQueries(['orders'])
      
      toast.success('Order placed successfully!')
    },
    onError: (error: any) => {
      console.error('Failed to create order:', error)
      toast.error('Failed to place order. Please try again.')
    },
  })
}

/**
 * Hook to get an order by ID
 */
export const useOrder = (orderId: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['order', orderId],
    queryFn: () => orderService.getOrder(orderId),
    enabled: enabled && !!orderId,
    staleTime: 30 * 1000, // 30 seconds
    cacheTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: 30 * 1000, // Refetch every 30 seconds for real-time updates
    onError: (error: any) => {
      console.error('Failed to fetch order:', error)
      toast.error('Failed to load order details')
    },
  })
}

/**
 * Hook to get orders for a table
 */
export const useOrdersForTable = (tableId: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['orders', 'table', tableId],
    queryFn: () => orderService.getOrdersForTable(tableId),
    enabled: enabled && !!tableId,
    staleTime: 60 * 1000, // 1 minute
    cacheTime: 5 * 60 * 1000, // 5 minutes
    onError: (error: any) => {
      console.error('Failed to fetch orders for table:', error)
      toast.error('Failed to load order history')
    },
  })
}

/**
 * Hook to get orders for a restaurant (Admin)
 */
export const useOrdersForRestaurant = (
  restaurantId: string, 
  status?: OrderStatus,
  enabled: boolean = true
) => {
  return useQuery({
    queryKey: ['orders', 'restaurant', restaurantId, status],
    queryFn: () => orderService.getOrdersForRestaurant(restaurantId, status),
    enabled: enabled && !!restaurantId,
    staleTime: 30 * 1000, // 30 seconds
    cacheTime: 2 * 60 * 1000, // 2 minutes
    refetchInterval: 30 * 1000, // Refetch every 30 seconds
    onError: (error: any) => {
      console.error('Failed to fetch orders for restaurant:', error)
      toast.error('Failed to load orders')
    },
  })
}

/**
 * Hook to update order status (Admin)
 */
export const useUpdateOrderStatus = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ 
      orderId, 
      status, 
      estimatedTime 
    }: { 
      orderId: string; 
      status: OrderStatus; 
      estimatedTime?: number 
    }) => orderService.updateOrderStatus(orderId, status, estimatedTime),
    onSuccess: (updatedOrder) => {
      // Update specific order cache
      queryClient.setQueryData(['order', updatedOrder.id], updatedOrder)
      
      // Invalidate orders lists
      queryClient.invalidateQueries(['orders'])
      
      // Show appropriate success message based on status
      const statusMessages = {
        confirmed: 'Order confirmed!',
        preparing: 'Order is now being prepared',
        ready: 'Order is ready for pickup!',
        delivered: 'Order marked as delivered',
        cancelled: 'Order cancelled',
      }
      
      toast.success(statusMessages[updatedOrder.status] || 'Order updated successfully!')
    },
    onError: (error: any) => {
      console.error('Failed to update order status:', error)
      toast.error('Failed to update order status')
    },
  })
}

/**
 * Hook to update order details (Admin)
 */
export const useUpdateOrder = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ orderId, updates }: { orderId: string; updates: UpdateOrderData }) =>
      orderService.updateOrder(orderId, updates),
    onSuccess: (updatedOrder) => {
      queryClient.setQueryData(['order', updatedOrder.id], updatedOrder)
      queryClient.invalidateQueries(['orders'])
      toast.success('Order updated successfully!')
    },
    onError: (error: any) => {
      console.error('Failed to update order:', error)
      toast.error('Failed to update order')
    },
  })
}

/**
 * Hook to cancel an order
 */
export const useCancelOrder = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (orderId: string) => orderService.cancelOrder(orderId),
    onSuccess: (cancelledOrder) => {
      queryClient.setQueryData(['order', cancelledOrder.id], cancelledOrder)
      queryClient.invalidateQueries(['orders'])
      toast.success('Order cancelled successfully')
    },
    onError: (error: any) => {
      console.error('Failed to cancel order:', error)
      toast.error('Failed to cancel order')
    },
  })
}

/**
 * Hook to get order statistics (Admin)
 */
export const useOrderStatistics = (
  restaurantId: string, 
  startDate?: string, 
  endDate?: string,
  enabled: boolean = true
) => {
  return useQuery({
    queryKey: ['orders', 'statistics', restaurantId, startDate, endDate],
    queryFn: () => orderService.getOrderStatistics(restaurantId, startDate, endDate),
    enabled: enabled && !!restaurantId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
    onError: (error: any) => {
      console.error('Failed to fetch order statistics:', error)
      toast.error('Failed to load order statistics')
    },
  })
}