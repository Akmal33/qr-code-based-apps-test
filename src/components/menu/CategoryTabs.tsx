import React from 'react'
import { Category } from '@/types'

interface CategoryTabsProps {
  categories: Category[]
  activeCategory: string
  onCategoryChange: (categoryId: string) => void
  className?: string
}

const CategoryTabs: React.FC<CategoryTabsProps> = ({
  categories,
  activeCategory,
  onCategoryChange,
  className = '',
}) => {
  const allCategories = [
    { id: 'all', name: 'All' },
    ...categories,
  ]

  return (
    <div className={`sticky top-0 bg-white z-40 border-b border-neutral-200 ${className}`}>
      <div className="container mx-auto px-4">
        <div className="flex overflow-x-auto scrollbar-thin py-4 space-x-1">
          {allCategories.map((category) => {
            const isActive = activeCategory === category.id
            
            return (
              <button
                key={category.id}
                onClick={() => onCategoryChange(category.id)}
                className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors duration-200 ${
                  isActive
                    ? 'bg-primary-600 text-white'
                    : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200 hover:text-neutral-800'
                }`}
              >
                {category.name}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default CategoryTabs