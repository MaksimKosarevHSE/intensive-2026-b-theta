import { randomUUID } from 'node:crypto';
import { ensureDb, pool } from './db';
import type { Message, Post } from './types';

const POST_COLUMNS = 'id, title, body, author, created_at, likes';
const MESSAGE_COLUMNS = 'id, author, text, created_at';

export async function listPosts(): Promise<Post[]> {
  await ensureDb();
  const { rows } = await pool.query(
    `SELECT ${POST_COLUMNS} FROM posts ORDER BY created_at DESC`
  );
  return rows as Post[];
}

export async function getPost(id: string): Promise<Post | undefined> {
  await ensureDb();
  const { rows } = await pool.query(
    `SELECT ${POST_COLUMNS} FROM posts WHERE id = $1`,
    [id]
  );
  return rows[0] as Post | undefined;
}

export async function createPost(input: {
  title: string;
  body: string;
  author: string;
}): Promise<Post> {
  await ensureDb();
  const { rows } = await pool.query(
    `INSERT INTO posts (id, title, body, author)
     VALUES ($1, $2, $3, $4)
     RETURNING ${POST_COLUMNS}`,
    [randomUUID(), input.title, input.body, input.author]
  );
  return rows[0] as Post;
}

export async function deletePost(id: string): Promise<boolean> {
  await ensureDb();
  const { rowCount } = await pool.query('DELETE FROM posts WHERE id = $1', [id]);
  return (rowCount ?? 0) > 0;
}

export async function hasPostLike(id: string, visitorId: string): Promise<boolean> {
  await ensureDb();
  const { rows } = await pool.query<{ liked: boolean }>(
    'SELECT EXISTS (SELECT 1 FROM post_likes WHERE post_id = $1 AND visitor_id = $2) AS liked',
    [id, visitorId]
  );
  return rows[0].liked;
}

export async function likePost(id: string, visitorId: string): Promise<number | undefined> {
  await ensureDb();
  const client = await pool.connect();
  let discardClient = false;
  try {
    await client.query('BEGIN');
    const { rows } = await client.query<{ likes: number }>(
      'SELECT likes FROM posts WHERE id = $1 FOR NO KEY UPDATE', [id]
    );
    let likes = rows[0]?.likes;
    if (likes !== undefined) {
      const { rowCount } = await client.query(
        'INSERT INTO post_likes (post_id, visitor_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [id, visitorId]
      );
      if (rowCount === 1) {
        const updated = await client.query<{ likes: number }>(
          'UPDATE posts SET likes = likes + 1 WHERE id = $1 RETURNING likes', [id]
        );
        likes = updated.rows[0].likes;
      }
    }
    await client.query('COMMIT');
    return likes;
  } catch (error) {
    await client.query('ROLLBACK').catch(() => { discardClient = true; });
    throw error;
  } finally {
    client.release(discardClient);
  }
}

export async function listMessages(limit = 50): Promise<Message[]> {
  await ensureDb();
  const { rows } = await pool.query(
    `SELECT ${MESSAGE_COLUMNS} FROM messages ORDER BY created_at DESC LIMIT $1`,
    [limit]
  );
  return (rows as Message[]).reverse();
}

export async function createMessage(input: {
  author: string;
  text: string;
}): Promise<Message> {
  await ensureDb();
  const { rows } = await pool.query(
    `INSERT INTO messages (id, author, text)
     VALUES ($1, $2, $3)
     RETURNING ${MESSAGE_COLUMNS}`,
    [randomUUID(), input.author, input.text]
  );
  return rows[0] as Message;
}
