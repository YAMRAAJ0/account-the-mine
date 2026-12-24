import crypto from 'node:crypto'
import { query } from './db'
import type { UserRole } from './auth'

export const OTP_TTL_MINUTES = 10
export const OTP_MAX_ATTEMPTS = 5
export const OTP_RESEND_COOLDOWN_SECONDS = 30

let tableReady = false

function getOtpSecret(): string {
  const secret = process.env.AUTH_SECRET || process.env.PAYLOAD_SECRET
  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Missing AUTH_SECRET or PAYLOAD_SECRET environment variable')
    }
    return 'dev-insecure-secret-change-me'
  }
  return secret
}

export async function ensureOtpTable(): Promise<void> {
  if (tableReady) return
  await query(`
    CREATE TABLE IF NOT EXISTS login_otps (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      email TEXT NOT NULL,
      role TEXT NOT NULL,
      otp_hash TEXT NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0,
      expires_at TIMESTAMPTZ NOT NULL,
      used_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `)
  await query(
    `CREATE INDEX IF NOT EXISTS idx_login_otps_email_created ON login_otps (LOWER(email), created_at DESC)`,
  )
  tableReady = true
}

function hashOtp(otp: string, challengeId: string): string {
  return crypto
    .createHmac('sha256', getOtpSecret())
    .update(`${challengeId}:${otp}`)
    .digest('hex')
}

function safeCompareHex(a: string, b: string): boolean {
  const ba = Buffer.from(a, 'hex')
  const bb = Buffer.from(b, 'hex')
  if (ba.length !== bb.length) return false
  return crypto.timingSafeEqual(ba, bb)
}

export async function checkResendCooldown(email: string): Promise<number> {
  await ensureOtpTable()
  const res = await query<{ created_at: string }>(
    `SELECT created_at FROM login_otps WHERE LOWER(email) = LOWER($1) ORDER BY created_at DESC LIMIT 1`,
    [email],
  )
  const latest = res.rows[0]?.created_at
  if (!latest) return 0
  const elapsedSec = (Date.now() - new Date(latest).getTime()) / 1000
  const wait = Math.ceil(OTP_RESEND_COOLDOWN_SECONDS - elapsedSec)
  return wait > 0 ? wait : 0
}

export async function createOtpChallenge(params: {
  userId: string
  email: string
  role: UserRole
}): Promise<{ challengeId: string; otp: string; expiresAt: Date }> {
  await ensureOtpTable()

  // Invalidate any prior unused OTPs for this user
  await query(
    `UPDATE login_otps SET used_at = NOW() WHERE user_id = $1 AND used_at IS NULL`,
    [params.userId],
  )

  const challengeId = crypto.randomUUID()
  const otp = crypto.randomInt(100000, 1000000).toString()
  const otpHash = hashOtp(otp, challengeId)
  const expiresAt = new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000)

  await query(
    `INSERT INTO login_otps (id, user_id, email, role, otp_hash, attempts, expires_at)
     VALUES ($1, $2, $3, $4, $5, 0, $6)`,
    [challengeId, params.userId, params.email, params.role, otpHash, expiresAt.toISOString()],
  )

  return { challengeId, otp, expiresAt }
}

export async function deleteOtpChallenge(challengeId: string): Promise<void> {
  await ensureOtpTable()
  await query(`DELETE FROM login_otps WHERE id = $1`, [challengeId])
}

export async function getActiveChallenge(challengeId: string): Promise<{
  id: string
  user_id: string
  email: string
  role: UserRole
  expires_at: string
  used_at: string | null
} | null> {
  await ensureOtpTable()
  const res = await query<{
    id: string
    user_id: string
    email: string
    role: UserRole
    expires_at: string
    used_at: string | null
  }>(
    `SELECT id, user_id, email, role, expires_at, used_at FROM login_otps WHERE id = $1 LIMIT 1`,
    [challengeId],
  )
  return res.rows[0] ?? null
}

export async function verifyOtpChallenge(params: {
  challengeId: string
  otp: string
}): Promise<
  | { ok: true; userId: string; email: string; role: UserRole }
  | { ok: false; status: number; message: string }
> {
  await ensureOtpTable()

  const res = await query<{
    id: string
    user_id: string
    email: string
    role: UserRole
    otp_hash: string
    attempts: number
    expires_at: string
    used_at: string | null
  }>(
    `SELECT id, user_id, email, role, otp_hash, attempts, expires_at, used_at
     FROM login_otps WHERE id = $1 LIMIT 1`,
    [params.challengeId],
  )

  const row = res.rows[0]
  if (!row) {
    return { ok: false, status: 400, message: 'Invalid or expired OTP session. Please sign in again.' }
  }
  if (row.used_at) {
    return { ok: false, status: 400, message: 'This OTP has already been used. Please sign in again.' }
  }
  if (new Date(row.expires_at).getTime() < Date.now()) {
    return { ok: false, status: 400, message: 'OTP expired. Please request a new code.' }
  }
  if (row.attempts >= OTP_MAX_ATTEMPTS) {
    await query(`UPDATE login_otps SET used_at = NOW() WHERE id = $1`, [row.id])
    return {
      ok: false,
      status: 429,
      message: 'Too many invalid OTP attempts. Please sign in again.',
    }
  }

  const candidateHash = hashOtp(params.otp, row.id)
  if (!safeCompareHex(candidateHash, row.otp_hash)) {
    const nextAttempts = row.attempts + 1
    const lockOut = nextAttempts >= OTP_MAX_ATTEMPTS
    await query(
      `UPDATE login_otps SET attempts = $1${lockOut ? ', used_at = NOW()' : ''} WHERE id = $2`,
      [nextAttempts, row.id],
    )
    const remaining = OTP_MAX_ATTEMPTS - nextAttempts
    return {
      ok: false,
      status: 401,
      message: lockOut
        ? 'Too many invalid OTP attempts. Please sign in again.'
        : `Invalid OTP code. ${remaining} attempt(s) remaining.`,
    }
  }

  // Mark used atomically (prevents race/replay)
  const consume = await query(
    `UPDATE login_otps SET used_at = NOW() WHERE id = $1 AND used_at IS NULL RETURNING id`,
    [row.id],
  )
  if (consume.rows.length === 0) {
    return { ok: false, status: 400, message: 'This OTP has already been used.' }
  }

  return { ok: true, userId: row.user_id, email: row.email, role: row.role }
}
