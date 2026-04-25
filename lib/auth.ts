import 'server-only'

import { createHmac, randomBytes, timingSafeEqual, pbkdf2Sync } from 'node:crypto'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { cache } from 'react'
import { queryOne } from './db'

export type SessionUser = {
  id: string
  email: string
  name: string | null
}

type AgentRecord = SessionUser & {
  passwordHash: string | null
}

const sessionCookieName = 'crm_session'
const maxAgeSeconds = 60 * 60 * 24 * 7

function getSecret() {
  const secret = process.env.SESSION_SECRET

  if (!secret || secret.length < 32) {
    throw new Error('SESSION_SECRET must be set to at least 32 characters')
  }

  return secret
}

function base64Url(input: Buffer | string) {
  return Buffer.from(input)
    .toString('base64')
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '')
}

function sign(value: string) {
  return base64Url(createHmac('sha256', getSecret()).update(value).digest())
}

function verifySignature(value: string, signature: string) {
  const expected = sign(value)
  const expectedBuffer = Buffer.from(expected)
  const signatureBuffer = Buffer.from(signature)

  return (
    expectedBuffer.length === signatureBuffer.length &&
    timingSafeEqual(expectedBuffer, signatureBuffer)
  )
}

export function hashPassword(password: string, salt = base64Url(randomBytes(16))) {
  const hash = pbkdf2Sync(password, salt, 210000, 32, 'sha256')
  return `pbkdf2_sha256$210000$${salt}$${base64Url(hash)}`
}

function verifyPassword(password: string, storedHash: string | null) {
  if (!storedHash) return false

  const [algorithm, iterations, salt, expectedHash] = storedHash.split('$')
  if (algorithm !== 'pbkdf2_sha256' || !iterations || !salt || !expectedHash) {
    return false
  }

  const hash = hashPassword(password, salt).split('$')[3]
  const hashBuffer = Buffer.from(hash)
  const expectedBuffer = Buffer.from(expectedHash)

  return (
    hashBuffer.length === expectedBuffer.length &&
    timingSafeEqual(hashBuffer, expectedBuffer)
  )
}

function createSessionToken(user: SessionUser) {
  const payload = base64Url(
    JSON.stringify({
      user,
      expiresAt: Date.now() + maxAgeSeconds * 1000,
    })
  )

  return `${payload}.${sign(payload)}`
}

export function readSessionToken(token: string | undefined) {
  if (!token) return null

  const [payload, signature] = token.split('.')
  if (!payload || !signature || !verifySignature(payload, signature)) return null

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString()) as {
      user?: SessionUser
      expiresAt?: number
    }

    if (!decoded.user || !decoded.expiresAt || decoded.expiresAt < Date.now()) {
      return null
    }

    return decoded.user
  } catch {
    return null
  }
}

export async function login(email: string, password: string) {
  const normalizedEmail = email.trim().toLowerCase()
  const agent = await queryOne<AgentRecord>(
    'select id, email, name, passwordHash from Agent where email = ? limit 1',
    [normalizedEmail]
  )

  if (!agent || !verifyPassword(password, agent.passwordHash)) {
    return { ok: false as const, error: 'Username or password incorrect' }
  }

  const token = createSessionToken({
    id: agent.id,
    email: agent.email,
    name: agent.name,
  })

  const cookieStore = await cookies()
  cookieStore.set(sessionCookieName, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: maxAgeSeconds,
    path: '/',
  })

  return { ok: true as const }
}

export async function logout() {
  const cookieStore = await cookies()
  cookieStore.delete(sessionCookieName)
}

export const getCurrentUser = cache(async () => {
  const cookieStore = await cookies()
  return readSessionToken(cookieStore.get(sessionCookieName)?.value)
})

export async function requireUser() {
  const user = await getCurrentUser()
  if (!user) redirect('/login')
  return user
}

export { sessionCookieName }
