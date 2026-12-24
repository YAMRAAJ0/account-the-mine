import { after, NextResponse } from 'next/server'
import {
  createDoc,
  deleteDocById,
  findDocById,
  invalidateCollectionCache,
  requireAuth,
  updateDocById,
} from '@/lib/collections'
import { extractRequestMeta, sendCrudAuditEmail } from '@/lib/email'

export async function GET(request, { params }) {
  const auth = requireAuth(request, ['admin'])
  if ('response' in auth) return auth.response

  const { id } = await params
  try {
    const result = await findDocById('expense', id)
    if (!result) {
      return NextResponse.json({ error: 'Expense not found' }, { status: 404 })
    }
    return NextResponse.json(result)
  } catch (error) {
    console.error('Error fetching Expense:', error)
    return NextResponse.json({ error: 'Failed to fetch Expense' }, { status: 500 })
  }
}

export async function POST(request) {
  const auth = requireAuth(request, ['admin'])
  if ('response' in auth) return auth.response

  try {
    const body = await request.json()
    const result = await createDoc('expense', body)
    invalidateCollectionCache('expense')
    const { ip } = extractRequestMeta(request)
    after(async () => {
      await sendCrudAuditEmail({
        action: 'CREATE',
        entity: 'expense',
        recordId: result?.id ?? null,
        actor: auth.user,
        after: result,
        ip,
      }).catch((e) => console.error('[email] audit failed:', e))
    })
    return NextResponse.json(result, { status: 201 })
  } catch (error) {
    console.error('Error creating Expense:', error)
    return NextResponse.json({ error: 'Failed to create Expense' }, { status: 500 })
  }
}

export async function DELETE(request, { params }) {
  const auth = requireAuth(request, ['admin'])
  if ('response' in auth) return auth.response

  const { id } = await params
  try {
    const result = await deleteDocById('expense', id)
    if (!result) {
      return NextResponse.json({ error: 'Expense not found' }, { status: 404 })
    }
    invalidateCollectionCache('expense')
    const { ip } = extractRequestMeta(request)
    after(async () => {
      await sendCrudAuditEmail({
        action: 'DELETE',
        entity: 'expense',
        recordId: id,
        actor: auth.user,
        before: result,
        ip,
      }).catch((e) => console.error('[email] audit failed:', e))
    })
    return NextResponse.json({ message: 'Deleted successfully' }, { status: 200 })
  } catch (error) {
    console.error('Error deleting Expense:', error)
    return NextResponse.json({ error: 'Failed to delete Expense' }, { status: 500 })
  }
}

export async function PATCH(request, { params }) {
  const auth = requireAuth(request, ['admin'])
  if ('response' in auth) return auth.response

  try {
    const { id } = await params
    const body = await request.json()
    const before = await findDocById('expense', id)
    const updated = await updateDocById('expense', id, body)
    if (!updated) {
      return NextResponse.json({ error: 'Expense not found' }, { status: 404 })
    }
    invalidateCollectionCache('expense')
    const { ip } = extractRequestMeta(request)
    after(async () => {
      await sendCrudAuditEmail({
        action: 'UPDATE',
        entity: 'expense',
        recordId: id,
        actor: auth.user,
        before,
        after: updated,
        ip,
      }).catch((e) => console.error('[email] audit failed:', e))
    })
    return NextResponse.json(updated)
  } catch (error) {
    console.error('Error updating Expense:', error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
    return NextResponse.json(
      { error: 'Failed to update Expense', message: errorMessage },
      { status: 400 },
    )
  }
}
