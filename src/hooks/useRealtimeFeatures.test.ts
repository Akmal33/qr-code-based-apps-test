import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useResponsive } from '@/hooks/useRealtimeFeatures'

// Mock window dimensions and methods
const mockWindow = (width: number, height: number) => {
  Object.defineProperty(window, 'innerWidth', {
    writable: true,
    configurable: true,
    value: width,
  })
  Object.defineProperty(window, 'innerHeight', {
    writable: true,
    configurable: true,
    value: height,
  })
}

// Store original values
let originalAddEventListener: typeof window.addEventListener
let originalRemoveEventListener: typeof window.removeEventListener
let eventListeners: Record<string, Function[]> = {}

const mockEventListeners = () => {
  eventListeners = {}
  
  window.addEventListener = vi.fn((event: string, handler: Function) => {
    if (!eventListeners[event]) {
      eventListeners[event] = []
    }
    eventListeners[event].push(handler)
  })
  
  window.removeEventListener = vi.fn((event: string, handler: Function) => {
    if (eventListeners[event]) {
      const index = eventListeners[event].indexOf(handler)
      if (index > -1) {
        eventListeners[event].splice(index, 1)
      }
    }
  })
  
  // Mock dispatchEvent
  window.dispatchEvent = vi.fn((event: Event) => {
    const eventType = event.type
    if (eventListeners[eventType]) {
      eventListeners[eventType].forEach(handler => handler(event))
    }
    return true
  })
}

describe('useResponsive', () => {
  beforeEach(() => {
    // Store originals
    originalAddEventListener = window.addEventListener
    originalRemoveEventListener = window.removeEventListener
    
    // Reset window dimensions
    mockWindow(1024, 768)
    mockEventListeners()
  })
  
  afterEach(() => {
    // Restore originals
    window.addEventListener = originalAddEventListener
    window.removeEventListener = originalRemoveEventListener
    vi.clearAllMocks()
  })

  it('detects mobile viewport correctly', () => {
    mockWindow(375, 667) // iPhone dimensions
    
    const { result } = renderHook(() => useResponsive())

    expect(result.current.isMobile).toBe(true)
    expect(result.current.isTablet).toBe(false)
    expect(result.current.isDesktop).toBe(false)
    expect(result.current.windowSize).toEqual({ width: 375, height: 667 })
  })

  it('detects tablet viewport correctly', () => {
    mockWindow(768, 1024) // iPad dimensions
    
    const { result } = renderHook(() => useResponsive())

    expect(result.current.isMobile).toBe(false)
    expect(result.current.isTablet).toBe(true)
    expect(result.current.isDesktop).toBe(false)
    expect(result.current.windowSize).toEqual({ width: 768, height: 1024 })
  })

  it('detects desktop viewport correctly', () => {
    mockWindow(1440, 900) // Desktop dimensions
    
    const { result } = renderHook(() => useResponsive())

    expect(result.current.isMobile).toBe(false)
    expect(result.current.isTablet).toBe(false)
    expect(result.current.isDesktop).toBe(true)
    expect(result.current.windowSize).toEqual({ width: 1440, height: 900 })
  })

  it('responds to window resize events', () => {
    const { result } = renderHook(() => useResponsive())

    // Start with desktop
    expect(result.current.isDesktop).toBe(true)

    // Mock resize to mobile
    mockWindow(375, 667)
    
    act(() => {
      window.dispatchEvent(new Event('resize'))
    })

    expect(result.current.isMobile).toBe(true)
    expect(result.current.isDesktop).toBe(false)
  })

  it('handles edge case breakpoints correctly', () => {
    // Test exact breakpoint at 768px (mobile/tablet boundary)
    mockWindow(767, 1024)
    
    const { result: mobileResult } = renderHook(() => useResponsive())
    expect(mobileResult.current.isMobile).toBe(true)
    
    mockWindow(768, 1024)
    
    const { result: tabletResult } = renderHook(() => useResponsive())
    expect(tabletResult.current.isTablet).toBe(true)
  })

  it('handles server-side rendering gracefully', () => {
    const originalWindow = global.window
    
    // Simulate SSR environment
    // @ts-ignore
    delete global.window
    
    const { result } = renderHook(() => useResponsive())
    
    expect(result.current.windowSize).toEqual({ width: 0, height: 0 })
    
    // Restore window
    global.window = originalWindow
  })
})