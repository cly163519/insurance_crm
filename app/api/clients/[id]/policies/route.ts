import { createPolicy } from '@/lib/data'

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await request.json()
  const premium = Number(body.premium)
  const startDate = String(body.startDate ?? '')
  const expiryDate = String(body.expiryDate ?? '')

  if (!premium || !startDate || !expiryDate) {
    return Response.json(
      { error: 'Premium, start date, and expiry date are required' },
      { status: 400 }
    )
  }

  await createPolicy({
    clientId: id,
    type: String(body.type ?? 'LIFE'),
    premium,
    startDate,
    expiryDate,
    notes: String(body.notes ?? ''),
  })

  return Response.json({ ok: true })
}
