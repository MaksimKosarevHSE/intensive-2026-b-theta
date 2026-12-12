'use client';

import { useState } from 'react';

export function LikeButton({ postId, initialLikes, initialLiked }: {
  postId: string;
  initialLikes: number;
  initialLiked: boolean;
}) {
  const [updatedLikes, setUpdatedLikes] = useState<number | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  const liked = initialLiked || updatedLikes !== null;
  const likes = updatedLikes ?? initialLikes;

  async function like() {
    if (pending || liked) return;
    setPending(true);
    setError(false);
    try {
      const response = await fetch(`/api/posts/${encodeURIComponent(postId)}/like`, { method: 'POST' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data: { likes?: unknown } = await response.json();
      if (typeof data.likes !== 'number') throw new Error('Invalid likes count');
      setUpdatedLikes(data.likes);
    } catch {
      setError(true);
    } finally {
      setPending(false);
    }
  }

  let label = 'Нравится';
  if (pending) label = 'Ставим лайк…';
  if (liked) label = 'Лайк поставлен';

  return (
    <>
      <button type="button" className="like-button" aria-pressed={liked} disabled={pending || liked} onClick={like}>
        <span aria-hidden="true">♥</span> {label} · {likes}
      </button>
      {error && <p className="error" role="alert">Не удалось поставить лайк. Попробуйте ещё раз.</p>}
    </>
  );
}
