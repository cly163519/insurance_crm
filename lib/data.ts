import 'server-only'

import { randomUUID } from 'node:crypto'
import { query, queryOne } from './db'
import { requireUser } from './auth'

export type Client = {
  id: string
  name: string
  phone: string | null
  email: string | null
  trustLevel: string
  notes: string | null
  createdAt: string
}

export type Interaction = {
  id: string
  channel: string
  notes: string
  createdAt: string
}

export type Policy = {
  id: string
  clientId?: string
  clientName?: string
  type: string
  premium: number
  startDate: string
  expiryDate: string
  status: string
  notes: string | null
}

export type Task = {
  id: string
  type: string
  status: string
  dueDate: string
  note: string | null
  Client: { id: string; name: string }
}

export async function getDashboardStats() {
  const user = await requireUser()
  const expiresBefore = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)

  const [clients, policies, expiring, tasks] = await Promise.all([
    queryOne<{ count: number }>('select count(*) as count from Client where agentId = ?', [user.id]),
    queryOne<{ count: number }>(
      `select count(*) as count
       from Policy
       inner join Client on Client.id = Policy.clientId
       where Client.agentId = ? and Policy.status = ?`,
      [user.id, 'ACTIVE']
    ),
    queryOne<{ count: number }>(
      `select count(*) as count
       from Policy
       inner join Client on Client.id = Policy.clientId
       where Client.agentId = ? and Policy.status = ? and Policy.expiryDate <= ?`,
      [user.id, 'ACTIVE', expiresBefore]
    ),
    queryOne<{ count: number }>(
      'select count(*) as count from Task where agentId = ? and status = ?',
      [user.id, 'PENDING']
    ),
  ])

  return {
    clientCount: clients?.count ?? 0,
    policyCount: policies?.count ?? 0,
    expiringCount: expiring?.count ?? 0,
    taskCount: tasks?.count ?? 0,
  }
}

export async function getClients() {
  const user = await requireUser()
  return query<Client>(
    'select id, name, phone, email, trustLevel, notes, createdAt from Client where agentId = ? order by createdAt desc',
    [user.id]
  )
}

export async function createClient(input: {
  name: string
  phone?: string
  email?: string
  trustLevel: string
  notes?: string
}) {
  const user = await requireUser()
  const id = randomUUID()

  await query(
    `insert into Client (id, name, phone, email, trustLevel, notes, agentId)
     values (?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      input.name,
      input.phone || null,
      input.email || null,
      input.trustLevel,
      input.notes || null,
      user.id,
    ]
  )

  return id
}

export async function getClientDetail(clientId: string) {
  const user = await requireUser()
  const client = await queryOne<Client>(
    `select id, name, phone, email, trustLevel, notes, createdAt
     from Client
     where id = ? and agentId = ?
     limit 1`,
    [clientId, user.id]
  )

  if (!client) {
    return { client: null, interactions: [], policies: [] }
  }

  const [interactions, policies] = await Promise.all([
    query<Interaction>(
      'select id, channel, notes, createdAt from Interaction where clientId = ? order by createdAt desc',
      [clientId]
    ),
    query<Policy>(
      'select id, type, premium, startDate, expiryDate, status, notes from Policy where clientId = ? order by expiryDate asc',
      [clientId]
    ),
  ])

  return { client, interactions, policies }
}

export async function deleteClient(clientId: string) {
  const user = await requireUser()
  await query('delete from Client where id = ? and agentId = ?', [clientId, user.id])
}

export async function createInteraction(input: {
  clientId: string
  channel: string
  notes: string
}) {
  const user = await requireUser()
  const id = randomUUID()

  await query(
    `insert into Interaction (id, clientId, agentId, channel, notes)
     select ?, id, ?, ?, ? from Client where id = ? and agentId = ?`,
    [id, user.id, input.channel, input.notes, input.clientId, user.id]
  )
}

export async function createPolicy(input: {
  clientId: string
  type: string
  premium: number
  startDate: string
  expiryDate: string
  notes?: string
}) {
  const user = await requireUser()
  const id = randomUUID()

  await query(
    `insert into Policy (id, clientId, type, premium, startDate, expiryDate, notes, status)
     select ?, id, ?, ?, ?, ?, ?, 'ACTIVE' from Client where id = ? and agentId = ?`,
    [
      id,
      input.type,
      input.premium,
      new Date(input.startDate),
      new Date(input.expiryDate),
      input.notes || null,
      input.clientId,
      user.id,
    ]
  )
}

export async function getTasks() {
  const user = await requireUser()
  const rows = await query<{
    id: string
    type: string
    status: string
    dueDate: string
    note: string | null
    clientId: string
    clientName: string
  }>(
    `select Task.id, Task.type, Task.status, Task.dueDate, Task.note,
            Client.id as clientId, Client.name as clientName
     from Task
     inner join Client on Client.id = Task.clientId
     where Task.agentId = ?
     order by Task.dueDate asc`,
    [user.id]
  )

  return rows.map(row => ({
    id: row.id,
    type: row.type,
    status: row.status,
    dueDate: row.dueDate,
    note: row.note,
    Client: { id: row.clientId, name: row.clientName },
  }))
}

export async function getPolicies(filter: 'all' | 'active' | 'expiring' = 'all') {
  const user = await requireUser()
  const params: Array<string | Date> = [user.id]
  const conditions = ['Client.agentId = ?']

  if (filter === 'active') {
    conditions.push('Policy.status = ?')
    params.push('ACTIVE')
  }

  if (filter === 'expiring') {
    conditions.push('Policy.status = ?')
    conditions.push('Policy.expiryDate <= ?')
    params.push('ACTIVE')
    params.push(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000))
  }

  return query<Policy>(
    `select Policy.id, Policy.clientId, Client.name as clientName, Policy.type, Policy.premium,
            Policy.startDate, Policy.expiryDate, Policy.status, Policy.notes
     from Policy
     inner join Client on Client.id = Policy.clientId
     where ${conditions.join(' and ')}
     order by Policy.expiryDate asc`,
    params
  )
}

export async function createTask(input: {
  clientId: string
  type: string
  dueDate: string
  note?: string
}) {
  const user = await requireUser()
  const id = randomUUID()

  await query(
    `insert into Task (id, clientId, agentId, type, dueDate, note, status)
     select ?, id, ?, ?, ?, ?, 'PENDING' from Client where id = ? and agentId = ?`,
    [
      id,
      user.id,
      input.type,
      new Date(input.dueDate),
      input.note || null,
      input.clientId,
      user.id,
    ]
  )
}

export async function markTaskDone(taskId: string) {
  const user = await requireUser()
  await query('update Task set status = ? where id = ? and agentId = ?', ['DONE', taskId, user.id])
}
