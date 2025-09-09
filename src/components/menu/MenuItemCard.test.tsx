import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@/test/utils'
import MenuItemCard from '@/components/menu/MenuItemCard'
import { mockMenuItem } from '@/test/utils'

const mockAddToCart = vi.fn()

describe('MenuItemCard', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders menu item information correctly', () => {
    render(
      <MenuItemCard
        item={mockMenuItem}
        onAddToCart={mockAddToCart}
        isOutOfStock={false}
      />
    )

    expect(screen.getByText(mockMenuItem.name)).toBeInTheDocument()
    expect(screen.getByText(mockMenuItem.description)).toBeInTheDocument()
    expect(screen.getByText('$12.99')).toBeInTheDocument()
    expect(screen.getByAltText(mockMenuItem.name)).toBeInTheDocument()
  })

  it('shows dietary restrictions when available', () => {
    render(
      <MenuItemCard
        item={mockMenuItem}
        onAddToCart={mockAddToCart}
        isOutOfStock={false}
      />
    )

    expect(screen.getByText('Gluten-free')).toBeInTheDocument()
  })

  it('shows out of stock state correctly', () => {
    render(
      <MenuItemCard
        item={mockMenuItem}
        onAddToCart={mockAddToCart}
        isOutOfStock={true}
      />
    )

    const outOfStockElements = screen.getAllByText('Out of Stock')
    expect(outOfStockElements.length).toBeGreaterThanOrEqual(1)
    expect(screen.getByRole('button')).toBeDisabled()
  })

  it('opens modal when clicked', async () => {
    render(
      <MenuItemCard
        item={mockMenuItem}
        onAddToCart={mockAddToCart}
        isOutOfStock={false}
      />
    )

    // Click on the card (not the button)
    const card = screen.getByText(mockMenuItem.name).closest('.card-interactive')
    fireEvent.click(card!)
    
    await waitFor(() => {
      expect(screen.getByText('Add 1x to Cart')).toBeInTheDocument()
    })
  })

  it('calls onAddToCart with correct parameters using quick add', async () => {
    render(
      <MenuItemCard
        item={mockMenuItem}
        onAddToCart={mockAddToCart}
        isOutOfStock={false}
      />
    )

    // Use the quick add button
    const quickAddButton = screen.getByText('Add to Cart')
    fireEvent.click(quickAddButton)

    expect(mockAddToCart).toHaveBeenCalledWith(mockMenuItem, 1, undefined)
  })

  it('allows quantity selection in modal', async () => {
    render(
      <MenuItemCard
        item={mockMenuItem}
        onAddToCart={mockAddToCart}
        isOutOfStock={false}
      />
    )

    // Open modal
    const card = screen.getByText(mockMenuItem.name).closest('.card-interactive')
    fireEvent.click(card!)
    
    await waitFor(() => {
      const increaseButton = screen.getByLabelText('Increase quantity') || 
                            screen.getAllByRole('button').find(btn => btn.textContent === '+')
      fireEvent.click(increaseButton!)
      fireEvent.click(increaseButton!) // Click twice to get quantity 3
    })

    const addButton = screen.getByText(/Add \dx to Cart/)
    fireEvent.click(addButton)

    expect(mockAddToCart).toHaveBeenCalledWith(mockMenuItem, 3, '')
  })

  it('allows special instructions input', async () => {
    render(
      <MenuItemCard
        item={mockMenuItem}
        onAddToCart={mockAddToCart}
        isOutOfStock={false}
      />
    )

    // Open modal
    const card = screen.getByText(mockMenuItem.name).closest('.card-interactive')
    fireEvent.click(card!)
    
    await waitFor(() => {
      const instructionsInput = screen.getByPlaceholderText(/special requests/i)
      fireEvent.change(instructionsInput, { target: { value: 'No pickles' } })
    })

    const addButton = screen.getByText(/Add \dx to Cart/)
    fireEvent.click(addButton)

    expect(mockAddToCart).toHaveBeenCalledWith(mockMenuItem, 1, 'No pickles')
  })
})