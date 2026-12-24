import { NextResponse, type NextRequest } from 'next/server'
import { query } from '@/lib/db'
import { verifyPassword, type UserRole } from '@/lib/auth'
import {
  checkResendCooldown,
  createOtpChallenge,
  deleteOtpChallenge,
  OTP_RESEND_COOLDOWN_SECONDS,
  OTP_TTL_MINUTES,
} from '@/lib/otp'
import { maskEmail, sendOtpEmail } from '@/lib/email'

interface UserRow {
  id: string
  email: string
  password_hash: string
  role: UserRole
}

const MAX_FAILED_ATTEMPTS = 10
const WINDOW_MS = 15 * 60 * 1000 // 15 minutes

const globalLimiter = globalThis as unknown as {
  __loginAttempts?: Map<string, { count: number; resetAt: number }>
}

function getLimiter() {
  if (!globalLimiter.__loginAttempts) {
    globalLimiter.__loginAttempts = new Map()
  }
  return globalLimiter.__loginAttempts
}

function getClientKey(req: NextRequest, email: string): string {
  const ip =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    'unknown'
  return `${ip}:${email}`
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { email?: string; password?: string }
    const email = (body.email || '').trim().toLowerCase()
    const password = body.password || ''

    if (!email || !password) {
      return NextResponse.json(
        { message: 'Email and password are required.' },
        { status: 400 },
      )
    }

    const limiter = getLimiter()
    const key = getClientKey(req, email)
    const now = Date.now()
    const entry = limiter.get(key)

    if (entry && entry.resetAt > now && entry.count >= MAX_FAILED_ATTEMPTS) {
      const retryMinutes = Math.ceil((entry.resetAt - now) / 60000)
      return NextResponse.json(
        { message: `Too many failed attempts. Try again in ${retryMinutes} minute(s).` },
        { status: 429 },
      )
    }

    const res = await query<UserRow>(
      `SELECT id, email, password_hash, role FROM users WHERE LOWER(email) = $1 LIMIT 1`,
      [email],
    )

    const userRow = res.rows[0]
    if (!userRow || !verifyPassword(password, userRow.password_hash)) {
      const nextCount = entry && entry.resetAt > now ? entry.count + 1 : 1
      limiter.set(key, { count: nextCount, resetAt: now + WINDOW_MS })
      return NextResponse.json(
        { message: 'The email or password provided is incorrect.' },
        { status: 401 },
      )
    }

    // Clear password limiter on valid credentials
    limiter.delete(key)

    const waitSeconds = await checkResendCooldown(userRow.email)
    if (waitSeconds > 0) {
      return NextResponse.json(
        { message: `Please wait ${waitSeconds}s before requesting another OTP.` },
        { status: 429 },
      )
    }

    const { challengeId, otp } = await createOtpChallenge({
      userId: userRow.id,
      email: userRow.email,
      role: userRow.role,
    })

    const sent = await sendOtpEmail({
      to: userRow.email,
      otp,
      role: userRow.role,
      expiresMinutes: OTP_TTL_MINUTES,
    })

    if (!sent.ok) {
      await deleteOtpChallenge(challengeId)
      return NextResponse.json(
        { message: sent.error || 'Could not send OTP email. Please try again.' },
        { status: 502 },
      )
    }

    return NextResponse.json({
      otpRequired: true,
      challengeId,
      email: maskEmail(userRow.email),
      expiresInMinutes: OTP_TTL_MINUTES,
      resendCooldownSeconds: OTP_RESEND_COOLDOWN_SECONDS,
      message: `OTP sent to ${maskEmail(userRow.email)}.`,
    })
  } catch (err) {
    console.error('POST /api/users/login failed:', err)
    return NextResponse.json(
      { message: 'Unable to sign in right now.' },
      { status: 500 },
    )
  }
}
