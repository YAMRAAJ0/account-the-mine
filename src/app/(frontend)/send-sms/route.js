import { NextResponse } from 'next/server'
import axios from 'axios'
import { requireAuth } from '@/lib/collections'

export async function POST(req) {
  const auth = requireAuth(req, ['admin', 'manager', 'staff'])
  if ('response' in auth) return auth.response

  try {
    const { to, message } = await req.json()
    if (!to || !message) {
      return NextResponse.json({ error: 'Recipient and message are required' }, { status: 400 })
    }

    const payload = {
      route: 'q',
      message,
      language: 'english',
      flash: 0,
      numbers: to,
    }

    const headers = {
      authorization: process.env.FAST2SMS_KEY,
      'Content-Type': 'application/json',
    }

    const response = await axios.post('https://www.fast2sms.com/dev/bulkV2', payload, { headers })
    return NextResponse.json(response.data)
  } catch (error) {
    console.error('Fast2SMS error:', error.response?.data || error.message)
    return NextResponse.json(
      { error: 'Failed to send SMS', details: error.response?.data || error.message },
      { status: 500 },
    )
  }
}
