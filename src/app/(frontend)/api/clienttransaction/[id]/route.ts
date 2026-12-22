// app/api/clienttransaction/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'

// GET handler to fetch a single Client Transaction
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const payload = await getPayload({ config })
  const id = (await params).id

  try {
    const result = await payload.findByID({
      collection: 'client-transaction',
      id: id,
    })

    if (!result) {
      return NextResponse.json({ error: 'Client Transaction not found' }, { status: 404 })
    }

    return NextResponse.json(result)
  } catch (error) {
    console.error('Error fetching Client Transaction:', error)
    return NextResponse.json({ error: 'Failed to fetch Client Transaction' }, { status: 500 })
  }
}

// POST handler to create a new Client Transaction
export async function POST(request: NextRequest) {
  const payload = await getPayload({ config })
  const body = await request.json()

  try {
    const result = await payload.create({
      collection: 'client-transaction',
      data: body,
    })

    return NextResponse.json(result, { status: 201 })
  } catch (error) {
    console.error('Error creating Client Transaction:', error)
    return NextResponse.json({ error: 'Failed to create Client Transaction' }, { status: 500 })
  }
}

// DELETE handler to delete a Client Transaction
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const payload = await getPayload({ config })
  const id = (await params).id

  try {
    const result = await payload.delete({
      collection: 'client-transaction',
      id: id,
    })

    if (!result) {
      return NextResponse.json({ error: 'Client Transaction not found' }, { status: 404 })
    }

    return NextResponse.json({ message: 'Deleted successfully' }, { status: 200 })
  } catch (error) {
    console.error('Error deleting Client Transaction:', error)
    return NextResponse.json({ error: 'Failed to delete Client Transaction' }, { status: 500 })
  }
}


// PUT handler to update a Client Transaction
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const payload = await getPayload({ config })
  try {
    const id = (await params).id
    const body = await request.json()

    console.log('Received PATCH request for Client Transaction ID:', id)
    const updated = await payload.update({
      collection: 'client-transaction',
      id,
      data: body,
    })

    return NextResponse.json(updated)
  } catch (error: unknown) {
    console.error('Error updating Client Transaction:', error)
    const errorMessage = error instanceof Error 
      ? error.message 
      : 'Unknown error occurred'
    
    // Check if this is a Payload CMS error with status
    const status = error instanceof Error && 'status' in error 
      ? (error as any).status 
      : 400
    
    return NextResponse.json(
      { error: 'Failed to update Client Transaction', message: errorMessage },
      { status }
    )
  }
}
