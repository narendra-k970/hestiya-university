import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import prisma from '@/lib/prisma';

// ============================================================================
// STUDENT NOTIFICATIONS API - /api/student/notifications
// ----------------------------------------------------------------------------
// GET:   Fetch latest in-app notifications & unread count for the learner
// PATCH: Mark a single notification or all notifications as read
// ============================================================================

async function resolveUser(request: Request, bodyUserId?: string, bodyEmail?: string) {
  let userId = bodyUserId || null;
  let userEmail = bodyEmail || null;

  if (!userId && !userEmail) {
    const { searchParams } = new URL(request.url);
    userId = searchParams.get('userId');
    userEmail = searchParams.get('email');
  }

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
        // Ignore
      }
    }
  }

  if (!userId && !userEmail) return null;

  return prisma.user.findFirst({
    where: {
      OR: [
        ...(userId ? [{ id: userId }] : []),
        ...(userEmail ? [{ email: userEmail.toLowerCase().trim() }] : []),
      ],
    },
    select: { id: true, email: true },
  });
}

export async function GET(request: Request) {
  try {
    const user = await resolveUser(request);
    if (!user) {
      return NextResponse.json(
        { success: true, authenticated: false, notifications: [], unreadCount: 0 },
        { status: 200 }
      );
    }

    const [notifications, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: 'desc' },
        take: 20,
      }),
      prisma.notification.count({
        where: { userId: user.id, isRead: false },
      }),
    ]);

    return NextResponse.json({
      success: true,
      authenticated: true,
      notifications,
      unreadCount,
    });
  } catch (error: unknown) {
    console.error('Fetch student notifications error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch notifications',
      },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { notificationId, markAllRead, userId, email } = body;

    const user = await resolveUser(request, userId, email);
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required.' },
        { status: 401 }
      );
    }

    if (markAllRead) {
      await prisma.notification.updateMany({
        where: { userId: user.id, isRead: false },
        data: { isRead: true },
      });
    } else if (notificationId) {
      await prisma.notification.updateMany({
        where: { id: String(notificationId), userId: user.id },
        data: { isRead: true },
      });
    }

    const unreadCount = await prisma.notification.count({
      where: { userId: user.id, isRead: false },
    });

    return NextResponse.json({
      success: true,
      unreadCount,
    });
  } catch (error: unknown) {
    console.error('Update notification error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update notifications',
      },
      { status: 500 }
    );
  }
}
