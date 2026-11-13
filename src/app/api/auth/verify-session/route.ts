import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import prisma from '@/lib/prisma';

// ============================================================================
// VERIFY SESSION API - GET & POST /api/auth/verify-session
// ----------------------------------------------------------------------------
// Enforces single-device login policy:
// Checks if the client's JWT sessionId matches the active currentSessionId in
// the database. If the user has logged in from another device/browser, this
// endpoint returns 401 CONCURRENT_LOGIN so the previous device is logged out.
// ============================================================================

async function verifySession(request: Request) {
  try {
    let token: string | undefined;

    // 1. Prioritize explicit Authorization header (freshest from client)
    const authHeader = request.headers.get('authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7).trim();
    }

    // 2. Or body token if POST
    if (!token && request.method === 'POST') {
      try {
        const body = await request.clone().json();
        if (body?.token) {
          token = String(body.token).trim();
        }
      } catch {
        // Ignore json parse error
      }
    }

    // 3. Fallback to cookies
    if (!token) {
      const cookieStore = await cookies();
      token = 
        cookieStore.get('auth_token')?.value || 
        cookieStore.get('token')?.value;
    }

    if (!token) {
      return NextResponse.json(
        {
          valid: false,
          authenticated: false,
          reason: 'NO_SESSION',
          message: 'No active session token found.',
        },
        { status: 200 }
      );
    }

    // Verify JWT
    const jwtSecret = process.env.JWT_SECRET || 'hestiya_university_secret_fallback_key';
    let decoded: any;
    try {
      decoded = jwt.verify(token, jwtSecret);
    } catch {
      return NextResponse.json(
        {
          valid: false,
          authenticated: false,
          reason: 'TOKEN_EXPIRED',
          message: 'Session has expired. Please log in again.',
        },
        { status: 401 }
      );
    }

    if (!decoded?.userId) {
      return NextResponse.json(
        {
          valid: false,
          authenticated: false,
          reason: 'INVALID_TOKEN',
          message: 'Malformed session token.',
        },
        { status: 401 }
      );
    }

    // Fetch user from DB to verify active session
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        currentSessionId: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        {
          valid: false,
          authenticated: false,
          reason: 'USER_NOT_FOUND',
          message: 'User account not found.',
        },
        { status: 401 }
      );
    }

    // Single-device verification:
    // If user logged in from another device, database's currentSessionId has changed!
    if (user.currentSessionId && decoded.sessionId && user.currentSessionId !== decoded.sessionId) {
      const response = NextResponse.json(
        {
          valid: false,
          authenticated: false,
          reason: 'CONCURRENT_LOGIN',
          message: 'Your account was logged in from another device. You have been logged out from this device.',
        },
        { status: 401 }
      );

      // Invalidate cookies on the old device
      response.cookies.set({ name: 'auth_token', value: '', httpOnly: true, path: '/', maxAge: 0 });
      response.cookies.set({ name: 'token', value: '', httpOnly: true, path: '/', maxAge: 0 });
      return response;
    }

    // Valid and active session
    return NextResponse.json({
      valid: true,
      authenticated: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

  } catch (error: unknown) {
    console.error('Session Verification Error:', error);
    return NextResponse.json(
      {
        valid: false,
        authenticated: false,
        error: error instanceof Error ? error.message : 'Internal session verification error',
      },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  return verifySession(request);
}

export async function POST(request: Request) {
  return verifySession(request);
}
