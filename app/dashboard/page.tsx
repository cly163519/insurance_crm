// export default function DashboardPage() {
//   return (
//     <div>
//       <h2 className="text-2xl font-bold text-gray-800">Dashboard</h2>
//       <p className="text-gray-500 mt-1">Welcome back</p>

//       <div className="grid grid-cols-4 gap-4 mt-6">
//         {[
//           { label: 'Total Customers', value: '—' },
//           { label: 'Active Policies', value: '—' },
//           { label: 'Monthly Expirations', value: '—' },
//           { label: 'Pending Tasks', value: '—' },
//         ].map(card => (
//           <div key={card.label} className="bg-white rounded-lg border p-5">
//             <p className="text-sm text-gray-500">{card.label}</p>
//             <p className="text-3xl font-bold text-gray-800 mt-1">{card.value}</p>
//           </div>
//         ))}
//       </div>
//     </div>
//   )
// }

import Link from 'next/link'
import { getDashboardStats } from '@/lib/data'

export default async function DashboardPage() {
  const { clientCount, policyCount, expiringCount, taskCount } = await getDashboardStats()

  const cards = [
    { label: 'Total customers', value: clientCount ?? 0, href: '/dashboard/clients' },
    { label: 'Active Policies', value: policyCount ?? 0, href: '/dashboard/policies?filter=active' },
    { label: 'Expiring Soon', value: expiringCount ?? 0, href: '/dashboard/policies?filter=expiring', warn: (expiringCount ?? 0) > 0 },
    { label: 'Pending Tasks', value: taskCount ?? 0, href: '/dashboard/tasks', warn: (taskCount ?? 0) > 0 },
  ]

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800">Dashboard</h2>
      <p className="text-gray-500 mt-1 text-sm">Welcome back</p>

      <div className="grid grid-cols-4 gap-4 mt-6">
        {cards.map(card => (
          <Link
            key={card.label}
            href={card.href}
            className={`bg-white rounded-lg border p-5 block transition-colors hover:bg-gray-50 ${card.warn ? 'border-orange-300' : ''}`}
          >
            <p className="text-sm text-gray-500">{card.label}</p>
            <p className={`text-3xl font-bold mt-1 ${card.warn ? 'text-orange-500' : 'text-gray-800'}`}>
              {card.value}
            </p>
          </Link>
        ))}
      </div>
    </div>
  )
}

