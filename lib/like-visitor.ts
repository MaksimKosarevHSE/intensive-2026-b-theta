import type { NextRequest, NextResponse } from 'next/server';

const COOKIE_NAME = 'post_like_visitor';
const UUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export function getLikeVisitor(cookies: Pick<NextRequest['cookies'], 'get'>) {
  const value = cookies.get(COOKIE_NAME)?.value;
  return value && UUID.test(value) ? value : undefined;
}

export function setLikeVisitor(request: NextRequest, response: NextResponse, visitorId: string) {
  response.cookies.set(COOKIE_NAME, visitorId, {
    httpOnly: true, sameSite: 'lax', path: '/',
    secure: request.nextUrl.protocol === 'https:', maxAge: 60 * 60 * 24 * 365,
  });
}
