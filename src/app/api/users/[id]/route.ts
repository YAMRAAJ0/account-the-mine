import { after, NextResponse, type NextRequest } from 'next/server'
import { query } from '@/lib/db'
import { hashPassword, type UserRole } from '@/lib/auth'
import { requireAuth } from '@/lib/collections'
import { extractRequestMeta, sendCrudAuditEmail } from '@/lib/email'

const VALID_ROLES = new Set<UserRole>(['admin', 'manager', 'staff', 'guest'])
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function GET(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const auth = requireAuth(req, ['admin'])
  if ('response' in auth) return auth.response

  const { id } = await context.params
  const res = await query(
    `SELECT id, email, role, "createdAt", "updatedAt" FROM users WHERE id = $1 LIMIT 1`,
    [id],
  )
  if (res.rows.length === 0) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }
  return NextResponse.json(res.rows[0])
}

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const auth = requireAuth(req, ['admin'])
  if ('response' in auth) return auth.response

  try {
    const { id } = await context.params
    const body = (await req.json()) as { email?: string; password?: string; role?: UserRole }
    const sets: string[] = ['"updatedAt" = $1']
    const values: unknown[] = [new Date().toISOString()]

    if (body.email !== undefined) {
      const email = body.email.trim().toLowerCase()
      if (!EMAIL_RE.test(email)) {
        return NextResponse.json({ error: 'Please provide a valid email address.' }, { status: 400 })
      }
      values.push(email)
      sets.push(`email = $${values.length}`)
    }
    if (body.role !== undefined) {
      if (!VALID_ROLES.has(body.role)) {
        return NextResponse.json({ error: 'Invalid role specified.' }, { status: 400 })
      }
      if (id === auth.user.id && body.role !== 'admin') {
        return NextResponse.json(
          { error: 'You cannot remove admin role from your own active account.' },
          { status: 400 },
        )
      }
      values.push(body.role)
      sets.push(`role = $${values.length}`)
    }
    if (body.password) {
      if (body.password.length < 6) {
        return NextResponse.json({ error: 'Password must be at least 6 characters.' }, { status: 400 })
      }
      values.push(hashPassword(body.password))
      sets.push(`password_hash = $${values.length}`)
    }

    const beforeRes = await query(
      `SELECT id, email, role, "createdAt", "updatedAt" FROM users WHERE id = $1 LIMIT 1`,
      [id],
    )
    values.push(id)
    const res = await query(
      `UPDATE users SET ${sets.join(', ')} WHERE id = $${values.length}
       RETURNING id, email, role, "createdAt", "updatedAt"`,
      values,
    )
    if (res.rows.length === 0) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }
    const { ip } = extractRequestMeta(req)
    const passwordChanged = Boolean(body.password)
    after(async () => {
      await sendCrudAuditEmail({
        action: 'UPDATE',
        entity: 'users',
        recordId: id,
        actor: auth.user,
        before: beforeRes.rows[0] ?? null,
        after: res.rows[0],
        note: passwordChanged ? 'Password was also updated.' : undefined,
        ip,
      }).catch((e) => console.error('[email] audit failed:', e))
    })
    return NextResponse.json({ doc: res.rows[0], message: 'User updated' })
  } catch (err) {
    const pgCode = (err as { code?: string })?.code
    if (pgCode === '23505') {
      return NextResponse.json({ error: 'An account with that email already exists.' }, { status: 409 })
    }
    console.error('PATCH /api/users/[id] failed:', err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update user' },
      { status: 400 },
    )
  }
}

export async function DELETE(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const auth = requireAuth(req, ['admin'])
  if ('response' in auth) return auth.response

  const { id } = await context.params
  if (id === auth.user.id) {
    return NextResponse.json(
      { error: 'You cannot delete your own active admin account.' },
      { status: 400 },
    )
  }
  const res = await query(
    `DELETE FROM users WHERE id = $1 RETURNING id, email, role`,
    [id],
  )
  if (res.rows.length === 0) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }
  const { ip } = extractRequestMeta(req)
  after(async () => {
    await sendCrudAuditEmail({
      action: 'DELETE',
      entity: 'users',
      recordId: id,
      actor: auth.user,
      before: res.rows[0],
      ip,
    }).catch((e) => console.error('[email] audit failed:', e))
  })
  return NextResponse.json({ doc: res.rows[0], id, message: 'User deleted' })
}
