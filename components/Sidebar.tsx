'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'

const navItems = [
  { label: 'Dashboard', href: '/dashboard', icon: 'D' },
  { label: 'Client Management', href: '/dashboard/clients', icon: 'C' },
  { label: 'Policy Management', href: '/dashboard/policies', icon: 'P' },
  { label: 'Interaction Records', href: '/dashboard/interactions', icon: 'I' },
  { label: 'Task Follow-up', href: '/dashboard/tasks', icon: 'T' },
]

export default function Sidebar({ userEmail }: { userEmail: string }) {
  const pathname = usePathname()
  const router = useRouter()

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
    router.refresh()
  }

  return (
    <aside className="w-56 bg-white border-r flex flex-col">
      <div className="p-6 border-b">
        <h1 className="text-lg font-bold text-gray-800">Insurance CRM</h1>
        <p className="text-xs text-gray-400 mt-1 truncate">{userEmail}</p>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(item => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2 rounded text-sm transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-600 font-medium'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t">
        <button
          onClick={handleLogout}
          className="w-full text-left px-3 py-2 text-sm text-gray-500 hover:text-red-500 rounded hover:bg-red-50 transition-colors"
        >
          Logout
        </button>
      </div>
    </aside>
  )
}
