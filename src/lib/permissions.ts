import { query } from './db'
import type { UserRole } from './auth'

export type PermissionAction = 'read' | 'create' | 'update' | 'delete'

export type CollectionKey =
  | 'account'
  | 'client-accounts'
  | 'client-transaction'
  | 'vendor'
  | 'vendor-transaction'
  | 'expense'

export type ActionPermissions = Record<PermissionAction, boolean>
export type RolePermissionSet = Record<CollectionKey, ActionPermissions>
export type PermissionsMap = Record<UserRole, RolePermissionSet>

export const ROLES: UserRole[] = ['admin', 'manager', 'staff', 'guest']
export const COLLECTION_KEYS: CollectionKey[] = [
  'client-accounts',
  'client-transaction',
  'vendor',
  'vendor-transaction',
  'expense',
  'account',
]

export const COLLECTION_LABELS: Record<CollectionKey, string> = {
  'client-accounts': 'Client Accounts',
  'client-transaction': 'Client Transactions',
  vendor: 'Vendor Accounts',
  'vendor-transaction': 'Vendor Transactions',
  expense: 'Expenses',
  account: 'Cash Management',
}

const full = (): ActionPermissions => ({ read: true, create: true, update: true, delete: true })
const none = (): ActionPermissions => ({ read: false, create: false, update: false, delete: false })
const rcu = (): ActionPermissions => ({ read: true, create: true, update: true, delete: false })
const rc = (): ActionPermissions => ({ read: true, create: true, update: false, delete: false })
const rcud_no_del = rcu

export const DEFAULT_PERMISSIONS: PermissionsMap = {
  admin: {
    account: full(),
    'client-accounts': full(),
    'client-transaction': full(),
    vendor: full(),
    'vendor-transaction': full(),
    expense: full(),
  },
  manager: {
    account: full(),
    'client-accounts': full(),
    'client-transaction': full(),
    vendor: rcu(),
    'vendor-transaction': full(),
    expense: none(),
  },
  staff: {
    account: none(),
    'client-accounts': rcud_no_del(),
    'client-transaction': rcud_no_del(),
    vendor: full(),
    'vendor-transaction': rcud_no_del(),
    expense: none(),
  },
  guest: {
    account: none(),
    'client-accounts': rc(),
    'client-transaction': rc(),
    vendor: none(),
    'vendor-transaction': none(),
    expense: none(),
  },
}

const CACHE_TTL_MS = 30_000
const globalCache = globalThis as unknown as {
  __rolePermsCache?: { data: PermissionsMap; expiresAt: number }
}

function mergeWithDefaults(role: UserRole, raw: unknown): RolePermissionSet {
  const base = DEFAULT_PERMISSIONS[role]
  const out = {} as RolePermissionSet
  const incoming = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}

  for (const col of COLLECTION_KEYS) {
    const def = base[col]
    const inc =
      incoming[col] && typeof incoming[col] === 'object'
        ? (incoming[col] as Record<string, unknown>)
        : {}
    out[col] = {
      read: typeof inc.read === 'boolean' ? inc.read : def.read,
      create: typeof inc.create === 'boolean' ? inc.create : def.create,
      update: typeof inc.update === 'boolean' ? inc.update : def.update,
      delete: typeof inc.delete === 'boolean' ? inc.delete : def.delete,
    }
  }
  return out
}

export function invalidatePermissionsCache() {
  globalCache.__rolePermsCache = undefined
}

export async function getRolePermissionsMap(): Promise<PermissionsMap> {
  const cached = globalCache.__rolePermsCache
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data
  }

  const map: PermissionsMap = {
    admin: mergeWithDefaults('admin', {}),
    manager: mergeWithDefaults('manager', {}),
    staff: mergeWithDefaults('staff', {}),
    guest: mergeWithDefaults('guest', {}),
  }

  try {
    const res = await query<{ role: string; permissions: unknown }>(
      `SELECT role, permissions FROM role_permissions`,
    )
    for (const row of res.rows) {
      if (row.role === 'manager' || row.role === 'staff' || row.role === 'guest') {
        map[row.role] = mergeWithDefaults(row.role, row.permissions)
      }
    }
  } catch (err) {
    // Table may not exist yet on first boot — fall back safely to defaults
    console.warn('role_permissions lookup fallback to defaults:', (err as Error)?.message)
  }

  globalCache.__rolePermsCache = {
    data: map,
    expiresAt: Date.now() + CACHE_TTL_MS,
  }
  return map
}

export async function hasPermission(
  role: UserRole,
  collection: CollectionKey,
  action: PermissionAction,
): Promise<boolean> {
  if (role === 'admin') return true
  const map = await getRolePermissionsMap()
  return Boolean(map[role]?.[collection]?.[action])
}

export async function saveRolePermissions(
  role: UserRole,
  permissions: Partial<RolePermissionSet>,
): Promise<RolePermissionSet> {
  if (role === 'admin') {
    return mergeWithDefaults('admin', {})
  }
  const normalized = mergeWithDefaults(role, permissions)
  await query(
    `INSERT INTO role_permissions (role, permissions, "updatedAt")
     VALUES ($1, $2::jsonb, NOW())
     ON CONFLICT (role) DO UPDATE
       SET permissions = EXCLUDED.permissions,
           "updatedAt" = NOW()`,
    [role, JSON.stringify(normalized)],
  )
  invalidatePermissionsCache()
  return normalized
}
