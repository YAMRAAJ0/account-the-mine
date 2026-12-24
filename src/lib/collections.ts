import crypto from 'node:crypto'
import { after, NextResponse, type NextRequest } from 'next/server'
import { query } from './db'
import { getUserFromRequest, type AuthUser, type UserRole } from './auth'
import { hasPermission } from './permissions'
import { extractRequestMeta, sendCrudAuditEmail, sendPartyNotificationEmail } from './email'

export type CollectionSlug =
  | 'account'
  | 'client-accounts'
  | 'client-transaction'
  | 'vendor'
  | 'vendor-transaction'
  | 'expense'

type AccessAction = 'read' | 'create' | 'update' | 'delete'
type FieldType = 'text' | 'number' | 'date' | 'jsonb'

interface RelationSpec {
  field: string
  table: string
}

interface CollectionConfig {
  table: string
  fields: Record<string, FieldType>
  relations?: RelationSpec[]
  defaultSort: string
  access: Record<AccessAction, UserRole[]>
  beforeCreate?: (data: Record<string, unknown>) => Promise<Record<string, unknown>>
  beforeUpdate?: (
    data: Record<string, unknown>,
    existing: Record<string, unknown>,
  ) => Promise<Record<string, unknown>>
}

const ALL_ROLES: UserRole[] = ['admin', 'manager', 'staff', 'guest']
const STAFF_ROLES: UserRole[] = ['admin', 'manager', 'staff']
const MGMT_ROLES: UserRole[] = ['admin', 'manager']
const ADMIN_ONLY: UserRole[] = ['admin']

function normalizeNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null
  const num = Number(value)
  return Number.isFinite(num) ? num : null
}

function normalizeDate(value: unknown): string | null {
  if (value === null || value === undefined || value === '') return null
  const d = value instanceof Date ? value : new Date(String(value))
  return Number.isNaN(d.getTime()) ? null : d.toISOString()
}

function normalizeJsonValue(value: unknown, fallback: unknown): unknown {
  if (value === null || value === undefined) return fallback
  if (typeof value === 'string') {
    try {
      return JSON.parse(value)
    } catch {
      return fallback
    }
  }
  return value
}

function extractRelationId(value: unknown): string | null {
  if (value === null || value === undefined || value === '') return null
  if (typeof value === 'object' && value !== null && 'id' in value) {
    const id = (value as { id?: unknown }).id
    return typeof id === 'string' ? id : id != null ? String(id) : null
  }
  return String(value)
}

function generateId(): string {
  return crypto.randomUUID()
}

async function getNextVoucherNumber(dateStr: string): Promise<string> {
  const prefix = `V-${dateStr}-`
  const res = await query<{ voucherNo: string }>(
    `SELECT "voucherNo" FROM client_transactions WHERE "voucherNo" LIKE $1 ORDER BY "voucherNo" DESC LIMIT 1000`,
    [`${prefix}%`],
  )

  let nextNumber = 1
  if (res.rows.length > 0) {
    const numbers = res.rows
      .map((row) => {
        const match = (row.voucherNo ?? '').match(/V-\d{8}-(\d{5})$/)
        return match ? parseInt(match[1], 10) : 0
      })
      .filter((n) => n > 0)
    if (numbers.length > 0) {
      const maxNum = Math.max(...numbers)
      nextNumber = maxNum >= 99999 ? 1 : maxNum + 1
    }
  }
  return nextNumber.toString().padStart(5, '0')
}

function computeExpenseTotals(data: Record<string, unknown>, existing?: Record<string, unknown>) {
  const items = (data.addExpenseItems ?? existing?.addExpenseItems ?? []) as Array<{
    amount?: number | string
  }>
  const total = Array.isArray(items)
    ? items.reduce((sum, item) => sum + (Number(item?.amount) || 0), 0)
    : 0
  const initialBalance = Number(
    data.initialBalanceAmount ?? existing?.initialBalanceAmount ?? 0,
  )
  const remainingAmount = initialBalance - total

  const next: Record<string, unknown> = {
    ...data,
    remainingAmount,
  }

  const acctTx = data.accountTransactions ?? existing?.accountTransactions
  if (acctTx && typeof acctTx === 'object' && !Array.isArray(acctTx)) {
    next.accountTransactions = {
      ...(acctTx as Record<string, unknown>),
      amount: remainingAmount,
      initialBalanceAmount: initialBalance,
    }
  }

  return next
}

const COLLECTIONS: Record<CollectionSlug, CollectionConfig> = {
  account: {
    table: 'account',
    defaultSort: '-createdAt',
    access: {
      read: MGMT_ROLES,
      create: MGMT_ROLES,
      update: MGMT_ROLES,
      delete: MGMT_ROLES,
    },
    fields: {
      nameOfAccount: 'text',
      initialBalanceAmount: 'number',
      description: 'text',
      addExpenseItems: 'jsonb',
      expenseCreatedAt: 'date',
      expenseUpdatedAt: 'date',
    },
    beforeCreate: async (data) => {
      const now = new Date().toISOString()
      return {
        ...data,
        expenseCreatedAt: data.expenseCreatedAt ?? now,
        expenseUpdatedAt: data.expenseUpdatedAt ?? now,
        addExpenseItems: Array.isArray(data.addExpenseItems) ? data.addExpenseItems : [],
      }
    },
    beforeUpdate: async (data) => ({
      ...data,
      expenseUpdatedAt: new Date().toISOString(),
    }),
  },

  'client-accounts': {
    table: 'client_accounts',
    defaultSort: '-createdAt',
    access: {
      read: ALL_ROLES,
      create: ALL_ROLES,
      update: STAFF_ROLES,
      delete: MGMT_ROLES,
    },
    fields: {
      clientName: 'text',
      clientMobile: 'text',
      email: 'text',
      query_license: 'text',
      mining_license: 'text',
      near_village: 'text',
      tehsil: 'text',
      district: 'text',
      state: 'text',
      country: 'text',
      clientCreatedAt: 'date',
      clientUpdatedAt: 'date',
    },
    beforeCreate: async (data) => {
      const now = new Date().toISOString()
      return { ...data, clientCreatedAt: now, clientUpdatedAt: now }
    },
    beforeUpdate: async (data) => ({
      ...data,
      clientUpdatedAt: new Date().toISOString(),
    }),
  },

  'client-transaction': {
    table: 'client_transactions',
    defaultSort: '-createdAt',
    relations: [{ field: 'clientName', table: 'client_accounts' }],
    access: {
      read: ALL_ROLES,
      create: ALL_ROLES,
      update: STAFF_ROLES,
      delete: MGMT_ROLES,
    },
    fields: {
      voucherNo: 'text',
      clientName: 'text',
      workingStage: 'jsonb',
      workingStageclient: 'jsonb',
      totalAmount: 'number',
      totalAmountclient: 'number',
      remainingAmount: 'number',
      description: 'text',
      clientCreatedAt: 'date',
      clientUpdatedAt: 'date',
      paymentstatus: 'text',
      source: 'text',
    },
    beforeCreate: async (data) => {
      const now = new Date()
      const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '')
      const sequentialNum = await getNextVoucherNumber(dateStr)
      return {
        ...data,
        voucherNo: `V-${dateStr}-${sequentialNum}`,
        clientName: extractRelationId(data.clientName),
        workingStage: Array.isArray(data.workingStage) ? data.workingStage : [],
        workingStageclient: Array.isArray(data.workingStageclient)
          ? data.workingStageclient
          : [],
        paymentstatus: data.paymentstatus || 'pending',
        source: data.source || 'guest',
        clientCreatedAt: data.clientCreatedAt ?? now.toISOString(),
        clientUpdatedAt: data.clientUpdatedAt ?? now.toISOString(),
      }
    },
    beforeUpdate: async (data) => {
      const next: Record<string, unknown> = {
        ...data,
        clientUpdatedAt: data.clientUpdatedAt ?? new Date().toISOString(),
      }
      if ('clientName' in data) {
        next.clientName = extractRelationId(data.clientName)
      }
      return next
    },
  },

  vendor: {
    table: 'vendors',
    defaultSort: '-createdAt',
    access: {
      read: STAFF_ROLES,
      create: STAFF_ROLES,
      update: STAFF_ROLES,
      delete: ['admin', 'staff'],
    },
    fields: {
      vendorName: 'text',
      vendorMobile: 'text',
      email: 'text',
      query_license: 'text',
      mining_license: 'text',
      near_village: 'text',
      tehsil: 'text',
      district: 'text',
      state: 'text',
      country: 'text',
      vendorCreatedAt: 'date',
      vendorUpdatedAt: 'date',
    },
    beforeCreate: async (data) => {
      const now = new Date().toISOString()
      return {
        ...data,
        vendorCreatedAt: data.vendorCreatedAt ?? now,
        vendorUpdatedAt: data.vendorUpdatedAt ?? now,
      }
    },
    beforeUpdate: async (data) => ({
      ...data,
      vendorUpdatedAt: new Date().toISOString(),
    }),
  },

  'vendor-transaction': {
    table: 'vendor_transactions',
    defaultSort: '-createdAt',
    relations: [
      { field: 'vendorName', table: 'vendors' },
      { field: 'query_license', table: 'vendors' },
      { field: 'near_village', table: 'vendors' },
    ],
    access: {
      read: STAFF_ROLES,
      create: STAFF_ROLES,
      update: STAFF_ROLES,
      delete: MGMT_ROLES,
    },
    fields: {
      vendorName: 'text',
      query_license: 'text',
      near_village: 'text',
      workingStage: 'jsonb',
      workingStagevendor: 'jsonb',
      totalAmount: 'number',
      totalAmountvendor: 'number',
      remainingAmount: 'number',
      description: 'text',
      vendorCreatedAt: 'date',
      vendorUpdatedAt: 'date',
      paymentstatus: 'text',
    },
    beforeCreate: async (data) => {
      const now = new Date().toISOString()
      return {
        ...data,
        vendorName: extractRelationId(data.vendorName),
        query_license: extractRelationId(data.query_license),
        near_village: extractRelationId(data.near_village),
        workingStage: Array.isArray(data.workingStage) ? data.workingStage : [],
        workingStagevendor: Array.isArray(data.workingStagevendor)
          ? data.workingStagevendor
          : [],
        paymentstatus: data.paymentstatus || 'pending',
        vendorCreatedAt: data.vendorCreatedAt ?? now,
        vendorUpdatedAt: data.vendorUpdatedAt ?? now,
      }
    },
    beforeUpdate: async (data) => {
      const next: Record<string, unknown> = {
        ...data,
        vendorUpdatedAt: data.vendorUpdatedAt ?? new Date().toISOString(),
      }
      if ('vendorName' in data) next.vendorName = extractRelationId(data.vendorName)
      if ('query_license' in data) next.query_license = extractRelationId(data.query_license)
      if ('near_village' in data) next.near_village = extractRelationId(data.near_village)
      return next
    },
  },

  expense: {
    table: 'expenses',
    defaultSort: '-createdAt',
    access: {
      read: ADMIN_ONLY,
      create: ADMIN_ONLY,
      update: ADMIN_ONLY,
      delete: ADMIN_ONLY,
    },
    fields: {
      nameOfExpense: 'text',
      initialBalanceAmount: 'number',
      accountTransactions: 'jsonb',
      description: 'text',
      addExpenseItems: 'jsonb',
      remainingAmount: 'number',
      expenseCreatedAt: 'date',
      expenseUpdatedAt: 'date',
    },
    beforeCreate: async (data) => {
      const now = new Date().toISOString()
      return {
        ...computeExpenseTotals({
          ...data,
          addExpenseItems: Array.isArray(data.addExpenseItems) ? data.addExpenseItems : [],
        }),
        expenseCreatedAt: now,
        expenseUpdatedAt: now,
      }
    },
    beforeUpdate: async (data, existing) => ({
      ...computeExpenseTotals(data, existing),
      expenseUpdatedAt: new Date().toISOString(),
    }),
  },
}

const ALLOWED_META_COLS = new Set(['id', 'createdAt', 'updatedAt'])

function getAllowedColumn(config: CollectionConfig, name: string): string | null {
  if (ALLOWED_META_COLS.has(name) || Object.prototype.hasOwnProperty.call(config.fields, name)) {
    return `"${name}"`
  }
  return null
}

function coerceFieldValue(type: FieldType, value: unknown): unknown {
  switch (type) {
    case 'number':
      return normalizeNumber(value)
    case 'date':
      return normalizeDate(value)
    case 'jsonb':
      return JSON.stringify(normalizeJsonValue(value, null))
    case 'text':
    default:
      if (value === null || value === undefined) return null
      return String(value)
  }
}

export interface FindParams {
  where?: Array<{ field: string; op: string; value: string }>
  limit?: number
  page?: number
  sort?: string
  depth?: number
}

export function parseQueryParams(searchParams: URLSearchParams): FindParams {
  const where: Array<{ field: string; op: string; value: string }> = []
  for (const [key, value] of searchParams.entries()) {
    const match = key.match(/^where\[([^\]]+)\]\[([^\]]+)\]$/)
    if (match) {
      where.push({ field: match[1], op: match[2], value })
    }
  }

  const limitRaw = searchParams.get('limit')
  const pageRaw = searchParams.get('page')
  const depthRaw = searchParams.get('depth')
  const sort = searchParams.get('sort') || undefined

  const limit = limitRaw ? Math.max(1, Math.min(1000, parseInt(limitRaw, 10) || 100)) : 100
  const page = pageRaw ? Math.max(1, parseInt(pageRaw, 10) || 1) : 1
  const depth = depthRaw !== null ? Math.max(0, parseInt(depthRaw, 10) || 0) : 1

  return { where, limit, page, sort, depth }
}

async function populateRelations(
  docs: Array<Record<string, unknown>>,
  relations: RelationSpec[] | undefined,
  depth: number,
): Promise<Array<Record<string, unknown>>> {
  if (!relations || relations.length === 0 || depth <= 0 || docs.length === 0) {
    return docs
  }

  const byTable = new Map<string, Set<string>>()
  for (const rel of relations) {
    let ids = byTable.get(rel.table)
    if (!ids) {
      ids = new Set<string>()
      byTable.set(rel.table, ids)
    }
    for (const doc of docs) {
      const val = doc[rel.field]
      if (typeof val === 'string' && val.length > 0) {
        ids.add(val)
      }
    }
  }

  const lookupByTable = new Map<string, Map<string, Record<string, unknown>>>()
  const entries = Array.from(byTable.entries()).filter(([, idSet]) => idSet.size > 0)
  await Promise.all(
    entries.map(async ([table, idSet]) => {
      const ids = Array.from(idSet)
      const res = await query<Record<string, unknown>>(
        `SELECT * FROM ${table} WHERE id = ANY($1::text[])`,
        [ids],
      )
      const map = new Map<string, Record<string, unknown>>()
      for (const row of res.rows) {
        map.set(String(row.id), row)
      }
      lookupByTable.set(table, map)
    }),
  )

  return docs.map((doc) => {
    const copy = { ...doc }
    for (const rel of relations) {
      const val = copy[rel.field]
      if (typeof val === 'string') {
        const related = lookupByTable.get(rel.table)?.get(val)
        if (related) {
          copy[rel.field] = related
        }
      }
    }
    return copy
  })
}

export async function findDocs(slug: CollectionSlug, params: FindParams = {}) {
  const config = COLLECTIONS[slug]
  const limit = params.limit ?? 10
  const page = params.page ?? 1
  const offset = (page - 1) * limit
  const depth = params.depth ?? 1

  const conditions: string[] = []
  const values: unknown[] = []

  for (const clause of params.where ?? []) {
    const col = getAllowedColumn(config, clause.field)
    if (!col) continue

    const op = clause.op
    if (op === 'equals') {
      values.push(clause.value)
      conditions.push(`${col}::text = $${values.length}`)
    } else if (op === 'not_equals') {
      values.push(clause.value)
      conditions.push(`${col}::text <> $${values.length}`)
    } else if (op === 'like' || op === 'contains') {
      values.push(`%${clause.value}%`)
      conditions.push(`${col}::text ILIKE $${values.length}`)
    } else if (op === 'in') {
      const list = clause.value.split(',').map((s) => s.trim())
      values.push(list)
      conditions.push(`${col}::text = ANY($${values.length}::text[])`)
    }
  }

  const whereSql = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

  const sortRaw = params.sort || config.defaultSort
  const isDesc = sortRaw.startsWith('-')
  const sortField = isDesc ? sortRaw.slice(1) : sortRaw
  const sortCol = getAllowedColumn(config, sortField) || '"createdAt"'
  const orderSql = `ORDER BY ${sortCol} ${isDesc ? 'DESC' : 'ASC'}`

  const dataValues = [...values, limit, offset]
  const rowsRes = await query<Record<string, unknown> & { __total_count?: string }>(
    `SELECT *, COUNT(*) OVER()::text AS __total_count FROM ${config.table} ${whereSql} ${orderSql} LIMIT $${dataValues.length - 1} OFFSET $${dataValues.length}`,
    dataValues,
  )

  let totalDocs = 0
  const cleanedRows = rowsRes.rows.map((row) => {
    if (row.__total_count !== undefined) {
      totalDocs = parseInt(row.__total_count, 10) || 0
    }
    const { __total_count: _ignored, ...rest } = row
    void _ignored
    return rest
  })

  if (cleanedRows.length === 0 && offset > 0) {
    const countRes = await query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM ${config.table} ${whereSql}`,
      values,
    )
    totalDocs = parseInt(countRes.rows[0]?.count ?? '0', 10)
  }

  const docs = await populateRelations(cleanedRows, config.relations, depth)
  const totalPages = Math.max(1, Math.ceil(totalDocs / limit))
  const hasPrevPage = page > 1
  const hasNextPage = page < totalPages

  return {
    docs,
    totalDocs,
    limit,
    totalPages,
    page,
    pagingCounter: totalDocs === 0 ? 0 : offset + 1,
    hasPrevPage,
    hasNextPage,
    prevPage: hasPrevPage ? page - 1 : null,
    nextPage: hasNextPage ? page + 1 : null,
  }
}

export async function findDocById(slug: CollectionSlug, id: string, depth = 1) {
  const config = COLLECTIONS[slug]
  const res = await query<Record<string, unknown>>(
    `SELECT * FROM ${config.table} WHERE id = $1 LIMIT 1`,
    [id],
  )
  if (res.rows.length === 0) return null
  const [doc] = await populateRelations(res.rows, config.relations, depth)
  return doc
}

export async function createDoc(slug: CollectionSlug, rawData: Record<string, unknown>, depth = 1) {
  const config = COLLECTIONS[slug]
  const prepared = config.beforeCreate ? await config.beforeCreate(rawData) : rawData

  const id = typeof prepared.id === 'string' && prepared.id ? prepared.id : generateId()
  const now = new Date().toISOString()

  const cols: string[] = ['id', '"createdAt"', '"updatedAt"']
  const placeholders: string[] = ['$1', '$2', '$3']
  const values: unknown[] = [id, now, now]

  for (const [field, type] of Object.entries(config.fields)) {
    if (field in prepared && prepared[field] !== undefined) {
      cols.push(`"${field}"`)
      values.push(coerceFieldValue(type, prepared[field]))
      placeholders.push(`$${values.length}`)
    }
  }

  const res = await query<Record<string, unknown>>(
    `INSERT INTO ${config.table} (${cols.join(', ')}) VALUES (${placeholders.join(', ')}) RETURNING *`,
    values,
  )

  const [doc] = await populateRelations(res.rows, config.relations, depth)
  return doc
}

export async function updateDocById(
  slug: CollectionSlug,
  id: string,
  rawData: Record<string, unknown>,
  depth = 1,
) {
  const config = COLLECTIONS[slug]
  const existing = await findDocById(slug, id, 0)
  if (!existing) return null

  const prepared = config.beforeUpdate ? await config.beforeUpdate(rawData, existing) : rawData

  const setClauses: string[] = ['"updatedAt" = $1']
  const values: unknown[] = [new Date().toISOString()]

  for (const [field, type] of Object.entries(config.fields)) {
    if (field in prepared && prepared[field] !== undefined) {
      values.push(coerceFieldValue(type, prepared[field]))
      setClauses.push(`"${field}" = $${values.length}`)
    }
  }

  values.push(id)
  const res = await query<Record<string, unknown>>(
    `UPDATE ${config.table} SET ${setClauses.join(', ')} WHERE id = $${values.length} RETURNING *`,
    values,
  )

  if (res.rows.length === 0) return null
  const [doc] = await populateRelations(res.rows, config.relations, depth)
  return doc
}

export async function deleteDocById(slug: CollectionSlug, id: string) {
  const config = COLLECTIONS[slug]
  const res = await query<Record<string, unknown>>(
    `DELETE FROM ${config.table} WHERE id = $1 RETURNING *`,
    [id],
  )
  return res.rows[0] ?? null
}

async function checkAccess(
  slug: CollectionSlug,
  action: AccessAction,
  req: NextRequest,
): Promise<{ user: AuthUser } | { response: NextResponse }> {
  const user = getUserFromRequest(req)
  if (!user) {
    return {
      response: NextResponse.json({ error: 'Unauthorized', message: 'Please log in' }, { status: 401 }),
    }
  }
  const allowed = await hasPermission(user.role, slug, action)
  if (!allowed) {
    return {
      response: NextResponse.json({ error: 'Forbidden', message: 'Access denied' }, { status: 403 }),
    }
  }
  return { user }
}

export function requireAuth(req: NextRequest, allowedRoles?: UserRole[]) {
  const user = getUserFromRequest(req)
  if (!user) {
    return {
      response: NextResponse.json({ error: 'Unauthorized', message: 'Please log in' }, { status: 401 }),
    }
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return {
      response: NextResponse.json({ error: 'Forbidden', message: 'Access denied' }, { status: 403 }),
    }
  }
  return { user }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

async function notifyPartyForMutation(
  slug: CollectionSlug,
  action: 'CREATE' | 'UPDATE' | 'DELETE',
  record: Record<string, unknown> | null,
) {
  if (!record) return
  if (slug === 'client-accounts') {
    const email = typeof record.email === 'string' ? record.email : ''
    if (email) {
      await sendPartyNotificationEmail({
        to: email,
        partyType: 'client',
        partyName: String(record.clientName || ''),
        action,
        entity: 'client-accounts',
        record,
      })
    }
    return
  }
  if (slug === 'vendor') {
    const email = typeof record.email === 'string' ? record.email : ''
    if (email) {
      await sendPartyNotificationEmail({
        to: email,
        partyType: 'vendor',
        partyName: String(record.vendorName || ''),
        action,
        entity: 'vendor',
        record,
      })
    }
    return
  }
  if (slug === 'client-transaction') {
    let clientObj =
      record.clientName && typeof record.clientName === 'object'
        ? (record.clientName as Record<string, unknown>)
        : null
    if (!clientObj?.email && record.clientName) {
      const clientId = extractRelationId(record.clientName)
      if (clientId) {
        const res = await query<Record<string, unknown>>(
          `SELECT id, "clientName", email FROM client_accounts WHERE id = $1 LIMIT 1`,
          [clientId],
        )
        clientObj = res.rows[0] ?? null
      }
    }
    const email = typeof clientObj?.email === 'string' ? clientObj.email : ''
    if (email) {
      await sendPartyNotificationEmail({
        to: email,
        partyType: 'client',
        partyName: String(clientObj?.clientName || ''),
        action,
        entity: 'client-transaction',
        record,
      })
    }
    return
  }
  if (slug === 'vendor-transaction') {
    let vendorObj =
      record.vendorName && typeof record.vendorName === 'object'
        ? (record.vendorName as Record<string, unknown>)
        : null
    if (!vendorObj?.email && record.vendorName) {
      const vendorId = extractRelationId(record.vendorName)
      if (vendorId) {
        const res = await query<Record<string, unknown>>(
          `SELECT id, "vendorName", email FROM vendors WHERE id = $1 LIMIT 1`,
          [vendorId],
        )
        vendorObj = res.rows[0] ?? null
      }
    }
    const email = typeof vendorObj?.email === 'string' ? vendorObj.email : ''
    if (email) {
      await sendPartyNotificationEmail({
        to: email,
        partyType: 'vendor',
        partyName: String(vendorObj?.vendorName || ''),
        action,
        entity: 'vendor-transaction',
        record,
      })
    }
  }
}

const COLLECTION_CACHE_TTL_MS = 20_000
const globalCache = globalThis as unknown as {
  __collectionReadCache?: Map<string, { data: unknown; expiresAt: number }>
}

function getReadCache() {
  if (!globalCache.__collectionReadCache) {
    globalCache.__collectionReadCache = new Map()
  }
  return globalCache.__collectionReadCache
}

export function invalidateCollectionCache(slug: CollectionSlug) {
  const cache = getReadCache()
  const prefixes = [`${slug}:`]
  if (slug === 'client-accounts') prefixes.push('client-transaction:')
  if (slug === 'vendor') prefixes.push('vendor-transaction:')
  for (const key of cache.keys()) {
    if (prefixes.some((p) => key.startsWith(p))) {
      cache.delete(key)
    }
  }
}

export function createCollectionHandlers(slug: CollectionSlug) {
  return {
    async GET(req: NextRequest) {
      const auth = await checkAccess(slug, 'read', req)
      if ('response' in auth) return auth.response

      try {
        const cacheKey = `${slug}:${req.nextUrl.searchParams.toString()}`
        const cache = getReadCache()
        const cached = cache.get(cacheKey)
        if (cached && cached.expiresAt > Date.now()) {
          return NextResponse.json(cached.data, {
            headers: { 'X-Cache': 'HIT' },
          })
        }

        const params = parseQueryParams(req.nextUrl.searchParams)
        const result = await findDocs(slug, params)
        cache.set(cacheKey, { data: result, expiresAt: Date.now() + COLLECTION_CACHE_TTL_MS })
        if (cache.size > 200) {
          const oldest = cache.keys().next().value
          if (oldest) cache.delete(oldest)
        }
        return NextResponse.json(result, {
          headers: { 'X-Cache': 'MISS' },
        })
      } catch (err) {
        console.error(`GET /api/${slug} failed:`, err)
        return NextResponse.json(
          { error: err instanceof Error ? err.message : 'Database error' },
          { status: 500 },
        )
      }
    },

    async POST(req: NextRequest) {
      const auth = await checkAccess(slug, 'create', req)
      if ('response' in auth) return auth.response

      try {
        const body = (await req.json()) as Record<string, unknown>
        if (slug === 'client-accounts' || slug === 'vendor') {
          const emailVal = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
          if (!EMAIL_RE.test(emailVal)) {
            return NextResponse.json(
              { error: 'A valid email address is required.', message: 'A valid email address is required.' },
              { status: 400 },
            )
          }
          body.email = emailVal
        }
        const depthRaw = req.nextUrl.searchParams.get('depth')
        const depth = depthRaw !== null ? Math.max(0, parseInt(depthRaw, 10) || 0) : 1
        const doc = await createDoc(slug, body, depth)
        invalidateCollectionCache(slug)
        const { ip } = extractRequestMeta(req)
        after(async () => {
          await sendCrudAuditEmail({
            action: 'CREATE',
            entity: slug,
            recordId: (doc as { id?: string })?.id ?? null,
            actor: auth.user,
            after: doc,
            ip,
          }).catch((e) => console.error('[email] audit failed:', e))
          await notifyPartyForMutation(slug, 'CREATE', doc).catch((e) =>
            console.error('[email] party notify failed:', e),
          )
        })
        return NextResponse.json({ doc, message: 'Created successfully' }, { status: 201 })
      } catch (err) {
        console.error(`POST /api/${slug} failed:`, err)
        return NextResponse.json(
          { error: err instanceof Error ? err.message : 'Failed to create record' },
          { status: 400 },
        )
      }
    },
  }
}

export function createItemHandlers(slug: CollectionSlug) {
  const handleUpdate = async (
    req: NextRequest,
    context: { params: Promise<{ id: string }> },
  ) => {
    const auth = await checkAccess(slug, 'update', req)
    if ('response' in auth) return auth.response

    try {
      const { id } = await context.params
      const body = (await req.json()) as Record<string, unknown>
      const depthRaw = req.nextUrl.searchParams.get('depth')
      const depth = depthRaw !== null ? Math.max(0, parseInt(depthRaw, 10) || 0) : 1
      const before = await findDocById(slug, id, depth)
      const doc = await updateDocById(slug, id, body, depth)
      if (!doc) {
        return NextResponse.json({ error: 'Not found' }, { status: 404 })
      }
      invalidateCollectionCache(slug)
      const { ip } = extractRequestMeta(req)
      after(async () => {
        await sendCrudAuditEmail({
          action: 'UPDATE',
          entity: slug,
          recordId: id,
          actor: auth.user,
          before,
          after: doc,
          ip,
        }).catch((e) => console.error('[email] audit failed:', e))
        await notifyPartyForMutation(slug, 'UPDATE', doc).catch((e) =>
          console.error('[email] party notify failed:', e),
        )
      })
      return NextResponse.json({ doc, message: 'Updated successfully' })
    } catch (err) {
      console.error(`PATCH /api/${slug}/[id] failed:`, err)
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Failed to update record' },
        { status: 400 },
      )
    }
  }

  return {
    async GET(req: NextRequest, context: { params: Promise<{ id: string }> }) {
      const auth = await checkAccess(slug, 'read', req)
      if ('response' in auth) return auth.response

      try {
        const { id } = await context.params
        const depthRaw = req.nextUrl.searchParams.get('depth')
        const depth = depthRaw !== null ? Math.max(0, parseInt(depthRaw, 10) || 0) : 1
        const doc = await findDocById(slug, id, depth)
        if (!doc) {
          return NextResponse.json({ error: 'Not found' }, { status: 404 })
        }
        return NextResponse.json(doc)
      } catch (err) {
        console.error(`GET /api/${slug}/[id] failed:`, err)
        return NextResponse.json(
          { error: err instanceof Error ? err.message : 'Failed to fetch record' },
          { status: 500 },
        )
      }
    },

    PATCH: handleUpdate,
    PUT: handleUpdate,

    async DELETE(req: NextRequest, context: { params: Promise<{ id: string }> }) {
      const auth = await checkAccess(slug, 'delete', req)
      if ('response' in auth) return auth.response

      try {
        const { id } = await context.params

        // Guard financial history: prevent deleting client/vendor accounts with linked transactions
        if (slug === 'client-accounts') {
          const countRes = await query<{ count: string }>(
            `SELECT COUNT(*)::text AS count FROM client_transactions WHERE "clientName" = $1`,
            [id],
          )
          const txCount = Number(countRes.rows[0]?.count || 0)
          if (txCount > 0) {
            return NextResponse.json(
              {
                error: `Cannot delete this client account because it has ${txCount} linked transaction${txCount === 1 ? '' : 's'}. Delete those transactions in Transactions first.`,
                message: `Cannot delete this client account because it has ${txCount} linked transaction${txCount === 1 ? '' : 's'}. Delete those transactions in Transactions first.`,
              },
              { status: 409 },
            )
          }
        } else if (slug === 'vendor') {
          const countRes = await query<{ count: string }>(
            `SELECT COUNT(*)::text AS count FROM vendor_transactions WHERE "vendorName" = $1`,
            [id],
          )
          const txCount = Number(countRes.rows[0]?.count || 0)
          if (txCount > 0) {
            return NextResponse.json(
              {
                error: `Cannot delete this vendor account because it has ${txCount} linked transaction${txCount === 1 ? '' : 's'}. Delete those transactions in Transactions first.`,
                message: `Cannot delete this vendor account because it has ${txCount} linked transaction${txCount === 1 ? '' : 's'}. Delete those transactions in Transactions first.`,
              },
              { status: 409 },
            )
          }
        }

        const doc = await deleteDocById(slug, id)
        if (!doc) {
          return NextResponse.json({ error: 'Not found' }, { status: 404 })
        }
        invalidateCollectionCache(slug)
        const { ip } = extractRequestMeta(req)
        after(async () => {
          await sendCrudAuditEmail({
            action: 'DELETE',
            entity: slug,
            recordId: id,
            actor: auth.user,
            before: doc,
            ip,
          }).catch((e) => console.error('[email] audit failed:', e))
          await notifyPartyForMutation(slug, 'DELETE', doc).catch((e) =>
            console.error('[email] party notify failed:', e),
          )
        })
        return NextResponse.json({ doc, id, message: 'Deleted successfully' })
      } catch (err) {
        const pgCode = (err as { code?: string })?.code
        if (pgCode === '23503') {
          return NextResponse.json(
            {
              error: 'Cannot delete this record because it is linked to existing transactions.',
              message: 'Cannot delete this record because it is linked to existing transactions.',
            },
            { status: 409 },
          )
        }
        console.error(`DELETE /api/${slug}/[id] failed:`, err)
        return NextResponse.json(
          { error: err instanceof Error ? err.message : 'Failed to delete record' },
          { status: 400 },
        )
      }
    },
  }
}
