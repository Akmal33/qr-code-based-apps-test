import { supabase } from '@/lib/supabase'
import { MenuItem, Category, Restaurant } from '@/types'

export const menuService = {
  /**
   * Get all menu items for a restaurant with categories
   */
  async getMenuItems(restaurantId: string): Promise<MenuItem[]> {
    const { data, error } = await supabase
      .from('menu_items')
      .select(`
        *,
        categories (
          id,
          name,
          sort_order
        )
      `)
      .eq('restaurant_id', restaurantId)
      .eq('is_available', true)
      .order('sort_order')
    
    if (error) {
      console.error('Error fetching menu items:', error)
      throw new Error(`Failed to fetch menu items: ${error.message}`)
    }
    
    return data || []
  },

  /**
   * Get all categories for a restaurant
   */
  async getCategories(restaurantId: string): Promise<Category[]> {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('restaurant_id', restaurantId)
      .order('sort_order')
    
    if (error) {
      console.error('Error fetching categories:', error)
      throw new Error(`Failed to fetch categories: ${error.message}`)
    }
    
    return data || []
  },

  /**
   * Get menu items by category
   */
  async getMenuItemsByCategory(restaurantId: string, categoryId: string): Promise<MenuItem[]> {
    const { data, error } = await supabase
      .from('menu_items')
      .select(`
        *,
        categories (
          id,
          name,
          sort_order
        )
      `)
      .eq('restaurant_id', restaurantId)
      .eq('category_id', categoryId)
      .eq('is_available', true)
      .order('sort_order')
    
    if (error) {
      console.error('Error fetching menu items by category:', error)
      throw new Error(`Failed to fetch menu items by category: ${error.message}`)
    }
    
    return data || []
  },

  /**
   * Get a single menu item by ID
   */
  async getMenuItem(id: string): Promise<MenuItem | null> {
    const { data, error } = await supabase
      .from('menu_items')
      .select(`
        *,
        categories (
          id,
          name,
          sort_order
        )
      `)
      .eq('id', id)
      .single()
    
    if (error) {
      if (error.code === 'PGRST116') {
        return null // Item not found
      }
      console.error('Error fetching menu item:', error)
      throw new Error(`Failed to fetch menu item: ${error.message}`)
    }
    
    return data
  },

  /**
   * Search menu items by name or description
   */
  async searchMenuItems(restaurantId: string, query: string): Promise<MenuItem[]> {
    const { data, error } = await supabase
      .from('menu_items')
      .select(`
        *,
        categories (
          id,
          name,
          sort_order
        )
      `)
      .eq('restaurant_id', restaurantId)
      .eq('is_available', true)
      .or(`name.ilike.%${query}%,description.ilike.%${query}%`)
      .order('sort_order')
    
    if (error) {
      console.error('Error searching menu items:', error)
      throw new Error(`Failed to search menu items: ${error.message}`)
    }
    
    return data || []
  },

  /**
   * Admin: Create a new menu item
   */
  async createMenuItem(menuItem: Omit<MenuItem, 'id' | 'created_at' | 'updated_at'>): Promise<MenuItem> {
    const { data, error } = await supabase
      .from('menu_items')
      .insert(menuItem)
      .select(`
        *,
        categories (
          id,
          name,
          sort_order
        )
      `)
      .single()
    
    if (error) {
      console.error('Error creating menu item:', error)
      throw new Error(`Failed to create menu item: ${error.message}`)
    }
    
    return data
  },

  /**
   * Admin: Update a menu item
   */
  async updateMenuItem(id: string, updates: Partial<MenuItem>): Promise<MenuItem> {
    const { data, error } = await supabase
      .from('menu_items')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select(`
        *,
        categories (
          id,
          name,
          sort_order
        )
      `)
      .single()
    
    if (error) {
      console.error('Error updating menu item:', error)
      throw new Error(`Failed to update menu item: ${error.message}`)
    }
    
    return data
  },

  /**
   * Admin: Delete a menu item (soft delete by setting is_available to false)
   */
  async deleteMenuItem(id: string): Promise<void> {
    const { error } = await supabase
      .from('menu_items')
      .update({ 
        is_available: false,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
    
    if (error) {
      console.error('Error deleting menu item:', error)
      throw new Error(`Failed to delete menu item: ${error.message}`)
    }
  },

  /**
   * Admin: Create a new category
   */
  async createCategory(category: Omit<Category, 'id' | 'created_at' | 'updated_at'>): Promise<Category> {
    const { data, error } = await supabase
      .from('categories')
      .insert(category)
      .select('*')
      .single()
    
    if (error) {
      console.error('Error creating category:', error)
      throw new Error(`Failed to create category: ${error.message}`)
    }
    
    return data
  },

  /**
   * Admin: Update a category
   */
  async updateCategory(id: string, updates: Partial<Category>): Promise<Category> {
    const { data, error } = await supabase
      .from('categories')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select('*')
      .single()
    
    if (error) {
      console.error('Error updating category:', error)
      throw new Error(`Failed to update category: ${error.message}`)
    }
    
    return data
  },

  /**
   * Admin: Delete a category
   */
  async deleteCategory(id: string): Promise<void> {
    const { error } = await supabase
      .from('categories')
      .delete()
      .eq('id', id)
    
    if (error) {
      console.error('Error deleting category:', error)
      throw new Error(`Failed to delete category: ${error.message}`)
    }
  },
}