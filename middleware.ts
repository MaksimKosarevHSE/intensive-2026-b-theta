import { NextResponse, type NextRequest } from 'next/server';
import { getLikeVisitor, setLikeVisitor } from './lib/like-visitor';

export function middleware(request: NextRequest) {
  const response = NextResponse.next();
  if (!getLikeVisitor(request.cookies)) setLikeVisitor(request, response, crypto.randomUUID());
  return response;
}

export const config = { matcher: '/posts/:id([^/]+)' };
