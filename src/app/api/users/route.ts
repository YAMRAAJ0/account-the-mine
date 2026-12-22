import crypto from 'node:crypto'
import { NextResponse, type NextRequest } from 'next/server'
import { query } from '@/lib/db'
import { hashPassword, type UserRole } from '@/lib/auth'
import { requireAuth } from '@/lib/collections'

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

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 })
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

    return NextResponse.json({ doc: res.rows[0], message: 'User created' }, { status: 201 })
  } catch (err) {
    console.error('POST /api/users failed:', err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create user' },
      { status: 400 },
    )
  }
}
