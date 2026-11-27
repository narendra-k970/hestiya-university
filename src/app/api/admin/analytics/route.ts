import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// ============================================================================
// ADMIN ANALYTICS & EXAM PERFORMANCE API - GET /api/admin/analytics
// ----------------------------------------------------------------------------
// Computes course-wise pass rates, average exam scores, score distributions,
// proctoring flag metrics, and recent daily attempt trends from PostgreSQL.
// ============================================================================

function parseTabSwitches(shortAnswerText: string | null): number {
  if (!shortAnswerText) return 0;
  try {
    const parsed = JSON.parse(shortAnswerText);
    return Number(parsed?.tabSwitches || parsed?.proctoring?.tabSwitches || 0);
  } catch {
    return 0;
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const range = searchParams.get('range') || 'all'; // '7d' | '30d' | '90d' | 'all'

    let dateFilter: Date | undefined;
    const now = new Date();
    if (range === '7d') {
      dateFilter = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (range === '30d') {
      dateFilter = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    } else if (range === '90d') {
      dateFilter = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    }

    const [courses, attempts, certificatesCount] = await Promise.all([
      prisma.course.findMany({
        include: {
          assessment: {
            select: { passMark: true },
          },
          enrolments: {
            select: {
              id: true,
              status: true,
              certificate: { select: { id: true } },
            },
          },
        },
        orderBy: { title: 'asc' },
      }),
      prisma.attempt.findMany({
        where: dateFilter ? { submittedAt: { gte: dateFilter } } : undefined,
        orderBy: { submittedAt: 'desc' },
        include: {
          enrolment: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                },
              },
              course: {
                select: {
                  id: true,
                  slug: true,
                  title: true,
                  assessment: {
                    select: { passMark: true },
                  },
                },
              },
            },
          },
        },
      }),
      prisma.certificate.count({
        where: dateFilter ? { issuedAt: { gte: dateFilter } } : undefined,
      }),
    ]);

    // Initialize course map from DB courses
    const courseMap = new Map<
      string,
      {
        courseId: string;
        courseSlug: string;
        courseTitle: string;
        passMark: number;
        enrolledCount: number;
        completedCount: number;
        certificatesIssued: number;
        scores: number[];
        passedAttempts: number;
        failedAttempts: number;
        flaggedAttempts: number;
        totalTabSwitches: number;
      }
    >();

    for (const c of courses) {
      const enrolledCount = c.enrolments.length;
      const completedCount = c.enrolments.filter(
        (e) => e.status === 'completed' || e.status === 'Certified' || Boolean(e.certificate)
      ).length;
      const certsForCourse = c.enrolments.filter((e) => Boolean(e.certificate)).length;

      courseMap.set(c.slug, {
        courseId: c.id,
        courseSlug: c.slug,
        courseTitle: c.title,
        passMark: c.assessment?.passMark ?? 80,
        enrolledCount,
        completedCount,
        certificatesIssued: certsForCourse,
        scores: [],
        passedAttempts: 0,
        failedAttempts: 0,
        flaggedAttempts: 0,
        totalTabSwitches: 0,
      });
    }

    // Overall aggregates
    let passedAttempts = 0;
    let failedAttempts = 0;
    let flaggedProctoringCount = 0;
    let totalTabSwitches = 0;
    const allScores: number[] = [];

    const buckets = [
      { label: '0–49%', sublabel: 'Needs Foundation', min: 0, max: 49, count: 0 },
      { label: '50–69%', sublabel: 'Approaching', min: 50, max: 69, count: 0 },
      { label: '70–79%', sublabel: 'Near Cutoff', min: 70, max: 79, count: 0 },
      { label: '80–89%', sublabel: 'Pass / Merit', min: 80, max: 89, count: 0 },
      { label: '90–100%', sublabel: 'Distinction', min: 90, max: 100, count: 0 },
    ];

    const dailyMap = new Map<
      string,
      { date: string; attempts: number; passed: number; scoreSum: number }
    >();

    const recentAttempts = [];

    for (const att of attempts) {
      const score = att.mcqScore;
      const passMark = att.enrolment?.course?.assessment?.passMark ?? 80;
      const isPassed = att.passed ?? score >= passMark;
      const tabSwitches = parseTabSwitches(att.shortAnswerText);
      const isFlagged = tabSwitches > 0 || att.shortAnswerResult === 'FLAGGED';

      allScores.push(score);
      if (isPassed) passedAttempts += 1;
      else failedAttempts += 1;
      if (isFlagged) flaggedProctoringCount += 1;
      totalTabSwitches += tabSwitches;

      // Score distribution bucket
      const bucket = buckets.find((b) => score >= b.min && score <= b.max);
      if (bucket) bucket.count += 1;

      // Daily trend
      const dayKey = att.submittedAt.toISOString().slice(0, 10);
      const existingDay = dailyMap.get(dayKey) || {
        date: dayKey,
        attempts: 0,
        passed: 0,
        scoreSum: 0,
      };
      existingDay.attempts += 1;
      if (isPassed) existingDay.passed += 1;
      existingDay.scoreSum += score;
      dailyMap.set(dayKey, existingDay);

      // Course aggregation
      const cSlug = att.enrolment?.course?.slug || 'esg-basics-supply-chains';
      const cTitle = att.enrolment?.course?.title || 'ESG Basics for Fashion & Manufacturing Supply Chains';
      if (!courseMap.has(cSlug)) {
        courseMap.set(cSlug, {
          courseId: att.enrolment?.course?.id || cSlug,
          courseSlug: cSlug,
          courseTitle: cTitle,
          passMark,
          enrolledCount: 0,
          completedCount: 0,
          certificatesIssued: 0,
          scores: [],
          passedAttempts: 0,
          failedAttempts: 0,
          flaggedAttempts: 0,
          totalTabSwitches: 0,
        });
      }
      const entry = courseMap.get(cSlug)!;
      entry.scores.push(score);
      if (isPassed) entry.passedAttempts += 1;
      else entry.failedAttempts += 1;
      if (isFlagged) entry.flaggedAttempts += 1;
      entry.totalTabSwitches += tabSwitches;

      if (recentAttempts.length < 10) {
        recentAttempts.push({
          id: att.id,
          studentName: att.enrolment?.user?.name || 'Candidate',
          studentEmail: att.enrolment?.user?.email || '',
          courseTitle: cTitle,
          courseSlug: cSlug,
          mcqScore: score,
          passed: isPassed,
          tabSwitches,
          proctoringStatus: isFlagged ? 'FLAGGED' : 'VERIFIED_CLEAN',
          submittedAt: att.submittedAt.toISOString(),
        });
      }
    }

    const totalAttempts = attempts.length;
    const overallPassRate = totalAttempts > 0 ? Math.round((passedAttempts / totalAttempts) * 100) : 0;
    const averageScore =
      allScores.length > 0
        ? Math.round(allScores.reduce((acc, v) => acc + v, 0) / allScores.length)
        : 0;
    const highestScore = allScores.length > 0 ? Math.max(...allScores) : 0;
    const lowestScore = allScores.length > 0 ? Math.min(...allScores) : 0;

    const coursePerformance = Array.from(courseMap.values()).map((c) => {
      const attemptsCount = c.scores.length;
      const avgScore =
        attemptsCount > 0
          ? Math.round(c.scores.reduce((sum, s) => sum + s, 0) / attemptsCount)
          : 0;
      const passRate =
        attemptsCount > 0 ? Math.round((c.passedAttempts / attemptsCount) * 100) : 0;
      const completionRate =
        c.enrolledCount > 0 ? Math.round((c.completedCount / c.enrolledCount) * 100) : 0;

      return {
        courseId: c.courseId,
        courseSlug: c.courseSlug,
        courseTitle: c.courseTitle,
        passMark: c.passMark,
        enrolledCount: c.enrolledCount,
        completedCount: c.completedCount,
        completionRate,
        certificatesIssued: c.certificatesIssued,
        totalAttempts: attemptsCount,
        passedAttempts: c.passedAttempts,
        failedAttempts: c.failedAttempts,
        passRate,
        averageScore: avgScore,
        highestScore: attemptsCount > 0 ? Math.max(...c.scores) : 0,
        lowestScore: attemptsCount > 0 ? Math.min(...c.scores) : 0,
        flaggedAttempts: c.flaggedAttempts,
        totalTabSwitches: c.totalTabSwitches,
      };
    });

    const dailyTrend = Array.from(dailyMap.values())
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-14)
      .map((d) => ({
        date: d.date,
        attempts: d.attempts,
        passed: d.passed,
        passRate: d.attempts > 0 ? Math.round((d.passed / d.attempts) * 100) : 0,
        averageScore: d.attempts > 0 ? Math.round(d.scoreSum / d.attempts) : 0,
      }));

    const scoreDistribution = buckets.map((b) => ({
      label: b.label,
      sublabel: b.sublabel,
      count: b.count,
      percentage: totalAttempts > 0 ? Math.round((b.count / totalAttempts) * 100) : 0,
    }));

    return NextResponse.json({
      success: true,
      range,
      overview: {
        totalAttempts,
        passedAttempts,
        failedAttempts,
        overallPassRate,
        averageScore,
        highestScore,
        lowestScore,
        flaggedProctoringCount,
        cleanRate:
          totalAttempts > 0
            ? Math.round(((totalAttempts - flaggedProctoringCount) / totalAttempts) * 100)
            : 100,
        totalTabSwitches,
        certificatesIssued: certificatesCount,
      },
      coursePerformance,
      scoreDistribution,
      dailyTrend,
      recentAttempts,
    });
  } catch (error: unknown) {
    console.error('Admin analytics error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to compute exam analytics',
      },
      { status: 500 }
    );
  }
}
