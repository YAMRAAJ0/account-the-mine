// ClientAccounts collection
import type { CollectionConfig } from 'payload'

export const ClientAccounts: CollectionConfig = {
  slug: 'client-accounts',
  admin: {
    useAsTitle: 'clientName',
  },
  access: {
    read: ({ req: { user } }) =>
      user?.role === 'admin' || user?.role === 'manager' || user?.role === 'staff' || user?.role === 'guest',
    create: ({ req: { user } }) =>
      user?.role === 'admin' || user?.role === 'manager' || user?.role === 'staff' || user?.role === 'guest',
    update: ({ req: { user } }) =>
      user?.role === 'admin' || user?.role === 'manager' || user?.role === 'staff',
    delete: ({ req: { user } }) =>
      user?.role === 'admin' || user?.role === 'manager',
  },
  fields: [
    { name: 'clientName', type: 'text', required: true },
    { name: 'clientMobile', type: 'text' },
    { name: 'query_license', type: 'text' },
    { name: 'mining_license', type: 'text' },
    { name: 'near_village', type: 'text' ,required: true},
    { name: 'tehsil', type: 'text' ,required: true},
    { name: 'district', type: 'text' ,required: true},
    { name: 'state', type: 'text' ,required: true},
    { name: 'country', type: 'text' ,required: true},
    { name: 'clientCreatedAt', type: 'date' },
    { name: 'clientUpdatedAt', type: 'date' },
  ],

  hooks: {
    beforeChange: [
      async ({ data, operation }) => {
        if (operation === 'create') {
          data.clientCreatedAt = new Date();
        }
        data.clientUpdatedAt = new Date();
        return data;
      },
    ],
  },
}
