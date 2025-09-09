# QR Code-Based Food & Beverage Ordering System

## Overview

A web-based QR code ordering system that enables customers to scan table-specific QR codes with their mobile devices to access a digital menu and place orders directly through a responsive web interface. The system eliminates the need for app downloads and provides seamless ordering experience for restaurants.

### Key Features
- Table-specific QR codes linking to unique ordering sessions
- Mobile-responsive web interface (no app required)
- Real-time menu browsing and ordering
- Order management and status tracking
- Admin panel for menu and order management
- Netlify-ready static deployment

### Target Users
- **Customers**: Restaurant diners using mobile devices
- **Restaurant Staff**: Waiters and kitchen staff managing orders
- **Restaurant Managers**: Admin users managing menu and settings

## Technology Stack & Dependencies

### Frontend Framework
- **React 18+** with TypeScript for type safety
- **Vite** for fast development and optimized builds
- **React Router** for client-side navigation

### UI Framework & Styling
- **Tailwind CSS** for utility-first responsive design
- **Headless UI** for accessible component primitives
- **Heroicons** for consistent iconography
- **Framer Motion** for smooth animations and transitions

### State Management
- **Zustand** for lightweight state management
- **React Query (TanStack Query)** for server state management
- **LocalStorage** for order persistence

### Backend Services
- **Supabase** for database, authentication, and real-time subscriptions
- **Netlify Functions** for serverless API endpoints
- **Stripe** for payment processing

### Development Tools
- **ESLint + Prettier** for code quality
- **Husky** for git hooks
- **Vitest** for unit testing
- **Playwright** for e2e testing

## Component Architecture

### Component Hierarchy

```mermaid
graph TD
    A[App] --> B[Router]
    B --> C[MenuPage]
    B --> D[OrderPage]
    B --> E[AdminDashboard]
    B --> F[ErrorBoundary]
    
    C --> G[MenuHeader]
    C --> H[CategoryTabs]
    C --> I[MenuGrid]
    C --> J[CartSidebar]
    
    I --> K[MenuItemCard]
    I --> L[MenuItemModal]
    
    J --> M[CartItem]
    J --> N[CheckoutButton]
    
    D --> O[OrderStatus]
    D --> P[OrderSummary]
    
    E --> Q[MenuManagement]
    E --> R[OrderManagement]
    E --> S[TableManagement]
```

### Core Components

#### MenuPage Component
```typescript
interface MenuPageProps {
  tableId: string;
  restaurantId: string;
}

interface MenuPageState {
  categories: Category[];
  menuItems: MenuItem[];
  cart: CartItem[];
  selectedCategory: string;
  isLoading: boolean;
}
```

**Responsibilities:**
- Display categorized menu items
- Handle item selection and cart management
- Manage QR code session validation
- Responsive grid layout for mobile/tablet/desktop

#### MenuItemCard Component
```typescript
interface MenuItemCardProps {
  item: MenuItem;
  onAddToCart: (item: MenuItem, quantity: number) => void;
  isOutOfStock: boolean;
}
```

**Features:**
- Image optimization and lazy loading
- Price display with currency formatting
- Quantity selector with validation
- Dietary restriction indicators
- Add to cart animation

#### CartSidebar Component
```typescript
interface CartSidebarProps {
  items: CartItem[];
  isOpen: boolean;
  onClose: () => void;
  onUpdateQuantity: (itemId: string, quantity: number) => void;
  onRemoveItem: (itemId: string) => void;
  onCheckout: () => void;
}
```

**Features:**
- Sliding drawer animation
- Real-time total calculation
- Order note functionality
- Checkout validation

#### OrderStatus Component
```typescript
interface OrderStatusProps {
  orderId: string;
  tableId: string;
}

interface OrderState {
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered';
  items: OrderItem[];
  totalAmount: number;
  estimatedTime: number;
}
```

**Features:**
- Real-time order status updates
- Progress indicator with animations
- Estimated preparation time
- Order modification options (if allowed)

### Props/State Management

#### Global State (Zustand)
```typescript
interface AppState {
  // Session Management
  currentTable: Table | null;
  sessionId: string | null;
  
  // Cart Management
  cart: CartItem[];
  cartTotal: number;
  
  // UI State
  isMobile: boolean;
  isCartOpen: boolean;
  currentCategory: string;
  
  // Actions
  addToCart: (item: MenuItem, quantity: number) => void;
  updateCartItem: (itemId: string, quantity: number) => void;
  removeFromCart: (itemId: string) => void;
  clearCart: () => void;
  setCurrentTable: (table: Table) => void;
}
```

#### Server State (React Query)
```typescript
// Menu Data
const useMenuItems = (restaurantId: string) => {
  return useQuery(['menu', restaurantId], fetchMenuItems);
};

// Order Management
const useCreateOrder = () => {
  return useMutation(createOrder, {
    onSuccess: (order) => {
      // Navigate to order status page
      // Clear cart
      // Send confirmation
    }
  });
};

// Real-time Order Updates
const useOrderStatus = (orderId: string) => {
  return useSubscription(['order', orderId], {
    onData: (orderUpdate) => {
      // Update order status
      // Show notifications
    }
  });
};
```

### Lifecycle Methods/Hooks

#### QR Code Session Hook
```typescript
const useQRSession = (tableId: string) => {
  useEffect(() => {
    // Validate QR code and table
    // Initialize session
    // Set table context
    // Load restaurant data
  }, [tableId]);
  
  return {
    isValidSession,
    tableInfo,
    restaurantInfo,
    sessionError
  };
};
```

#### Cart Persistence Hook
```typescript
const useCartPersistence = () => {
  useEffect(() => {
    // Load cart from localStorage on mount
    // Save cart changes to localStorage
    // Clear on successful order
  }, [cart]);
};
```

### Component Usage Examples

#### Menu Page Integration
```typescript
function MenuPage() {
  const { tableId } = useParams();
  const { isValidSession, tableInfo } = useQRSession(tableId);
  const { data: menuItems } = useMenuItems(tableInfo?.restaurantId);
  
  if (!isValidSession) {
    return <ErrorPage message="Invalid QR code" />;
  }
  
  return (
    <div className="min-h-screen bg-gray-50">
      <MenuHeader restaurant={tableInfo.restaurant} table={tableInfo} />
      <CategoryTabs categories={categories} />
      <MenuGrid items={menuItems} />
      <CartSidebar />
    </div>
  );
}
```

## Routing & Navigation

### Route Structure
```typescript
const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    errorElement: <ErrorBoundary />,
    children: [
      {
        path: "/table/:tableId",
        element: <MenuPage />,
        loader: validateTableAccess,
      },
      {
        path: "/order/:orderId",
        element: <OrderStatusPage />,
      },
      {
        path: "/admin",
        element: <AdminDashboard />,
        children: [
          {
            path: "menu",
            element: <MenuManagement />,
          },
          {
            path: "orders",
            element: <OrderManagement />,
          },
          {
            path: "tables",
            element: <TableManagement />,
          },
        ],
      },
    ],
  },
]);
```

### URL Patterns
- `/table/{tableId}` - Main menu interface for specific table
- `/order/{orderId}` - Order status and tracking
- `/admin/menu` - Menu item management
- `/admin/orders` - Order management dashboard
- `/admin/tables` - Table and QR code management

### Navigation Flow
```mermaid
graph TD
    A[QR Code Scan] --> B[Table Validation]
    B --> C[Menu Page /table/{tableId}]
    C --> D[Add Items to Cart]
    D --> E[Checkout Process]
    E --> F[Order Confirmation]
    F --> G[Order Status /order/{orderId}]
    G --> H[Order Complete]
    
    I[Admin Access] --> J[Dashboard /admin]
    J --> K[Menu Management]
    J --> L[Order Management]
    J --> M[Table Management]
```

## Styling Strategy

### Tailwind CSS Configuration
```typescript
// tailwind.config.js
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f9ff',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        },
        accent: {
          500: '#f59e0b',
          600: '#d97706',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
      }
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/aspect-ratio'),
  ],
};
```

### Mobile-First Responsive Design
```css
/* Base styles for mobile */
.menu-grid {
  @apply grid grid-cols-1 gap-4 p-4;
}

/* Tablet breakpoint */
@screen md {
  .menu-grid {
    @apply grid-cols-2 gap-6 p-6;
  }
}

/* Desktop breakpoint */
@screen lg {
  .menu-grid {
    @apply grid-cols-3 gap-8 p-8;
  }
}
```

### Component Styling Patterns
```typescript
// Styled component variants
const buttonVariants = {
  primary: 'bg-primary-600 hover:bg-primary-700 text-white',
  secondary: 'bg-gray-200 hover:bg-gray-300 text-gray-900',
  accent: 'bg-accent-500 hover:bg-accent-600 text-white',
};

const cardStyles = {
  base: 'bg-white rounded-lg shadow-md overflow-hidden',
  interactive: 'hover:shadow-lg transition-shadow duration-200',
  selected: 'ring-2 ring-primary-500',
};
```

## State Management

### Zustand Store Architecture
```typescript
// stores/appStore.ts
interface AppStore {
  // Cart State
  cart: CartItem[];
  cartTotal: number;
  
  // Session State
  currentTable: Table | null;
  sessionId: string | null;
  
  // UI State
  isCartOpen: boolean;
  currentCategory: string;
  
  // Cart Actions
  addToCart: (item: MenuItem, quantity: number) => void;
  updateCartItem: (itemId: string, quantity: number) => void;
  removeFromCart: (itemId: string) => void;
  clearCart: () => void;
  
  // Session Actions
  initializeSession: (tableId: string) => Promise<void>;
  
  // UI Actions
  toggleCart: () => void;
  setCurrentCategory: (category: string) => void;
}

const useAppStore = create<AppStore>((set, get) => ({
  // Initial state
  cart: [],
  cartTotal: 0,
  currentTable: null,
  sessionId: null,
  isCartOpen: false,
  currentCategory: 'all',
  
  // Implementation
  addToCart: (item, quantity) => {
    set((state) => {
      const existingItem = state.cart.find(cartItem => cartItem.id === item.id);
      
      if (existingItem) {
        return {
          cart: state.cart.map(cartItem =>
            cartItem.id === item.id
              ? { ...cartItem, quantity: cartItem.quantity + quantity }
              : cartItem
          ),
          cartTotal: calculateTotal(updatedCart),
        };
      }
      
      const newCart = [...state.cart, { ...item, quantity }];
      return {
        cart: newCart,
        cartTotal: calculateTotal(newCart),
      };
    });
  },
  
  // Other actions...
}));
```

### React Query Integration
```typescript
// hooks/useMenuData.ts
export const useMenuItems = (restaurantId: string) => {
  return useQuery({
    queryKey: ['menu', restaurantId],
    queryFn: () => supabase
      .from('menu_items')
      .select('*, categories(*)')
      .eq('restaurant_id', restaurantId)
      .eq('is_available', true),
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
  });
};

export const useCreateOrder = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: createOrder,
    onSuccess: (newOrder) => {
      // Invalidate and refetch orders
      queryClient.invalidateQueries(['orders']);
      
      // Update specific order cache
      queryClient.setQueryData(['order', newOrder.id], newOrder);
      
      // Clear cart
      useAppStore.getState().clearCart();
    },
    onError: (error) => {
      toast.error('Failed to create order. Please try again.');
    },
  });
};
```

## API Integration Layer

### Supabase Client Configuration
```typescript
// lib/supabase.ts
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});
```

### API Service Layer
```typescript
// services/menuService.ts
export const menuService = {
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
      .order('sort_order');
    
    if (error) throw error;
    return data;
  },
  
  async updateMenuItem(id: string, updates: Partial<MenuItem>): Promise<MenuItem> {
    const { data, error } = await supabase
      .from('menu_items')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },
};

// services/orderService.ts
export const orderService = {
  async createOrder(orderData: CreateOrderData): Promise<Order> {
    const { data, error } = await supabase
      .from('orders')
      .insert({
        table_id: orderData.tableId,
        items: orderData.items,
        total_amount: orderData.totalAmount,
        status: 'pending',
        customer_notes: orderData.notes,
      })
      .select()
      .single();
    
    if (error) throw error;
    
    // Send real-time notification to kitchen
    await supabase
      .from('order_notifications')
      .insert({
        order_id: data.id,
        type: 'new_order',
        restaurant_id: orderData.restaurantId,
      });
    
    return data;
  },
  
  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<Order> {
    const { data, error } = await supabase
      .from('orders')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', orderId)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },
};
```

### Real-time Subscriptions
```typescript
// hooks/useOrderUpdates.ts
export const useOrderUpdates = (orderId: string) => {
  const [orderStatus, setOrderStatus] = useState<OrderStatus>('pending');
  
  useEffect(() => {
    const subscription = supabase
      .channel(`order-${orderId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'orders',
          filter: `id=eq.${orderId}`,
        },
        (payload) => {
          setOrderStatus(payload.new.status);
          
          // Show notification to customer
          if (payload.new.status === 'ready') {
            toast.success('Your order is ready for pickup!');
          }
        }
      )
      .subscribe();
    
    return () => {
      subscription.unsubscribe();
    };
  }, [orderId]);
  
  return orderStatus;
};
```

## Testing Strategy

### Unit Testing with Vitest
```typescript
// tests/components/MenuItemCard.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { MenuItemCard } from '../MenuItemCard';

describe('MenuItemCard', () => {
  const mockMenuItem = {
    id: '1',
    name: 'Burger',
    price: 12.99,
    description: 'Delicious burger',
    image_url: '/burger.jpg',
    is_available: true,
  };
  
  it('renders menu item information correctly', () => {
    render(
      <MenuItemCard 
        item={mockMenuItem} 
        onAddToCart={vi.fn()} 
        isOutOfStock={false} 
      />
    );
    
    expect(screen.getByText('Burger')).toBeInTheDocument();
    expect(screen.getByText('$12.99')).toBeInTheDocument();
    expect(screen.getByText('Delicious burger')).toBeInTheDocument();
  });
  
  it('calls onAddToCart when add button is clicked', () => {
    const mockAddToCart = vi.fn();
    
    render(
      <MenuItemCard 
        item={mockMenuItem} 
        onAddToCart={mockAddToCart} 
        isOutOfStock={false} 
      />
    );
    
    fireEvent.click(screen.getByText('Add to Cart'));
    expect(mockAddToCart).toHaveBeenCalledWith(mockMenuItem, 1);
  });
});
```

### Integration Testing
```typescript
// tests/integration/orderFlow.test.tsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { App } from '../App';

describe('Order Flow Integration', () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  
  const renderWithProviders = (initialEntries = ['/table/1']) => {
    return render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={initialEntries}>
          <App />
        </MemoryRouter>
      </QueryClientProvider>
    );
  };
  
  it('completes full order flow', async () => {
    renderWithProviders();
    
    // Wait for menu to load
    await waitFor(() => {
      expect(screen.getByText('Menu')).toBeInTheDocument();
    });
    
    // Add item to cart
    fireEvent.click(screen.getByText('Add to Cart'));
    
    // Open cart
    fireEvent.click(screen.getByText('Cart (1)'));
    
    // Proceed to checkout
    fireEvent.click(screen.getByText('Checkout'));
    
    // Verify order creation
    await waitFor(() => {
      expect(screen.getByText('Order Confirmed')).toBeInTheDocument();
    });
  });
});
```

### E2E Testing with Playwright
```typescript
// tests/e2e/qr-ordering.spec.ts
import { test, expect } from '@playwright/test';

test.describe('QR Code Ordering System', () => {
  test('customer can scan QR and place order', async ({ page }) => {
    // Navigate to table via QR code URL
    await page.goto('/table/table-123');
    
    // Verify menu loads
    await expect(page.locator('h1')).toContainText('Menu');
    
    // Add item to cart
    await page.locator('[data-testid="menu-item-1"] button').click();
    
    // Verify cart updates
    await expect(page.locator('[data-testid="cart-badge"]')).toContainText('1');
    
    // Open cart
    await page.locator('[data-testid="cart-button"]').click();
    
    // Proceed to checkout
    await page.locator('[data-testid="checkout-button"]').click();
    
    // Fill order details
    await page.locator('[data-testid="customer-name"]').fill('John Doe');
    await page.locator('[data-testid="order-notes"]').fill('No onions please');
    
    // Submit order
    await page.locator('[data-testid="submit-order"]').click();
    
    // Verify order confirmation
    await expect(page.locator('[data-testid="order-status"]')).toContainText('Order Confirmed');
  });
  
  test('admin can manage menu items', async ({ page }) => {
    await page.goto('/admin/menu');
    
    // Login as admin
    await page.locator('[data-testid="admin-login"]').click();
    
    // Add new menu item
    await page.locator('[data-testid="add-item-button"]').click();
    await page.locator('[data-testid="item-name"]').fill('New Dish');
    await page.locator('[data-testid="item-price"]').fill('15.99');
    await page.locator('[data-testid="save-item"]').click();
    
    // Verify item appears in list
    await expect(page.locator('[data-testid="menu-items-list"]')).toContainText('New Dish');
  });
});
```