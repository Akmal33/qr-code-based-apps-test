import React from 'react'
import { OrderStatus as OrderStatusType } from '@/types'
import { CheckCircleIcon, ClockIcon, FireIcon, BellIcon } from '@heroicons/react/24/outline'

interface OrderStatusProps {
  status: OrderStatusType
  estimatedTime?: number
  className?: string
}

const OrderStatus: React.FC<OrderStatusProps> = ({
  status,
  estimatedTime,
  className = '',
}) => {
  const getStatusConfig = (status: OrderStatusType) => {
    switch (status) {
      case 'pending':
        return {
          icon: ClockIcon,
          title: 'Order Received',
          description: 'Your order is being reviewed by the kitchen',
          color: 'text-warning-600',
          bgColor: 'bg-warning-100',
          progress: 25,
        }
      case 'confirmed':
        return {
          icon: CheckCircleIcon,
          title: 'Order Confirmed',
          description: 'Your order has been confirmed and will be prepared soon',
          color: 'text-primary-600',
          bgColor: 'bg-primary-100',
          progress: 50,
        }
      case 'preparing':
        return {
          icon: FireIcon,
          title: 'Being Prepared',
          description: 'Your delicious meal is being prepared right now',
          color: 'text-accent-600',
          bgColor: 'bg-accent-100',
          progress: 75,
        }
      case 'ready':
        return {
          icon: BellIcon,
          title: 'Ready for Pickup!',
          description: 'Your order is ready! Please come to the counter',
          color: 'text-success-600',
          bgColor: 'bg-success-100',
          progress: 100,
        }
      case 'delivered':
        return {
          icon: CheckCircleIcon,
          title: 'Order Complete',
          description: 'Thank you for your order! Hope you enjoyed your meal',
          color: 'text-success-600',
          bgColor: 'bg-success-100',
          progress: 100,
        }
      case 'cancelled':
        return {
          icon: ClockIcon,
          title: 'Order Cancelled',
          description: 'Your order has been cancelled',
          color: 'text-error-600',
          bgColor: 'bg-error-100',
          progress: 0,
        }
      default:
        return {
          icon: ClockIcon,
          title: 'Unknown Status',
          description: 'Please contact staff for assistance',
          color: 'text-neutral-600',
          bgColor: 'bg-neutral-100',
          progress: 0,
        }
    }
  }

  const config = getStatusConfig(status)
  const Icon = config.icon

  const formatEstimatedTime = (minutes: number) => {
    if (minutes < 60) {
      return `${minutes} min${minutes !== 1 ? 's' : ''}`
    }
    const hours = Math.floor(minutes / 60)
    const remainingMinutes = minutes % 60
    return `${hours}h ${remainingMinutes}m`
  }

  return (
    <div className={`bg-white rounded-xl shadow-soft p-6 ${className}`}>
      {/* Status indicator */}
      <div className="flex items-center space-x-4 mb-6">
        <div className={`p-4 rounded-full ${config.bgColor}`}>
          <Icon className={`h-8 w-8 ${config.color}`} />
        </div>
        <div className="flex-1">
          <h2 className="text-2xl font-bold text-neutral-900 mb-1">
            {config.title}
          </h2>
          <p className="text-neutral-600">
            {config.description}
          </p>
        </div>
      </div>

      {/* Progress bar */}
      {status !== 'cancelled' && (
        <div className="mb-6">
          <div className="flex justify-between text-sm text-neutral-600 mb-2">
            <span>Order Progress</span>
            <span>{config.progress}%</span>
          </div>
          <div className="w-full bg-neutral-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all duration-500 ease-out ${
                status === 'ready' || status === 'delivered' ? 'bg-success-500' : 'bg-primary-500'
              }`}
              style={{ width: `${config.progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Estimated time */}
      {estimatedTime && estimatedTime > 0 && status !== 'ready' && status !== 'delivered' && status !== 'cancelled' && (
        <div className="bg-neutral-50 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <ClockIcon className="h-5 w-5 text-neutral-500" />
            <span className="text-sm text-neutral-600">
              Estimated completion time:
            </span>
            <span className="font-semibold text-neutral-900">
              {formatEstimatedTime(estimatedTime)}
            </span>
          </div>
        </div>
      )}

      {/* Special messages */}
      {status === 'ready' && (
        <div className="bg-success-50 border border-success-200 rounded-lg p-4 mt-4">
          <div className="flex items-center space-x-2">
            <BellIcon className="h-5 w-5 text-success-600" />
            <span className="font-medium text-success-800">
              Please come to the counter to collect your order!
            </span>
          </div>
        </div>
      )}

      {status === 'cancelled' && (
        <div className="bg-error-50 border border-error-200 rounded-lg p-4 mt-4">
          <p className="text-error-800">
            If you have any questions about the cancellation, please contact our staff.
          </p>
        </div>
      )}
    </div>
  )
}

export default OrderStatus