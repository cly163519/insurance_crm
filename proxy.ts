import { createHmac, timingSafeEqual } from 'node:crypto'
import { NextResponse, type NextRequest } from 'next/server'

const sessionCookieName = 'crm_session'

function base64Url(input: Buffer | string) {
  return Buffer.from(input)
    .toString('base64')
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '')
}

function sign(value: string) {
  const secret = process.env.SESSION_SECRET

  if (!secret || secret.length < 32) return null

  return base64Url(createHmac('sha256', secret).update(value).digest())
}

function hasValidSession(token: string | undefined) {
  if (!token) return false

  const [payload, signature] = token.split('.')
  const expected = payload ? sign(payload) : null
  if (!payload || !signature || !expected) return false

  const expectedBuffer = Buffer.from(expected)
  const signatureBuffer = Buffer.from(signature)
  if (
    expectedBuffer.length !== signatureBuffer.length ||
    !timingSafeEqual(expectedBuffer, signatureBuffer)
  ) {
    return false
  }

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString()) as {
      expiresAt?: number
    }

    return Boolean(decoded.expiresAt && decoded.expiresAt > Date.now())
  } catch {
    return false
  }
}

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname
  const isLogin = pathname.startsWith('/login')
  const isApiAuth = pathname.startsWith('/api/auth')
  const isPublic = isLogin || isApiAuth
  const isAuthenticated = hasValidSession(request.cookies.get(sessionCookieName)?.value)

  if (!isAuthenticated && !isPublic) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  if (isAuthenticated && isLogin) {
    const url = request.nextUrl.clone()
    url.pathname = '/dashboard'
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
