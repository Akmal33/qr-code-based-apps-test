import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { menuService } from '@/services'
import { MenuItem, Category } from '@/types'
import toast from 'react-hot-toast'

/**
 * Hook to fetch menu items for a restaurant
 */
export const useMenuItems = (restaurantId: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['menu', 'items', restaurantId],
    queryFn: () => menuService.getMenuItems(restaurantId),
    enabled: enabled && !!restaurantId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
    onError: (error: any) => {
      console.error('Failed to fetch menu items:', error)
      toast.error('Failed to load menu items')
    },
  })
}

/**
 * Hook to fetch categories for a restaurant
 */
export const useCategories = (restaurantId: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['menu', 'categories', restaurantId],
    queryFn: () => menuService.getCategories(restaurantId),
    enabled: enabled && !!restaurantId,
    staleTime: 10 * 60 * 1000, // 10 minutes
    cacheTime: 15 * 60 * 1000, // 15 minutes
    onError: (error: any) => {
      console.error('Failed to fetch categories:', error)
      toast.error('Failed to load menu categories')
    },
  })
}

/**
 * Hook to fetch menu items by category
 */
export const useMenuItemsByCategory = (
  restaurantId: string, 
  categoryId: string, 
  enabled: boolean = true
) => {
  return useQuery({
    queryKey: ['menu', 'items', restaurantId, 'category', categoryId],
    queryFn: () => menuService.getMenuItemsByCategory(restaurantId, categoryId),
    enabled: enabled && !!restaurantId && !!categoryId,
    staleTime: 5 * 60 * 1000,
    cacheTime: 10 * 60 * 1000,
    onError: (error: any) => {
      console.error('Failed to fetch menu items by category:', error)
      toast.error('Failed to load menu items for this category')
    },
  })
}

/**
 * Hook to search menu items
 */
export const useMenuSearch = (restaurantId: string, query: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['menu', 'search', restaurantId, query],
    queryFn: () => menuService.searchMenuItems(restaurantId, query),
    enabled: enabled && !!restaurantId && !!query && query.length >= 2,
    staleTime: 2 * 60 * 1000, // 2 minutes
    cacheTime: 5 * 60 * 1000, // 5 minutes
    onError: (error: any) => {
      console.error('Failed to search menu items:', error)
      toast.error('Failed to search menu items')
    },
  })
}

/**
 * Hook to get a single menu item
 */
export const useMenuItem = (itemId: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['menu', 'item', itemId],
    queryFn: () => menuService.getMenuItem(itemId),
    enabled: enabled && !!itemId,
    staleTime: 10 * 60 * 1000,
    cacheTime: 15 * 60 * 1000,
    onError: (error: any) => {
      console.error('Failed to fetch menu item:', error)
      toast.error('Failed to load menu item details')
    },
  })
}

/**
 * Hook to create a new menu item (Admin)
 */
export const useCreateMenuItem = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (menuItem: Omit<MenuItem, 'id' | 'created_at' | 'updated_at'>) =>
      menuService.createMenuItem(menuItem),
    onSuccess: (newItem) => {
      // Invalidate and refetch menu queries
      queryClient.invalidateQueries(['menu', 'items', newItem.restaurant_id])
      queryClient.invalidateQueries(['menu', 'categories', newItem.restaurant_id])
      
      toast.success('Menu item created successfully!')
    },
    onError: (error: any) => {
      console.error('Failed to create menu item:', error)
      toast.error('Failed to create menu item')
    },
  })
}

/**
 * Hook to update a menu item (Admin)
 */
export const useUpdateMenuItem = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<MenuItem> }) =>
      menuService.updateMenuItem(id, updates),
    onSuccess: (updatedItem) => {
      // Update specific item cache
      queryClient.setQueryData(['menu', 'item', updatedItem.id], updatedItem)
      
      // Invalidate related queries
      queryClient.invalidateQueries(['menu', 'items', updatedItem.restaurant_id])
      
      toast.success('Menu item updated successfully!')
    },
    onError: (error: any) => {
      console.error('Failed to update menu item:', error)
      toast.error('Failed to update menu item')
    },
  })
}

/**
 * Hook to delete a menu item (Admin)
 */
export const useDeleteMenuItem = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => menuService.deleteMenuItem(id),
    onSuccess: (_, deletedId) => {
      // Remove from cache
      queryClient.removeQueries(['menu', 'item', deletedId])
      
      // Invalidate menu lists
      queryClient.invalidateQueries(['menu', 'items'])
      
      toast.success('Menu item deleted successfully!')
    },
    onError: (error: any) => {
      console.error('Failed to delete menu item:', error)
      toast.error('Failed to delete menu item')
    },
  })
}

/**
 * Hook to create a category (Admin)
 */
export const useCreateCategory = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (category: Omit<Category, 'id' | 'created_at' | 'updated_at'>) =>
      menuService.createCategory(category),
    onSuccess: (newCategory) => {
      queryClient.invalidateQueries(['menu', 'categories', newCategory.restaurant_id])
      toast.success('Category created successfully!')
    },
    onError: (error: any) => {
      console.error('Failed to create category:', error)
      toast.error('Failed to create category')
    },
  })
}

/**
 * Hook to update a category (Admin)
 */
export const useUpdateCategory = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Category> }) =>
      menuService.updateCategory(id, updates),
    onSuccess: (updatedCategory) => {
      queryClient.invalidateQueries(['menu', 'categories', updatedCategory.restaurant_id])
      toast.success('Category updated successfully!')
    },
    onError: (error: any) => {
      console.error('Failed to update category:', error)
      toast.error('Failed to update category')
    },
  })
}

/**
 * Hook to delete a category (Admin)
 */
export const useDeleteCategory = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => menuService.deleteCategory(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['menu', 'categories'])
      toast.success('Category deleted successfully!')
    },
    onError: (error: any) => {
      console.error('Failed to delete category:', error)
      toast.error('Failed to delete category')
    },
  })
}