import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import prisma from '@/lib/prisma';

// ============================================================================
// STUDENT IN-LESSON SMART NOTES & BOOKMARKS API - /api/student/notes
// ----------------------------------------------------------------------------
// Persists per-student, per-course, per-lesson notes and exam revision
// bookmarks in PostgreSQL for cross-device sync, and resolves latest
// post-exam diagnostic analytics for targeted revision.
// ============================================================================

interface TokenPayload {
  userId?: string;
  email?: string;
}

function parseTagsJson(raw: string | null | undefined): string[] {
  if (!raw) return ['exam-prep'];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((t): t is string => typeof t === 'string');
    }
  } catch {
    // Ignore parse error
  }
  return ['exam-prep'];
}

async function resolveStudent(request: Request, bodyEmail?: string, bodyUserId?: string) {
  let userId = bodyUserId || null;
  let userEmail = bodyEmail || null;

  // 1. Try reading JWT token from cookies
  if (!userId && !userEmail) {
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;

    if (token) {
      try {
        const jwtSecret = process.env.JWT_SECRET || 'hestiya_university_secret_fallback_key';
        const decoded = jwt.verify(token, jwtSecret) as TokenPayload;
        userId = decoded.userId || null;
        userEmail = decoded.email || null;
      } catch {
        // Token invalid or expired
      }
    }
  }

  // 2. Try Authorization Bearer header
  if (!userId && !userEmail) {
    const authHeader = request.headers.get('authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        const token = authHeader.substring(7);
        const jwtSecret = process.env.JWT_SECRET || 'hestiya_university_secret_fallback_key';
        const decoded = jwt.verify(token, jwtSecret) as TokenPayload;
        userId = decoded.userId || null;
        userEmail = decoded.email || null;
      } catch {
        // Ignore
      }
    }
  }

  if (!userId && !userEmail) {
    return null;
  }

  return await prisma.user.findFirst({
    where: {
      OR: [
        ...(userId ? [{ id: userId }] : []),
        ...(userEmail ? [{ email: userEmail.toLowerCase().trim() }] : []),
      ],
    },
  });
}

// ----------------------------------------------------------------------------
// GET /api/student/notes?courseSlug=...&email=...&userId=...
// ----------------------------------------------------------------------------
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const courseSlug = (searchParams.get('courseSlug') || 'esg-basics-supply-chains').trim().toLowerCase();
    const email = searchParams.get('email') || undefined;
    const userId = searchParams.get('userId') || undefined;

    const isCarbon = courseSlug.includes('carbon');
    const user = await resolveStudent(request, email, userId);

    let latestDiagnostic = null;
    let latestAttemptSummary = null;
    const notesMap: Record<
      number,
      {
        lessonId: number;
        lessonRef: string;
        lessonTitle: string;
        moduleOrder: number;
        moduleTitle: string;
        text: string;
        tags: string[];
        updatedAt: string;
      }
    > = {};
    const bookmarks: number[] = [];

    if (user) {
      // 1. Fetch persisted Smart Notes & Bookmarks for this course
      const savedRecords = await prisma.lessonNote.findMany({
        where: {
          userId: user.id,
          courseSlug,
        },
        orderBy: { lessonId: 'asc' },
      });

      for (const rec of savedRecords) {
        if (rec.isBookmarked) {
          bookmarks.push(rec.lessonId);
        }
        if (rec.noteText && rec.noteText.trim().length > 0) {
          notesMap[rec.lessonId] = {
            lessonId: rec.lessonId,
            lessonRef: rec.lessonRef || String(rec.lessonId),
            lessonTitle: rec.lessonTitle || `Lesson ${rec.lessonId}`,
            moduleOrder: rec.moduleOrder ?? 1,
            moduleTitle: rec.moduleTitle || 'Course Module',
            text: rec.noteText,
            tags: parseTagsJson(rec.tags),
            updatedAt: rec.updatedAt.toISOString(),
          };
        }
      }

      // 2. Find latest attempt for this user to extract diagnostic report
      const enrolment = await prisma.enrolment.findFirst({
        where: {
          userId: user.id,
          course: {
            slug: isCarbon ? 'carbon-markets-irec-fundamentals' : 'esg-basics-supply-chains',
          },
        },
        include: {
          attempts: {
            orderBy: { submittedAt: 'desc' },
            take: 1,
          },
        },
      });

      if (enrolment && enrolment.attempts.length > 0) {
        const lastAttempt = enrolment.attempts[0];
        latestAttemptSummary = {
          score: lastAttempt.mcqScore,
          passed: lastAttempt.passed,
          submittedAt: lastAttempt.submittedAt,
        };

        if (lastAttempt.shortAnswerText) {
          try {
            const parsed = JSON.parse(lastAttempt.shortAnswerText);
            if (parsed.diagnostic) {
              latestDiagnostic = parsed.diagnostic;
            }
          } catch {
            // Ignore parse error
          }
        }
      }
    }

    return NextResponse.json({
      success: true,
      authenticated: Boolean(user),
      courseSlug,
      notesMap,
      bookmarks,
      latestDiagnostic,
      latestAttemptSummary,
    });
  } catch (error: unknown) {
    console.error('Error fetching student notes & diagnostic data:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to retrieve notes data',
      },
      { status: 500 }
    );
  }
}

// ----------------------------------------------------------------------------
// POST /api/student/notes
// Body: { courseSlug, lessonId, lessonRef, lessonTitle, moduleOrder, moduleTitle,
//         noteText, tags, isBookmarked, email, userId }
// ----------------------------------------------------------------------------
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      courseSlug,
      lessonId,
      lessonRef,
      lessonTitle,
      moduleOrder,
      moduleTitle,
      noteText,
      tags,
      isBookmarked,
      email,
      userId,
    } = body;

    if (!courseSlug || lessonId === undefined || lessonId === null) {
      return NextResponse.json(
        { success: false, error: 'courseSlug and lessonId are required.' },
        { status: 400 }
      );
    }

    const cleanSlug = String(courseSlug).trim().toLowerCase();
    const numLessonId = Number(lessonId);
    if (!Number.isFinite(numLessonId)) {
      return NextResponse.json(
        { success: false, error: 'lessonId must be a valid number.' },
        { status: 400 }
      );
    }

    const user = await resolveStudent(request, email, userId);

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          authenticated: false,
          error: 'Authentication required to sync notes across devices.',
        },
        { status: 401 }
      );
    }

    const cleanText = typeof noteText === 'string' ? noteText : '';
    const cleanTags = Array.isArray(tags)
      ? tags.filter((t): t is string => typeof t === 'string')
      : ['exam-prep'];
    const bookmarked = Boolean(isBookmarked);

    if (!cleanText.trim() && !bookmarked) {
      await prisma.lessonNote.deleteMany({
        where: {
          userId: user.id,
          courseSlug: cleanSlug,
          lessonId: numLessonId,
        },
      });
    } else {
      await prisma.lessonNote.upsert({
        where: {
          userId_courseSlug_lessonId: {
            userId: user.id,
            courseSlug: cleanSlug,
            lessonId: numLessonId,
          },
        },
        update: {
          noteText: cleanText,
          tags: JSON.stringify(cleanTags),
          isBookmarked: bookmarked,
          ...(lessonRef ? { lessonRef: String(lessonRef) } : {}),
          ...(lessonTitle ? { lessonTitle: String(lessonTitle) } : {}),
          ...(moduleOrder !== undefined ? { moduleOrder: Number(moduleOrder) } : {}),
          ...(moduleTitle ? { moduleTitle: String(moduleTitle) } : {}),
        },
        create: {
          userId: user.id,
          courseSlug: cleanSlug,
          lessonId: numLessonId,
          lessonRef: lessonRef ? String(lessonRef) : String(numLessonId),
          lessonTitle: lessonTitle ? String(lessonTitle) : `Lesson ${numLessonId}`,
          moduleOrder: moduleOrder !== undefined ? Number(moduleOrder) : 1,
          moduleTitle: moduleTitle ? String(moduleTitle) : 'Course Module',
          noteText: cleanText,
          tags: JSON.stringify(cleanTags),
          isBookmarked: bookmarked,
        },
      });
    }

    return NextResponse.json({
      success: true,
      authenticated: true,
      courseSlug: cleanSlug,
      lessonId: numLessonId,
      isBookmarked: bookmarked,
      noteLength: cleanText.length,
      savedAt: new Date().toISOString(),
      message: 'Lesson notes & revision bookmark synchronized to database.',
    });
  } catch (error: unknown) {
    console.error('Error saving student lesson notes:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to save notes',
      },
      { status: 500 }
    );
  }
}
