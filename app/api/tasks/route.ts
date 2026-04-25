import { getTasks, markTaskDone } from '@/lib/data'

export async function GET() {
  return Response.json(await getTasks())
}

export async function PATCH(request: Request) {
  const body = await request.json()
  await markTaskDone(String(body.id ?? ''))
  return Response.json({ ok: true })
}
