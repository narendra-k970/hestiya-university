import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import { getTranscriptForUser } from '@/lib/transcript';

// ============================================================================
// STUDENT ACADEMIC TRANSCRIPT API - GET /api/student/transcript
// ----------------------------------------------------------------------------
// Returns the authenticated student's official academic transcript & portfolio
// configuration.
// ============================================================================

async function resolveIdentity(request: Request): Promise<{ userId: string | null; email: string | null }> {
  const { searchParams } = new URL(request.url);
  let userId = searchParams.get('userId');
  let userEmail = searchParams.get('email');

  if (!userId && !userEmail) {
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;
    if (token) {
      try {
        const jwtSecret = process.env.JWT_SECRET || 'hestiya_university_secret_fallback_key';
        const decoded = jwt.verify(token, jwtSecret) as { userId?: string; email?: string };
        userId = decoded.userId || null;
        userEmail = decoded.email || null;
      } catch {
        // Ignore invalid/expired token
      }
    }
  }

  if (!userId && !userEmail) {
    const authHeader = request.headers.get('authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        const token = authHeader.substring(7);
        const jwtSecret = process.env.JWT_SECRET || 'hestiya_university_secret_fallback_key';
        const decoded = jwt.verify(token, jwtSecret) as { userId?: string; email?: string };
        userId = decoded.userId || null;
        userEmail = decoded.email || null;
      } catch {
        // Ignore invalid/expired token
      }
    }
  }

  return { userId, email: userEmail };
}

export async function GET(request: Request) {
  try {
    const { userId, email } = await resolveIdentity(request);

    if (!userId && !email) {
      return NextResponse.json(
        {
          success: false,
          error: 'Authentication required. Please sign in to view your academic transcript.',
        },
        { status: 401 }
      );
    }

    const transcript = await getTranscriptForUser({
      userId,
      email,
      includePrivate: true,
    });

    if (!transcript) {
      return NextResponse.json(
        {
          success: false,
          error: 'Learner record not found.',
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      transcript,
    });
  } catch (error: unknown) {
    console.error('Student transcript error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to load academic transcript.',
      },
      { status: 500 }
    );
  }
}
