import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import prisma from '@/lib/prisma';
import { generateStudentExamPaper } from '@/data/courses/question-bank';
import { getLiveAssessmentConfig } from '@/lib/exam-config';
import { getActiveExamPool } from '@/lib/question-bank-db';

// ============================================================================
// EXAM START API - GET & POST /api/exam/start
// ----------------------------------------------------------------------------
// GET: Returns live admin-configured exam rules (time limit, max attempts,
//      tab-switch limit, passing mark, question count) for the briefing screen.
// POST: Samples random questions from the pool, checks attempt limits against
//       live course settings, and returns the signed exam session.
// ============================================================================

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const courseSlug = searchParams.get('courseSlug') || 'esg-basics-supply-chains';
    const config = await getLiveAssessmentConfig(courseSlug);

    return NextResponse.json({
      success: true,
      courseSlug: config.courseSlug,
      courseTitle: config.courseTitle,
      totalQuestions: config.totalQuestions,
      durationMinutes: config.timeLimitMinutes,
      passingPercentage: config.passingPercentage,
      passingMarks: config.passingMarks,
      maxAttempts: config.maxAttempts,
      isUnlimitedRetakes: config.isUnlimitedRetakes,
      tabSwitchLimit: config.tabSwitchLimit,
    });
  } catch (error: unknown) {
    console.error('Error fetching exam config:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch exam configuration',
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { 
      courseSlug = 'esg-basics-supply-chains', 
      questionCount,
      learnerEmail,
      learnerName 
    } = body;

    const config = await getLiveAssessmentConfig(courseSlug);
    const countToGenerate = questionCount || config.totalQuestions;

    // Check attempt history & re-attempt limits if student email is present
    let pastAttemptsCount = 0;
    let hasAlreadyPassed = false;

    if (learnerEmail) {
      try {
        const user = await prisma.user.findUnique({
          where: { email: learnerEmail.toLowerCase().trim() },
          include: {
            enrolments: {
              where: {
                course: {
                  slug: courseSlug,
                },
              },
              include: {
                attempts: true,
                certificate: true,
              },
            },
          },
        });

        if (user && user.enrolments && user.enrolments.length > 0) {
          const enrolment = user.enrolments[0];
          pastAttemptsCount = enrolment.attempts?.length || 0;
          hasAlreadyPassed = !!enrolment.certificate || enrolment.attempts.some(a => a.passed);

          // If student has already reached max attempts and has not passed
          if (!config.isUnlimitedRetakes && pastAttemptsCount >= config.maxAttempts && !hasAlreadyPassed) {
            return NextResponse.json(
              {
                success: false,
                error: `You have exhausted your maximum limit of ${config.maxAttempts} examination attempts for this course. Please contact your academic advisor or administrator to request an attempt reset.`,
                attemptsUsed: pastAttemptsCount,
                maxAttempts: config.maxAttempts,
              },
              { status: 403 }
            );
          }
        }
      } catch (dbErr) {
        console.warn('Could not query past attempts from database:', dbErr);
      }
    }

    // Generate unique randomized exam paper from active (non-disabled) DB-merged pool
    const activeExamPool = await getActiveExamPool(courseSlug);
    const { clientQuestions, serverAnswerKey } = generateStudentExamPaper(
      courseSlug,
      countToGenerate,
      activeExamPool
    );

    const jwtSecret = process.env.JWT_SECRET || 'hestiya_university_exam_secure_secret_key_2026';

    const currentAttemptNumber = pastAttemptsCount + 1;

    // Sign the answer key in an encrypted/signed session token
    // The client NEVER sees this payload, only submits it back on /api/exam/submit
    const tokenWindowMinutes = Math.max(60, config.timeLimitMinutes + 60);
    const examSessionToken = jwt.sign(
      {
        courseSlug,
        totalQuestions: clientQuestions.length,
        serverAnswerKey,
        startedAt: Date.now(),
        attemptNumber: currentAttemptNumber,
        learnerEmail: learnerEmail ? learnerEmail.toLowerCase().trim() : undefined,
        learnerName: learnerName ? learnerName.trim() : undefined,
      },
      jwtSecret,
      { expiresIn: `${tokenWindowMinutes}m` }
    );

    return NextResponse.json({
      success: true,
      totalQuestions: clientQuestions.length,
      durationMinutes: config.timeLimitMinutes,
      passingPercentage: config.passingPercentage,
      passingMarks: config.passingMarks,
      maxAttempts: config.maxAttempts,
      isUnlimitedRetakes: config.isUnlimitedRetakes,
      tabSwitchLimit: config.tabSwitchLimit,
      currentAttemptNumber,
      attemptsRemaining: config.isUnlimitedRetakes 
        ? 'Unlimited' 
        : Math.max(0, config.maxAttempts - pastAttemptsCount),
      hasAlreadyPassed,
      questions: clientQuestions,
      examSessionToken,
    });

  } catch (error: unknown) {
    console.error('Error starting exam:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to generate exam session',
      },
      { status: 500 }
    );
  }
}
