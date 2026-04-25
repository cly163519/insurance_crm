import { login } from '@/lib/auth'

export async function POST(request: Request) {
  const { email, password } = await request.json()
  const result = await login(String(email ?? ''), String(password ?? ''))

  if (!result.ok) {
    return Response.json({ error: result.error }, { status: 401 })
  }

  return Response.json({ ok: true })
}
