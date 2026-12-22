import { NextResponse } from 'next/server'
import { createDoc, requireAuth } from '@/lib/collections'

export async function POST(request) {
  const auth = requireAuth(request, ['admin', 'manager', 'staff', 'guest'])
  if ('response' in auth) return auth.response

  try {
    const clients = await request.json()

    if (!Array.isArray(clients)) {
      return NextResponse.json(
        { error: 'Request body must be an array of client objects' },
        { status: 400 },
      )
    }

    const inserted = []
    const errors = []

    for (const client of clients) {
      try {
        const created = await createDoc('client-transaction', client)
        inserted.push(created)
      } catch (err) {
        console.error('Insert failed:', err.message)
        errors.push({ client, error: err.message })
      }
    }

    return NextResponse.json({ success: true, inserted, errors })
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 },
    )
  }
}
