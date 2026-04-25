import { createTask } from '@/lib/data'

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await request.json()
  const dueDate = String(body.dueDate ?? '')

  if (!dueDate) {
    return Response.json({ error: 'Due date is required' }, { status: 400 })
  }

  await createTask({
    clientId: id,
    type: String(body.type ?? 'FOLLOW_UP'),
    dueDate,
    note: String(body.note ?? ''),
  })

  return Response.json({ ok: true })
}
