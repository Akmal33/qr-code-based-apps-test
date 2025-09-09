import React from 'react'
import { MinusIcon, PlusIcon, TrashIcon } from '@heroicons/react/24/outline'
import { CartItem as CartItemType } from '@/types'

interface CartItemProps {
  item: CartItemType
  onUpdateQuantity: (itemId: string, quantity: number) => void
  onRemoveItem: (itemId: string) => void
  className?: string
}

const CartItem: React.FC<CartItemProps> = ({
  item,
  onUpdateQuantity,
  onRemoveItem,
  className = '',
}) => {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price)
  }

  const handleQuantityChange = (delta: number) => {
    const newQuantity = item.quantity + delta
    if (newQuantity >= 1) {
      onUpdateQuantity(item.id, newQuantity)
    } else if (newQuantity === 0) {
      onRemoveItem(item.id)
    }
  }

  return (
    <div className={`flex items-center space-x-3 py-4 border-b border-neutral-200 last:border-b-0 ${className}`}>
      {/* Item image */}
      <div className="flex-shrink-0">
        {item.image_url ? (
          <img
            src={item.image_url}
            alt={item.name}
            className="w-16 h-16 object-cover rounded-lg"
          />
        ) : (
          <div className="w-16 h-16 bg-neutral-200 rounded-lg flex items-center justify-center">
            <span className="text-2xl">🍽️</span>
          </div>
        )}
      </div>

      {/* Item details */}
      <div className="flex-1 min-w-0">
        <h4 className="font-medium text-neutral-900 truncate">
          {item.name}
        </h4>
        <p className="text-sm text-neutral-600">
          {formatPrice(item.price)} each
        </p>
        {item.special_instructions && (
          <p className="text-xs text-neutral-500 mt-1 italic">
            Note: {item.special_instructions}
          </p>
        )}
      </div>

      {/* Quantity controls */}
      <div className="flex flex-col items-end space-y-2">
        {/* Total price */}
        <div className="font-semibold text-neutral-900">
          {formatPrice(item.total)}
        </div>
        
        {/* Quantity controls */}
        <div className="flex items-center space-x-1">
          <button
            onClick={() => handleQuantityChange(-1)}
            disabled={item.quantity <= 1}
            className="p-1 rounded-full hover:bg-neutral-100 transition-colors disabled:opacity-50"
            aria-label="Decrease quantity"
          >
            <MinusIcon className="h-4 w-4 text-neutral-600" />
          </button>
          
          <input
            type="number"
            value={item.quantity}
            onChange={(e) => {
              const value = parseInt(e.target.value)
              if (value >= 1 && value <= 99) {
                onUpdateQuantity(item.id, value)
              }
            }}
            className="w-8 text-center text-sm font-medium border-none bg-transparent"
            min="1"
            max="99"
          />
          
          <button
            onClick={() => handleQuantityChange(1)}
            className="p-1 rounded-full hover:bg-neutral-100 transition-colors"
            aria-label="Increase quantity"
          >
            <PlusIcon className="h-4 w-4 text-neutral-600" />
          </button>
          
          <button
            onClick={() => onRemoveItem(item.id)}
            className="p-1 rounded-full hover:bg-red-100 transition-colors ml-2"
            aria-label="Remove item"
          >
            <TrashIcon className="h-4 w-4 text-red-600" />
          </button>
        </div>
      </div>
    </div>
  )
}

export default CartItem