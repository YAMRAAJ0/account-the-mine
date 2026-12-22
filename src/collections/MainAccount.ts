import type { CollectionConfig } from 'payload'

export const MainAccount: CollectionConfig = {
    slug: 'main-account',
    fields: [
        { name: 'accountName', type: 'text', required: true },
        { name: 'accountNumber', type: 'text', required: true },
        { name: 'ifscCode', type: 'text', required: true },
        { name: 'bankName', type: 'text', required: true },
        { name: 'branchName', type: 'text', required: true },
        { name: 'accountCreatedAt', type: 'date' },
        { name: 'accountUpdatedAt', type: 'date' },
    ]
}
