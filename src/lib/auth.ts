import crypto from 'node:crypto'
import { cookies } from 'next/headers'
import type { NextRequest } from 'next/server'

export type UserRole = 'admin' | 'manager' | 'guest' | 'staff'

export interface AuthUser {
  id: string
  email: string
  role: UserRole
  sessions?: Array<{ createdAt: string; expiresAt: string }>
}

export const AUTH_COOKIE_NAME = 'auth-token'
const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7 // 7 days

function getSecret(): string {
  const secret = process.env.AUTH_SECRET || process.env.PAYLOAD_SECRET
  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Missing AUTH_SECRET or PAYLOAD_SECRET environment variable')
    }
    return 'dev-insecure-secret-change-me'
  }
  return secret
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex')
  const derived = crypto.scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${derived}`
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':')
  if (parts.length === 3 && parts[0] === 'pbkdf2') {
    const [, salt, keyHex] = parts
    if (!salt || !keyHex) return false
    const derived = crypto.pbkdf2Sync(password, salt, 25000, 512, 'sha256')
    const expected = Buffer.from(keyHex, 'hex')
    if (derived.length !== expected.length) return false
    return crypto.timingSafeEqual(derived, expected)
  }

  const [salt, keyHex] = parts
  if (!salt || !keyHex) return false
  const derived = crypto.scryptSync(password, salt, 64)
  const expected = Buffer.from(keyHex, 'hex')
  if (derived.length !== expected.length) return false
  return crypto.timingSafeEqual(derived, expected)
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
}

function base64UrlDecode(input: string): string {
  const pad = input.length % 4
  const padded = pad ? input + '='.repeat(4 - pad) : input
  return Buffer.from(padded.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8')
}

interface JwtPayload {
  sub: string
  email: string
  role: UserRole
  iat: number
  exp: number
}

export function signToken(user: { id: string; email: string; role: UserRole }): {
  token: string
  createdAt: string
  expiresAt: string
} {
  const nowSec = Math.floor(Date.now() / 1000)
  const expSec = nowSec + TOKEN_TTL_SECONDS

  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const payload = base64UrlEncode(
    JSON.stringify({
      sub: user.id,
      email: user.email,
      role: user.role,
      iat: nowSec,
      exp: expSec,
    } satisfies JwtPayload),
  )

  const signingInput = `${header}.${payload}`
  const signature = base64UrlEncode(
    crypto.createHmac('sha256', getSecret()).update(signingInput).digest(),
  )

  return {
    token: `${signingInput}.${signature}`,
    createdAt: new Date(nowSec * 1000).toISOString(),
    expiresAt: new Date(expSec * 1000).toISOString(),
  }
}

export function verifyToken(token: string): AuthUser | null {
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null

    const [headerB64, payloadB64, sigB64] = parts
    const signingInput = `${headerB64}.${payloadB64}`
    const expectedSig = base64UrlEncode(
      crypto.createHmac('sha256', getSecret()).update(signingInput).digest(),
    )

    const sigBuf = Buffer.from(sigB64)
    const expBuf = Buffer.from(expectedSig)
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null
    }

    const payload = JSON.parse(base64UrlDecode(payloadB64)) as JwtPayload
    if (!payload.sub || !payload.email || !payload.role || !payload.exp) return null
    if (payload.exp < Math.floor(Date.now() / 1000)) return null

    return {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
      sessions: [
        {
          createdAt: new Date(payload.iat * 1000).toISOString(),
          expiresAt: new Date(payload.exp * 1000).toISOString(),
        },
      ],
    }
  } catch {
    return null
  }
}

export function getTokenFromRequest(req: NextRequest): string | null {
  const authHeader = req.headers.get('authorization')
  if (authHeader?.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim()
    if (bearer) return bearer
  }
  const cookieToken = req.cookies.get(AUTH_COOKIE_NAME)?.value
  return cookieToken || null
}

export function getUserFromRequest(req: NextRequest): AuthUser | null {
  const token = getTokenFromRequest(req)
  if (!token) return null
  return verifyToken(token)
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value
  if (!token) return null
  return verifyToken(token)
}

export function getAuthCookieOptions(expiresAt?: Date) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    expires: expiresAt ?? new Date(Date.now() + TOKEN_TTL_SECONDS * 1000),
  }
}
