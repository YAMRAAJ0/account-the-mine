import { Pool, type QueryResult, type QueryResultRow } from 'pg'

const globalForPg = globalThis as unknown as {
  __pgPool?: Pool
}

function getConnectionString(): string {
  return process.env.DATABASE_URI || process.env.DATABASE_URL || ''
}

export function getPool(): Pool {
  if (!globalForPg.__pgPool) {
    const connectionString = getConnectionString()
    if (!connectionString) {
      throw new Error('Missing DATABASE_URI (or DATABASE_URL) environment variable')
    }

    globalForPg.__pgPool = new Pool({
      connectionString,
      max: 15,
      idleTimeoutMillis: 120000,
      connectionTimeoutMillis: 15000,
      keepAlive: true,
      keepAliveInitialDelayMillis: 10000,
    })
  }

  return globalForPg.__pgPool
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[],
): Promise<QueryResult<T>> {
  return getPool().query<T>(text, params)
}
