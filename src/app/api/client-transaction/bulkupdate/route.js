import { after, NextResponse } from 'next/server'
import { findDocs, invalidateCollectionCache, requireAuth, updateDocById } from '@/lib/collections'
import { extractRequestMeta, sendCrudAuditEmail } from '@/lib/email'

export async function POST(req) {
  const auth = requireAuth(req, ['admin', 'manager', 'staff'])
  if ('response' in auth) return auth.response

  try {
    const transactions = await req.json()
    const errors = []
    const updated = []

    for (const tx of transactions) {
      try {
        const existing = await findDocs('client-transaction', {
          where: [
            { field: 'clientName', op: 'equals', value: String(tx.clientName ?? '') },
            { field: 'totalAmount', op: 'equals', value: String(Number(tx.totalAmount)) },
          ],
          limit: 1,
          depth: 0,
        })

        if (!existing.docs.length) {
          errors.push({ row: tx, error: 'Transaction not found' })
          continue
        }

        const doc = existing.docs[0]
        const updatedDoc = await updateDocById('client-transaction', String(doc.id), {
          description: tx.description,
        })

        updated.push(updatedDoc)
      } catch (err) {
        errors.push({ row: tx, error: err.message })
      }
    }

    if (updated.length > 0) {
      invalidateCollectionCache('client-transaction')
      const { ip } = extractRequestMeta(req)
      after(async () => {
        await sendCrudAuditEmail({
          action: 'BULK_UPDATE',
          entity: 'client-transaction',
          actor: auth.user,
          note: `Bulk updated ${updated.length} client transaction(s) (${errors.length} failed).`,
          ip,
        }).catch((e) => console.error('[email] audit failed:', e))
      })
    }

    return NextResponse.json({ updated, errors }, { status: 200 })
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
