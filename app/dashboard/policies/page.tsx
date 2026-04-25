import Link from 'next/link'
import { getPolicies } from '@/lib/data'

type PoliciesPageProps = {
  searchParams?: Promise<{ filter?: string }>
}

export default async function PoliciesPage({ searchParams }: PoliciesPageProps) {
  const params = searchParams ? await searchParams : undefined
  const rawFilter = params?.filter
  const filter = rawFilter === 'active' || rawFilter === 'expiring' ? rawFilter : 'all'
  const policies = await getPolicies(filter)

  const typeLabel: Record<string, string> = {
    LIFE: 'Life',
    HEALTH: 'Health',
    VEHICLE: 'Vehicle',
    PROPERTY: 'Property',
    OTHER: 'Other',
  }

  const statusColor: Record<string, string> = {
    ACTIVE: 'bg-green-100 text-green-700',
    EXPIRED: 'bg-gray-100 text-gray-500',
    CANCELLED: 'bg-red-100 text-red-700',
    PENDING: 'bg-yellow-100 text-yellow-700',
  }

  const tabs = [
    { label: 'All', href: '/dashboard/policies', value: 'all' },
    { label: 'Active', href: '/dashboard/policies?filter=active', value: 'active' },
    { label: 'Expiring Soon', href: '/dashboard/policies?filter=expiring', value: 'expiring' },
  ] as const

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Policy Management</h2>
          <p className="text-gray-500 text-sm mt-1">Total {policies.length} policies</p>
        </div>
      </div>

      <div className="flex gap-2 mb-4">
        {tabs.map(tab => (
          <Link
            key={tab.value}
            href={tab.href}
            className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
              filter === tab.value
                ? 'bg-blue-600 text-white'
                : 'bg-white border text-gray-600 hover:bg-gray-50'
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      <div className="bg-white rounded-lg border overflow-hidden">
        {policies.length === 0 ? (
          <p className="text-center py-12 text-gray-400">No policy records</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-4 py-3 text-gray-600 font-medium">Client</th>
                <th className="text-left px-4 py-3 text-gray-600 font-medium">Type</th>
                <th className="text-left px-4 py-3 text-gray-600 font-medium">Premium</th>
                <th className="text-left px-4 py-3 text-gray-600 font-medium">Expiry Date</th>
                <th className="text-left px-4 py-3 text-gray-600 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {policies.map(policy => (
                <tr key={policy.id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-800">
                    <Link href={`/dashboard/clients/${policy.clientId}`} className="hover:text-blue-600">
                      {policy.clientName}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{typeLabel[policy.type] ?? policy.type}</td>
                  <td className="px-4 py-3 text-gray-600">
                    ${Number(policy.premium).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {new Date(policy.expiryDate).toLocaleDateString('zh-TW')}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${statusColor[policy.status] ?? 'bg-gray-100 text-gray-500'}`}>
                      {policy.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
