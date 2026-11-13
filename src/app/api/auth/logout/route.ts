import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import prisma from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = 
      cookieStore.get('auth_token')?.value || 
      cookieStore.get('token')?.value ||
      request.headers.get('authorization')?.replace('Bearer ', '');

    if (token) {
      try {
        const jwtSecret = process.env.JWT_SECRET || 'hestiya_university_secret_fallback_key';
        const decoded = jwt.verify(token, jwtSecret) as { userId?: string; sessionId?: string };

        if (decoded?.userId) {
          // Invalidate active session in database if it matches
          await prisma.user.updateMany({
            where: {
              id: decoded.userId,
              ...(decoded.sessionId ? { currentSessionId: decoded.sessionId } : {}),
            },
            data: {
              currentSessionId: null,
            },
          });
        }
      } catch {
        // Token already expired or invalid, ignore
      }
    }
  } catch (err) {
    console.error('Logout error clearing session:', err);
  }

  const response = NextResponse.json({
    success: true,
    message: 'Logged out successfully',
  });

  // Remove the auth_token cookie
  response.cookies.set({
    name: 'auth_token',
    value: '',
    httpOnly: true,
    path: '/',
    maxAge: 0,
  });

  // Remove the token cookie
  response.cookies.set({
    name: 'token',
    value: '',
    httpOnly: true,
    path: '/',
    maxAge: 0,
  });

  return response;
}
