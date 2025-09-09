import React, { useState } from 'react'
import { PlusIcon, MinusIcon } from '@heroicons/react/24/outline'
import { MenuItem } from '@/types'
import { useAppStore } from '@/stores/appStore'
import toast from 'react-hot-toast'

interface MenuItemCardProps {
  item: MenuItem
  onAddToCart: (item: MenuItem, quantity: number, instructions?: string) => void
  isOutOfStock?: boolean
}

const MenuItemCard: React.FC<MenuItemCardProps> = ({
  item,
  onAddToCart,
  isOutOfStock = false,
}) => {
  const [quantity, setQuantity] = useState(1)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [instructions, setInstructions] = useState('')
  const { cart } = useAppStore()

  // Check if item is already in cart
  const cartItem = cart.find(cartItem => cartItem.id === item.id)
  const cartQuantity = cartItem?.quantity || 0

  const handleQuantityChange = (delta: number) => {
    const newQuantity = Math.max(1, quantity + delta)
    setQuantity(newQuantity)
  }

  const handleAddToCart = () => {
    if (isOutOfStock) {
      toast.error('This item is currently out of stock')
      return
    }

    onAddToCart(item, quantity, instructions)
    toast.success(`Added ${quantity}x ${item.name} to cart`)
    setQuantity(1)
    setInstructions('')
    setIsModalOpen(false)
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price)
  }

  const getDietaryBadgeColor = (restriction: string) => {
    switch (restriction.toLowerCase()) {
      case 'vegetarian':
        return 'bg-green-100 text-green-800'
      case 'vegan':
        return 'bg-green-200 text-green-900'
      case 'gluten-free':
        return 'bg-blue-100 text-blue-800'
      case 'dairy-free':
        return 'bg-purple-100 text-purple-800'
      case 'spicy':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-neutral-100 text-neutral-800'
    }
  }

  return (
    <>
      <div 
        className={`card-interactive relative overflow-hidden ${
          isOutOfStock ? 'opacity-60' : ''
        }`}
        onClick={() => !isOutOfStock && setIsModalOpen(true)}
      >
        {/* Image */}
        <div className="aspect-w-16 aspect-h-12 sm:aspect-h-10">
          {item.image_url ? (
            <img
              src={item.image_url}
              alt={item.name}
              className="object-cover w-full h-48 sm:h-40"
              loading="lazy"
            />
          ) : (
            <div className="bg-neutral-200 w-full h-48 sm:h-40 flex items-center justify-center">
              <span className="text-4xl">🍽️</span>
            </div>
          )}
        </div>

        {/* Out of stock overlay */}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <span className="bg-red-600 text-white px-3 py-1 rounded-full text-sm font-medium">
              Out of Stock
            </span>
          </div>
        )}

        {/* Content */}
        <div className="p-4">
          <div className="flex justify-between items-start mb-2">
            <h3 className="font-semibold text-neutral-900 line-clamp-2">
              {item.name}
            </h3>
            <span className="font-bold text-primary-600 ml-2">
              {formatPrice(item.price)}
            </span>
          </div>

          {item.description && (
            <p className="text-sm text-neutral-600 mb-3 line-clamp-2">
              {item.description}
            </p>
          )}

          {/* Dietary restrictions */}
          {item.dietary_restrictions && item.dietary_restrictions.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-3">
              {item.dietary_restrictions.map((restriction) => (
                <span
                  key={restriction}
                  className={`px-2 py-1 rounded-full text-xs font-medium ${
                    getDietaryBadgeColor(restriction)
                  }`}
                >
                  {restriction}
                </span>
              ))}
            </div>
          )}

          {/* Cart indicator */}
          {cartQuantity > 0 && (
            <div className="text-sm text-primary-600 font-medium mb-2">
              {cartQuantity} in cart
            </div>
          )}

          {/* Quick add button */}
          <button
            onClick={(e) => {
              e.stopPropagation()
              if (!isOutOfStock) {
                onAddToCart(item, 1)
                toast.success(`Added ${item.name} to cart`)
              }
            }}
            disabled={isOutOfStock}
            className="btn-primary w-full text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
          </button>
        </div>
      </div>

      {/* Modal for customization */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            {/* Modal header */}
            <div className="sticky top-0 bg-white border-b border-neutral-200 p-4">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-neutral-900">
                  {item.name}
                </h2>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="text-neutral-500 hover:text-neutral-700"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Modal content */}
            <div className="p-4">
              {/* Image */}
              {item.image_url && (
                <img
                  src={item.image_url}
                  alt={item.name}
                  className="w-full h-48 object-cover rounded-lg mb-4"
                />
              )}

              {/* Description */}
              {item.description && (
                <p className="text-neutral-600 mb-4">{item.description}</p>
              )}

              {/* Price */}
              <div className="text-2xl font-bold text-primary-600 mb-4">
                {formatPrice(item.price)}
              </div>

              {/* Dietary restrictions */}
              {item.dietary_restrictions && item.dietary_restrictions.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {item.dietary_restrictions.map((restriction) => (
                    <span
                      key={restriction}
                      className={`px-3 py-1 rounded-full text-sm font-medium ${
                        getDietaryBadgeColor(restriction)
                      }`}
                    >
                      {restriction}
                    </span>
                  ))}
                </div>
              )}

              {/* Quantity selector */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Quantity
                </label>
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => handleQuantityChange(-1)}
                    className="btn-secondary p-2"
                  >
                    <MinusIcon className="h-4 w-4" />
                  </button>
                  <span className="text-lg font-semibold min-w-[3rem] text-center">
                    {quantity}
                  </span>
                  <button
                    onClick={() => handleQuantityChange(1)}
                    className="btn-secondary p-2"
                  >
                    <PlusIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Special instructions */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Special Instructions (Optional)
                </label>
                <textarea
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="Any special requests or modifications..."
                  className="input resize-none h-20"
                  maxLength={200}
                />
                <div className="text-xs text-neutral-500 mt-1">
                  {instructions.length}/200 characters
                </div>
              </div>

              {/* Add to cart button */}
              <button
                onClick={handleAddToCart}
                className="btn-primary w-full text-lg py-3"
              >
                Add {quantity}x to Cart • {formatPrice(item.price * quantity)}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default MenuItemCard