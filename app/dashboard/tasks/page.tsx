'use client'

/* eslint-disable react-hooks/set-state-in-effect */

import { useCallback, useEffect, useState } from 'react'

type Task = {
  id: string
  type: string
  status: string
  dueDate: string
  note: string | null
  Client: { name: string; id: string }
}

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'ALL' | 'PENDING' | 'DONE'>('PENDING')

  const fetchTasks = useCallback(async () => {
    setLoading(true)
    const response = await fetch('/api/tasks')
    const data = response.ok ? await response.json() : []
    setTasks(data)
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchTasks()
  }, [fetchTasks])

  async function markDone(taskId: string) {
    await fetch('/api/tasks', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: taskId }),
    })
    fetchTasks()
  }

  const filtered = tasks.filter(t =>
    filter === 'ALL' ? true : t.status === filter
  )

  const typeLabel: Record<string, string> = {
    FOLLOW_UP: 'Follow up',
    RENEWAL_REMINDER: 'Renewal Reminder',
    BIRTHDAY: 'Birthday',
    CLAIM_FOLLOW_UP: 'Claim Follow-up',
    OTHER: 'Other',
  }

  const isOverdue = (dueDate: string) =>
    new Date(dueDate) < new Date()

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Task follow up</h2>
          <p className="text-gray-500 text-sm mt-1">
            Pending {tasks.filter(t => t.status === 'PENDING').length} tasks
          </p>
        </div>
      </div>

      <div className="flex gap-2 mb-4">
        {(['PENDING', 'DONE', 'ALL'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
              filter === f
                ? 'bg-blue-600 text-white'
                : 'bg-white border text-gray-600 hover:bg-gray-50'
            }`}
          >
            {f === 'PENDING' ? 'Pending' : f === 'DONE' ? 'Done' : 'All'}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-lg border overflow-hidden">
        {loading ? (
          <p className="text-center py-12 text-gray-400">Loading...</p>
        ) : filtered.length === 0 ? (
          <p className="text-center py-12 text-gray-400">
            {filter === 'PENDING' ? 'No pending tasks' : 'No records'}
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-4 py-3 text-gray-600 font-medium">Customer</th>
                <th className="text-left px-4 py-3 text-gray-600 font-medium">Task Type</th>
                <th className="text-left px-4 py-3 text-gray-600 font-medium">Due Date</th>
                <th className="text-left px-4 py-3 text-gray-600 font-medium">Notes</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(task => (
                <tr key={task.id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-800">
                    <a href={`/dashboard/clients/${task.Client.id}`} className="hover:text-blue-600">
                      {task.Client.name}
                    </a>
                  </td>
                  <td className="px-4 py-3">
                    <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded text-xs font-medium">
                      {typeLabel[task.type]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={
                      task.status === 'PENDING' && isOverdue(task.dueDate)
                        ? 'text-red-500 font-medium'
                        : 'text-gray-600'
                    }>
                      {new Date(task.dueDate).toLocaleDateString('zh-TW')}
                      {task.status === 'PENDING' && isOverdue(task.dueDate) && (
                        <span className="ml-1 text-xs">Overdue</span>
                      )}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{task.note ?? '-'}</td>
                  <td className="px-4 py-3">
                    {task.status === 'PENDING' && (
                      <button
                        onClick={() => markDone(task.id)}
                        className="text-xs text-green-600 hover:text-green-700 font-medium"
                      >
                        Mark as Done
                      </button>
                    )}
                    {task.status === 'DONE' && (
                      <span className="text-xs text-gray-400">Done</span>
                    )}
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
