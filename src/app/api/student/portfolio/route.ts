import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import prisma from '@/lib/prisma';
import { slugifyPortfolioName } from '@/lib/transcript';

// ============================================================================
// STUDENT PUBLIC PORTFOLIO SETTINGS API - POST /api/student/portfolio
// ----------------------------------------------------------------------------
// Updates public portfolio visibility, custom URL slug, headline, bio & links.
// ============================================================================

async function resolveAuthenticatedIdentity(request: Request): Promise<{ userId: string | null; email: string | null }> {
  let userId: string | null = null;
  let userEmail: string | null = null;

  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (token) {
    try {
      const jwtSecret = process.env.JWT_SECRET || 'hestiya_university_secret_fallback_key';
      const decoded = jwt.verify(token, jwtSecret) as { userId?: string; email?: string };
      userId = decoded.userId || null;
      userEmail = decoded.email || null;
    } catch {
      // Ignore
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

  return { userId, email: userEmail };
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      userId: bodyUserId,
      email: bodyEmail,
      isPortfolioPublic,
      portfolioSlug,
      headline,
      bio,
      linkedinUrl,
    } = body;

    const auth = await resolveAuthenticatedIdentity(request);
    const lookupUserId = auth.userId || bodyUserId || null;
    const lookupEmail = auth.email || (typeof bodyEmail === 'string' ? bodyEmail.toLowerCase().trim() : null);

    if (!lookupUserId && !lookupEmail) {
      return NextResponse.json(
        { success: false, error: 'Authentication required.' },
        { status: 401 }
      );
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [
          ...(lookupUserId ? [{ id: lookupUserId }] : []),
          ...(lookupEmail ? [{ email: lookupEmail }] : []),
        ],
      },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found.' },
        { status: 404 }
      );
    }

    const nextPublic = typeof isPortfolioPublic === 'boolean' ? isPortfolioPublic : user.isPortfolioPublic;

    // Normalize & validate slug
    let nextSlug: string | null = user.portfolioSlug;
    if (typeof portfolioSlug === 'string') {
      const trimmed = portfolioSlug.trim().toLowerCase();
      if (trimmed.length > 0) {
        const clean = trimmed.replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
        if (clean.length < 3 || clean.length > 48) {
          return NextResponse.json(
            {
              success: false,
              error: 'Portfolio URL slug must be between 3 and 48 characters (letters, numbers, hyphens).',
            },
            { status: 400 }
          );
        }
        nextSlug = clean;
      } else {
        nextSlug = null;
      }
    }

    // Auto-generate a unique slug if enabling public portfolio and none is set
    if (nextPublic && !nextSlug) {
      let candidate = slugifyPortfolioName(user.name, user.id);
      const conflict = await prisma.user.findFirst({
        where: { portfolioSlug: candidate, id: { not: user.id } },
        select: { id: true },
      });
      if (conflict) {
        candidate = `${slugifyPortfolioName(user.name)}-${user.id.slice(0, 6).toLowerCase()}`;
      }
      nextSlug = candidate;
    }

    // Check uniqueness of requested slug
    if (nextSlug) {
      const existingSlugOwner = await prisma.user.findFirst({
        where: {
          portfolioSlug: { equals: nextSlug, mode: 'insensitive' },
          id: { not: user.id },
        },
        select: { id: true },
      });
      if (existingSlugOwner) {
        return NextResponse.json(
          {
            success: false,
            error: `The portfolio handle "${nextSlug}" is already taken. Please choose another.`,
          },
          { status: 409 }
        );
      }
    }

    // Validate optional LinkedIn URL
    let cleanLinkedin: string | null = user.linkedinUrl;
    if (typeof linkedinUrl === 'string') {
      const trimmed = linkedinUrl.trim();
      if (!trimmed) {
        cleanLinkedin = null;
      } else if (!/^https?:\/\//i.test(trimmed)) {
        return NextResponse.json(
          {
            success: false,
            error: 'LinkedIn URL must start with https:// or http://',
          },
          { status: 400 }
        );
      } else {
        cleanLinkedin = trimmed.slice(0, 250);
      }
    }

    const cleanHeadline =
      typeof headline === 'string' ? (headline.trim() ? headline.trim().slice(0, 120) : null) : user.headline;
    const cleanBio =
      typeof bio === 'string' ? (bio.trim() ? bio.trim().slice(0, 600) : null) : user.bio;

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        isPortfolioPublic: nextPublic,
        portfolioSlug: nextSlug,
        headline: cleanHeadline,
        bio: cleanBio,
        linkedinUrl: cleanLinkedin,
      },
      select: {
        isPortfolioPublic: true,
        portfolioSlug: true,
        headline: true,
        bio: true,
        linkedinUrl: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Portfolio settings updated successfully.',
      portfolio: updated,
    });
  } catch (error: unknown) {
    console.error('Portfolio update error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update portfolio settings.',
      },
      { status: 500 }
    );
  }
}
