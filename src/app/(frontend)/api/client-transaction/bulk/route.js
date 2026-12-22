// pages/api/client-transaction/bulk.js
import { getPayload } from 'payload'
import config from '@payload-config'
import { NextResponse } from 'next/server'

export async function POST(request) {
  try {
    const payload = await getPayload({ config })
    const clients = await request.json()

    if (!Array.isArray(clients)) {
      return NextResponse.json(
        { error: 'Request body must be an array of client objects' },
        { status: 400 }
      )
    }

    const inserted = []
    const errors = []

    for (const client of clients) {
      try {
        const created = await payload.create({
          collection: 'client-transaction',
          data: client,
        })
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
      { status: 500 }
    )
  }
}