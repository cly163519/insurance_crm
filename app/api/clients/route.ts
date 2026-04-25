import { createClient, getClients } from '@/lib/data'

export async function GET() {
  return Response.json(await getClients())
}

export async function POST(request: Request) {
  const body = await request.json()

  if (!String(body.name ?? '').trim()) {
    return Response.json({ error: 'Name is required' }, { status: 400 })
  }

  const id = await createClient({
    name: String(body.name).trim(),
    phone: String(body.phone ?? ''),
    email: String(body.email ?? ''),
    trustLevel: String(body.trustLevel ?? 'MEDIUM'),
    notes: String(body.notes ?? ''),
  })

  return Response.json({ id })
}
