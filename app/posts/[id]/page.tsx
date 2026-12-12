import { cookies } from 'next/headers';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { LikeButton } from '@/components/LikeButton';
import { getLikeVisitor } from '@/lib/like-visitor';
import { getPost, hasPostLike } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function PostPage({ params }: { params: { id: string } }) {
  const post = await getPost(params.id);
  if (!post) notFound();
  const visitor = getLikeVisitor(cookies());
  const liked = visitor ? await hasPostLike(post.id, visitor) : false;

  return (
    <article className="card">
      <Link href="/">← К списку</Link>
      <h1>{post.title}</h1>
      <p className="muted">
        {post.author} · {new Date(post.created_at).toLocaleString('ru-RU')}
      </p>
      <p>{post.body}</p>
      <LikeButton key={post.id} postId={post.id} initialLikes={post.likes} initialLiked={liked} />
    </article>
  );
}
