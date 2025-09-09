import React, { useState } from 'react'
import { useMenuItems, useCategories, useCreateMenuItem, useUpdateMenuItem, useDeleteMenuItem } from '@/hooks'
import { MenuItem, Category } from '@/types'
import { LoadingState, ErrorMessage, EmptyState } from '@/components/common/ErrorStates'
import { PlusIcon, PencilIcon, TrashIcon, PhotoIcon } from '@heroicons/react/24/outline'

// Mock restaurant ID - in real app this would come from authentication
const RESTAURANT_ID = 'restaurant-1'

interface MenuItemForm {
  name: string
  description: string
  price: string
  category_id: string
  image_url: string
  is_available: boolean
  dietary_restrictions: string[]
}

const MenuManagement: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null)
  const [formData, setFormData] = useState<MenuItemForm>({
    name: '',
    description: '',
    price: '',
    category_id: '',
    image_url: '',
    is_available: true,
    dietary_restrictions: [],
  })
  
  const {
    data: menuItems = [],
    isLoading: menuLoading,
    error: menuError,
    refetch: refetchMenu,
  } = useMenuItems(RESTAURANT_ID)
  
  const {
    data: categories = [],
    isLoading: categoriesLoading,
  } = useCategories(RESTAURANT_ID)
  
  const createItemMutation = useCreateMenuItem()
  const updateItemMutation = useUpdateMenuItem()
  const deleteItemMutation = useDeleteMenuItem()
  
  // Filter menu items by category
  const filteredItems = selectedCategory === 'all' 
    ? menuItems 
    : menuItems.filter(item => item.category_id === selectedCategory)
  
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    const itemData = {
      ...formData,
      price: parseFloat(formData.price),
      restaurant_id: RESTAURANT_ID,
      sort_order: 0,
    }
    
    try {
      if (editingItem) {
        await updateItemMutation.mutateAsync({
          id: editingItem.id,
          updates: itemData,
        })
      } else {
        await createItemMutation.mutateAsync(itemData as any)
      }
      
      // Reset form and close modal
      resetForm()
      setIsCreateModalOpen(false)
      setEditingItem(null)
      refetchMenu()
    } catch (error) {
      console.error('Failed to save menu item:', error)
    }
  }
  
  const handleEdit = (item: MenuItem) => {
    setEditingItem(item)
    setFormData({
      name: item.name,
      description: item.description || '',
      price: item.price.toString(),
      category_id: item.category_id,
      image_url: item.image_url || '',
      is_available: item.is_available,
      dietary_restrictions: item.dietary_restrictions || [],
    })
    setIsCreateModalOpen(true)
  }
  
  const handleDelete = async (itemId: string) => {
    if (confirm('Are you sure you want to delete this menu item?')) {
      try {
        await deleteItemMutation.mutateAsync(itemId)
        refetchMenu()
      } catch (error) {
        console.error('Failed to delete menu item:', error)
      }
    }
  }
  
  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      category_id: '',
      image_url: '',
      is_available: true,
      dietary_restrictions: [],
    })
  }
  
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price)
  }
  
  const dietaryOptions = [
    'Vegetarian', 'Vegan', 'Gluten-Free', 'Dairy-Free', 'Spicy', 'Nut-Free'
  ]
  
  if (menuLoading || categoriesLoading) {
    return <LoadingState message="Loading menu..." />
  }
  
  if (menuError) {
    return (
      <ErrorMessage
        title="Failed to Load Menu"
        message="Unable to load menu items. Please try again."
        onRetry={refetchMenu}
      />
    )
  }
  
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-neutral-900">Menu Management</h2>
        <button
          onClick={() => {
            resetForm()
            setEditingItem(null)
            setIsCreateModalOpen(true)
          }}
          className="btn-primary flex items-center space-x-2"
        >
          <PlusIcon className="h-5 w-5" />
          <span>Add Menu Item</span>
        </button>
      </div>
      
      {/* Category filter */}
      <div className="flex space-x-1 mb-6 bg-neutral-100 rounded-lg p-1">
        <button
          onClick={() => setSelectedCategory('all')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            selectedCategory === 'all'
              ? 'bg-white text-primary-600 shadow-sm'
              : 'text-neutral-600 hover:text-neutral-800'
          }`}
        >
          All Items ({menuItems.length})
        </button>
        {categories.map((category) => {
          const categoryCount = menuItems.filter(item => item.category_id === category.id).length
          return (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                selectedCategory === category.id
                  ? 'bg-white text-primary-600 shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-800'
              }`}
            >
              {category.name} ({categoryCount})
            </button>
          )
        })}
      </div>
      
      {/* Menu items grid */}
      {filteredItems.length === 0 ? (
        <EmptyState
          title="No menu items found"
          description="Create your first menu item to get started."
          action={{
            label: 'Add Menu Item',
            onClick: () => setIsCreateModalOpen(true),
          }}
          icon={<div className="text-6xl mb-4">🍽️</div>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => (
            <div key={item.id} className="bg-white rounded-lg shadow-soft overflow-hidden">
              {/* Item image */}
              <div className="aspect-w-16 aspect-h-12">
                {item.image_url ? (
                  <img
                    src={item.image_url}
                    alt={item.name}
                    className="w-full h-48 object-cover"
                  />
                ) : (
                  <div className="w-full h-48 bg-neutral-200 flex items-center justify-center">
                    <PhotoIcon className="h-12 w-12 text-neutral-400" />
                  </div>
                )}
                
                {/* Availability overlay */}
                {!item.is_available && (
                  <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                    <span className="bg-red-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                      Unavailable
                    </span>
                  </div>
                )}
              </div>
              
              {/* Item details */}
              <div className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-neutral-900 flex-1">
                    {item.name}
                  </h3>
                  <span className="font-bold text-primary-600 ml-2">
                    {formatPrice(item.price)}
                  </span>
                </div>
                
                {item.description && (
                  <p className="text-sm text-neutral-600 mb-3 line-clamp-2">
                    {item.description}
                  </p>
                )}
                
                {/* Category */}
                <div className="text-xs text-neutral-500 mb-3">
                  Category: {categories.find(c => c.id === item.category_id)?.name || 'Unknown'}
                </div>
                
                {/* Dietary restrictions */}
                {item.dietary_restrictions && item.dietary_restrictions.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-3">
                    {item.dietary_restrictions.map((restriction) => (
                      <span
                        key={restriction}
                        className="px-2 py-1 bg-neutral-100 text-neutral-700 rounded-full text-xs"
                      >
                        {restriction}
                      </span>
                    ))}
                  </div>
                )}
                
                {/* Actions */}
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleEdit(item)}
                    className="flex-1 btn-secondary text-sm flex items-center justify-center space-x-1"
                  >
                    <PencilIcon className="h-4 w-4" />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="px-3 py-2 bg-red-100 text-red-700 hover:bg-red-200 rounded-lg text-sm transition-colors"
                    disabled={deleteItemMutation.isLoading}
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      
      {/* Create/Edit Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-neutral-200 p-4">
              <h3 className="text-lg font-bold text-neutral-900">
                {editingItem ? 'Edit Menu Item' : 'Add New Menu Item'}
              </h3>
            </div>
            
            <form onSubmit={handleFormSubmit} className="p-4 space-y-4">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  Item Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="input"
                  required
                />
              </div>
              
              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="input resize-none h-20"
                  placeholder="Describe the item..."
                />
              </div>
              
              {/* Price and Category */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Price *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: e.target.value})}
                    className="input"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Category *
                  </label>
                  <select
                    value={formData.category_id}
                    onChange={(e) => setFormData({...formData, category_id: e.target.value})}
                    className="input"
                    required
                  >
                    <option value="">Select category</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              
              {/* Image URL */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  Image URL
                </label>
                <input
                  type="url"
                  value={formData.image_url}
                  onChange={(e) => setFormData({...formData, image_url: e.target.value})}
                  className="input"
                  placeholder="https://example.com/image.jpg"
                />
              </div>
              
              {/* Dietary restrictions */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Dietary Restrictions
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {dietaryOptions.map((option) => (
                    <label key={option} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={formData.dietary_restrictions.includes(option)}
                        onChange={(e) => {
                          const restrictions = e.target.checked
                            ? [...formData.dietary_restrictions, option]
                            : formData.dietary_restrictions.filter(r => r !== option)
                          setFormData({...formData, dietary_restrictions: restrictions})
                        }}
                        className="rounded border-neutral-300"
                      />
                      <span className="text-sm">{option}</span>
                    </label>
                  ))}
                </div>
              </div>
              
              {/* Availability */}
              <div>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={formData.is_available}
                    onChange={(e) => setFormData({...formData, is_available: e.target.checked})}
                    className="rounded border-neutral-300"
                  />
                  <span className="text-sm font-medium">Available for ordering</span>
                </label>
              </div>
              
              {/* Actions */}
              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreateModalOpen(false)
                    setEditingItem(null)
                    resetForm()
                  }}
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 btn-primary"
                  disabled={createItemMutation.isLoading || updateItemMutation.isLoading}
                >
                  {editingItem ? 'Update Item' : 'Create Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default MenuManagement