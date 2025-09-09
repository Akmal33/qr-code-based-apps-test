import React, { useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useOrder, useOrderUpdates } from '@/hooks'
import { ArrowLeftIcon, HomeIcon } from '@heroicons/react/24/outline'
import OrderStatus from '@/components/order/OrderStatus'
import OrderSummary from '@/components/order/OrderSummary'
import { LoadingState, ErrorMessage, NotFound } from '@/components/common/ErrorStates'

const OrderStatusPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>()
  const navigate = useNavigate()
  
  const {
    data: order,
    isLoading,
    error,
    refetch,
  } = useOrder(orderId!, !!orderId)
  
  // Real-time order status updates
  const { orderStatus, estimatedTime } = useOrderUpdates(orderId!)

  // Redirect to menu if order is delivered after some time
  useEffect(() => {
    if (order && orderStatus === 'delivered') {
      const timer = setTimeout(() => {
        navigate(`/table/${order.table?.id}`, { replace: true })
      }, 30000) // 30 seconds
      
      return () => clearTimeout(timer)
    }
  }, [orderStatus, order, navigate])

  if (!orderId) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
        <ErrorMessage
          title="Invalid Order"
          message="No order ID provided."
          showRetry={false}
        />
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-neutral-50">
        <LoadingState message="Loading order details..." className="min-h-screen" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
        <ErrorMessage
          title="Failed to Load Order"
          message="Unable to load order details. Please try again."
          onRetry={refetch}
        />
      </div>
    )
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
        <NotFound
          title="Order Not Found"
          description="The order you're looking for doesn't exist or may have been removed."
          backLabel="Back to Menu"
          onBack={() => navigate('/')}
        />
      </div>
    )
  }

  // Use real-time status if available, otherwise use order status
  const currentStatus = orderStatus || order.status
  const currentEstimatedTime = estimatedTime ?? order.estimated_time

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Header */}
      <div className="bg-white shadow-soft">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate(-1)}
                className="p-2 hover:bg-neutral-100 rounded-full transition-colors"
              >
                <ArrowLeftIcon className="h-6 w-6 text-neutral-600" />
              </button>
              
              <div>
                <h1 className="text-2xl font-bold text-neutral-900">
                  Order Status
                </h1>
                <p className="text-neutral-600">
                  Track your order progress
                </p>
              </div>
            </div>
            
            {/* Back to menu */}
            {order.table?.id && (
              <Link
                to={`/table/${order.table.id}`}
                className="btn-secondary flex items-center space-x-2"
              >
                <HomeIcon className="h-5 w-5" />
                <span>Back to Menu</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Order status */}
            <div className="space-y-6">
              <OrderStatus
                status={currentStatus}
                estimatedTime={currentEstimatedTime || undefined}
              />
              
              {/* Additional actions */}
              <div className="bg-white rounded-xl shadow-soft p-6">
                <h3 className="font-semibold text-neutral-900 mb-4">
                  Need Help?
                </h3>
                <div className="space-y-3">
                  <p className="text-neutral-600 text-sm">
                    If you have any questions about your order, please don't hesitate to contact our staff.
                  </p>
                  
                  <div className="flex flex-wrap gap-3">
                    <button
                      onClick={() => window.location.reload()}
                      className="btn-secondary text-sm"
                    >
                      Refresh Status
                    </button>
                    
                    {currentStatus !== 'delivered' && currentStatus !== 'cancelled' && (
                      <button
                        onClick={() => {
                          // Could implement order modification/cancellation
                          alert('Please contact staff to modify your order')
                        }}
                        className="btn-outline text-sm"
                      >
                        Contact Staff
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Order summary */}
            <div>
              <OrderSummary order={order} />
            </div>
          </div>
          
          {/* Order delivered - feedback section */}
          {currentStatus === 'delivered' && (
            <div className="mt-8 bg-white rounded-xl shadow-soft p-6 text-center">
              <div className="text-6xl mb-4">🌟</div>
              <h3 className="text-xl font-bold text-neutral-900 mb-2">
                Thank you for your order!
              </h3>
              <p className="text-neutral-600 mb-4">
                We hope you enjoyed your meal. Your feedback helps us improve!
              </p>
              
              <div className="flex justify-center space-x-4">
                <button className="btn-primary">
                  Leave Feedback
                </button>
                <Link
                  to={`/table/${order.table?.id}`}
                  className="btn-secondary"
                >
                  Order Again
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default OrderStatusPage