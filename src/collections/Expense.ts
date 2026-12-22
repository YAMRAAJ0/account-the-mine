import type { CollectionConfig } from 'payload'

export const Expense: CollectionConfig = {
  slug: 'expense',
  admin: {
    useAsTitle: 'nameOfExpense',
  },
  access: {
    read: ({ req: { user } }) => user?.role === 'admin',
    create: ({ req: { user } }) => user?.role === 'admin',
    update: ({ req: { user } }) => user?.role === 'admin',
    delete: ({ req: { user } }) => user?.role === 'admin',
  },
  fields: [
    { name: 'nameOfExpense', type: 'text', required: true },
    { name: 'initialBalanceAmount', type: 'number', required: true },

    {
      name: 'accountTransactions',
      type: 'group',
      fields: [
        { name: 'amount', type: 'number' },
        { name: 'initialBalanceAmount', type: 'number'},
        { name: 'account', type: 'select', options: [
            { label: 'Account A', value: 'accountA' },
            { label: 'Account B', value: 'accountB' }
          ], 
        },
        { name: 'date', type: 'date' },
        { name: 'description', type: 'text' },
      ]
    },

    { name: 'description', type: 'text' },

    {
      name: 'addExpenseItems',
      type: 'array',
      fields: [
        { name: 'amount', type: 'number' },
        { name: 'date', type: 'date' },
        { name: 'description', type: 'text' },
        {
          name: 'subexpense',
          type: 'array',
          fields: [
            { name: 'amount', type: 'number' },
            { name: 'date', type: 'date' },
            { name: 'description', type: 'text' },
            {
              name: 'addExpense',
              type: 'array',
              fields: [
                { name: 'amount', type: 'number' },
                { name: 'date', type: 'date' },
                { name: 'description', type: 'text' },
              ],
            },
          ],
        },
      ],
    },

    { name: 'remainingAmount', type: 'number' },
    { name: 'expenseCreatedAt', type: 'date' },
    { name: 'expenseUpdatedAt', type: 'date' },
  ],

  hooks: {
    beforeChange: [
      async ({ data, operation }) => {
        const total =
          data.addExpenseItems?.reduce(
            (sum: number, item: { amount: number }) => sum + (item.amount || 0),
            0
          ) || 0

        data.remainingAmount = (data.initialBalanceAmount || 0) - total

        if (data.accountTransactions) {
          data.accountTransactions.amount = data.remainingAmount
          data.accountTransactions.initialBalanceAmount = data.initialBalanceAmount
        }
        const now = new Date()
        if (operation === 'create') {
          data.expenseCreatedAt = now
          data.expenseUpdatedAt = now
        }
        if (operation === 'update') {
          data.expenseUpdatedAt = now
        }

        return data
      },
    ],
  },
}
