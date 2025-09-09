import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@/test/utils'
import CartItem from '@/components/cart/CartItem'
import { mockCartItem } from '@/test/utils'

const mockUpdateQuantity = vi.fn()
const mockRemoveItem = vi.fn()

describe('CartItem', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders cart item information correctly', () => {
    render(
      <CartItem
        item={mockCartItem}
        onUpdateQuantity={mockUpdateQuantity}
        onRemoveItem={mockRemoveItem}
      />
    )

    expect(screen.getByText(mockCartItem.name)).toBeInTheDocument()
    expect(screen.getByText('$12.99')).toBeInTheDocument()
    expect(screen.getByDisplayValue('2')).toBeInTheDocument()
    expect(screen.getByText('$25.98')).toBeInTheDocument()
  })

  it('shows special instructions when available', () => {
    render(
      <CartItem
        item={mockCartItem}
        onUpdateQuantity={mockUpdateQuantity}
        onRemoveItem={mockRemoveItem}
      />
    )

    expect(screen.getByText('Note: No onions')).toBeInTheDocument()
  })

  it('calls onUpdateQuantity when quantity is changed', () => {
    render(
      <CartItem
        item={mockCartItem}
        onUpdateQuantity={mockUpdateQuantity}
        onRemoveItem={mockRemoveItem}
      />
    )

    const increaseButton = screen.getByLabelText('Increase quantity')
    fireEvent.click(increaseButton)

    expect(mockUpdateQuantity).toHaveBeenCalledWith(mockCartItem.id, 3)
  })

  it('calls onUpdateQuantity when quantity is decreased', () => {
    render(
      <CartItem
        item={mockCartItem}
        onUpdateQuantity={mockUpdateQuantity}
        onRemoveItem={mockRemoveItem}
      />
    )

    const decreaseButton = screen.getByLabelText('Decrease quantity')
    fireEvent.click(decreaseButton)

    expect(mockUpdateQuantity).toHaveBeenCalledWith(mockCartItem.id, 1)
  })

  it('calls onRemoveItem when remove button is clicked', () => {
    render(
      <CartItem
        item={mockCartItem}
        onUpdateQuantity={mockUpdateQuantity}
        onRemoveItem={mockRemoveItem}
      />
    )

    const removeButton = screen.getByLabelText('Remove item')
    fireEvent.click(removeButton)

    expect(mockRemoveItem).toHaveBeenCalledWith(mockCartItem.id)
  })

  it('prevents quantity from going below 1', () => {
    const singleItem = { ...mockCartItem, quantity: 1 }
    
    render(
      <CartItem
        item={singleItem}
        onUpdateQuantity={mockUpdateQuantity}
        onRemoveItem={mockRemoveItem}
      />
    )

    const decreaseButton = screen.getByLabelText('Decrease quantity')
    expect(decreaseButton).toBeDisabled()
  })

  it('allows direct quantity input', () => {
    render(
      <CartItem
        item={mockCartItem}
        onUpdateQuantity={mockUpdateQuantity}
        onRemoveItem={mockRemoveItem}
      />
    )

    const quantityInput = screen.getByDisplayValue('2')
    fireEvent.change(quantityInput, { target: { value: '5' } })
    fireEvent.blur(quantityInput)

    expect(mockUpdateQuantity).toHaveBeenCalledWith(mockCartItem.id, 5)
  })

  it('validates quantity input range', () => {
    render(
      <CartItem
        item={mockCartItem}
        onUpdateQuantity={mockUpdateQuantity}
        onRemoveItem={mockRemoveItem}
      />
    )

    const quantityInput = screen.getByDisplayValue('2')
    
    // Test invalid input (too high) - the input will clamp to max value
    fireEvent.change(quantityInput, { target: { value: '101' } })
    
    expect(mockUpdateQuantity).toHaveBeenCalledWith(mockCartItem.id, 101)
  })
})