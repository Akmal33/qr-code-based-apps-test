import { supabase } from '@/lib/supabase'
import { Order, CreateOrderData, UpdateOrderData, OrderStatus } from '@/types'

export const orderService = {
  /**
   * Create a new order
   */
  async createOrder(orderData: CreateOrderData): Promise<Order> {
    const { data, error } = await supabase
      .from('orders')
      .insert({
        table_id: orderData.tableId,
        items: orderData.items,
        total_amount: orderData.totalAmount,
        status: 'pending' as OrderStatus,
        customer_notes: orderData.notes || null,
      })
      .select(`
        *,
        tables (
          id,
          table_number,
          restaurant_id,
          restaurants (
            id,
            name
          )
        )
      `)
      .single()
    
    if (error) {
      console.error('Error creating order:', error)
      throw new Error(`Failed to create order: ${error.message}`)
    }
    
    // Send real-time notification to restaurant
    try {
      await supabase
        .from('order_notifications')
        .insert({
          order_id: data.id,
          type: 'new_order',
          restaurant_id: orderData.restaurantId,
          created_at: new Date().toISOString(),
        })
    } catch (notificationError) {
      console.warn('Failed to send order notification:', notificationError)
      // Don't throw error for notification failure
    }
    
    return data
  },

  /**
   * Get order by ID
   */
  async getOrder(orderId: string): Promise<Order | null> {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        tables (
          id,
          table_number,
          restaurant_id,
          restaurants (
            id,
            name,
            logo_url
          )
        )
      `)
      .eq('id', orderId)
      .single()
    
    if (error) {
      if (error.code === 'PGRST116') {
        return null // Order not found
      }
      console.error('Error fetching order:', error)
      throw new Error(`Failed to fetch order: ${error.message}`)
    }
    
    return data
  },

  /**
   * Get orders for a table (customer view)
   */
  async getOrdersForTable(tableId: string): Promise<Order[]> {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        tables (
          id,
          table_number,
          restaurant_id,
          restaurants (
            id,
            name,
            logo_url
          )
        )
      `)
      .eq('table_id', tableId)
      .order('created_at', { ascending: false })
    
    if (error) {
      console.error('Error fetching orders for table:', error)
      throw new Error(`Failed to fetch orders for table: ${error.message}`)
    }
    
    return data || []
  },

  /**
   * Get orders for a restaurant (admin view)
   */
  async getOrdersForRestaurant(restaurantId: string, status?: OrderStatus): Promise<Order[]> {
    let query = supabase
      .from('orders')
      .select(`
        *,
        tables (
          id,
          table_number,
          restaurant_id
        )
      `)
      .eq('tables.restaurant_id', restaurantId)
      .order('created_at', { ascending: false })
    
    if (status) {
      query = query.eq('status', status)
    }
    
    const { data, error } = await query
    
    if (error) {
      console.error('Error fetching orders for restaurant:', error)
      throw new Error(`Failed to fetch orders for restaurant: ${error.message}`)
    }
    
    return data || []
  },

  /**
   * Update order status
   */
  async updateOrderStatus(orderId: string, status: OrderStatus, estimatedTime?: number): Promise<Order> {
    const updateData: any = {
      status,
      updated_at: new Date().toISOString()
    }
    
    if (estimatedTime !== undefined) {
      updateData.estimated_time = estimatedTime
    }
    
    const { data, error } = await supabase
      .from('orders')
      .update(updateData)
      .eq('id', orderId)
      .select(`
        *,
        tables (
          id,
          table_number,
          restaurant_id,
          restaurants (
            id,
            name
          )
        )
      `)
      .single()
    
    if (error) {
      console.error('Error updating order status:', error)
      throw new Error(`Failed to update order status: ${error.message}`)
    }
    
    return data
  },

  /**
   * Update order details
   */
  async updateOrder(orderId: string, updates: UpdateOrderData): Promise<Order> {
    const { data, error } = await supabase
      .from('orders')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', orderId)
      .select(`
        *,
        tables (
          id,
          table_number,
          restaurant_id,
          restaurants (
            id,
            name
          )
        )
      `)
      .single()
    
    if (error) {
      console.error('Error updating order:', error)
      throw new Error(`Failed to update order: ${error.message}`)
    }
    
    return data
  },

  /**
   * Cancel an order
   */
  async cancelOrder(orderId: string): Promise<Order> {
    return this.updateOrderStatus(orderId, 'cancelled')
  },

  /**
   * Get order statistics for a restaurant
   */
  async getOrderStatistics(restaurantId: string, startDate?: string, endDate?: string) {
    let query = supabase
      .from('orders')
      .select(`
        id,
        total_amount,
        status,
        created_at,
        tables!inner (
          restaurant_id
        )
      `)
      .eq('tables.restaurant_id', restaurantId)
    
    if (startDate) {
      query = query.gte('created_at', startDate)
    }
    
    if (endDate) {
      query = query.lte('created_at', endDate)
    }
    
    const { data, error } = await query
    
    if (error) {
      console.error('Error fetching order statistics:', error)
      throw new Error(`Failed to fetch order statistics: ${error.message}`)
    }
    
    // Calculate statistics
    const orders = data || []
    const totalOrders = orders.length
    const totalRevenue = orders.reduce((sum, order) => sum + order.total_amount, 0)
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0
    
    const statusCounts = orders.reduce((counts, order) => {
      counts[order.status] = (counts[order.status] || 0) + 1
      return counts
    }, {} as Record<OrderStatus, number>)
    
    return {
      totalOrders,
      totalRevenue,
      averageOrderValue,
      statusCounts,
    }
  },

  /**
   * Subscribe to order updates
   */
  subscribeToOrderUpdates(orderId: string, callback: (order: Order) => void) {
    return supabase
      .channel(`order-${orderId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'orders',
          filter: `id=eq.${orderId}`,
        },
        (payload) => {
          callback(payload.new as Order)
        }
      )
      .subscribe()
  },

  /**
   * Subscribe to new orders for a restaurant
   */
  subscribeToNewOrders(restaurantId: string, callback: (order: Order) => void) {
    return supabase
      .channel(`restaurant-orders-${restaurantId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'orders',
        },
        async (payload) => {
          // Fetch the complete order with table info
          const order = await this.getOrder(payload.new.id)
          if (order && order.table?.restaurant_id === restaurantId) {
            callback(order)
          }
        }
      )
      .subscribe()
  },
}