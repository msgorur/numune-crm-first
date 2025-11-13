import { Pool, QueryResultRow } from 'pg';
import { getEnv, loadEnv } from '../config/env.js';

loadEnv();

const connectionString = getEnv('DATABASE_URL');

export const pool = new Pool({
  connectionString,
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
});

pool.on('error', (err: Error) => {
  console.error('Unexpected database error', err);
});

export const query = async <T extends QueryResultRow>(
  text: string,
  params: unknown[] = []
): Promise<T[]> => {
  const result = await pool.query<T>(text, params);
  return result.rows;
};
