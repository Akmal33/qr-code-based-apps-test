import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { tableService } from '@/services'
import { useAppStore } from '@/stores/appStore'
import { QRSession, Table, Restaurant } from '@/types'
import toast from 'react-hot-toast'

interface UseQRSessionReturn {
  isValidSession: boolean
  isLoading: boolean
  tableInfo: Table | null
  restaurantInfo: Restaurant | null
  sessionError: string | null
  sessionId: string | null
}

export const useQRSession = (tableId?: string): UseQRSessionReturn => {
  const params = useParams()
  const navigate = useNavigate()
  const finalTableId = tableId || params.tableId
  
  const [isLoading, setIsLoading] = useState(true)
  const [sessionError, setSessionError] = useState<string | null>(null)
  
  const {
    isValidSession,
    currentTable,
    currentRestaurant,
    sessionId,
    initializeSession,
    setCurrentTable,
    setCurrentRestaurant,
    clearSession,
  } = useAppStore()

  useEffect(() => {
    if (!finalTableId) {
      setSessionError('Table ID is required')
      setIsLoading(false)
      return
    }

    const validateSession = async () => {
      try {
        setIsLoading(true)
        setSessionError(null)

        // Get table information
        const table = await tableService.getTable(finalTableId)
        
        if (!table) {
          setSessionError('Table not found')
          toast.error('Invalid QR code - table not found')
          navigate('/admin')
          return
        }

        if (!table.is_active) {
          setSessionError('Table is not active')
          toast.error('This table is currently not available')
          navigate('/admin')
          return
        }

        // Create session
        const session: QRSession = {
          tableId: table.id,
          restaurantId: table.restaurant_id,
          sessionId: `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          isValid: true,
        }

        // Update store
        initializeSession(session)
        setCurrentTable(table)
        
        if (table.restaurant) {
          setCurrentRestaurant(table.restaurant)
        }

        toast.success(`Welcome to Table ${table.table_number}!`)
      } catch (error) {
        console.error('Session validation error:', error)
        setSessionError('Failed to validate session')
        toast.error('Failed to validate QR code')
        clearSession()
      } finally {
        setIsLoading(false)
      }
    }

    // Only validate if we don't have a valid session or table has changed
    if (!isValidSession || currentTable?.id !== finalTableId) {
      validateSession()
    } else {
      setIsLoading(false)
    }
  }, [finalTableId, isValidSession, currentTable?.id])

  return {
    isValidSession: isValidSession && !sessionError,
    isLoading,
    tableInfo: currentTable,
    restaurantInfo: currentRestaurant,
    sessionError,
    sessionId,
  }
}