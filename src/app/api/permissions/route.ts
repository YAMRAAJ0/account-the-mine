import { NextResponse, type NextRequest } from 'next/server'
import { requireAuth } from '@/lib/collections'
import {
  COLLECTION_KEYS,
  COLLECTION_LABELS,
  getRolePermissionsMap,
  ROLES,
  saveRolePermissions,
  type RolePermissionSet,
} from '@/lib/permissions'
import type { UserRole } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const auth = requireAuth(req, ['admin'])
  if ('response' in auth) return auth.response

  try {
    const permissions = await getRolePermissionsMap()
    return NextResponse.json({
      permissions,
      roles: ROLES,
      collections: COLLECTION_KEYS.map((key) => ({ key, label: COLLECTION_LABELS[key] })),
    })
  } catch (err) {
    console.error('GET /api/permissions failed:', err)
    return NextResponse.json({ error: 'Failed to load permissions' }, { status: 500 })
  }
}

async function handleSave(req: NextRequest) {
  const auth = requireAuth(req, ['admin'])
  if ('response' in auth) return auth.response

  try {
    const body = (await req.json()) as {
      role?: UserRole
      permissions?: Partial<RolePermissionSet>
    }

    if (!body.role || !['manager', 'staff', 'guest'].includes(body.role)) {
      return NextResponse.json(
        { error: 'Role must be manager, staff, or guest (admin always has full access).' },
        { status: 400 },
      )
    }

    const updated = await saveRolePermissions(body.role, body.permissions || {})
    return NextResponse.json({
      role: body.role,
      permissions: updated,
      message: `Permissions updated for ${body.role}.`,
    })
  } catch (err) {
    console.error('PATCH /api/permissions failed:', err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to save permissions' },
      { status: 400 },
    )
  }
}

export const PATCH = handleSave
export const PUT = handleSave
