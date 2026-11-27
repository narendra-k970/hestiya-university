import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import {
  GLOBAL_ESG_POOL,
  GLOBAL_CARBON_POOL,
  shuffleArray,
} from '@/data/courses/question-bank';
import {
  CARBON_COURSE_SLUG,
  ESG_COURSE_SLUG,
  getCourseTitleBySlug,
  getMergedQuestionPool,
  normalizeCourseSlug,
} from '@/lib/question-bank-db';

// ============================================================================
// ADMIN LIVE QUESTION BANK API - /api/admin/questions
// ----------------------------------------------------------------------------
// GET:   List merged question bank (built-in + DB overrides + custom questions)
// POST:  Add a new custom question to PostgreSQL
// PUT:   Edit an existing built-in or custom question
// PATCH: Enable or disable a question in the live exam pool
// ============================================================================

function escapeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const courseParam = searchParams.get('course') || 'all';
    const course: 'all' | 'esg' | 'carbon' =
      courseParam === 'esg' || courseParam === 'carbon' ? courseParam : 'all';
    const moduleIdParam = searchParams.get('moduleId');
    const statusFilter = searchParams.get('status') || 'all'; // 'all' | 'active' | 'disabled' | 'custom'
    const typeFilter = searchParams.get('type') || 'all'; // 'all' | 'exam' | 'quiz'
    const search = (searchParams.get('search') || '').trim().toLowerCase();
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.min(100, Math.max(10, parseInt(searchParams.get('limit') || '20', 10)));
    const testShuffleId = searchParams.get('testShuffleId');

    const fullPool = await getMergedQuestionPool(course, { includeDisabled: true });

    // Simulate option shuffle for a single question
    if (testShuffleId) {
      const qId = parseInt(testShuffleId, 10);
      const targetQ = fullPool.find((q) => q.id === qId);
      if (targetQ) {
        const rawOptions = [
          { originalKey: 'a' as const, text: targetQ.options.a },
          { originalKey: 'b' as const, text: targetQ.options.b },
          { originalKey: 'c' as const, text: targetQ.options.c },
          { originalKey: 'd' as const, text: targetQ.options.d },
        ];
        const shuffled = shuffleArray(rawOptions);
        const positionKeys = ['a', 'b', 'c', 'd'] as const;
        let newCorrectKey = 'a';
        const mapped = shuffled.map((opt, idx) => {
          const key = positionKeys[idx];
          if (opt.originalKey === targetQ.correctAnswer) {
            newCorrectKey = key;
          }
          return { key, text: opt.text, originalKey: opt.originalKey };
        });

        return NextResponse.json({
          success: true,
          questionId: qId,
          originalCorrectAnswer: targetQ.correctAnswer,
          simulatedOptions: mapped,
          simulatedCorrectKey: newCorrectKey,
        });
      }
    }

    // Pool-wide stats before filtering
    const esgCount = fullPool.filter((q) => q.courseSlug === ESG_COURSE_SLUG && !q.isDisabled).length;
    const carbonCount = fullPool.filter((q) => q.courseSlug === CARBON_COURSE_SLUG && !q.isDisabled).length;
    const disabledCount = fullPool.filter((q) => q.isDisabled).length;
    const customCount = fullPool.filter((q) => q.isCustom).length;
    const examCount = fullPool.filter((q) => q.questionType === 'exam').length;
    const quizCount = fullPool.filter((q) => q.questionType === 'quiz').length;

    // Apply filters
    let filtered = fullPool;

    if (typeFilter === 'exam' || typeFilter === 'quiz') {
      filtered = filtered.filter((q) => q.questionType === typeFilter);
    }

    if (statusFilter === 'active') {
      filtered = filtered.filter((q) => !q.isDisabled);
    } else if (statusFilter === 'disabled') {
      filtered = filtered.filter((q) => q.isDisabled);
    } else if (statusFilter === 'custom') {
      filtered = filtered.filter((q) => q.isCustom);
    }

    if (moduleIdParam && moduleIdParam !== 'all') {
      const targetMod = parseInt(moduleIdParam, 10);
      if (!isNaN(targetMod)) {
        filtered = filtered.filter((q) => q.moduleId === targetMod);
      }
    }

    if (search) {
      filtered = filtered.filter(
        (q) =>
          q.stem.toLowerCase().includes(search) ||
          q.topic.toLowerCase().includes(search) ||
          q.explanation.toLowerCase().includes(search) ||
          q.options.a.toLowerCase().includes(search) ||
          q.options.b.toLowerCase().includes(search) ||
          q.options.c.toLowerCase().includes(search) ||
          q.options.d.toLowerCase().includes(search) ||
          String(q.id).includes(search)
      );
    }

    const exportFormat = (searchParams.get('export') || '').toLowerCase();
    if (exportFormat === 'json') {
      const payload = JSON.stringify(
        {
          exportedAt: new Date().toISOString(),
          courseFilter: course,
          totalQuestions: filtered.length,
          questions: filtered.map((q) => ({
            courseSlug: q.courseSlug,
            moduleId: q.moduleId,
            topic: q.topic,
            stem: q.stem,
            options: q.options,
            correctAnswer: q.correctAnswer,
            explanation: q.explanation,
            isDisabled: q.isDisabled,
            isCustom: q.isCustom,
          })),
        },
        null,
        2
      );
      return new NextResponse(payload, {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Content-Disposition': `attachment; filename="hestiya-questions-${course}.json"`,
        },
      });
    }

    if (exportFormat === 'csv') {
      const headers = [
        'courseSlug',
        'moduleId',
        'topic',
        'stem',
        'optionA',
        'optionB',
        'optionC',
        'optionD',
        'correctAnswer',
        'explanation',
        'isDisabled',
        'isCustom',
      ];
      const rows = filtered.map((q) =>
        [
          q.courseSlug,
          q.moduleId,
          q.topic,
          q.stem,
          q.options.a,
          q.options.b,
          q.options.c,
          q.options.d,
          q.correctAnswer,
          q.explanation,
          q.isDisabled,
          q.isCustom,
        ]
          .map(escapeCsvCell)
          .join(',')
      );
      const csv = [headers.join(','), ...rows].join('\r\n');
      return new NextResponse(csv, {
        status: 200,
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="hestiya-questions-${course}.csv"`,
        },
      });
    }

    const totalMatching = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalMatching / limit));
    const startIndex = (page - 1) * limit;
    const paginatedQuestions = filtered.slice(startIndex, startIndex + limit);

    return NextResponse.json({
      success: true,
      questions: paginatedQuestions,
      pagination: {
        page,
        limit,
        totalQuestions: totalMatching,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
      stats: {
        totalPool: fullPool.filter((q) => !q.isDisabled).length,
        esgPoolCount: course === 'carbon' ? GLOBAL_ESG_POOL.length : esgCount,
        carbonPoolCount: course === 'esg' ? GLOBAL_CARBON_POOL.length : carbonCount,
        disabledCount,
        customCount,
        examCount,
        quizCount,
        samplePerExam: 100,
        unbiasedSamplingRatio: '20% (100 sampled per session)',
        randomizationAlgorithm: 'Fisher-Yates Dynamic Permutation',
      },
    });
  } catch (error: unknown) {
    console.error('Error fetching admin live question bank:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to retrieve questions pool',
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Bulk import path: { courseSlug?, questions: [...] }
    if (Array.isArray(body.questions)) {
      const defaultSlug = normalizeCourseSlug(body.courseSlug || ESG_COURSE_SLUG);
      const incoming = body.questions as Array<Record<string, unknown>>;

      if (incoming.length === 0) {
        return NextResponse.json(
          { success: false, error: 'No questions provided in import payload.' },
          { status: 400 }
        );
      }
      if (incoming.length > 500) {
        return NextResponse.json(
          { success: false, error: 'Bulk import is limited to 500 questions per batch.' },
          { status: 400 }
        );
      }

      const nextIdBySlug = new Map<string, number>();
      const validRows: Array<{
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
      const errors: string[] = [];

      for (let idx = 0; idx < incoming.length; idx++) {
        const item = incoming[idx] || {};
        const stem = String(item.stem || '').trim();
        const opts = (item.options as Record<string, unknown> | undefined) || {};
        const optionA = String(opts.a ?? item.optionA ?? '').trim();
        const optionB = String(opts.b ?? item.optionB ?? '').trim();
        const optionC = String(opts.c ?? item.optionC ?? '').trim();
        const optionD = String(opts.d ?? item.optionD ?? '').trim();
        const correctAnswer = String(item.correctAnswer || 'a').toLowerCase().trim();

        if (!stem || !optionA || !optionB || !optionC || !optionD) {
          errors.push(`Row ${idx + 1}: Missing stem or one of options A–D.`);
          continue;
        }
        if (!['a', 'b', 'c', 'd'].includes(correctAnswer)) {
          errors.push(`Row ${idx + 1}: correctAnswer "${correctAnswer}" must be a, b, c, or d.`);
          continue;
        }

        const rowSlug = normalizeCourseSlug(
          typeof item.courseSlug === 'string' && item.courseSlug.trim()
            ? item.courseSlug
            : defaultSlug
        );

        let nextId = nextIdBySlug.get(rowSlug);
        if (nextId === undefined) {
          const maxRow = await prisma.questionBankOverride.findFirst({
            where: { courseSlug: rowSlug },
            orderBy: { questionId: 'desc' },
            select: { questionId: true },
          });
          nextId = Math.max(100000, (maxRow?.questionId ?? 99999) + 1);
        }
        nextIdBySlug.set(rowSlug, nextId + 1);

        validRows.push({
          courseSlug: rowSlug,
          questionId: nextId,
          moduleId: Math.max(1, Math.min(25, Number(item.moduleId) || 1)),
          topic: String(item.topic || 'Imported Assessment Topic').trim(),
          stem,
          optionA,
          optionB,
          optionC,
          optionD,
          correctAnswer,
          explanation: String(item.explanation || '').trim(),
          isDisabled: false,
          isCustom: true,
        });
      }

      if (validRows.length === 0) {
        return NextResponse.json(
          {
            success: false,
            error: errors[0] || 'No valid questions found in import file.',
            errors: errors.slice(0, 10),
          },
          { status: 400 }
        );
      }

      await prisma.questionBankOverride.createMany({ data: validRows });

      return NextResponse.json(
        {
          success: true,
          importedCount: validRows.length,
          skippedCount: incoming.length - validRows.length,
          errors: errors.slice(0, 10),
        },
        { status: 201 }
      );
    }

    const {
      courseSlug = ESG_COURSE_SLUG,
      questionType = 'exam',
      moduleId = 1,
      topic = 'Custom Assessment Topic',
      stem,
      options,
      correctAnswer = 'a',
      explanation = '',
    } = body;

    if (!stem || !String(stem).trim()) {
      return NextResponse.json(
        { success: false, error: 'Question stem is required.' },
        { status: 400 }
      );
    }

    if (
      !options?.a?.trim() ||
      !options?.b?.trim() ||
      !options?.c?.trim() ||
      !options?.d?.trim()
    ) {
      return NextResponse.json(
        { success: false, error: 'All four options (A, B, C, D) are required.' },
        { status: 400 }
      );
    }

    const normalizedAnswer = String(correctAnswer).toLowerCase().trim();
    if (!['a', 'b', 'c', 'd'].includes(normalizedAnswer)) {
      return NextResponse.json(
        { success: false, error: 'correctAnswer must be a, b, c, or d.' },
        { status: 400 }
      );
    }

    const cleanSlug = normalizeCourseSlug(courseSlug);
    const normalizedType: 'exam' | 'quiz' = questionType === 'quiz' ? 'quiz' : 'exam';
    const minId = normalizedType === 'quiz' ? 200000 : 100000;
    const maxRow = await prisma.questionBankOverride.findFirst({
      where:
        normalizedType === 'quiz'
          ? { courseSlug: cleanSlug, questionId: { gte: 200000 } }
          : { courseSlug: cleanSlug, questionId: { gte: 100000, lt: 200000 } },
      orderBy: { questionId: 'desc' },
      select: { questionId: true },
    });

    const nextQuestionId = Math.max(minId, (maxRow?.questionId ?? minId - 1) + 1);

    const created = await prisma.questionBankOverride.create({
      data: {
        courseSlug: cleanSlug,
        questionId: nextQuestionId,
        moduleId: Math.max(1, Math.min(25, Number(moduleId) || 1)),
        topic: String(topic).trim() || 'Custom Assessment Topic',
        stem: String(stem).trim(),
        optionA: String(options.a).trim(),
        optionB: String(options.b).trim(),
        optionC: String(options.c).trim(),
        optionD: String(options.d).trim(),
        correctAnswer: normalizedAnswer,
        explanation: String(explanation || '').trim(),
        isDisabled: false,
        isCustom: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        question: {
          id: created.questionId,
          moduleId: created.moduleId,
          topic: created.topic,
          stem: created.stem,
          options: {
            a: created.optionA,
            b: created.optionB,
            c: created.optionC,
            d: created.optionD,
          },
          correctAnswer: created.correctAnswer as 'a' | 'b' | 'c' | 'd',
          explanation: created.explanation,
          courseSlug: created.courseSlug,
          courseTitle: getCourseTitleBySlug(created.courseSlug),
          questionType: normalizedType,
          isDisabled: created.isDisabled,
          isCustom: true,
          isEdited: false,
        },
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error('Error adding custom question:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to add question',
      },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const {
      courseSlug = ESG_COURSE_SLUG,
      questionId,
      moduleId = 1,
      topic = 'Assessment Topic',
      stem,
      options,
      correctAnswer = 'a',
      explanation = '',
      isDisabled = false,
    } = body;

    const numId = Number(questionId);
    if (!Number.isFinite(numId)) {
      return NextResponse.json(
        { success: false, error: 'Valid questionId is required.' },
        { status: 400 }
      );
    }

    if (!stem || !String(stem).trim()) {
      return NextResponse.json(
        { success: false, error: 'Question stem is required.' },
        { status: 400 }
      );
    }

    if (
      !options?.a?.trim() ||
      !options?.b?.trim() ||
      !options?.c?.trim() ||
      !options?.d?.trim()
    ) {
      return NextResponse.json(
        { success: false, error: 'All four options (A, B, C, D) are required.' },
        { status: 400 }
      );
    }

    const normalizedAnswer = String(correctAnswer).toLowerCase().trim();
    if (!['a', 'b', 'c', 'd'].includes(normalizedAnswer)) {
      return NextResponse.json(
        { success: false, error: 'correctAnswer must be a, b, c, or d.' },
        { status: 400 }
      );
    }

    const cleanSlug = normalizeCourseSlug(courseSlug);
    const existing = await prisma.questionBankOverride.findUnique({
      where: {
        courseSlug_questionId: {
          courseSlug: cleanSlug,
          questionId: numId,
        },
      },
    });

    const updated = await prisma.questionBankOverride.upsert({
      where: {
        courseSlug_questionId: {
          courseSlug: cleanSlug,
          questionId: numId,
        },
      },
      update: {
        moduleId: Math.max(1, Math.min(25, Number(moduleId) || 1)),
        topic: String(topic).trim() || 'Assessment Topic',
        stem: String(stem).trim(),
        optionA: String(options.a).trim(),
        optionB: String(options.b).trim(),
        optionC: String(options.c).trim(),
        optionD: String(options.d).trim(),
        correctAnswer: normalizedAnswer,
        explanation: String(explanation || '').trim(),
        isDisabled: Boolean(isDisabled),
      },
      create: {
        courseSlug: cleanSlug,
        questionId: numId,
        moduleId: Math.max(1, Math.min(25, Number(moduleId) || 1)),
        topic: String(topic).trim() || 'Assessment Topic',
        stem: String(stem).trim(),
        optionA: String(options.a).trim(),
        optionB: String(options.b).trim(),
        optionC: String(options.c).trim(),
        optionD: String(options.d).trim(),
        correctAnswer: normalizedAnswer,
        explanation: String(explanation || '').trim(),
        isDisabled: Boolean(isDisabled),
        isCustom: existing?.isCustom ?? numId >= 100000,
      },
    });

    return NextResponse.json({
      success: true,
      question: {
        id: updated.questionId,
        moduleId: updated.moduleId,
        topic: updated.topic,
        stem: updated.stem,
        options: {
          a: updated.optionA,
          b: updated.optionB,
          c: updated.optionC,
          d: updated.optionD,
        },
        correctAnswer: updated.correctAnswer as 'a' | 'b' | 'c' | 'd',
        explanation: updated.explanation,
        courseSlug: updated.courseSlug,
        courseTitle: getCourseTitleBySlug(updated.courseSlug),
        isDisabled: updated.isDisabled,
        isCustom: updated.isCustom,
        isEdited: !updated.isCustom,
      },
    });
  } catch (error: unknown) {
    console.error('Error updating question:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update question',
      },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { courseSlug = ESG_COURSE_SLUG, questionId, isDisabled } = body;

    const numId = Number(questionId);
    if (!Number.isFinite(numId) || typeof isDisabled !== 'boolean') {
      return NextResponse.json(
        { success: false, error: 'Valid questionId and boolean isDisabled are required.' },
        { status: 400 }
      );
    }

    const cleanSlug = normalizeCourseSlug(courseSlug);
    const existing = await prisma.questionBankOverride.findUnique({
      where: {
        courseSlug_questionId: {
          courseSlug: cleanSlug,
          questionId: numId,
        },
      },
    });

    if (existing) {
      await prisma.questionBankOverride.update({
        where: { id: existing.id },
        data: { isDisabled },
      });
    } else {
      const sourcePool = cleanSlug === CARBON_COURSE_SLUG ? GLOBAL_CARBON_POOL : GLOBAL_ESG_POOL;
      const builtIn = sourcePool.find((q) => q.id === numId);
      if (!builtIn) {
        return NextResponse.json(
          { success: false, error: `Question #${numId} not found in pool.` },
          { status: 404 }
        );
      }

      await prisma.questionBankOverride.create({
        data: {
          courseSlug: cleanSlug,
          questionId: builtIn.id,
          moduleId: builtIn.moduleId,
          topic: builtIn.topic,
          stem: builtIn.stem,
          optionA: builtIn.options.a,
          optionB: builtIn.options.b,
          optionC: builtIn.options.c,
          optionD: builtIn.options.d,
          correctAnswer: builtIn.correctAnswer,
          explanation: builtIn.explanation,
          isDisabled,
          isCustom: false,
        },
      });
    }

    return NextResponse.json({
      success: true,
      questionId: numId,
      courseSlug: cleanSlug,
      isDisabled,
    });
  } catch (error: unknown) {
    console.error('Error toggling question status:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to toggle question status',
      },
      { status: 500 }
    );
  }
}
