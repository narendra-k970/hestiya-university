import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// ============================================================================
// ADMIN ATTEMPTS API - GET /api/admin/attempts
// ----------------------------------------------------------------------------
// Fetches real-time log of student examination attempts across all courses.
// ============================================================================

export async function GET() {
  try {
    const attempts = await prisma.attempt.findMany({
      take: 100,
      orderBy: { submittedAt: 'desc' },
      include: {
        enrolment: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                company: true,
              },
            },
            course: {
              select: {
                id: true,
                title: true,
                slug: true,
              },
            },
            certificate: {
              select: {
                id: true,
                serial: true,
                status: true,
              },
            },
          },
        },
      },
    });

    const formattedAttempts = attempts.map((att) => ({
      id: att.id,
      enrolmentId: att.enrolmentId,
      studentId: att.enrolment?.user?.id || null,
      studentName: att.enrolment?.user?.name || 'Candidate',
      studentEmail: att.enrolment?.user?.email || '',
      company: att.enrolment?.user?.company || null,
      courseTitle: att.enrolment?.course?.title || 'ESG Basics for Fashion & Manufacturing Supply Chains',
      courseSlug: att.enrolment?.course?.slug || 'esg-basics-supply-chains',
      mcqScore: att.mcqScore,
      passed: !!att.passed,
      submittedAt: att.submittedAt,
      hasCertificate: !!att.enrolment?.certificate,
      certificateSerial: att.enrolment?.certificate?.serial || null,
      proctoringStatus: att.shortAnswerResult || 'VERIFIED_CLEAN',
      tabSwitches: (() => {
        try {
          if (!att.shortAnswerText) return 0;
          const parsed = JSON.parse(att.shortAnswerText);
          return Number(parsed?.tabSwitches || 0);
        } catch {
          return 0;
        }
      })(),
    }));

    return NextResponse.json({
      success: true,
      attempts: formattedAttempts,
    });
  } catch (error: unknown) {
    console.error('Error fetching attempts:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch examination attempts' },
      { status: 500 }
    );
  }
}
