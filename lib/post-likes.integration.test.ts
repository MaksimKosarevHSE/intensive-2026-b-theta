import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NextRequest } from 'next/server';
import { useTestSchema } from './postgres-test';

test('лайк учитывается один раз для каждого посетителя', async (t) => {
  const pool = await useTestSchema(t);
  const { createPost, deletePost, getPost, hasPostLike } = await import('./store');
  const { POST } = await import('../app/api/posts/[id]/like/route');
  const { middleware } = await import('../middleware');
  const post = await createPost({ title: 'Пост', body: 'Текст', author: 'Аня' });
  const url = `http://localhost:3000/posts/${post.id}`;

  const like = (id: string, cookie?: string) => POST(
    new NextRequest(`http://localhost:3000/api/posts/${id}/like`, {
      method: 'POST', headers: cookie ? { cookie } : undefined,
    }),
    { params: { id } },
  );

  const first = await like(post.id);
  assert.equal(first.status, 200);
  assert.deepEqual(await first.json(), { likes: 1 });
  const firstCookie = first.headers.get('set-cookie')?.split(';')[0];
  assert.ok(firstCookie);
  const firstVisitor = first.cookies.get('post_like_visitor')?.value;
  assert.ok(firstVisitor);
  assert.equal(await hasPostLike(post.id, firstVisitor), true);
  assert.deepEqual(await (await like(post.id, firstCookie)).json(), { likes: 1 });

  const page = middleware(new NextRequest(url));
  const secondCookie = page.headers.get('set-cookie')?.split(';')[0];
  assert.ok(secondCookie);
  const secondVisitor = page.cookies.get('post_like_visitor')?.value;
  assert.ok(secondVisitor);
  assert.equal(await hasPostLike(post.id, secondVisitor), false);
  const parallel = await Promise.all([like(post.id, secondCookie), like(post.id, secondCookie)]);
  for (const response of parallel) {
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { likes: 2 });
  }
  assert.equal(await hasPostLike(post.id, secondVisitor), true);
  assert.equal((await getPost(post.id))?.likes, 2);
  assert.equal((await like('missing', firstCookie)).status, 404);

  assert.equal(await deletePost(post.id), true);
  assert.equal((await pool.query('SELECT 1 FROM post_likes')).rowCount, 0);
});
