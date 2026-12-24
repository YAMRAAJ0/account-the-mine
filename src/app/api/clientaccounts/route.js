import { after, NextResponse } from 'next/server'
import { createDoc, findDocs, invalidateCollectionCache, requireAuth } from '@/lib/collections'
import { extractRequestMeta, sendCrudAuditEmail } from '@/lib/email'

export async function POST(req) {
  const auth = requireAuth(req, ['admin', 'manager', 'staff', 'guest'])
  if ('response' in auth) return auth.response

  try {
    const body = await req.json()

    const clientName = (body.clientName || '').trim().toLowerCase()
    const state = (body.state || '').trim().toLowerCase()
    const district = (body.district || '').trim().toLowerCase()
    const tehsil = (body.tehsil || '').trim().toLowerCase()
    const near_village = (body.near_village || '').trim().toLowerCase()

    const existing = await findDocs('client-accounts', {
      where: [
        { field: 'clientName', op: 'equals', value: clientName },
        { field: 'state', op: 'equals', value: state },
        { field: 'district', op: 'equals', value: district },
        { field: 'tehsil', op: 'equals', value: tehsil },
        { field: 'near_village', op: 'equals', value: near_village },
      ],
      limit: 1,
    })

    if (existing.totalDocs > 0) {
      return NextResponse.json(
        { error: 'Duplicate account for same name & location' },
        { status: 409 },
      )
    }

    const created = await createDoc('client-accounts', {
      ...body,
      clientName,
      state,
      district,
      tehsil,
      near_village,
    })
    invalidateCollectionCache('client-accounts')

    const { ip } = extractRequestMeta(req)
    after(async () => {
      await sendCrudAuditEmail({
        action: 'CREATE',
        entity: 'client-accounts',
        recordId: created?.id ?? null,
        actor: auth.user,
        after: created,
        ip,
      }).catch((e) => console.error('[email] audit failed:', e))
    })

    return NextResponse.json(created, { status: 201 })
  } catch (err) {
    console.error('POST /api/clientaccounts failed:', err)
    return NextResponse.json(
      { error: err.message || 'Failed to create client account' },
      { status: 500 },
    )
  }
}
