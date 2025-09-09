import { describe, it, expect } from 'vitest'
import { render, screen } from '@/test/utils'
import OrderStatus from '@/components/order/OrderStatus'

describe('OrderStatus', () => {
  it('renders pending status correctly', () => {
    render(
      <OrderStatus 
        status="pending" 
        estimatedTime={15}
      />
    )

    expect(screen.getByText('Order Received')).toBeInTheDocument()
    expect(screen.getByText('15 mins')).toBeInTheDocument()
    expect(screen.getByText('Your order is being reviewed by the kitchen')).toBeInTheDocument()
  })

  it('renders confirmed status correctly', () => {
    render(
      <OrderStatus 
        status="confirmed" 
        estimatedTime={12}
      />
    )

    expect(screen.getByText('Order Confirmed')).toBeInTheDocument()
    expect(screen.getByText('12 mins')).toBeInTheDocument()
    expect(screen.getByText('Your order has been confirmed and will be prepared soon')).toBeInTheDocument()
  })

  it('renders preparing status correctly', () => {
    render(
      <OrderStatus 
        status="preparing" 
        estimatedTime={8}
      />
    )

    expect(screen.getByText('Being Prepared')).toBeInTheDocument()
    expect(screen.getByText('8 mins')).toBeInTheDocument()
    expect(screen.getByText('Your delicious meal is being prepared right now')).toBeInTheDocument()
  })

  it('renders ready status correctly', () => {
    render(
      <OrderStatus 
        status="ready" 
      />
    )

    expect(screen.getByText('Ready for Pickup!')).toBeInTheDocument()
    expect(screen.getByText('Your order is ready! Please come to the counter')).toBeInTheDocument()
    expect(screen.getByText('Please come to the counter to collect your order!')).toBeInTheDocument()
  })

  it('renders delivered status correctly', () => {
    render(
      <OrderStatus 
        status="delivered" 
      />
    )

    expect(screen.getByText('Order Complete')).toBeInTheDocument()
    expect(screen.getByText('Thank you for your order! Hope you enjoyed your meal')).toBeInTheDocument()
  })

  it('renders cancelled status correctly', () => {
    render(
      <OrderStatus 
        status="cancelled" 
      />
    )

    expect(screen.getByText('Order Cancelled')).toBeInTheDocument()
    expect(screen.getByText('If you have any questions about the cancellation, please contact our staff.')).toBeInTheDocument()
  })

  it('shows progress indicator for active statuses', () => {
    render(
      <OrderStatus 
        status="preparing" 
        estimatedTime={10}
      />
    )

    // Check if progress indicator is rendered
    expect(screen.getByText('Order Progress')).toBeInTheDocument()
    expect(screen.getByText('75%')).toBeInTheDocument()
  })

  it('handles missing estimated time gracefully', () => {
    render(
      <OrderStatus 
        status="pending" 
      />
    )

    expect(screen.getByText('Order Received')).toBeInTheDocument()
    // Should not crash when no estimated time is provided
  })

  it('applies correct status styling', () => {
    const { container } = render(
      <OrderStatus 
        status="ready" 
      />
    )

    // Check if the ready status has the appropriate styling classes
    const statusCard = container.querySelector('.bg-success-50, .bg-green-50')
    expect(statusCard).toBeInTheDocument()
  })
})