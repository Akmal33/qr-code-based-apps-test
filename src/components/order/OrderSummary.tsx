import React from 'react'
import { Order, OrderItem } from '@/types'
import { CalendarIcon, MapPinIcon, UserIcon } from '@heroicons/react/24/outline'

interface OrderSummaryProps {
  order: Order
  className?: string
}

const OrderSummary: React.FC<OrderSummaryProps> = ({
  order,
  className = '',
}) => {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price)
  }

  const formatDate = (dateString: string) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(dateString))
  }

  const getItemTotal = (item: OrderItem) => {
    return item.price * item.quantity
  }

  return (
    <div className={`bg-white rounded-xl shadow-soft ${className}`}>
      {/* Header */}
      <div className="p-6 border-b border-neutral-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-neutral-900">
            Order Summary
          </h2>
          <span className="px-3 py-1 bg-neutral-100 text-neutral-700 rounded-full text-sm font-medium">
            #{order.id.slice(-8).toUpperCase()}
          </span>
        </div>
        
        {/* Order info */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div className="flex items-center space-x-2">
            <CalendarIcon className="h-4 w-4 text-neutral-500" />
            <span className="text-neutral-600">
              {formatDate(order.created_at)}
            </span>
          </div>
          
          <div className="flex items-center space-x-2">
            <MapPinIcon className="h-4 w-4 text-neutral-500" />
            <span className="text-neutral-600">
              Table {order.table?.table_number}
            </span>
          </div>
          
          <div className="flex items-center space-x-2">
            <UserIcon className="h-4 w-4 text-neutral-500" />
            <span className="text-neutral-600">
              {order.table?.restaurant?.name || 'Restaurant'}
            </span>
          </div>
        </div>
      </div>

      {/* Order items */}
      <div className="p-6">
        <h3 className="font-semibold text-neutral-900 mb-4">
          Items Ordered
        </h3>
        
        <div className="space-y-4">
          {order.items.map((item, index) => (
            <div key={index} className="flex items-center justify-between py-3 border-b border-neutral-100 last:border-b-0">
              <div className="flex-1">
                <h4 className="font-medium text-neutral-900">
                  {item.name}
                </h4>
                {item.special_instructions && (
                  <p className="text-sm text-neutral-500 mt-1 italic">
                    Note: {item.special_instructions}
                  </p>
                )}
                <p className="text-sm text-neutral-600">
                  {formatPrice(item.price)} × {item.quantity}
                </p>
              </div>
              
              <div className="text-right">
                <div className="font-semibold text-neutral-900">
                  {formatPrice(getItemTotal(item))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Order total */}
      <div className="p-6 bg-neutral-50 rounded-b-xl">
        <div className="space-y-2">
          <div className="flex justify-between text-neutral-600">
            <span>Subtotal</span>
            <span>{formatPrice(order.total_amount)}</span>
          </div>
          
          <div className="flex justify-between text-neutral-600">
            <span>Service charge</span>
            <span>Included</span>
          </div>
          
          <div className="border-t border-neutral-200 pt-2">
            <div className="flex justify-between items-center">
              <span className="font-bold text-lg text-neutral-900">
                Total
              </span>
              <span className="font-bold text-lg text-primary-600">
                {formatPrice(order.total_amount)}
              </span>
            </div>
          </div>
        </div>
        
        {/* Customer notes */}
        {order.customer_notes && (
          <div className="mt-4 pt-4 border-t border-neutral-200">
            <h4 className="font-medium text-neutral-900 mb-2">
              Special Requests
            </h4>
            <p className="text-neutral-600 text-sm bg-white p-3 rounded-lg border">
              {order.customer_notes}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default OrderSummary