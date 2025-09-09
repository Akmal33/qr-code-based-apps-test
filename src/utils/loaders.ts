import { LoaderFunctionArgs } from 'react-router-dom'
import { tableService } from '@/services'

/**
 * Loader function to validate table access before rendering MenuPage
 */
export async function validateTableAccess({ params }: LoaderFunctionArgs) {
  const { tableId } = params
  
  if (!tableId) {
    throw new Response('Table ID is required', { status: 400 })
  }
  
  try {
    // Get table information
    const table = await tableService.getTable(tableId)
    
    if (!table) {
      throw new Response('Table not found', { status: 404 })
    }
    
    if (!table.is_active) {
      throw new Response('Table is not active', { status: 403 })
    }
    
    // Return table data for use in the component
    return { table }
  } catch (error) {
    if (error instanceof Response) {
      throw error
    }
    
    console.error('Error validating table access:', error)
    throw new Response('Failed to validate table access', { status: 500 })
  }
}