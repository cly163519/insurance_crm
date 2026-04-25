'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'

export default function NewInteractionPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    channel: 'PHONE',
    notes: '',
  })

  function handleChange(e: React.ChangeEvent<HTMLSelectElement | HTMLTextAreaElement>) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit() {
    if (!form.notes.trim()) {
      setError('Please fill in the interaction content')
      return
    }

    setLoading(true)
    setError('')

    const response = await fetch(`/api/clients/${id}/interactions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })

    if (!response.ok) {
      const result = await response.json().catch(() => null)
      setError(result?.error ?? 'Unable to save interaction')
      setLoading(false)
      return
    }

    router.push(`/dashboard/clients/${id}`)
    router.refresh()
  }

  return (
    <div className="max-w-lg">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Record Interaction</h2>
      </div>

      <div className="bg-white rounded-lg border p-6 space-y-4">
        <div>
          <label className="block text-sm text-gray-600 mb-1">Contact Method</label>
          <select
            name="channel"
            value={form.channel}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="PHONE">Phone</option>
            <option value="MEETING">Meeting</option>
            <option value="MESSAGE">Message</option>
            <option value="EMAIL">Email</option>
          </select>
        </div>

        <div>
          <label className="block text-sm text-gray-600 mb-1">
            Content <span className="text-red-500">*</span>
          </label>
          <textarea
            name="notes"
            value={form.notes}
            onChange={handleChange}
            rows={4}
            className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="What did you discuss today? What are the client's concerns? Key points for next follow-up..."
          />
        </div>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <div className="flex gap-3 pt-2">
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="bg-blue-600 text-white px-4 py-2 rounded text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Save Interaction'}
          </button>
          <button
            onClick={() => router.back()}
            className="px-4 py-2 rounded text-sm text-gray-600 hover:bg-gray-100"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}
