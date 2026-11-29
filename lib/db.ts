import mysql, { Pool, RowDataPacket } from 'mysql2/promise';

const globalForDb = globalThis as unknown as {
  tidbPool?: Pool;
};

export const db: Pool =
  globalForDb.tidbPool ??
  mysql.createPool({
    host: process.env.TIDB_HOST,
    port: Number(process.env.TIDB_PORT || 4000),
    user: process.env.TIDB_USER,
    password: process.env.TIDB_PASSWORD,
    database: process.env.TIDB_DATABASE || 'dashboard_ucj',
    ssl: {
      minVersion: 'TLSv1.2',
      rejectUnauthorized: true,
    },
    waitForConnections: true,
    connectionLimit: 5,
    maxIdle: 0,
    idleTimeout: 30000,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000,
    connectTimeout: 15000,
  });

if (process.env.NODE_ENV !== 'production') {
  globalForDb.tidbPool = db;
}

export async function queryWithRetry<T extends RowDataPacket[]>(
  sql: string,
  params?: unknown[]
): Promise<T> {
  try {
    const [rows] = await db.query<T>(sql, params);
    return rows;
  } catch (err: unknown) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code)
        : '';

    const isTransient =
      code === 'ECONNRESET' ||
      code === 'PROTOCOL_CONNECTION_LOST' ||
      code === 'ETIMEDOUT' ||
      code === 'EPIPE';

    if (isTransient) {
      const [rows] = await db.query<T>(sql, params);
      return rows;
    }
    throw err;
  }
}