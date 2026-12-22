// storage-adapter-import-placeholder
import { postgresAdapter } from '@payloadcms/db-postgres'
import { payloadCloudPlugin } from '@payloadcms/payload-cloud'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'
import { ClientAccounts } from './collections/ClientAccounts'
import { ClientTransactions } from './collections/ClientTransactions'
import { VendorTransactions } from './collections/VendorTransactions'
import { Expense } from './collections/Expense'
import { Vendor } from './collections/Vendor'
import { Users } from './collections/Users'
import { Account } from './collections/Account'
const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)
export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [Users, ClientAccounts, ClientTransactions, VendorTransactions, Expense, Vendor,Account],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URI || '',
    },
  }),
  sharp,
  cors: ['https://*.vercel.app', 'http://localhost:3000'],
  plugins: [
    payloadCloudPlugin(),
    // storage-adapter-placeholder
  ],
})
