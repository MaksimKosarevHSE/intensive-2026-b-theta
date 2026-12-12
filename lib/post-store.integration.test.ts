import assert from 'node:assert/strict';
import { test } from 'node:test';
import { useTestSchema } from './postgres-test';

test('старые и новые посты получают нулевой счётчик лайков', async (t) => {
  const pool = await useTestSchema(t);
  await pool.query(`
    CREATE TABLE posts (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      author TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    INSERT INTO posts (id, title, body, author) VALUES ('old', 'Старый пост', 'Текст', 'Аня');
  `);

  const { createPost, getPost, listPosts } = await import('./store');
  assert.equal((await getPost('old'))?.likes, 0);

  const post = await createPost({ title: 'Новый пост', body: 'Текст', author: 'Аня' });
  assert.equal(post.likes, 0);
  assert.deepEqual((await listPosts()).map(({ likes }) => likes), [0, 0]);
});
