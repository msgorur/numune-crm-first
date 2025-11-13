import { PoolClient } from 'pg';
import { pool } from '../db/pool.js';
import { HttpError } from '../utils/errors.js';

export interface Parameter {
  id: number;
  name: string;
  slug: string;
  is_multi: boolean;
  is_required: boolean;
  sort_order: number;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface CreateParameterInput {
  name: string;
  slug: string;
  is_multi: boolean;
  is_required: boolean;
  sort_order?: number;
  is_active?: boolean;
}

export interface UpdateParameterInput {
  name?: string;
  slug?: string;
  is_multi?: boolean;
  is_required?: boolean;
  sort_order?: number;
  is_active?: boolean;
}

export interface ParameterOption {
  id: number;
  parameter_id: number;
  value: string;
  sort_order: number;
  is_active: boolean;
}

export interface CreateParameterOptionInput {
  value: string;
  sort_order?: number;
  is_active?: boolean;
}

export interface UpdateParameterOptionInput {
  value?: string;
  sort_order?: number;
  is_active?: boolean;
}

const getNextParameterSortOrder = async (client: PoolClient): Promise<number> => {
  const result = await client.query<{ next_sort: number }>(
    'SELECT COALESCE(MAX(sort_order), 0) + 1 AS next_sort FROM parameters'
  );
  return result.rows[0]?.next_sort ?? 1;
};

const getNextOptionSortOrder = async (client: PoolClient, parameterId: number): Promise<number> => {
  const result = await client.query<{ next_sort: number }>(
    'SELECT COALESCE(MAX(sort_order), 0) + 1 AS next_sort FROM parameter_options WHERE parameter_id = $1',
    [parameterId]
  );
  return result.rows[0]?.next_sort ?? 1;
};

const ensureSlugUnique = async (
  client: PoolClient,
  slug: string,
  excludingId?: number
): Promise<void> => {
  const params: Array<string | number> = [slug];
  let query = 'SELECT id FROM parameters WHERE slug = $1';
  if (typeof excludingId === 'number') {
    params.push(excludingId);
    query += ' AND id <> $2';
  }
  const existing = await client.query(query, params);
  if ((existing.rowCount ?? 0) > 0) {
    throw new HttpError(409, 'Slug already exists');
  }
};

const fetchParameterOrThrow = async (
  client: PoolClient,
  id: number
): Promise<Parameter> => {
  const result = await client.query<Parameter>('SELECT * FROM parameters WHERE id = $1', [id]);
  if (result.rowCount === 0) {
    throw new HttpError(404, 'Parameter not found');
  }
  return result.rows[0];
};

const fetchParameterBySlugOrThrow = async (
  client: PoolClient,
  slug: string
): Promise<Parameter> => {
  const result = await client.query<Parameter>('SELECT * FROM parameters WHERE slug = $1', [slug]);
  if (result.rowCount === 0) {
    throw new HttpError(404, 'Parameter not found');
  }
  return result.rows[0];
};

const fetchOptionOrThrow = async (
  client: PoolClient,
  parameterId: number,
  optionId: number
): Promise<ParameterOption> => {
  const result = await client.query<ParameterOption>(
    'SELECT * FROM parameter_options WHERE id = $1 AND parameter_id = $2',
    [optionId, parameterId]
  );
  if (result.rowCount === 0) {
    throw new HttpError(404, 'Parameter option not found');
  }
  return result.rows[0];
};

export class ParameterService {
  async getAllParameters(): Promise<Parameter[]> {
    const result = await pool.query<Parameter>(
      'SELECT * FROM parameters WHERE is_active = TRUE ORDER BY sort_order ASC, id ASC'
    );
    return result.rows;
  }

  async getParameter(id: number): Promise<Parameter> {
    const result = await pool.query<Parameter>('SELECT * FROM parameters WHERE id = $1', [id]);
    if (result.rowCount === 0) {
      throw new HttpError(404, 'Parameter not found');
    }
    return result.rows[0];
  }

  async createParameter(payload: CreateParameterInput): Promise<Parameter> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      await ensureSlugUnique(client, payload.slug);

      const sortOrder =
        typeof payload.sort_order === 'number'
          ? payload.sort_order
          : await getNextParameterSortOrder(client);

      const isActive = payload.is_active ?? true;

      const result = await client.query<Parameter>(
        `INSERT INTO parameters (name, slug, is_multi, is_required, sort_order, is_active, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
         RETURNING *`,
        [payload.name, payload.slug, payload.is_multi, payload.is_required, sortOrder, isActive]
      );

      await client.query('COMMIT');
      return result.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async updateParameter(id: number, payload: UpdateParameterInput): Promise<Parameter> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const existing = await fetchParameterOrThrow(client, id);

      if (payload.slug && payload.slug !== existing.slug) {
        await ensureSlugUnique(client, payload.slug, id);
      }

      const updated: Parameter = (
        await client.query<Parameter>(
          `UPDATE parameters
           SET
             name = COALESCE($1, name),
             slug = COALESCE($2, slug),
             is_multi = COALESCE($3, is_multi),
             is_required = COALESCE($4, is_required),
             sort_order = COALESCE($5, sort_order),
             is_active = COALESCE($6, is_active),
             updated_at = NOW()
           WHERE id = $7
           RETURNING *`,
          [
            payload.name ?? null,
            payload.slug ?? null,
            payload.is_multi ?? null,
            payload.is_required ?? null,
            payload.sort_order ?? null,
            payload.is_active ?? null,
            id,
          ]
        )
      ).rows[0];

      await client.query('COMMIT');
      return updated;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async deleteParameter(id: number): Promise<Parameter> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await fetchParameterOrThrow(client, id);
      const result = await client.query<Parameter>(
        `UPDATE parameters
         SET is_active = FALSE, updated_at = NOW()
         WHERE id = $1
         RETURNING *`,
        [id]
      );
      await client.query('COMMIT');
      return result.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async getOptions(parameterId: number): Promise<ParameterOption[]> {
    const client = await pool.connect();
    try {
      await fetchParameterOrThrow(client, parameterId);
      const result = await client.query<ParameterOption>(
        `SELECT * FROM parameter_options
         WHERE parameter_id = $1 AND is_active = TRUE
         ORDER BY sort_order ASC, id ASC`,
        [parameterId]
      );
      return result.rows;
    } finally {
      client.release();
    }
  }

  async getOptionsBySlug(slug: string): Promise<ParameterOption[]> {
    const client = await pool.connect();
    try {
      const parameter = await fetchParameterBySlugOrThrow(client, slug);
      const options = await client.query<ParameterOption>(
        `SELECT * FROM parameter_options
         WHERE parameter_id = $1 AND is_active = TRUE
         ORDER BY sort_order ASC, id ASC`,
        [parameter.id]
      );
      return options.rows;
    } finally {
      client.release();
    }
  }

  async createOption(
    parameterId: number,
    payload: CreateParameterOptionInput
  ): Promise<ParameterOption> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      await fetchParameterOrThrow(client, parameterId);

      const sortOrder =
        typeof payload.sort_order === 'number'
          ? payload.sort_order
          : await getNextOptionSortOrder(client, parameterId);

      const isActive = payload.is_active ?? true;

      const result = await client.query<ParameterOption>(
        `INSERT INTO parameter_options (parameter_id, value, sort_order, is_active)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [parameterId, payload.value, sortOrder, isActive]
      );

      await client.query('COMMIT');
      return result.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async updateOption(
    parameterId: number,
    optionId: number,
    payload: UpdateParameterOptionInput
  ): Promise<ParameterOption> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      await fetchParameterOrThrow(client, parameterId);
      await fetchOptionOrThrow(client, parameterId, optionId);

      const result = await client.query<ParameterOption>(
        `UPDATE parameter_options
         SET
           value = COALESCE($1, value),
           sort_order = COALESCE($2, sort_order),
           is_active = COALESCE($3, is_active)
         WHERE id = $4 AND parameter_id = $5
         RETURNING *`,
        [
          payload.value ?? null,
          payload.sort_order ?? null,
          payload.is_active ?? null,
          optionId,
          parameterId,
        ]
      );

      await client.query('COMMIT');
      return result.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async deleteOption(parameterId: number, optionId: number): Promise<ParameterOption> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      await fetchParameterOrThrow(client, parameterId);
      await fetchOptionOrThrow(client, parameterId, optionId);

      const result = await client.query<ParameterOption>(
        `UPDATE parameter_options
         SET is_active = FALSE
         WHERE id = $1 AND parameter_id = $2
         RETURNING *`,
        [optionId, parameterId]
      );

      await client.query('COMMIT');
      return result.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}

export const parameterService = new ParameterService();
