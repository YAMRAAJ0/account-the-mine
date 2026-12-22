//Expense Collection
import type { CollectionConfig } from 'payload'

export const Account: CollectionConfig = {
  slug: 'account',
  admin: {
    useAsTitle: 'nameOfAccount',
  },
  access: {
    read: ({ req: { user } }) => user?.role === 'admin' || user?.role === 'manager',
    create: ({ req: { user } }) => user?.role === 'admin' || user?.role === 'manager',
    update: ({ req: { user } }) => user?.role === 'admin' || user?.role === 'manager',
    delete: ({ req: { user } }) => user?.role === 'admin' || user?.role === 'manager',
  },
  fields: [
    {
      name: 'nameOfAccount',
      type: 'text',
      required: true,
    },
   {
    name: 'initialBalanceAmount',
    type: 'number',
    required: true,
   },
   {
    name: 'description',
    type: 'text',
  },

   {
    name: 'addExpenseItems',
    type: 'array',
    
    fields: [
      {
        name: 'amount',
        type: 'number',
     
      },
      { name: 'date',
        type:'date',
       },
      {
        name: 'description',
        type: 'text',
      },
      {name:'subexpense',type:'array',
        fields:[
          {
            name:'amount',
            type:'number',
          },
          { name: 'date',
            type:'date',
           },
          {
            name:'description',
            type:'text',
          },
         {
          name:'addExpense',
          type:'array',
          fields:[
            {
              name:'amount',
              type:'number',
            },
            { name: 'date',
              type:'date',
             },
            {
              name:'description',
              type:'text',
            }
          ]
         }
        ]
      }
    ],
   },

  
   {
    name: 'expenseCreatedAt',
    type: 'date',
    required: true,
   },
   {
    name: 'expenseUpdatedAt',
    type: 'date',
    required: true,
   },
 
  ],
}