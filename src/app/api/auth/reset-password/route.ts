import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '@/lib/prisma';
import { notifyLearner } from '@/lib/notifications';

// ============================================================================
// RESET PASSWORD API - POST /api/auth/reset-password
// ----------------------------------------------------------------------------
// Validates the single-use 30-minute reset token, updates the password hash
// in PostgreSQL, and sends a confirmation notification/email via notifyLearner().
// ============================================================================

interface ResetTokenPayload {
  purpose?: string;
  userId?: string;
  email?: string;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const token = typeof body?.token === 'string' ? body.token.trim() : '';
    const newPassword = typeof body?.newPassword === 'string' ? body.newPassword : '';

    if (!token || !newPassword) {
      return NextResponse.json(
        { success: false, error: 'A valid reset token and new password are required.' },
        { status: 400 }
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { success: false, error: 'Password must be at least 6 characters long.' },
        { status: 400 }
      );
    }

    const decodedUnverified = jwt.decode(token) as ResetTokenPayload | null;
    if (!decodedUnverified?.userId && !decodedUnverified?.email) {
      return NextResponse.json(
        { success: false, error: 'Invalid or malformed password reset link.' },
        { status: 400 }
      );
    }

    const user = await prisma.user.findFirst({
      where: decodedUnverified.userId
        ? { id: decodedUnverified.userId }
        : { email: decodedUnverified.email?.toLowerCase().trim() },
      select: {
        id: true,
        name: true,
        email: true,
        password: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Invalid or expired password reset link.' },
        { status: 400 }
      );
    }

    const baseSecret = process.env.JWT_SECRET || 'hestiya_university_secret_fallback_key';
    const resetSecret = `${baseSecret}:${user.password}`;

    let verified: ResetTokenPayload;
    try {
      verified = jwt.verify(token, resetSecret) as ResetTokenPayload;
    } catch {
      return NextResponse.json(
        {
          success: false,
          error: 'This password reset link has expired or has already been used. Please request a new one.',
        },
        { status: 400 }
      );
    }

    if (verified.purpose !== 'password_reset' || verified.userId !== user.id) {
      return NextResponse.json(
        { success: false, error: 'Invalid password reset token.' },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword },
    });

    await notifyLearner({
      userId: user.id,
      email: user.email,
      learnerName: user.name,
      type: 'GENERAL',
      title: 'Password Updated Successfully',
      message:
        'Your Hestiya University account password was just updated. If you did not make this change, please contact support immediately.',
      link: '/login',
      emailSubject: 'Your Password Was Updated — Hestiya University',
      ctaLabel: 'Sign In to Your Account',
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Password reset successfully! You can now sign in.',
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error('Reset Password Error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error. Please try again later.',
      },
      { status: 500 }
    );
  }
}
