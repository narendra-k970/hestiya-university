import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import prisma from '@/lib/prisma';

// ============================================================================
// STUDENT LESSON PROGRESS API - /api/student/progress
// ----------------------------------------------------------------------------
// Tracks lesson completion and knowledge checkpoint quiz scores for:
// - ESG Basics for Fashion & Manufacturing (22 Lessons)
// - Carbon Markets & I-RECs Fundamentals (25 Lessons)
// ============================================================================

interface TokenPayload {
  userId?: string;
  email?: string;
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
        const jwtSecret = process.env.JWT_SECRET || 'hestiya_university_secret_learning_plateform';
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
        const jwtSecret = process.env.JWT_SECRET || 'hestiya_university_secret_learning_plateform';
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
// GET /api/student/progress?courseSlug=...&email=...&userId=...
// ----------------------------------------------------------------------------
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const courseSlug = searchParams.get('courseSlug') || 'esg-basics-supply-chains';
    const email = searchParams.get('email') || undefined;
    const userId = searchParams.get('userId') || undefined;

    const isCarbon = courseSlug.toLowerCase().includes('carbon');
    const totalLessons = isCarbon ? 25 : 22;

    const user = await resolveStudent(request, email, userId);

    if (!user) {
      return NextResponse.json({
        success: true,
        authenticated: false,
        completedLessons: [],
        completedCount: 0,
        totalLessons,
        progressPercent: 0,
        nextLessonId: 1,
      });
    }

    // Find enrolment for this user & course
    const enrolment = await prisma.enrolment.findFirst({
      where: {
        userId: user.id,
        course: {
          slug: isCarbon ? 'carbon-markets-irec-fundamentals' : 'esg-basics-supply-chains',
        },
      },
      include: {
        lessonProgress: {
          include: {
            lesson: true,
          },
        },
      },
    });

    if (!enrolment || !enrolment.lessonProgress) {
      return NextResponse.json({
        success: true,
        authenticated: true,
        enrolmentId: enrolment?.id || null,
        completedLessons: [],
        completedCount: 0,
        totalLessons,
        progressPercent: 0,
        nextLessonId: 1,
        enrolmentStatus: enrolment?.status || 'in_progress',
      });
    }

    // Extract completed lesson order numbers
    const completedLessonOrders = Array.from(
      new Set(
        enrolment.lessonProgress
          .map((lp) => lp.lesson?.order)
          .filter((order): order is number => typeof order === 'number' && order >= 1 && order <= totalLessons)
      )
    ).sort((a, b) => a - b);

    const completedCount = completedLessonOrders.length;
    const progressPercent = Math.min(100, Math.round((completedCount / totalLessons) * 100));

    // Calculate next uncompleted lesson
    let nextLessonId = 1;
    for (let i = 1; i <= totalLessons; i++) {
      if (!completedLessonOrders.includes(i)) {
        nextLessonId = i;
        break;
      }
    }
    if (completedCount === totalLessons) {
      nextLessonId = totalLessons;
    }

    return NextResponse.json({
      success: true,
      authenticated: true,
      enrolmentId: enrolment.id,
      completedLessons: completedLessonOrders,
      completedCount,
      totalLessons,
      progressPercent,
      nextLessonId,
      enrolmentStatus: enrolment.status,
    });
  } catch (error: unknown) {
    console.error('Error fetching student progress:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to retrieve progress',
        completedLessons: [],
      },
      { status: 500 }
    );
  }
}

// ----------------------------------------------------------------------------
// POST /api/student/progress
// Body: { courseSlug, lessonId, passedQuiz, quizScore, email, userId }
// ----------------------------------------------------------------------------
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      courseSlug = 'esg-basics-supply-chains',
      lessonId,
      passedQuiz = true,
      quizScore = null,
      email,
      userId,
    } = body;

    const parsedLessonId = parseInt(String(lessonId), 10);
    const isCarbon = courseSlug.toLowerCase().includes('carbon');
    const totalLessons = isCarbon ? 25 : 22;

    if (isNaN(parsedLessonId) || parsedLessonId < 1 || parsedLessonId > totalLessons) {
      return NextResponse.json(
        { success: false, error: `Invalid lessonId. Must be between 1 and ${totalLessons}.` },
        { status: 400 }
      );
    }

    const user = await resolveStudent(request, email, userId);

    if (!user) {
      // Return success with offline fallback notice so client localStorage continues smoothly
      return NextResponse.json({
        success: true,
        authenticated: false,
        synced: false,
        message: 'Progress recorded locally. Please sign in to sync with your student registry.',
        lessonId: parsedLessonId,
      });
    }

    const finalSlug = isCarbon ? 'carbon-markets-irec-fundamentals' : 'esg-basics-supply-chains';
    const finalTitle = isCarbon
      ? 'Carbon Markets & I-RECs Fundamentals'
      : 'ESG Basics for Fashion & Manufacturing Supply Chains';

    // 1. Resolve or create course in DB
    let course = await prisma.course.findFirst({
      where: {
        OR: [{ slug: finalSlug }, { title: { equals: finalTitle, mode: 'insensitive' } }],
      },
    });

    if (!course) {
      course = await prisma.course.create({
        data: {
          slug: finalSlug,
          title: finalTitle,
          hook: 'Professional supply chain and sustainability credential.',
          description: 'Forensic curriculum on supply chain audits, emissions scopes, and carbon markets.',
          audience: 'Supply chain directors, compliance officers, procurement teams',
          duration: isCarbon ? '5 to 7 Hours' : '4.5 to 6 Hours',
          ilos: JSON.stringify(['Master forensic auditing', 'Understand regulatory frameworks']),
          status: 'published',
        },
      });
    }

    // 2. Resolve or create enrolment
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

    // 3. Resolve Module and Lesson in DB
    const moduleOrder = Math.ceil(parsedLessonId / 3.5);
    let moduleRecord = await prisma.module.findFirst({
      where: {
        courseId: course.id,
        order: moduleOrder,
      },
    });

    if (!moduleRecord) {
      moduleRecord = await prisma.module.create({
        data: {
          courseId: course.id,
          order: moduleOrder,
          title: `Module ${moduleOrder}: Core Principles & Applied Methodologies`,
          summary: `Comprehensive knowledge units for Module ${moduleOrder}`,
        },
      });
    }

    let lessonRecord = await prisma.lesson.findFirst({
      where: {
        moduleId: moduleRecord.id,
        order: parsedLessonId,
      },
    });

    if (!lessonRecord) {
      lessonRecord = await prisma.lesson.create({
        data: {
          moduleId: moduleRecord.id,
          order: parsedLessonId,
          ref: `${parsedLessonId}`,
          title: `Lesson ${parsedLessonId}`,
          body: `Detailed lesson syllabus and forensic case studies for Lesson ${parsedLessonId}.`,
          estMinutes: 15,
        },
      });
    }

    // 4. Record LessonProgress
    const existingProgress = await prisma.lessonProgress.findFirst({
      where: {
        enrolmentId: enrolment.id,
        lessonId: lessonRecord.id,
      },
    });

    if (!existingProgress) {
      await prisma.lessonProgress.create({
        data: {
          enrolmentId: enrolment.id,
          lessonId: lessonRecord.id,
        },
      });
    }

    // 5. Query all completed lessons for this enrolment
    const allProgress = await prisma.lessonProgress.findMany({
      where: { enrolmentId: enrolment.id },
      include: { lesson: true },
    });

    const completedLessonOrders = Array.from(
      new Set(
        allProgress
          .map((lp) => lp.lesson?.order)
          .filter((order): order is number => typeof order === 'number' && order >= 1 && order <= totalLessons)
      )
    ).sort((a, b) => a - b);

    const completedCount = completedLessonOrders.length;
    const progressPercent = Math.min(100, Math.round((completedCount / totalLessons) * 100));

    // If all lessons completed, update enrolment status
    if (completedCount >= totalLessons && enrolment.status !== 'completed') {
      await prisma.enrolment.update({
        where: { id: enrolment.id },
        data: {
          status: 'completed',
          completedAt: new Date(),
        },
      });
    }

    // Calculate next lesson
    let nextLessonId = parsedLessonId < totalLessons ? parsedLessonId + 1 : totalLessons;
    for (let i = 1; i <= totalLessons; i++) {
      if (!completedLessonOrders.includes(i)) {
        nextLessonId = i;
        break;
      }
    }

    return NextResponse.json({
      success: true,
      synced: true,
      authenticated: true,
      message: `Lesson ${parsedLessonId} progress recorded successfully.`,
      lessonId: parsedLessonId,
      passedQuiz,
      quizScore,
      completedLessons: completedLessonOrders,
      completedCount,
      totalLessons,
      progressPercent,
      nextLessonId,
    });
  } catch (error: unknown) {
    console.error('Error recording lesson progress:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to record lesson progress',
      },
      { status: 500 }
    );
  }
}
