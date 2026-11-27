import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { notifyLearner } from '@/lib/notifications';

// ============================================================================
// ADMIN RESET ATTEMPTS API - POST /api/admin/students/reset-attempts
// ----------------------------------------------------------------------------
// Clears previous examination attempts for a student's course enrolment,
// resetting their remaining attempts back to 3 and allowing re-entry.
// ============================================================================

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { enrolmentId, userId, courseSlug, studentEmail } = body;

    let targetEnrolmentId = enrolmentId;

    // If enrolmentId is not provided or is a fallback 'default-...', look it up
    if (!targetEnrolmentId || targetEnrolmentId.startsWith('default-')) {
      let targetUserId = userId;

      if (!targetUserId && studentEmail) {
        const u = await prisma.user.findUnique({
          where: { email: studentEmail.toLowerCase().trim() },
        });
        if (u) targetUserId = u.id;
      }

      if (targetUserId) {
        const enrolment = await prisma.enrolment.findFirst({
          where: {
            userId: targetUserId,
            course: courseSlug ? { slug: courseSlug } : undefined,
          },
        });
        if (enrolment) {
          targetEnrolmentId = enrolment.id;
        }
      }
    }

    if (!targetEnrolmentId || targetEnrolmentId.startsWith('default-')) {
      // In case no enrolment record exists in DB yet, create one so the reset is clean
      if (userId || studentEmail) {
        const user = userId 
          ? await prisma.user.findUnique({ where: { id: userId } })
          : await prisma.user.findUnique({ where: { email: studentEmail.toLowerCase().trim() } });
          
        if (user) {
          const course = await prisma.course.findFirst({
            where: { slug: courseSlug || 'esg-basics-supply-chains' },
          });

          if (course) {
            const newEnrolment = await prisma.enrolment.create({
              data: {
                userId: user.id,
                courseId: course.id,
                status: 'in_progress',
              },
            });
            targetEnrolmentId = newEnrolment.id;
          }
        }
      }
    }

    if (!targetEnrolmentId || targetEnrolmentId.startsWith('default-')) {
      return NextResponse.json(
        { success: false, error: 'Could not locate an active enrolment record to reset.' },
        { status: 404 }
      );
    }

    // 1. Delete all previous attempts for this enrolment
    const deleteResult = await prisma.attempt.deleteMany({
      where: { enrolmentId: targetEnrolmentId },
    });

    // 2. Reset enrolment status back to in_progress
    const updatedEnrolment = await prisma.enrolment.update({
      where: { id: targetEnrolmentId },
      data: {
        status: 'in_progress',
      },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
        course: {
          select: { title: true, slug: true },
        },
      },
    });

    // 3. Notify learner (in-app + Resend email)
    if (updatedEnrolment.user) {
      const targetSlug = updatedEnrolment.course?.slug || courseSlug || 'esg-basics-supply-chains';
      const targetTitle = updatedEnrolment.course?.title || 'your course';
      await notifyLearner({
        userId: updatedEnrolment.user.id,
        email: updatedEnrolment.user.email,
        learnerName: updatedEnrolment.user.name,
        type: 'ATTEMPTS_RESET',
        title: 'Examination Attempts Reset',
        message: `An administrator has reset your examination attempts for ${targetTitle}. You now have fresh attempts available to take the exam.`,
        link: `/courses/${targetSlug}/exam`,
        ctaLabel: 'Go to Course Exam',
      });
    }

    return NextResponse.json({
      success: true,
      message: `Examination attempts successfully reset. ${deleteResult.count} previous attempt(s) cleared. Candidate now has 3 fresh attempts.`,
      deletedCount: deleteResult.count,
      enrolmentId: targetEnrolmentId,
    });
  } catch (error: unknown) {
    console.error('Error resetting examination attempts:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to reset examination attempts',
      },
      { status: 500 }
    );
  }
}
