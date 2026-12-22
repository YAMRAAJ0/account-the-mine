// src/collections/ClientTransactions.ts
import type { CollectionConfig, Payload } from 'payload'

export const ClientTransactions: CollectionConfig = {
  slug: 'client-transaction',
  admin: {
    useAsTitle: 'voucherNo',
  },
  access: {
    read: ({ req: { user } }) => user?.role === 'admin' || user?.role === 'manager' || user?.role === 'staff' || user?.role === 'guest',
    create: ({ req: { user } }) => user?.role === 'admin' || user?.role === 'manager' || user?.role === 'staff' || user?.role === 'guest',
    update: ({ req: { user } }) => user?.role === 'admin' || user?.role === 'manager' || user?.role === 'staff',
    delete: ({ req: { user } }) => user?.role === 'admin' || user?.role === 'manager',
  },
  hooks: {
    beforeChange: [
      async ({ data, operation, req }) => {
        if (operation === 'create') {
          const date = new Date()
          const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '')
          const sequentialNum = await getNextVoucherNumber(
            req.payload,
            dateStr
          )

          return {
            ...data,
            voucherNo: `V-${dateStr}-${sequentialNum}`,
          }
        }
        return data
      },
    ],
  },
  fields: [
    {name: 'voucherNo',type: 'text',unique: true,admin: {readOnly: true,},},
    {name: 'clientName',type: 'relationship',relationTo: 'client-accounts',required: true,},
    {name: 'workingStage',type: 'array',fields: [
        {name: 'workingStage',type: 'text',},
        {name: 'workingDescription',type: 'text',},
        {name: 'workstatus',type: 'text',defaultValue: 'incomplete',},
      ],
    },
    {name: 'workingStageclient',type: 'array',fields: [
        {name: 'workingStageclient',type: 'text',},
        {name: 'workingDescriptionclient',type: 'text',},
        {name: 'stageDate',type: 'date',},
      ],
    },
    {name: 'totalAmount',type: 'number',},
    {name: 'totalAmountclient',type: 'number',},
    {name: 'remainingAmount',type: 'number',},
    {name: 'description',type: 'text',},
    {name: 'clientCreatedAt',type: 'date',},
    {name: 'clientUpdatedAt',type: 'date',},
    {name: 'paymentstatus',type: 'text',defaultValue: 'pending',},
    {name: 'source',type: 'select',options: [
        { label: 'Admin', value: 'admin' },
        { label: 'Guest', value: 'guest' },
        { label: 'Manager', value: 'manager' },
      ],required: true,defaultValue: 'guest',admin: {position: 'sidebar',},},
  ],
}

async function getNextVoucherNumber(
  payload: Payload,
  dateStr: string
): Promise<string> {
  try {
    const existingVouchers = await payload.find({
      collection: 'client-transaction',
      where: {
        voucherNo: {
          like: `V-${dateStr}-%`,
        },
      },
      limit: 1000,
      sort: '-voucherNo',
    })

    let nextNumber = 1

    if (existingVouchers.docs.length > 0) {
      const numbers = existingVouchers.docs
        .map((doc) => {
          const vno = doc.voucherNo ?? ''
          const match = vno.match(/V-\d{8}-(\d{5})$/)
          return match ? parseInt(match[1], 10) : 0
        })
        .filter((num) => num > 0)

      if (numbers.length > 0) {
        const maxNumber = Math.max(...numbers)
        nextNumber = maxNumber >= 99999 ? 1 : maxNumber + 1
      }
    }
    return nextNumber.toString().padStart(5, '0')
  } catch (error) {
    console.error('Error generating sequential voucher number:', error)
    return '00001'
  }
}


