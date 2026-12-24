import crypto from 'node:crypto'
import { after, NextResponse, type NextRequest } from 'next/server'
import { query } from '@/lib/db'
import { hashPassword, type UserRole } from '@/lib/auth'
import { requireAuth } from '@/lib/collections'
import { extractRequestMeta, sendCrudAuditEmail } from '@/lib/email'

const VALID_ROLES = new Set<UserRole>(['admin', 'manager', 'staff', 'guest'])
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function GET(req: NextRequest) {
  const auth = requireAuth(req, ['admin'])
  if ('response' in auth) return auth.response

  try {
    const res = await query(
      `SELECT id, email, role, "createdAt", "updatedAt" FROM users ORDER BY "createdAt" DESC`,
    )
    return NextResponse.json({
      docs: res.rows,
      totalDocs: res.rows.length,
      limit: res.rows.length || 10,
      totalPages: 1,
      page: 1,
      hasPrevPage: false,
      hasNextPage: false,
      prevPage: null,
      nextPage: null,
    })
  } catch (err) {
    console.error('GET /api/users failed:', err)
    return NextResponse.json({ error: 'Database error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const auth = requireAuth(req, ['admin'])
  if ('response' in auth) return auth.response

  try {
    const body = (await req.json()) as { email?: string; password?: string; role?: UserRole }
    const email = (body.email || '').trim().toLowerCase()
    const password = body.password || ''
    const role: UserRole = body.role || 'staff'

    if (!EMAIL_RE.test(email)) {
      return NextResponse.json({ error: 'Please provide a valid email address.' }, { status: 400 })
    }
    if (password.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters.' }, { status: 400 })
    }
    if (!VALID_ROLES.has(role)) {
      return NextResponse.json({ error: 'Invalid role specified.' }, { status: 400 })
    }

    const id = crypto.randomUUID()
    const passwordHash = hashPassword(password)
    const now = new Date().toISOString()

    const res = await query(
      `INSERT INTO users (id, email, password_hash, role, "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, email, role, "createdAt", "updatedAt"`,
      [id, email, passwordHash, role, now, now],
    )

    const created = res.rows[0]
    const { ip } = extractRequestMeta(req)
    after(async () => {
      await sendCrudAuditEmail({
        action: 'CREATE',
        entity: 'users',
        recordId: created?.id ?? null,
        actor: auth.user,
        after: created,
        ip,
      }).catch((e) => console.error('[email] audit failed:', e))
    })
    return NextResponse.json({ doc: created, message: 'User created' }, { status: 201 })
  } catch (err) {
    const pgCode = (err as { code?: string })?.code
    if (pgCode === '23505') {
      return NextResponse.json({ error: 'An account with that email already exists.' }, { status: 409 })
    }
    console.error('POST /api/users failed:', err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create user' },
      { status: 400 },
    )
  }
}
