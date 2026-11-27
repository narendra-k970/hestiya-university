import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import prisma from '@/lib/prisma';
import {
  generateReferralCode,
  linkReferral,
  REFERRAL_DISCOUNT_PERCENT,
} from '@/lib/referral';
import { notifyLearner } from '@/lib/notifications';

// ============================================================================
// COURSE CHECKOUT & PURCHASE API - /api/course/checkout
// ----------------------------------------------------------------------------
// Calculates pricing, validates 10% referral discount, applies referrer reward credits,
// creates encrypted learner session for new guests, records Order, and confirms enrollment.
// ============================================================================

const DEFAULT_COURSE_PRICE = 4999; // Standard course price in INR
const SESSION_COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 days in seconds

function getJwtSecret(): string {
  return process.env.JWT_SECRET || 'hestiya_university_secret_fallback_key';
}

function setAuthCookies(response: NextResponse, token: string, maxAge: number): void {
  const isProd = process.env.NODE_ENV === 'production';
  for (const name of ['auth_token', 'token']) {
    response.cookies.set({
      name,
      value: token,
      httpOnly: true,
      secure: isProd,
      sameSite: 'lax',
      path: '/',
      maxAge,
    });
  }
}

async function generateUniqueReferralCode(): Promise<string> {
  let code = generateReferralCode();
  for (let i = 0; i < 5; i++) {
    const existing = await prisma.user.findUnique({
      where: { referralCode: code },
      select: { id: true },
    });
    if (!existing) return code;
    code = generateReferralCode();
  }
  return code;
}

async function validateReferralCodeForUser(
  rawCode: string,
  userId?: string | null
) {
  const cleanCode = rawCode.trim().toUpperCase();
  if (!cleanCode) {
    return {
      valid: false,
      referrer: null,
      code: null as 'INVALID_REFERRAL' | 'SELF_REFERRAL' | null,
      error: null as string | null,
    };
  }

  const referrer = await prisma.user.findFirst({
    where: {
      referralCode: {
        equals: cleanCode,
        mode: 'insensitive',
      },
    },
    select: {
      id: true,
      name: true,
      referralCode: true,
    },
  });

  if (!referrer) {
    return {
      valid: false,
      referrer: null,
      code: 'INVALID_REFERRAL' as const,
      error: 'Invalid referral code. Please check the code and try again.',
    };
  }

  if (userId && referrer.id === userId) {
    return {
      valid: false,
      referrer: null,
      code: 'SELF_REFERRAL' as const,
      error: 'You cannot use your own referral code.',
    };
  }

  return {
    valid: true,
    referrer,
    code: null,
    error: null,
  };
}

async function resolveAuthenticatedUser(request: Request) {
  let token: string | undefined;

  const authHeader = request.headers.get('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.substring(7).trim();
  }

  if (!token) {
    const cookieStore = await cookies();
    token =
      cookieStore.get('auth_token')?.value ||
      cookieStore.get('token')?.value;
  }

  if (!token) {
    return { user: null, concurrentLogout: false };
  }

  let decoded: { userId?: string; email?: string; sessionId?: string };
  try {
    decoded = jwt.verify(token, getJwtSecret()) as {
      userId?: string;
      email?: string;
      sessionId?: string;
    };
  } catch {
    return { user: null, concurrentLogout: false };
  }

  if (!decoded.userId && !decoded.email) {
    return { user: null, concurrentLogout: false };
  }

  const user = await prisma.user.findFirst({
    where: decoded.userId
      ? { id: decoded.userId }
      : { email: decoded.email!.toLowerCase().trim() },
  });

  if (!user) {
    return { user: null, concurrentLogout: false };
  }

  if (
    user.currentSessionId &&
    decoded.sessionId &&
    user.currentSessionId !== decoded.sessionId
  ) {
    return { user: null, concurrentLogout: true };
  }

  return { user, concurrentLogout: false };
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const courseSlug = searchParams.get('courseSlug') || 'esg-basics-supply-chains';
    const referralInput = (searchParams.get('referralCode') || '').trim().toUpperCase();

    // 1. Identify authenticated user from JWT / session cookie
    const { user } = await resolveAuthenticatedUser(request);

    // 2. Fetch Course
    const course = await prisma.course.findFirst({
      where: {
        OR: [
          { slug: courseSlug },
          { slug: { contains: courseSlug.split('-')[0] } },
        ],
      },
    });

    const originalPrice = course?.price || DEFAULT_COURSE_PRICE;
    let isReferralApplied = false;
    let referrerName: string | null = null;
    let appliedCode: string | null = null;
    let referralError: string | null = null;
    let discountPercent = 0;

    // Check if user was already referred
    if (user && (user.referredById || (user.referralDiscountPercent && user.referralDiscountPercent > 0))) {
      isReferralApplied = true;
      discountPercent = user.referralDiscountPercent || REFERRAL_DISCOUNT_PERCENT;
      if (user.referredById) {
        const ref = await prisma.user.findUnique({
          where: { id: user.referredById },
          select: { name: true, referralCode: true },
        });
        referrerName = ref?.name || null;
        appliedCode = ref?.referralCode || null;
      }
    }

    // Check if new referral code was entered
    if (!isReferralApplied && referralInput) {
      const validation = await validateReferralCodeForUser(referralInput, user?.id);
      if (validation.valid && validation.referrer) {
        isReferralApplied = true;
        discountPercent = REFERRAL_DISCOUNT_PERCENT;
        referrerName = validation.referrer.name;
        appliedCode = validation.referrer.referralCode || referralInput;
      } else {
        referralError = validation.error;
      }
    }

    const discountAmount = isReferralApplied ? Math.round((originalPrice * discountPercent) / 100) : 0;
    const finalAmount = Math.max(0, originalPrice - discountAmount);

    return NextResponse.json({
      success: true,
      course: {
        id: course?.id,
        slug: course?.slug || courseSlug,
        title: course?.title || 'ESG Basics for Fashion & Manufacturing Supply Chains',
      },
      pricing: {
        originalPrice,
        discountPercent,
        discountAmount,
        finalAmount,
        currency: 'INR',
        currencySymbol: '₹',
      },
      referral: {
        applied: isReferralApplied,
        valid: isReferralApplied,
        error: referralError,
        discountPercent,
        referrerName,
        code: appliedCode,
        benefitText: isReferralApplied
          ? `10% Referral Discount Applied (You saved ₹${discountAmount})`
          : referralError || 'Enter a friend\'s referral code to unlock 10% instant discount!',
      },
      userWallet: {
        rewardBalance: user?.rewardBalance || 0,
        canUseRewards: (user?.rewardBalance || 0) > 0,
      },
    });
  } catch (err: unknown) {
    console.error('Pricing preview error:', err);
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : 'Failed to calculate course pricing',
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      courseSlug = 'esg-basics-supply-chains',
      referralCode,
      useRewardBalance = false,
      fullName,
      email,
      phone,
      password,
    } = body;

    // 1. Identify authenticated user from JWT / session cookie
    const { user: authUser, concurrentLogout } = await resolveAuthenticatedUser(request);

    if (concurrentLogout) {
      const logoutRes = NextResponse.json(
        {
          success: false,
          reason: 'CONCURRENT_LOGIN',
          error: 'Your account was signed in on another device. Please sign in again to continue.',
        },
        { status: 401 }
      );
      setAuthCookies(logoutRes, '', 0);
      return logoutRes;
    }

    const cleanName = typeof fullName === 'string' ? fullName.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.toLowerCase().trim() : '';
    const cleanPhone = typeof phone === 'string' ? phone.trim() : '';
    const rawPasswordInput = typeof password === 'string' ? password : '';

    if (!authUser) {
      if (!cleanName || !cleanEmail) {
        return NextResponse.json(
          { success: false, error: 'User registration or login required to complete purchase.' },
          { status: 401 }
        );
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(cleanEmail)) {
        return NextResponse.json(
          { success: false, error: 'Please provide a valid email address.' },
          { status: 400 }
        );
      }

      if (rawPasswordInput.length > 0 && rawPasswordInput.length < 6) {
        return NextResponse.json(
          { success: false, error: 'Password must be at least 6 characters long.' },
          { status: 400 }
        );
      }

      // Existing users must authenticate before purchasing or using wallet/session
      const existingUser = await prisma.user.findUnique({
        where: { email: cleanEmail },
        select: { id: true },
      });

      if (existingUser) {
        return NextResponse.json(
          {
            success: false,
            code: 'ACCOUNT_EXISTS',
            error: 'An account with this email already exists. Please sign in to complete your purchase.',
          },
          { status: 409 }
        );
      }
    }

    // 2. Fetch Course before creating any new guest account
    const course = await prisma.course.findFirst({
      where: {
        OR: [
          { slug: courseSlug },
          { slug: { contains: courseSlug.split('-')[0] } },
        ],
      },
    });

    if (!course) {
      return NextResponse.json(
        { success: false, error: 'Selected course not found.' },
        { status: 404 }
      );
    }

    // 3. Validate explicit referral code before creating guest user / order
    const cleanRefInput = typeof referralCode === 'string' ? referralCode.trim().toUpperCase() : '';
    const alreadyHasReferral = Boolean(
      authUser &&
        (authUser.referredById ||
          (authUser.referralDiscountPercent && authUser.referralDiscountPercent > 0))
    );

    if (cleanRefInput && !alreadyHasReferral) {
      const refCheck = await validateReferralCodeForUser(cleanRefInput, authUser?.id);
      if (!refCheck.valid) {
        return NextResponse.json(
          {
            success: false,
            code: refCheck.code || 'INVALID_REFERRAL',
            error: refCheck.error || 'Invalid referral code. Please check the code and try again.',
          },
          { status: 400 }
        );
      }
    }

    // 4. Create new encrypted guest user + single-device session if unauthenticated
    let user = authUser;
    let issuedToken: string | null = null;
    let guestSessionId: string | null = null;

    if (!user) {
      const rawPassword =
        rawPasswordInput.length >= 6
          ? rawPasswordInput
          : crypto.randomBytes(16).toString('hex');
      const hashedPassword = await bcrypt.hash(rawPassword, 10);
      const sessionId = crypto.randomUUID();
      const userReferralCode = await generateUniqueReferralCode();

      user = await prisma.user.create({
        data: {
          name: cleanName,
          email: cleanEmail,
          phone: cleanPhone || null,
          password: hashedPassword,
          role: 'LEARNER',
          currentSessionId: sessionId,
          referralCode: userReferralCode,
        },
      });

      guestSessionId = sessionId;
      issuedToken = jwt.sign(
        {
          userId: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          sessionId,
        },
        getJwtSecret(),
        { expiresIn: '7d' }
      );
    }

    // 5. Process Referral if provided and not linked yet
    let appliedOrderReferralCode: string | null = null;
    if (cleanRefInput && !user.referredById) {
      const linkedReferral = await linkReferral({
        newUserId: user.id,
        rawReferralCode: cleanRefInput,
      });
      if (linkedReferral) {
        appliedOrderReferralCode = linkedReferral.referral.code;
        // Re-fetch user to get updated referralDiscountPercent
        user = await prisma.user.findUnique({ where: { id: user.id } }) || user;
      }
    } else if (user.referredById) {
      const existingReferrer = await prisma.user.findUnique({
        where: { id: user.referredById },
        select: { referralCode: true },
      });
      appliedOrderReferralCode = existingReferrer?.referralCode || null;
    }

    // 6. Calculate Final Pricing & Discounts (strictly from verified DB discount)
    const originalPrice = course.price || DEFAULT_COURSE_PRICE;
    const discountPercent =
      user.referralDiscountPercent && user.referralDiscountPercent > 0
        ? user.referralDiscountPercent
        : 0;
    const discountAmount =
      discountPercent > 0
        ? Math.round((originalPrice * discountPercent) / 100)
        : 0;

    let remainingAfterDiscount = originalPrice - discountAmount;
    let rewardUsed = 0;

    // Apply wallet reward balance if requested
    if (useRewardBalance && user.rewardBalance > 0) {
      rewardUsed = Math.min(user.rewardBalance, remainingAfterDiscount);
      remainingAfterDiscount -= rewardUsed;

      // Deduct used reward balance
      await prisma.user.update({
        where: { id: user.id },
        data: {
          rewardBalance: {
            decrement: rewardUsed,
          },
        },
      });
    }

    const finalAmount = Math.max(0, remainingAfterDiscount);

    // 7. Create Order Record
    const order = await prisma.order.create({
      data: {
        userId: user.id,
        courseId: course.id,
        originalPrice,
        discountPercent,
        discountAmount,
        finalAmount,
        referralCode: discountAmount > 0 ? appliedOrderReferralCode : null,
        paymentStatus: 'PAID',
        paymentMethod: 'DIRECT',
      },
    });

    // 8. Ensure Course Enrolment exists
    let enrolment = await prisma.enrolment.findFirst({
      where: {
        userId: user.id,
        courseId: course.id,
      },
    });

    if (!enrolment) {
      enrolment = await prisma.enrolment.create({
        data: {
          userId: user.id,
          courseId: course.id,
          status: 'in_progress',
        },
      });
    }

    // 9. Notify learner (in-app + automated enrollment & receipt email)
    await notifyLearner({
      userId: user.id,
      email: user.email,
      learnerName: user.name,
      type: 'GENERAL',
      title: 'Course Enrollment & Receipt Confirmed',
      message: `Your enrollment in ${course.title} is confirmed (Order ID: ${order.id}, Amount Paid: ₹${finalAmount.toLocaleString('en-IN')}). You can begin your lessons immediately.`,
      link: `/courses/${course.slug}`,
      emailSubject: `Enrollment Confirmed: ${course.title} — Hestiya University`,
      ctaLabel: 'Start Learning',
    });

    const safeUserPayload = issuedToken
      ? {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          company: user.company,
          role: user.role,
          referralCode: user.referralCode,
          sessionId: guestSessionId,
          createdAt: user.createdAt,
        }
      : undefined;

    const response = NextResponse.json({
      success: true,
      message: `Successfully enrolled in ${course.title}!${discountAmount > 0 ? ' 10% Referral discount applied.' : ''}`,
      orderId: order.id,
      enrolmentId: enrolment.id,
      isNewAccount: Boolean(issuedToken),
      ...(safeUserPayload ? { user: safeUserPayload } : {}),
      ...(issuedToken ? { token: issuedToken } : {}),
      pricing: {
        originalPrice,
        discountPercent,
        discountAmount,
        rewardUsed,
        finalAmount,
      },
      referralDiscountGranted: discountAmount > 0,
      course: {
        slug: course.slug,
        title: course.title,
      },
    });

    if (issuedToken) {
      setAuthCookies(response, issuedToken, SESSION_COOKIE_MAX_AGE);
    }

    return response;
  } catch (err: unknown) {
    console.error('Course checkout error:', err);
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : 'Payment / Enrollment failed. Please try again.',
      },
      { status: 500 }
    );
  }
}
