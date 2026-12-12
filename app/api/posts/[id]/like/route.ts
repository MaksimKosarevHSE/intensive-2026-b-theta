import { NextResponse, type NextRequest } from 'next/server';
import { getLikeVisitor, setLikeVisitor } from '@/lib/like-visitor';
import { likePost } from '@/lib/store';

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  const visitor = getLikeVisitor(request.cookies);
  const visitorId = visitor ?? crypto.randomUUID();
  const likes = await likePost(params.id, visitorId);
  if (likes === undefined) {
    return NextResponse.json({ error: 'post not found' }, { status: 404 });
  }

  const response = NextResponse.json({ likes });
  if (!visitor) setLikeVisitor(request, response, visitorId);
  return response;
}
