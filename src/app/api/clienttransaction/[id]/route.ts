import { after, NextRequest, NextResponse } from 'next/server'
import {
  createDoc,
  deleteDocById,
  findDocById,
  invalidateCollectionCache,
  requireAuth,
  updateDocById,
} from '@/lib/collections'
import { extractRequestMeta, sendCrudAuditEmail } from '@/lib/email'

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = requireAuth(request, ['admin', 'manager', 'staff', 'guest'])
  if ('response' in auth) return auth.response

  const { id } = await params
  try {
    const result = await findDocById('client-transaction', id)
    if (!result) {
      return NextResponse.json({ error: 'Client Transaction not found' }, { status: 404 })
    }
    return NextResponse.json(result)
  } catch (error) {
    console.error('Error fetching Client Transaction:', error)
    return NextResponse.json({ error: 'Failed to fetch Client Transaction' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const auth = requireAuth(request, ['admin', 'manager', 'staff', 'guest'])
  if ('response' in auth) return auth.response

  try {
    const body = (await request.json()) as Record<string, unknown>
    const result = await createDoc('client-transaction', body)
    invalidateCollectionCache('client-transaction')
    const { ip } = extractRequestMeta(request)
    after(async () => {
      await sendCrudAuditEmail({
        action: 'CREATE',
        entity: 'client-transaction',
        recordId: (result as { id?: string })?.id ?? null,
        actor: auth.user,
        after: result,
        ip,
      }).catch((e) => console.error('[email] audit failed:', e))
    })
    return NextResponse.json(result, { status: 201 })
  } catch (error) {
    console.error('Error creating Client Transaction:', error)
    return NextResponse.json({ error: 'Failed to create Client Transaction' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = requireAuth(request, ['admin', 'manager'])
  if ('response' in auth) return auth.response

  const { id } = await params
  try {
    const result = await deleteDocById('client-transaction', id)
    if (!result) {
      return NextResponse.json({ error: 'Client Transaction not found' }, { status: 404 })
    }
    invalidateCollectionCache('client-transaction')
    const { ip } = extractRequestMeta(request)
    after(async () => {
      await sendCrudAuditEmail({
        action: 'DELETE',
        entity: 'client-transaction',
        recordId: id,
        actor: auth.user,
        before: result,
        ip,
      }).catch((e) => console.error('[email] audit failed:', e))
    })
    return NextResponse.json({ message: 'Deleted successfully' }, { status: 200 })
  } catch (error) {
    console.error('Error deleting Client Transaction:', error)
    return NextResponse.json({ error: 'Failed to delete Client Transaction' }, { status: 500 })
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = requireAuth(request, ['admin', 'manager', 'staff'])
  if ('response' in auth) return auth.response

  try {
    const { id } = await params
    const body = (await request.json()) as Record<string, unknown>
    const before = await findDocById('client-transaction', id)
    const updated = await updateDocById('client-transaction', id, body)
    if (!updated) {
      return NextResponse.json({ error: 'Client Transaction not found' }, { status: 404 })
    }
    invalidateCollectionCache('client-transaction')
    const { ip } = extractRequestMeta(request)
    after(async () => {
      await sendCrudAuditEmail({
        action: 'UPDATE',
        entity: 'client-transaction',
        recordId: id,
        actor: auth.user,
        before,
        after: updated,
        ip,
      }).catch((e) => console.error('[email] audit failed:', e))
    })
    return NextResponse.json(updated)
  } catch (error: unknown) {
    console.error('Error updating Client Transaction:', error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
    return NextResponse.json(
      { error: 'Failed to update Client Transaction', message: errorMessage },
      { status: 400 },
    )
  }
}
