import { Pool } from 'pg';
import { getEnv } from '../config/env.js';

const connectionString = getEnv('DATABASE_URL');

export const pool = new Pool({
  connectionString,
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
});

pool.on('error', (err) => {
  console.error('Unexpected database error', err);
});

export const query = async <T>(text: string, params: unknown[] = []): Promise<T[]> => {
  const result = await pool.query<T>(text, params);
  return result.rows;
};
