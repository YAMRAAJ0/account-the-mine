import 'dotenv/config'
import crypto from 'node:crypto'
import pg from 'pg'

const [, , emailArg, passwordArg, roleArg = 'admin'] = process.argv

if (!emailArg || !passwordArg) {
  console.error('Usage: node scripts/create-user.mjs <email> <password> [admin|manager|staff|guest]')
  process.exit(1)
}

const allowedRoles = new Set(['admin', 'manager', 'staff', 'guest'])
if (!allowedRoles.has(roleArg)) {
  console.error(`Invalid role "${roleArg}". Must be one of: admin, manager, staff, guest`)
  process.exit(1)
}

const connectionString = process.env.DATABASE_URI || process.env.DATABASE_URL
if (!connectionString) {
  console.error('Missing DATABASE_URI (or DATABASE_URL) in .env')
  process.exit(1)
}

const salt = crypto.randomBytes(16).toString('hex')
const derived = crypto.scryptSync(passwordArg, salt, 64).toString('hex')
const passwordHash = `${salt}:${derived}`
const email = emailArg.trim().toLowerCase()
const id = crypto.randomUUID()
const now = new Date().toISOString()

const client = new pg.Client({ connectionString })
try {
  await client.connect()
  const res = await client.query(
    `INSERT INTO users (id, email, password_hash, role, "createdAt", "updatedAt")
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (email) DO UPDATE
       SET password_hash = EXCLUDED.password_hash,
           role = EXCLUDED.role,
           "updatedAt" = EXCLUDED."updatedAt"
     RETURNING id, email, role`,
    [id, email, passwordHash, roleArg, now, now],
  )
  console.log('User saved:', res.rows[0])
} finally {
  await client.end()
}
