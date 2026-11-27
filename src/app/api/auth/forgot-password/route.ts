import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import prisma from '@/lib/prisma';
import { notifyLearner } from '@/lib/notifications';

// ============================================================================
// FORGOT PASSWORD API - POST /api/auth/forgot-password
// ----------------------------------------------------------------------------
// Generates a single-use, 30-minute expiring JWT reset token bound to the
// user's current password hash and emails the reset link via notifyLearner().
// ============================================================================

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const cleanEmail = typeof body?.email === 'string' ? body.email.toLowerCase().trim() : '';

    if (!cleanEmail) {
      return NextResponse.json(
        { success: false, error: 'Please enter your registered email address.' },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: cleanEmail },
      select: {
        id: true,
        name: true,
        email: true,
        password: true,
      },
    });

    if (user) {
      const baseSecret = process.env.JWT_SECRET || 'hestiya_university_secret_fallback_key';
      const resetSecret = `${baseSecret}:${user.password}`;
      const resetToken = jwt.sign(
        {
          purpose: 'password_reset',
          userId: user.id,
          email: user.email,
        },
        resetSecret,
        { expiresIn: '30m' }
      );

      await notifyLearner({
        userId: user.id,
        email: user.email,
        learnerName: user.name,
        type: 'GENERAL',
        title: 'Password Reset Request',
        message:
          'We received a request to reset your Hestiya University password. Use the button below within 30 minutes to set a new password. If you did not request this, you can safely ignore this email.',
        link: `/forgot-password?token=${encodeURIComponent(resetToken)}`,
        emailSubject: 'Reset Your Password — Hestiya University',
        ctaLabel: 'Reset Password',
      });
    }

    return NextResponse.json(
      {
        success: true,
        message:
          'If an account exists for that email address, a password reset link (valid for 30 minutes) has been sent.',
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error('Forgot Password Error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unable to process password reset request.',
      },
      { status: 500 }
    );
  }
}
