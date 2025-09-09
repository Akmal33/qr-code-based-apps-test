import { supabase } from '@/lib/supabase'
import { Table, Restaurant, QRSession } from '@/types'

export const tableService = {
  /**
   * Validate QR code and get table information
   */
  async validateQRCode(qrCode: string): Promise<QRSession> {
    const { data, error } = await supabase
      .from('tables')
      .select(`
        id,
        table_number,
        qr_code,
        is_active,
        restaurant_id,
        restaurants (
          id,
          name,
          description,
          logo_url
        )
      `)
      .eq('qr_code', qrCode)
      .eq('is_active', true)
      .single()
    
    if (error || !data) {
      console.error('Invalid QR code:', error)
      return {
        tableId: '',
        restaurantId: '',
        sessionId: '',
        isValid: false,
      }
    }
    
    // Generate a session ID
    const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    
    return {
      tableId: data.id,
      restaurantId: data.restaurant_id,
      sessionId,
      isValid: true,
    }
  },

  /**
   * Get table information by ID
   */
  async getTable(tableId: string): Promise<Table | null> {
    const { data, error } = await supabase
      .from('tables')
      .select(`
        *,
        restaurants (
          id,
          name,
          description,
          logo_url
        )
      `)
      .eq('id', tableId)
      .single()
    
    if (error) {
      if (error.code === 'PGRST116') {
        return null // Table not found
      }
      console.error('Error fetching table:', error)
      throw new Error(`Failed to fetch table: ${error.message}`)
    }
    
    return data
  },

  /**
   * Get all tables for a restaurant
   */
  async getTablesForRestaurant(restaurantId: string): Promise<Table[]> {
    const { data, error } = await supabase
      .from('tables')
      .select('*')
      .eq('restaurant_id', restaurantId)
      .order('table_number')
    
    if (error) {
      console.error('Error fetching tables for restaurant:', error)
      throw new Error(`Failed to fetch tables for restaurant: ${error.message}`)
    }
    
    return data || []
  },

  /**
   * Admin: Create a new table
   */
  async createTable(table: Omit<Table, 'id' | 'created_at' | 'updated_at'>): Promise<Table> {
    // Generate QR code if not provided
    const qrCode = table.qr_code || `table_${table.restaurant_id}_${table.table_number}_${Date.now()}`
    
    const { data, error } = await supabase
      .from('tables')
      .insert({
        ...table,
        qr_code: qrCode,
      })
      .select('*')
      .single()
    
    if (error) {
      console.error('Error creating table:', error)
      throw new Error(`Failed to create table: ${error.message}`)
    }
    
    return data
  },

  /**
   * Admin: Update a table
   */
  async updateTable(id: string, updates: Partial<Table>): Promise<Table> {
    const { data, error } = await supabase
      .from('tables')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select('*')
      .single()
    
    if (error) {
      console.error('Error updating table:', error)
      throw new Error(`Failed to update table: ${error.message}`)
    }
    
    return data
  },

  /**
   * Admin: Delete a table
   */
  async deleteTable(id: string): Promise<void> {
    const { error } = await supabase
      .from('tables')
      .delete()
      .eq('id', id)
    
    if (error) {
      console.error('Error deleting table:', error)
      throw new Error(`Failed to delete table: ${error.message}`)
    }
  },

  /**
   * Admin: Generate new QR code for a table
   */
  async regenerateQRCode(tableId: string): Promise<string> {
    const table = await this.getTable(tableId)
    if (!table) {
      throw new Error('Table not found')
    }
    
    const newQRCode = `table_${table.restaurant_id}_${table.table_number}_${Date.now()}`
    
    await this.updateTable(tableId, { qr_code: newQRCode })
    
    return newQRCode
  },

  /**
   * Admin: Toggle table active status
   */
  async toggleTableStatus(tableId: string): Promise<Table> {
    const table = await this.getTable(tableId)
    if (!table) {
      throw new Error('Table not found')
    }
    
    return this.updateTable(tableId, { is_active: !table.is_active })
  },
}

export const restaurantService = {
  /**
   * Get restaurant information by ID
   */
  async getRestaurant(restaurantId: string): Promise<Restaurant | null> {
    const { data, error } = await supabase
      .from('restaurants')
      .select('*')
      .eq('id', restaurantId)
      .single()
    
    if (error) {
      if (error.code === 'PGRST116') {
        return null // Restaurant not found
      }
      console.error('Error fetching restaurant:', error)
      throw new Error(`Failed to fetch restaurant: ${error.message}`)
    }
    
    return data
  },

  /**
   * Get all restaurants
   */
  async getRestaurants(): Promise<Restaurant[]> {
    const { data, error } = await supabase
      .from('restaurants')
      .select('*')
      .order('name')
    
    if (error) {
      console.error('Error fetching restaurants:', error)
      throw new Error(`Failed to fetch restaurants: ${error.message}`)
    }
    
    return data || []
  },

  /**
   * Admin: Create a new restaurant
   */
  async createRestaurant(restaurant: Omit<Restaurant, 'id' | 'created_at' | 'updated_at'>): Promise<Restaurant> {
    const { data, error } = await supabase
      .from('restaurants')
      .insert(restaurant)
      .select('*')
      .single()
    
    if (error) {
      console.error('Error creating restaurant:', error)
      throw new Error(`Failed to create restaurant: ${error.message}`)
    }
    
    return data
  },

  /**
   * Admin: Update a restaurant
   */
  async updateRestaurant(id: string, updates: Partial<Restaurant>): Promise<Restaurant> {
    const { data, error } = await supabase
      .from('restaurants')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select('*')
      .single()
    
    if (error) {
      console.error('Error updating restaurant:', error)
      throw new Error(`Failed to update restaurant: ${error.message}`)
    }
    
    return data
  },

  /**
   * Admin: Delete a restaurant
   */
  async deleteRestaurant(id: string): Promise<void> {
    const { error } = await supabase
      .from('restaurants')
      .delete()
      .eq('id', id)
    
    if (error) {
      console.error('Error deleting restaurant:', error)
      throw new Error(`Failed to delete restaurant: ${error.message}`)
    }
  },
}