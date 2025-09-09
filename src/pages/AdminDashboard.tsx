import React from 'react'
import { Outlet, NavLink } from 'react-router-dom'

const AdminDashboard: React.FC = () => {
  const navItems = [
    { path: 'orders', label: 'Orders', icon: '📋' },
    { path: 'menu', label: 'Menu', icon: '🍽️' },
    { path: 'tables', label: 'Tables', icon: '🪑' },
  ]

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="flex">
        {/* Sidebar */}
        <div className="w-64 bg-white shadow-lg">
          <div className="p-6">
            <h1 className="text-2xl font-bold text-primary-600">QR Order Admin</h1>
          </div>
          <nav className="mt-6">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center px-6 py-3 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-primary-50 text-primary-600 border-r-2 border-primary-600'
                      : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
                  }`
                }
              >
                <span className="mr-3">{item.icon}</span>
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          <div className="p-8">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard