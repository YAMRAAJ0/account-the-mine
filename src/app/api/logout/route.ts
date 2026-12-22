import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { AUTH_COOKIE_NAME } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const url = new URL('/login', req.nextUrl.origin)
  const response = NextResponse.redirect(url)

  const expiredOpts = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    expires: new Date(0),
  }

  response.cookies.set(AUTH_COOKIE_NAME, '', expiredOpts)
  response.cookies.set('payload-token', '', expiredOpts)

  return response
}
