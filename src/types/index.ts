// Core Domain Types
export interface Restaurant {
  id: string
  name: string
  description?: string
  logo_url?: string
  created_at: string
  updated_at: string
}

export interface Table {
  id: string
  restaurant_id: string
  table_number: string
  qr_code: string
  is_active: boolean
  restaurant?: Restaurant
  created_at: string
  updated_at: string
}

export interface Category {
  id: string
  restaurant_id: string
  name: string
  sort_order: number
  created_at: string
  updated_at: string
}

export interface MenuItem {
  id: string
  restaurant_id: string
  category_id: string
  name: string
  description?: string
  price: number
  image_url?: string
  is_available: boolean
  dietary_restrictions?: string[]
  sort_order: number
  category?: Category
  created_at: string
  updated_at: string
}

export interface CartItem {
  id: string
  name: string
  price: number
  image_url?: string
  quantity: number
  special_instructions?: string
  total: number
}

export interface Order {
  id: string
  table_id: string
  items: OrderItem[]
  total_amount: number
  status: OrderStatus
  customer_notes?: string
  estimated_time?: number
  table?: Table
  created_at: string
  updated_at: string
}

export interface OrderItem {
  menu_item_id: string
  name: string
  price: number
  quantity: number
  special_instructions?: string
  total: number
}

export type OrderStatus = 
  | 'pending' 
  | 'confirmed' 
  | 'preparing' 
  | 'ready' 
  | 'delivered' 
  | 'cancelled'

// Component Props Types
export interface MenuPageProps {
  tableId: string
  restaurantId: string
}

export interface MenuItemCardProps {
  item: MenuItem
  onAddToCart: (item: MenuItem, quantity: number, instructions?: string) => void
  isOutOfStock: boolean
}

export interface CartSidebarProps {
  items: CartItem[]
  isOpen: boolean
  onClose: () => void
  onUpdateQuantity: (itemId: string, quantity: number) => void
  onRemoveItem: (itemId: string) => void
  onCheckout: () => void
}

export interface OrderStatusProps {
  orderId: string
  tableId: string
}

// State Types
export interface MenuPageState {
  categories: Category[]
  menuItems: MenuItem[]
  cart: CartItem[]
  selectedCategory: string
  isLoading: boolean
}

export interface OrderState {
  status: OrderStatus
  items: OrderItem[]
  totalAmount: number
  estimatedTime: number
}

// API Types
export interface CreateOrderData {
  tableId: string
  items: CartItem[]
  totalAmount: number
  notes?: string
  restaurantId: string
}

export interface UpdateOrderData {
  status?: OrderStatus
  estimated_time?: number
  customer_notes?: string
}

// Error Types
export interface ApiError {
  message: string
  code?: string
  details?: any
}

// Session Types
export interface QRSession {
  tableId: string
  restaurantId: string
  sessionId: string
  isValid: boolean
}

export interface SessionInfo {
  table: Table
  restaurant: Restaurant
  sessionId: string
}

// Form Types
export interface CheckoutForm {
  customer_notes?: string
  special_requests?: string
}

export interface MenuItemForm {
  name: string
  description?: string
  price: number
  category_id: string
  image_url?: string
  is_available: boolean
  dietary_restrictions?: string[]
}

// Filter Types
export interface MenuFilters {
  category?: string
  available_only?: boolean
  dietary_restrictions?: string[]
  price_range?: {
    min: number
    max: number
  }
}

// Utility Types
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P]
}

export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface PaginatedResponse<T> {
  data: T[]
  meta: PaginationMeta
}

// Theme Types
export interface ThemeColors {
  primary: string
  secondary: string
  accent: string
  neutral: string
  success: string
  warning: string
  error: string
}

// Navigation Types
export interface Route {
  path: string
  element: React.ComponentType
  protected?: boolean
}

// Real-time Types
export interface OrderUpdate {
  order_id: string
  status: OrderStatus
  estimated_time?: number
  timestamp: string
}

export interface NotificationPayload {
  type: 'order_update' | 'new_order' | 'order_ready'
  data: any
  timestamp: string
}