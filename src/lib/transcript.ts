import prisma from '@/lib/prisma';

export interface TranscriptCourseRecord {
  enrolmentId: string;
  courseId: string;
  courseSlug: string;
  courseTitle: string;
  courseSubtitle: string | null;
  duration: string;
  startedAt: string;
  completedAt: string | null;
  status: 'certified' | 'completed' | 'in_progress';
  completedLessons: number;
  totalLessons: number;
  progressPercent: number;
  estimatedMinutesCompleted: number;
  attemptsCount: number;
  bestScore: number | null;
  passed: boolean;
  gradeLabel: string;
  certificateSerial: string | null;
  certificateIssuedAt: string | null;
  ilos: string[];
}

export interface TranscriptCertificateRecord {
  id: string;
  serial: string;
  courseTitle: string;
  score: string | null;
  status: string;
  issuedAt: string;
  verificationSlug: string;
}

export interface AcademicTranscriptData {
  learner: {
    id: string;
    learnerCode: string;
    name: string;
    email?: string;
    company: string | null;
    memberSince: string;
    portfolioSlug: string | null;
    isPortfolioPublic: boolean;
    headline: string | null;
    bio: string | null;
    linkedinUrl: string | null;
  };
  summary: {
    totalEnrolled: number;
    completedCourses: number;
    certificatesEarned: number;
    totalLessonsCompleted: number;
    totalStudyHours: number;
    averageScore: number | null;
    academicStanding: string;
    transcriptIssuedAt: string;
  };
  courses: TranscriptCourseRecord[];
  certificates: TranscriptCertificateRecord[];
  competencies: string[];
}

export function slugifyPortfolioName(name: string, idSuffix?: string): string {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36);
  const cleanBase = base || 'learner';
  if (idSuffix) {
    return `${cleanBase}-${idSuffix.slice(0, 4).toLowerCase()}`;
  }
  return cleanBase;
}

function parseIlos(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
    }
  } catch {
    // Fallback if stored as newline/comma-separated text
    return raw
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

function parseNumericScore(scoreStr: string | null | undefined): number | null {
  if (!scoreStr) return null;
  const match = scoreStr.match(/\d+(\.\d+)?/);
  if (!match) return null;
  const val = Number(match[0]);
  return Number.isFinite(val) ? Math.min(100, Math.max(0, Math.round(val))) : null;
}

function computeGradeLabel(passed: boolean, score: number | null): string {
  if (!passed) return 'In Progress';
  if (score !== null && score >= 90) return 'Distinction';
  if (score !== null && score >= 80) return 'Merit / Pass';
  return 'Pass';
}

async function buildTranscriptFromUser(
  userId: string,
  includePrivate: boolean
): Promise<AcademicTranscriptData | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      enrolments: {
        orderBy: { startedAt: 'desc' },
        include: {
          course: {
            include: {
              modules: {
                include: {
                  lessons: {
                    select: { id: true, order: true, estMinutes: true },
                  },
                },
              },
            },
          },
          lessonProgress: {
            include: {
              lesson: {
                select: { id: true, order: true, estMinutes: true },
              },
            },
          },
          attempts: {
            orderBy: { submittedAt: 'desc' },
          },
          certificate: true,
        },
      },
      certificates: {
        orderBy: { issuedAt: 'desc' },
      },
    },
  });

  if (!user) return null;

  const courses: TranscriptCourseRecord[] = [];
  const competencySet = new Set<string>();
  const scoreValues: number[] = [];
  let totalLessonsCompleted = 0;
  let totalMinutesCompleted = 0;
  let completedCourses = 0;

  for (const enr of user.enrolments) {
    const course = enr.course;
    const isCarbon = (course?.slug || '').toLowerCase().includes('carbon');
    const dbLessons = course?.modules?.flatMap((m) => m.lessons || []) || [];
    const totalLessons = dbLessons.length > 0 ? dbLessons.length : isCarbon ? 25 : 22;

    const completedOrders = new Set<number>();
    let minutesForCourse = 0;

    for (const lp of enr.lessonProgress || []) {
      const order = lp.lesson?.order;
      if (typeof order === 'number' && !completedOrders.has(order)) {
        completedOrders.add(order);
        minutesForCourse += lp.lesson?.estMinutes || 15;
      }
    }

    const completedLessons = completedOrders.size;
    const progressPercent = Math.min(100, Math.round((completedLessons / Math.max(1, totalLessons)) * 100));

    const matchingCert =
      enr.certificate ||
      user.certificates.find((c) => c.courseTitle === course?.title) ||
      null;

    const attempts = enr.attempts || [];
    const attemptBest = attempts.length > 0 ? Math.max(...attempts.map((a) => a.mcqScore)) : null;
    const certScore = parseNumericScore(matchingCert?.score);
    const bestScore = attemptBest !== null ? attemptBest : certScore;

    const passed =
      Boolean(matchingCert) ||
      attempts.some((a) => a.passed === true || a.mcqScore >= 80);

    const status: 'certified' | 'completed' | 'in_progress' = matchingCert
      ? 'certified'
      : passed || enr.status === 'completed'
        ? 'completed'
        : 'in_progress';

    if (status === 'certified' || status === 'completed') {
      completedCourses += 1;
    }

    if (bestScore !== null && passed) {
      scoreValues.push(bestScore);
    }

    totalLessonsCompleted += completedLessons;
    totalMinutesCompleted += minutesForCourse;

    const ilos = parseIlos(course?.ilos);
    if (status === 'certified' || status === 'completed') {
      for (const ilo of ilos) {
        competencySet.add(ilo);
      }
    }

    courses.push({
      enrolmentId: enr.id,
      courseId: course?.id || enr.courseId,
      courseSlug: course?.slug || 'esg-basics-supply-chains',
      courseTitle: course?.title || 'ESG Course',
      courseSubtitle: course?.subtitle || null,
      duration: course?.duration || '4.5 to 6 hours',
      startedAt: enr.startedAt.toISOString(),
      completedAt: enr.completedAt
        ? enr.completedAt.toISOString()
        : matchingCert
          ? matchingCert.issuedAt.toISOString()
          : null,
      status,
      completedLessons,
      totalLessons,
      progressPercent,
      estimatedMinutesCompleted: minutesForCourse,
      attemptsCount: attempts.length,
      bestScore,
      passed,
      gradeLabel: computeGradeLabel(passed, bestScore),
      certificateSerial: matchingCert?.serial || null,
      certificateIssuedAt: matchingCert ? matchingCert.issuedAt.toISOString() : null,
      ilos,
    });
  }

  // Include standalone certificates (if any exist without an enrolment row)
  const certificates: TranscriptCertificateRecord[] = user.certificates
    .filter((c) => c.status !== 'Revoked')
    .map((c) => ({
      id: c.id,
      serial: c.serial,
      courseTitle: c.courseTitle,
      score: c.score,
      status: c.status,
      issuedAt: c.issuedAt.toISOString(),
      verificationSlug: c.verificationSlug,
    }));

  const averageScore =
    scoreValues.length > 0
      ? Math.round(scoreValues.reduce((acc, s) => acc + s, 0) / scoreValues.length)
      : null;

  let academicStanding = 'Active Learner';
  if (certificates.length > 0 && averageScore !== null && averageScore >= 90) {
    academicStanding = 'Honors Standing';
  } else if (certificates.length > 0 || completedCourses > 0) {
    academicStanding = 'Good Standing';
  }

  return {
    learner: {
      id: user.id,
      learnerCode: `HU-${user.id.slice(0, 8).toUpperCase()}`,
      name: user.name,
      ...(includePrivate ? { email: user.email } : {}),
      company: user.company,
      memberSince: user.createdAt.toISOString(),
      portfolioSlug: user.portfolioSlug,
      isPortfolioPublic: user.isPortfolioPublic,
      headline: user.headline,
      bio: user.bio,
      linkedinUrl: user.linkedinUrl,
    },
    summary: {
      totalEnrolled: courses.length,
      completedCourses,
      certificatesEarned: certificates.length,
      totalLessonsCompleted,
      totalStudyHours: Math.round((totalMinutesCompleted / 60) * 10) / 10,
      averageScore,
      academicStanding,
      transcriptIssuedAt: new Date().toISOString(),
    },
    courses,
    certificates,
    competencies: Array.from(competencySet),
  };
}

export async function getTranscriptForUser(params: {
  userId?: string | null;
  email?: string | null;
  includePrivate?: boolean;
}): Promise<AcademicTranscriptData | null> {
  const { userId, email, includePrivate = true } = params;
  if (!userId && !email) return null;

  const user = await prisma.user.findFirst({
    where: {
      OR: [
        ...(userId ? [{ id: userId }] : []),
        ...(email ? [{ email: email.toLowerCase().trim() }] : []),
      ],
    },
    select: { id: true },
  });

  if (!user) return null;
  return buildTranscriptFromUser(user.id, includePrivate);
}

export async function getPublicPortfolioBySlug(
  slug: string
): Promise<{ found: boolean; isPublic: boolean; data: AcademicTranscriptData | null }> {
  const cleanSlug = slug.trim().toLowerCase();
  if (!cleanSlug) return { found: false, isPublic: false, data: null };

  const user = await prisma.user.findFirst({
    where: {
      portfolioSlug: { equals: cleanSlug, mode: 'insensitive' },
    },
    select: { id: true, isPortfolioPublic: true },
  });

  if (!user) {
    return { found: false, isPublic: false, data: null };
  }

  if (!user.isPortfolioPublic) {
    return { found: true, isPublic: false, data: null };
  }

  const data = await buildTranscriptFromUser(user.id, false);
  return { found: true, isPublic: true, data };
}
