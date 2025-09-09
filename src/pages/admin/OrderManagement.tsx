import React, { useState } from 'react'
import { useOrdersForRestaurant, useUpdateOrderStatus, useNewOrdersListener } from '@/hooks'
import { OrderStatus, Order } from '@/types'
import { LoadingState, ErrorMessage } from '@/components/common/ErrorStates'
import { CheckCircleIcon, ClockIcon, FireIcon, BellIcon, XMarkIcon } from '@heroicons/react/24/outline'

// Mock restaurant ID - in real app this would come from authentication
const RESTAURANT_ID = 'restaurant-1'

const OrderManagement: React.FC = () => {
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus | 'all'>('all')
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  
  const {
    data: orders = [],
    isLoading,
    error,
    refetch,
  } = useOrdersForRestaurant(
    RESTAURANT_ID,
    selectedStatus === 'all' ? undefined : selectedStatus
  )
  
  const updateOrderStatusMutation = useUpdateOrderStatus()
  
  // Listen for new orders
  useNewOrdersListener(RESTAURANT_ID, (newOrder) => {
    refetch() // Refresh the orders list when a new order comes in
  })
  
  const handleStatusUpdate = async (orderId: string, newStatus: OrderStatus, estimatedTime?: number) => {
    try {
      await updateOrderStatusMutation.mutateAsync({
        orderId,
        status: newStatus,
        estimatedTime,
      })
      refetch()
    } catch (error) {
      console.error('Failed to update order status:', error)
    }
  }
  
  const getStatusIcon = (status: OrderStatus) => {
    switch (status) {
      case 'pending':
        return <ClockIcon className="h-5 w-5" />
      case 'confirmed':
        return <CheckCircleIcon className="h-5 w-5" />
      case 'preparing':
        return <FireIcon className="h-5 w-5" />
      case 'ready':
        return <BellIcon className="h-5 w-5" />
      case 'delivered':
        return <CheckCircleIcon className="h-5 w-5" />
      default:
        return <ClockIcon className="h-5 w-5" />
    }
  }
  
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price)
  }
  
  const formatDate = (dateString: string) => {
    return new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      month: 'short',
      day: 'numeric',
    }).format(new Date(dateString))
  }
  
  const statusOptions: { value: OrderStatus | 'all'; label: string; color: string }[] = [
    { value: 'all', label: 'All Orders', color: 'text-neutral-600' },
    { value: 'pending', label: 'Pending', color: 'text-warning-600' },
    { value: 'confirmed', label: 'Confirmed', color: 'text-primary-600' },
    { value: 'preparing', label: 'Preparing', color: 'text-accent-600' },
    { value: 'ready', label: 'Ready', color: 'text-success-600' },
    { value: 'delivered', label: 'Delivered', color: 'text-neutral-600' },
  ]
  
  if (isLoading) {
    return <LoadingState message="Loading orders..." />
  }
  
  if (error) {
    return (
      <ErrorMessage
        title="Failed to Load Orders"
        message="Unable to load orders. Please try again."
        onRetry={refetch}
      />
    )
  }
  
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-neutral-900">Order Management</h2>
        <div className="text-sm text-neutral-600">
          {orders.length} order{orders.length !== 1 ? 's' : ''}
        </div>
      </div>
      
      {/* Status filter tabs */}
      <div className="flex space-x-1 mb-6 bg-neutral-100 rounded-lg p-1">
        {statusOptions.map((option) => (
          <button
            key={option.value}
            onClick={() => setSelectedStatus(option.value)}
            className={`flex-1 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
              selectedStatus === option.value
                ? 'bg-white text-primary-600 shadow-sm'
                : 'text-neutral-600 hover:text-neutral-800'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
      
      {/* Orders grid */}
      {orders.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📋</div>
          <h3 className="text-lg font-semibold text-neutral-900 mb-2">
            No orders found
          </h3>
          <p className="text-neutral-600">
            {selectedStatus === 'all' 
              ? 'No orders have been placed yet.'
              : `No ${selectedStatus} orders found.`}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-lg shadow-soft border hover:shadow-medium transition-shadow cursor-pointer"
              onClick={() => setSelectedOrder(order)}
            >
              {/* Order header */}
              <div className="p-4 border-b border-neutral-200">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <div className="font-semibold text-neutral-900">
                      Table {order.table?.table_number}
                    </div>
                    <div className="text-sm text-neutral-500">
                      #{order.id.slice(-8).toUpperCase()}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-primary-600">
                      {formatPrice(order.total_amount)}
                    </div>
                    <div className="text-xs text-neutral-500">
                      {formatDate(order.created_at)}
                    </div>
                  </div>
                </div>
                
                {/* Status badge */}
                <div className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium status-${order.status}`}>
                  {getStatusIcon(order.status)}
                  <span className="capitalize">{order.status}</span>
                </div>
              </div>
              
              {/* Order items */}
              <div className="p-4">
                <div className="space-y-2 mb-4">
                  {order.items.slice(0, 3).map((item, index) => (
                    <div key={index} className="flex justify-between text-sm">
                      <span className="text-neutral-700">
                        {item.quantity}x {item.name}
                      </span>
                      <span className="text-neutral-500">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                  {order.items.length > 3 && (
                    <div className="text-xs text-neutral-500">
                      +{order.items.length - 3} more item{order.items.length - 3 !== 1 ? 's' : ''}
                    </div>
                  )}
                </div>
                
                {/* Quick actions */}
                <div className="flex space-x-2">
                  {order.status === 'pending' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleStatusUpdate(order.id, 'confirmed', 15)
                      }}
                      className="flex-1 btn-primary text-xs py-2"
                      disabled={updateOrderStatusMutation.isLoading}
                    >
                      Confirm
                    </button>
                  )}
                  {order.status === 'confirmed' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleStatusUpdate(order.id, 'preparing')
                      }}
                      className="flex-1 btn-accent text-xs py-2"
                      disabled={updateOrderStatusMutation.isLoading}
                    >
                      Start Preparing
                    </button>
                  )}
                  {order.status === 'preparing' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleStatusUpdate(order.id, 'ready')
                      }}
                      className="flex-1 bg-success-600 hover:bg-success-700 text-white text-xs py-2 px-4 rounded-lg"
                      disabled={updateOrderStatusMutation.isLoading}
                    >
                      Mark Ready
                    </button>
                  )}
                  {order.status === 'ready' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleStatusUpdate(order.id, 'delivered')
                      }}
                      className="flex-1 btn-secondary text-xs py-2"
                      disabled={updateOrderStatusMutation.isLoading}
                    >
                      Mark Delivered
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      
      {/* Order detail modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal header */}
            <div className="sticky top-0 bg-white border-b border-neutral-200 p-6">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold text-neutral-900">
                  Order Details - Table {selectedOrder.table?.table_number}
                </h3>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="text-neutral-500 hover:text-neutral-700"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>
            </div>
            
            {/* Modal content */}
            <div className="p-6">
              {/* Order info */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <div className="text-sm text-neutral-500">Order ID</div>
                  <div className="font-medium">#{selectedOrder.id.slice(-8).toUpperCase()}</div>
                </div>
                <div>
                  <div className="text-sm text-neutral-500">Created</div>
                  <div className="font-medium">{formatDate(selectedOrder.created_at)}</div>
                </div>
                <div>
                  <div className="text-sm text-neutral-500">Status</div>
                  <div className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium status-${selectedOrder.status}`}>
                    {getStatusIcon(selectedOrder.status)}
                    <span className="capitalize">{selectedOrder.status}</span>
                  </div>
                </div>
                <div>
                  <div className="text-sm text-neutral-500">Total</div>
                  <div className="font-bold text-lg">{formatPrice(selectedOrder.total_amount)}</div>
                </div>
              </div>
              
              {/* Customer notes */}
              {selectedOrder.customer_notes && (
                <div className="mb-6">
                  <div className="text-sm text-neutral-500 mb-2">Customer Notes</div>
                  <div className="bg-neutral-50 p-3 rounded-lg text-sm">
                    {selectedOrder.customer_notes}
                  </div>
                </div>
              )}
              
              {/* Order items */}
              <div className="mb-6">
                <div className="text-sm text-neutral-500 mb-3">Items Ordered</div>
                <div className="space-y-3">
                  {selectedOrder.items.map((item, index) => (
                    <div key={index} className="flex justify-between items-center py-2 border-b border-neutral-100 last:border-0">
                      <div>
                        <div className="font-medium">{item.name}</div>
                        {item.special_instructions && (
                          <div className="text-xs text-neutral-500 italic">
                            Note: {item.special_instructions}
                          </div>
                        )}
                      </div>
                      <div className="text-right">
                        <div className="font-medium">
                          {item.quantity}x {formatPrice(item.price)}
                        </div>
                        <div className="text-sm text-neutral-500">
                          {formatPrice(item.price * item.quantity)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Status update actions */}
              <div className="flex space-x-3">
                {selectedOrder.status === 'pending' && (
                  <button
                    onClick={() => {
                      handleStatusUpdate(selectedOrder.id, 'confirmed', 15)
                      setSelectedOrder(null)
                    }}
                    className="btn-primary flex-1"
                    disabled={updateOrderStatusMutation.isLoading}
                  >
                    Confirm Order
                  </button>
                )}
                {selectedOrder.status === 'confirmed' && (
                  <button
                    onClick={() => {
                      handleStatusUpdate(selectedOrder.id, 'preparing')
                      setSelectedOrder(null)
                    }}
                    className="btn-accent flex-1"
                    disabled={updateOrderStatusMutation.isLoading}
                  >
                    Start Preparing
                  </button>
                )}
                {selectedOrder.status === 'preparing' && (
                  <button
                    onClick={() => {
                      handleStatusUpdate(selectedOrder.id, 'ready')
                      setSelectedOrder(null)
                    }}
                    className="bg-success-600 hover:bg-success-700 text-white px-6 py-2 rounded-lg font-medium flex-1"
                    disabled={updateOrderStatusMutation.isLoading}
                  >
                    Mark as Ready
                  </button>
                )}
                {selectedOrder.status === 'ready' && (
                  <button
                    onClick={() => {
                      handleStatusUpdate(selectedOrder.id, 'delivered')
                      setSelectedOrder(null)
                    }}
                    className="btn-secondary flex-1"
                    disabled={updateOrderStatusMutation.isLoading}
                  >
                    Mark as Delivered
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default OrderManagement