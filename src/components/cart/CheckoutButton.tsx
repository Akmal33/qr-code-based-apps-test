import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCreateOrder } from '@/hooks'
import { useAppStore } from '@/stores/appStore'
import { useResponsive } from '@/hooks/useRealtimeFeatures'
import { CreateOrderData } from '@/types'
import toast from 'react-hot-toast'

interface CheckoutButtonProps {
  disabled?: boolean
  className?: string
}

const CheckoutButton: React.FC<CheckoutButtonProps> = ({
  disabled = false,
  className = '',
}) => {
  const navigate = useNavigate()
  const [customerNotes, setCustomerNotes] = useState('')
  const [isNotesOpen, setIsNotesOpen] = useState(false)
  const { isMobile } = useResponsive()
  
  const {
    cart,
    cartTotal,
    currentTable,
    currentRestaurant,
    clearCart,
  } = useAppStore()
  
  const createOrderMutation = useCreateOrder()

  const handleCheckout = async () => {
    if (!currentTable || !currentRestaurant) {
      toast.error('Invalid session. Please scan the QR code again.')
      return
    }

    if (cart.length === 0) {
      toast.error('Your cart is empty')
      return
    }

    const orderData: CreateOrderData = {
      tableId: currentTable.id,
      items: cart.map(item => ({
        menu_item_id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        special_instructions: item.special_instructions,
        total: item.total,
      })),
      totalAmount: cartTotal,
      notes: customerNotes || undefined,
      restaurantId: currentRestaurant.id,
    }

    try {
      const order = await createOrderMutation.mutateAsync(orderData)
      
      // Navigate to order status page
      navigate(`/order/${order.id}`)
      
      toast.success('Order placed successfully!')
    } catch (error) {
      console.error('Checkout error:', error)
      toast.error('Failed to place order. Please try again.')
    }
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price)
  }

  const isDisabled = disabled || cart.length === 0 || createOrderMutation.isLoading

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Customer notes */}
      <div>
        <button
          onClick={() => setIsNotesOpen(!isNotesOpen)}
          className={`text-primary-600 hover:text-primary-700 font-medium ${
            isMobile ? 'text-base min-h-12 py-2' : 'text-sm'
          }`}
        >
          {isNotesOpen ? 'Hide' : 'Add'} order notes
        </button>
        
        {isNotesOpen && (
          <div className="mt-3">
            <textarea
              value={customerNotes}
              onChange={(e) => setCustomerNotes(e.target.value)}
              placeholder="Any special requests or allergies? (Optional)"
              className={`w-full border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-none ${
                isMobile ? 'p-4 text-base min-h-24' : 'p-3'
              }`}
              rows={isMobile ? 4 : 3}
              maxLength={500}
            />
            <div className="text-xs text-neutral-500 mt-2">
              {customerNotes.length}/500 characters
            </div>
          </div>
        )}
      </div>

      {/* Order summary */}
      <div className={`bg-neutral-50 rounded-lg ${isMobile ? 'p-5' : 'p-4'}`}>
        <div className="flex justify-between items-center mb-2">
          <span className={`text-neutral-600 ${isMobile ? 'text-base' : 'text-sm'}`}>
            Subtotal
          </span>
          <span className={`font-medium ${isMobile ? 'text-base' : 'text-sm'}`}>
            {formatPrice(cartTotal)}
          </span>
        </div>
        
        <div className="flex justify-between items-center mb-3">
          <span className={`text-neutral-600 ${isMobile ? 'text-base' : 'text-sm'}`}>
            Service charge
          </span>
          <span className={`font-medium ${isMobile ? 'text-base' : 'text-sm'}`}>
            Included
          </span>
        </div>
        
        <div className="border-t border-neutral-200 pt-3">
          <div className="flex justify-between items-center">
            <span className={`font-semibold ${isMobile ? 'text-xl' : 'text-lg'}`}>
              Total
            </span>
            <span className={`font-bold text-primary-600 ${isMobile ? 'text-xl' : 'text-lg'}`}>
              {formatPrice(cartTotal)}
            </span>
          </div>
        </div>
      </div>

      {/* Checkout button */}
      <button
        onClick={handleCheckout}
        disabled={isDisabled}
        className={`w-full rounded-lg font-semibold transition-colors duration-200 ${
          isMobile ? 'py-5 px-6 text-xl min-h-16' : 'py-4 px-6 text-lg'
        } ${
          isDisabled
            ? 'bg-neutral-300 text-neutral-500 cursor-not-allowed'
            : 'bg-primary-600 hover:bg-primary-700 text-white shadow-lg hover:shadow-xl'
        }`}
      >
        {createOrderMutation.isLoading ? (
          <div className="flex items-center justify-center space-x-3">
            <div className={`animate-spin rounded-full border-2 border-white border-t-transparent ${
              isMobile ? 'h-6 w-6' : 'h-5 w-5'
            }`} />
            <span>Placing Order...</span>
          </div>
        ) : (
          `Place Order • ${formatPrice(cartTotal)}`
        )}
      </button>

      {/* Estimated time notice */}
      <p className={`text-neutral-500 text-center ${isMobile ? 'text-sm' : 'text-xs'}`}>
        Your order will be prepared and you'll be notified when it's ready.
      </p>
    </div>
  )
}

export default CheckoutButton