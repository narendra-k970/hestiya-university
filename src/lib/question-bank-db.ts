import prisma from '@/lib/prisma';
import {
  BankQuestion,
  GLOBAL_CARBON_POOL,
  GLOBAL_ESG_POOL,
} from '@/data/courses/question-bank';

export interface AdminBankQuestion extends BankQuestion {
  courseSlug: string;
  courseTitle: string;
  questionType: 'exam' | 'quiz';
  isDisabled: boolean;
  isCustom: boolean;
  isEdited: boolean;
}

export function resolveQuestionType(questionId: number): 'exam' | 'quiz' {
  if (questionId >= 200000) return 'quiz';
  if ((questionId >= 1000 && questionId < 2000) || (questionId >= 3000 && questionId < 4000)) {
    return 'quiz';
  }
  return 'exam';
}

export const ESG_COURSE_SLUG = 'esg-basics-supply-chains';
export const CARBON_COURSE_SLUG = 'carbon-markets-irec-fundamentals';

export function normalizeCourseSlug(slug: string): string {
  const s = (slug || '').toLowerCase().trim();
  if (s.includes('carbon')) return CARBON_COURSE_SLUG;
  return ESG_COURSE_SLUG;
}

export function getCourseTitleBySlug(slug: string): string {
  return normalizeCourseSlug(slug) === CARBON_COURSE_SLUG
    ? 'Carbon Markets & I-RECs Fundamentals'
    : 'ESG Basics for Fashion & Manufacturing';
}

function toCorrectKey(val: string): 'a' | 'b' | 'c' | 'd' {
  const lower = (val || 'a').toLowerCase().trim();
  if (lower === 'b' || lower === 'c' || lower === 'd') return lower;
  return 'a';
}

/**
 * Merges the static 500-question pools with persisted PostgreSQL overrides
 * (custom added questions, edited questions, and disabled flags).
 */
export async function getMergedQuestionPool(
  courseFilter: 'all' | 'esg' | 'carbon' = 'all',
  options: { includeDisabled?: boolean } = {}
): Promise<AdminBankQuestion[]> {
  const { includeDisabled = true } = options;

  const targetSlugs: string[] = [];
  if (courseFilter === 'all' || courseFilter === 'esg') targetSlugs.push(ESG_COURSE_SLUG);
  if (courseFilter === 'all' || courseFilter === 'carbon') targetSlugs.push(CARBON_COURSE_SLUG);

  let overrides: Array<{
    courseSlug: string;
    questionId: number;
    moduleId: number;
    topic: string;
    stem: string;
    optionA: string;
    optionB: string;
    optionC: string;
    optionD: string;
    correctAnswer: string;
    explanation: string;
    isDisabled: boolean;
    isCustom: boolean;
  }> = [];

  try {
    overrides = await prisma.questionBankOverride.findMany({
      where: {
        courseSlug: { in: targetSlugs },
      },
      orderBy: { createdAt: 'desc' },
    });
  } catch (err) {
    console.warn('Could not fetch QuestionBankOverride rows:', err);
  }

  const overrideMap = new Map<string, (typeof overrides)[number]>();
  const customQuestions: AdminBankQuestion[] = [];

  for (const ov of overrides) {
    if (ov.isCustom) {
      if (includeDisabled || !ov.isDisabled) {
        customQuestions.push({
          id: ov.questionId,
          moduleId: ov.moduleId,
          topic: ov.topic,
          stem: ov.stem,
          options: {
            a: ov.optionA,
            b: ov.optionB,
            c: ov.optionC,
            d: ov.optionD,
          },
          correctAnswer: toCorrectKey(ov.correctAnswer),
          explanation: ov.explanation,
          courseSlug: ov.courseSlug,
          courseTitle: getCourseTitleBySlug(ov.courseSlug),
          questionType: resolveQuestionType(ov.questionId),
          isDisabled: ov.isDisabled,
          isCustom: true,
          isEdited: false,
        });
      }
    } else {
      overrideMap.set(`${ov.courseSlug}:${ov.questionId}`, ov);
    }
  }

  const baseQuestions: AdminBankQuestion[] = [];

  const appendPool = (pool: BankQuestion[], slug: string) => {
    const title = getCourseTitleBySlug(slug);
    for (const q of pool) {
      const ov = overrideMap.get(`${slug}:${q.id}`);
      const isDisabled = ov ? ov.isDisabled : false;
      if (!includeDisabled && isDisabled) continue;

      if (ov) {
        baseQuestions.push({
          id: q.id,
          moduleId: ov.moduleId,
          topic: ov.topic,
          stem: ov.stem,
          options: {
            a: ov.optionA,
            b: ov.optionB,
            c: ov.optionC,
            d: ov.optionD,
          },
          correctAnswer: toCorrectKey(ov.correctAnswer),
          explanation: ov.explanation,
          courseSlug: slug,
          courseTitle: title,
          questionType: resolveQuestionType(q.id),
          isDisabled,
          isCustom: false,
          isEdited: true,
        });
      } else {
        baseQuestions.push({
          ...q,
          courseSlug: slug,
          courseTitle: title,
          questionType: resolveQuestionType(q.id),
          isDisabled: false,
          isCustom: false,
          isEdited: false,
        });
      }
    }
  };

  if (courseFilter === 'all' || courseFilter === 'esg') {
    appendPool(GLOBAL_ESG_POOL, ESG_COURSE_SLUG);
  }
  if (courseFilter === 'all' || courseFilter === 'carbon') {
    appendPool(GLOBAL_CARBON_POOL, CARBON_COURSE_SLUG);
  }

  // Place newly added custom questions at the top so admins see them immediately
  return [...customQuestions, ...baseQuestions];
}

/**
 * Returns only active (non-disabled) questions for live exam generation.
 */
export async function getActiveExamPool(courseSlug: string): Promise<BankQuestion[]> {
  const filter = normalizeCourseSlug(courseSlug) === CARBON_COURSE_SLUG ? 'carbon' : 'esg';
  return getMergedQuestionPool(filter, { includeDisabled: false });
}
