import { after, NextResponse, type NextRequest } from 'next/server'
import { AUTH_COOKIE_NAME, getAuthCookieOptions, signToken } from '@/lib/auth'
import { verifyOtpChallenge } from '@/lib/otp'
import { extractRequestMeta, sendLoginAlertEmail } from '@/lib/email'

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { challengeId?: string; otp?: string }
    const challengeId = (body.challengeId || '').trim()
    const otp = (body.otp || '').replace(/\D/g, '').trim()

    if (!challengeId || otp.length !== 6) {
      return NextResponse.json(
        { message: 'Please enter the 6-digit OTP code.' },
        { status: 400 },
      )
    }

    const result = await verifyOtpChallenge({ challengeId, otp })
    if (!result.ok) {
      return NextResponse.json({ message: result.message }, { status: result.status })
    }

    const { token, createdAt, expiresAt } = signToken({
      id: result.userId,
      email: result.email,
      role: result.role,
    })

    const user = {
      id: result.userId,
      email: result.email,
      role: result.role,
      sessions: [{ createdAt, expiresAt }],
    }

    const { ip, userAgent } = extractRequestMeta(req)
    after(async () => {
      await sendLoginAlertEmail({
        userEmail: result.email,
        role: result.role,
        method: 'Password + Email OTP',
        ip,
        userAgent,
        loginAt: new Date(),
      }).catch((err) => console.error('[email] login alert failed:', err))
    })

    const response = NextResponse.json({
      message: 'Auth Passed',
      token,
      exp: Math.floor(new Date(expiresAt).getTime() / 1000),
      user,
    })

    response.cookies.set(AUTH_COOKIE_NAME, token, getAuthCookieOptions(new Date(expiresAt)))
    return response
  } catch (err) {
    console.error('POST /api/users/verify-otp failed:', err)
    return NextResponse.json(
      { message: 'Unable to verify OTP right now.' },
      { status: 500 },
    )
  }
}
