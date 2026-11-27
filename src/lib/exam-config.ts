import prisma from '@/lib/prisma';
import {
  AssessmentConfiguration,
  getAssessmentConfig,
} from '@/data/courses/assessment-config';

export interface LiveAssessmentConfiguration extends AssessmentConfiguration {
  tabSwitchLimit: number;
  courseTitle: string;
}

/**
 * Resolves live assessment settings for a course from PostgreSQL (`Course` + `Assessment`),
 * falling back to static defaults in `assessment-config.ts` when no DB override exists.
 */
export async function getLiveAssessmentConfig(
  courseSlug: string
): Promise<LiveAssessmentConfiguration> {
  const base = getAssessmentConfig(courseSlug);
  const cleanSlug = (courseSlug || '').toLowerCase().trim();

  try {
    let course = await prisma.course.findFirst({
      where: {
        slug: { equals: cleanSlug, mode: 'insensitive' },
      },
      include: {
        assessment: true,
      },
    });

    // Handle slug aliases (e.g. carbon-markets-irecs vs carbon-markets-irec-fundamentals)
    if (!course && cleanSlug.includes('carbon')) {
      course = await prisma.course.findFirst({
        where: {
          slug: { contains: 'carbon', mode: 'insensitive' },
        },
        include: {
          assessment: true,
        },
      });
    }

    if (course?.assessment) {
      const a = course.assessment;
      const totalQuestions = a.sampleQuestionCount > 0 ? a.sampleQuestionCount : base.totalQuestions;
      const passingPercentage = a.passMark > 0 ? a.passMark : base.passingPercentage;
      const timeLimitMinutes = a.examDurationMinutes > 0 ? a.examDurationMinutes : base.timeLimitMinutes;
      const maxAttempts = a.maxAttempts >= 0 ? a.maxAttempts : base.maxAttempts;
      const isUnlimitedRetakes = maxAttempts === 0;
      const tabSwitchLimit = a.tabSwitchLimit >= 0 ? a.tabSwitchLimit : 3;

      return {
        ...base,
        courseSlug: course.slug,
        courseTitle: course.title || base.courseTitle,
        totalQuestions,
        passingPercentage,
        passingMarks: Math.round((passingPercentage / 100) * totalQuestions),
        timeLimitMinutes,
        maxAttempts,
        isUnlimitedRetakes,
        tabSwitchLimit,
      };
    }

    if (course) {
      return {
        ...base,
        courseSlug: course.slug,
        courseTitle: course.title || base.courseTitle,
        tabSwitchLimit: 3,
      };
    }
  } catch (err) {
    console.warn('Could not load live assessment config from database, using defaults:', err);
  }

  return {
    ...base,
    tabSwitchLimit: 3,
  };
}
