'use client'

/* eslint-disable react-hooks/set-state-in-effect */

import { useCallback, useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'

type Client = {
  id: string
  name: string
  phone: string | null
  email: string | null
  trustLevel: string
  notes: string | null
  createdAt: string
}

type Interaction = {
  id: string
  channel: string
  notes: string
  createdAt: string
}

type Policy = {
  id: string
  type: string
  premium: number
  startDate: string
  expiryDate: string
  status: string
}

export default function ClientDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()

  const [showTaskForm, setShowTaskForm] = useState(false)
  const [taskForm, setTaskForm] = useState({
    type: 'FOLLOW_UP',
    dueDate: '',
    note: '',
  })

  const [client, setClient] = useState<Client | null>(null)
  const [interactions, setInteractions] = useState<Interaction[]>([])
  const [policies, setPolicies] = useState<Policy[]>([])
  const [loading, setLoading] = useState(true)

  const fetchAll = useCallback(async () => {
    setLoading(true)
    const response = await fetch(`/api/clients/${id}`)
    const data = response.ok
      ? await response.json()
      : { client: null, interactions: [], policies: [] }

    setClient(data.client)
    setInteractions(data.interactions ?? [])
    setPolicies(data.policies ?? [])
    setLoading(false)
  }, [id])

  useEffect(() => {
    fetchAll()
  }, [fetchAll])

  async function addTask() {
    if (!taskForm.dueDate) return

    await fetch(`/api/clients/${id}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(taskForm),
    })

    setShowTaskForm(false)
    setTaskForm({ type: 'FOLLOW_UP', dueDate: '', note: '' })
    fetchAll()
  }

  async function handleDelete() {
    if (!confirm('Delete this client?')) return

    await fetch(`/api/clients/${id}`, { method: 'DELETE' })
    router.push('/dashboard/clients')
    router.refresh()
  }

  const trustColor = {
    HIGH: 'bg-green-100 text-green-700',
    MEDIUM: 'bg-yellow-100 text-yellow-700',
    LOW: 'bg-red-100 text-red-700',
  }

  const trustLabel = {
    HIGH: 'High', MEDIUM: 'Medium', LOW: 'Low'
  }

  const channelLabel: Record<string, string> = {
    PHONE: 'Phone', MEETING: 'Meeting', MESSAGE: 'Message', EMAIL: 'Email'
  }

  const policyTypeLabel: Record<string, string> = {
    LIFE: 'Life', HEALTH: 'Health', VEHICLE: 'Vehicle', PROPERTY: 'Property', OTHER: 'Other'
  }

  const policyStatusColor: Record<string, string> = {
    ACTIVE: 'bg-green-100 text-green-700',
    EXPIRED: 'bg-gray-100 text-gray-500',
    CANCELLED: 'bg-red-100 text-red-700',
    PENDING: 'bg-yellow-100 text-yellow-700',
  }

  if (loading) return <div className="text-gray-400 py-12 text-center">Loading...</div>
  if (!client) return <div className="text-gray-400 py-12 text-center">Client not found</div>

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold text-gray-800">{client.name}</h2>
            <span className={`px-2 py-1 rounded text-xs font-medium ${trustColor[client.trustLevel as keyof typeof trustColor]}`}>
              Trust Level: {trustLabel[client.trustLevel as keyof typeof trustLabel]}
            </span>
          </div>
          <p className="text-gray-500 text-sm mt-1">
            Joined on {new Date(client.createdAt).toLocaleDateString('zh-TW')}
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href={`/dashboard/clients/${id}/edit`}
            className="px-3 py-2 text-sm border rounded hover:bg-gray-50"
          >
            Edit
          </Link>
          <button
            onClick={handleDelete}
            className="px-3 py-2 text-sm border border-red-200 text-red-500 rounded hover:bg-red-50"
          >
            Delete
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg border p-5">
        <h3 className="font-medium text-gray-800 mb-3">Basic Information</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-500">Phone</p>
            <p className="text-gray-800 mt-1">{client.phone ?? '-'}</p>
          </div>
          <div>
            <p className="text-gray-500">Email</p>
            <p className="text-gray-800 mt-1">{client.email ?? '-'}</p>
          </div>
          {client.notes && (
            <div className="col-span-2">
              <p className="text-gray-500">Notes</p>
              <p className="text-gray-800 mt-1">{client.notes}</p>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-lg border p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-medium text-gray-800">Policies</h3>
          <Link
            href={`/dashboard/clients/${id}/policies/new`}
            className="text-blue-600 text-sm hover:underline"
          >
            + Add Policy
          </Link>
        </div>
        {policies.length === 0 ? (
          <p className="text-gray-400 text-sm">No policy records available</p>
        ) : (
          <div className="space-y-2">
            {policies.map(p => (
              <div key={p.id} className="flex items-center justify-between py-2 border-b last:border-0">
                <div className="text-sm">
                  <span className="font-medium text-gray-800">{policyTypeLabel[p.type]}</span>
                  <span className="text-gray-500 ml-2">
                    Expiry: {new Date(p.expiryDate).toLocaleDateString('zh-TW')}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-600">
                    ${Number(p.premium).toLocaleString()} / year
                  </span>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${policyStatusColor[p.status]}`}>
                    {p.status === 'ACTIVE' ? 'Active' : p.status === 'EXPIRED' ? 'Expired' : p.status === 'CANCELLED' ? 'Cancelled' : 'Pending'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white rounded-lg border p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-medium text-gray-800">Interaction Records</h3>
          <Link
            href={`/dashboard/clients/${id}/interactions/new`}
            className="text-blue-600 text-sm hover:underline"
          >
            + Add Interaction
          </Link>
        </div>
        {interactions.length === 0 ? (
          <p className="text-gray-400 text-sm">No interaction records available</p>
        ) : (
          <div className="space-y-3">
            {interactions.map(i => (
              <div key={i.id} className="flex gap-3 py-2 border-b last:border-0">
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded h-fit">
                  {channelLabel[i.channel]}
                </span>
                <div className="flex-1 text-sm">
                  <p className="text-gray-800">{i.notes}</p>
                  <p className="text-gray-400 text-xs mt-1">
                    {new Date(i.createdAt).toLocaleDateString('zh-TW')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white rounded-lg border p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-medium text-gray-800">Follow-up Tasks</h3>
          <button
            onClick={() => setShowTaskForm(!showTaskForm)}
            className="text-blue-600 text-sm hover:underline"
          >
            + Add task
          </button>
        </div>

        {showTaskForm && (
          <div className="bg-gray-50 rounded p-4 mb-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Tasks type</label>
                <select
                  value={taskForm.type}
                  onChange={e => setTaskForm(p => ({ ...p, type: e.target.value }))}
                  className="w-full border rounded px-2 py-1.5 text-sm"
                >
                  <option value="FOLLOW_UP">Follow up</option>
                  <option value="RENEWAL_REMINDER">Renewal Reminder</option>
                  <option value="BIRTHDAY">Birthday</option>
                  <option value="CLAIM_FOLLOW_UP">Claim Follow-up</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Due Date</label>
                <input
                  type="date"
                  value={taskForm.dueDate}
                  onChange={e => setTaskForm(p => ({ ...p, dueDate: e.target.value }))}
                  className="w-full border rounded px-2 py-1.5 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Notes</label>
              <input
                type="text"
                value={taskForm.note}
                onChange={e => setTaskForm(p => ({ ...p, note: e.target.value }))}
                placeholder="Remind yourself what to do..."
                className="w-full border rounded px-2 py-1.5 text-sm"
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={addTask}
                className="bg-blue-600 text-white px-3 py-1.5 rounded text-sm hover:bg-blue-700"
              >
                Save
              </button>
              <button
                onClick={() => setShowTaskForm(false)}
                className="px-3 py-1.5 rounded text-sm text-gray-600 hover:bg-gray-200"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
