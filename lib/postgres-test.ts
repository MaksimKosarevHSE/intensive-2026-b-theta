import { randomUUID } from 'node:crypto';
import type { TestContext } from 'node:test';
import pg from 'pg';

export async function useTestSchema(t: TestContext) {
  const originalUrl = process.env.DATABASE_URL;
  const url = new URL(originalUrl ?? 'postgres://postgres:postgres@localhost:5432/blog');
  const setup = new pg.Pool({ connectionString: url.toString() });
  const schema = `test_${randomUUID().replaceAll('-', '')}`;
  let pool: pg.Pool | undefined;

  t.after(async () => {
    try {
      await pool?.end();
      await setup.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
    } finally {
      await setup.end();
    }
  });
  await setup.query(`CREATE SCHEMA ${schema}`);

  url.searchParams.set('options', `-csearch_path=${schema}`);
  process.env.DATABASE_URL = url.toString();
  try {
    pool = (await import('./db')).pool;
    return pool;
  } finally {
    if (originalUrl === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = originalUrl;
  }
}
