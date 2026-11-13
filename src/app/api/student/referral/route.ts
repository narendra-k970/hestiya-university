import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import prisma from '@/lib/prisma';
import { ensureUserReferralCode } from '@/lib/referral';

// ============================================================================
// STUDENT REFERRAL API - GET /api/student/referral
// ----------------------------------------------------------------------------
// Fetches student's referral code, link, invited learners, and referral stats.
// ============================================================================

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    let userId = searchParams.get('userId');
    let userEmail = searchParams.get('email');

    // 1. Try reading from cookie or headers
    if (!userId && !userEmail) {
      const cookieStore = await cookies();
      const token = cookieStore.get('auth_token')?.value || cookieStore.get('token')?.value;

      if (token) {
        try {
          const jwtSecret = process.env.JWT_SECRET || 'hestiya_university_secret_fallback_key';
          const decoded = jwt.verify(token, jwtSecret) as { userId?: string; email?: string };
          userId = decoded.userId || null;
          userEmail = decoded.email || null;
        } catch {
          // Token expired or invalid
        }
      }
    }

    // 2. Also check Authorization header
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

    if (!userId && !userEmail) {
      return NextResponse.json(
        {
          success: false,
          error: 'Authentication required to view referral details.',
        },
        { status: 401 }
      );
    }

    // 3. Find User
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          ...(userId ? [{ id: userId }] : []),
          ...(userEmail ? [{ email: userEmail }] : []),
        ],
      },
      select: {
        id: true,
        name: true,
        email: true,
        referralCode: true,
        rewardBalance: true,
        referralDiscountPercent: true,
        referrer: {
          select: {
            id: true,
            name: true,
            referralCode: true,
          },
        },
        referralsGiven: {
          include: {
            referredUser: {
              select: {
                id: true,
                name: true,
                email: true,
                createdAt: true,
                enrolments: {
                  select: {
                    status: true,
                    course: {
                      select: {
                        title: true,
                      },
                    },
                  },
                },
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: 'Student account not found.',
        },
        { status: 404 }
      );
    }

    // 4. Ensure user has a referral code
    let referralCode = user.referralCode;
    if (!referralCode) {
      referralCode = await ensureUserReferralCode(user.id);
    }

    // Determine host for referral link
    const host = request.headers.get('host') || 'localhost:3000';
    const protocol = host.includes('localhost') ? 'http' : 'https';
    const referralLink = `${protocol}://${host}/register?ref=${referralCode}`;

    // Format list of referred students
    const referredStudents = user.referralsGiven.map((r) => {
      const primaryEnrolment = r.referredUser.enrolments?.[0];
      return {
        id: r.id,
        name: r.referredUser.name,
        email: r.referredUser.email.replace(/(.{2})(.*)(@.*)/, '$1***$3'), // partial mask for privacy
        status: r.status,
        enrolledCourse: primaryEnrolment?.course?.title || 'ESG Basics for Supply Chains',
        enrolmentStatus: primaryEnrolment?.status || 'in_progress',
        joinedAt: r.createdAt,
      };
    });

    return NextResponse.json({
      success: true,
      referralCode,
      referralLink,
      referredBy: user.referrer ? { name: user.referrer.name } : null,
      myDiscountPercent: user.referralDiscountPercent || 0,
      rewardBalance: user.rewardBalance || 0,
      stats: {
        totalReferred: referredStudents.length,
        rewardPoints: referredStudents.length * 100,
        rewardCashEarned: user.rewardBalance || (referredStudents.length * 500),
        rewardPerReferral: 500,
        referralDiscountPercent: 10,
      },
      referredStudents,
    });
  } catch (error: unknown) {
    console.error('Fetch student referral error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch referral details',
      },
      { status: 500 }
    );
  }
}
