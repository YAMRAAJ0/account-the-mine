import { NextResponse, type NextRequest } from 'next/server'
import {
  checkResendCooldown,
  createOtpChallenge,
  deleteOtpChallenge,
  getActiveChallenge,
  OTP_RESEND_COOLDOWN_SECONDS,
  OTP_TTL_MINUTES,
} from '@/lib/otp'
import { maskEmail, sendOtpEmail } from '@/lib/email'

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { challengeId?: string }
    const challengeId = (body.challengeId || '').trim()

    if (!challengeId) {
      return NextResponse.json(
        { message: 'Missing OTP session. Please sign in again.' },
        { status: 400 },
      )
    }

    const existing = await getActiveChallenge(challengeId)
    if (!existing) {
      return NextResponse.json(
        { message: 'OTP session expired. Please sign in again.' },
        { status: 400 },
      )
    }

    const waitSeconds = await checkResendCooldown(existing.email)
    if (waitSeconds > 0) {
      return NextResponse.json(
        { message: `Please wait ${waitSeconds}s before requesting another OTP.` },
        { status: 429 },
      )
    }

    const next = await createOtpChallenge({
      userId: existing.user_id,
      email: existing.email,
      role: existing.role,
    })

    const sent = await sendOtpEmail({
      to: existing.email,
      otp: next.otp,
      role: existing.role,
      expiresMinutes: OTP_TTL_MINUTES,
    })

    if (!sent.ok) {
      await deleteOtpChallenge(next.challengeId)
      return NextResponse.json(
        { message: sent.error || 'Could not resend OTP email.' },
        { status: 502 },
      )
    }

    return NextResponse.json({
      challengeId: next.challengeId,
      email: maskEmail(existing.email),
      expiresInMinutes: OTP_TTL_MINUTES,
      resendCooldownSeconds: OTP_RESEND_COOLDOWN_SECONDS,
      message: `A new OTP has been sent to ${maskEmail(existing.email)}.`,
    })
  } catch (err) {
    console.error('POST /api/users/resend-otp failed:', err)
    return NextResponse.json(
      { message: 'Unable to resend OTP right now.' },
      { status: 500 },
    )
  }
}
