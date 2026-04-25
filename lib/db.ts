import 'server-only'

import mysql from 'mysql2/promise'

type DbParam = string | number | bigint | boolean | Date | null | Buffer | Uint8Array

const databaseUrl = process.env.MYSQL_DATABASE_URL ?? process.env.DATABASE_URL

if (!databaseUrl) {
  throw new Error('Missing MYSQL_DATABASE_URL environment variable')
}

export const db = mysql.createPool({
  uri: databaseUrl,
  connectionLimit: 10,
  timezone: 'Z',
  dateStrings: true,
})

export async function query<T>(sql: string, params: DbParam[] = []) {
  const [rows] = await db.execute(sql, params)
  return rows as T[]
}

export async function queryOne<T>(sql: string, params: DbParam[] = []) {
  const rows = await query<T>(sql, params)
  return rows[0] ?? null
}
