import React, { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { useResponsive } from '@/hooks/useRealtimeFeatures'
import { useAppStore } from '@/stores/appStore'

const RootLayout: React.FC = () => {
  const { isMobile, isTablet, windowSize } = useResponsive()
  const { setIsMobile } = useAppStore()

  // Update global mobile state
  useEffect(() => {
    setIsMobile(isMobile)
  }, [isMobile, setIsMobile])

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* PWA-like mobile viewport handling */}
      <div className={`${isMobile ? 'mobile-viewport' : ''}`}>
        <Outlet />
      </div>
    </div>
  )
}

export default RootLayout