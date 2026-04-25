import { createInteraction } from '@/lib/data'

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await request.json()
  const notes = String(body.notes ?? '').trim()

  if (!notes) {
    return Response.json({ error: 'Please fill in the interaction content' }, { status: 400 })
  }

  await createInteraction({
    clientId: id,
    channel: String(body.channel ?? 'PHONE'),
    notes,
  })

  return Response.json({ ok: true })
}
