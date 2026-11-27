import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// ============================================================================
// ADMIN COURSES API - /api/admin/courses
// ----------------------------------------------------------------------------
// GET: Fetch all courses with module and enrolment counts
// POST: Create a new curriculum entry in DB
// ============================================================================

export async function GET() {
  try {
    const courses = await prisma.course.findMany({
      include: {
        _count: {
          select: {
            modules: true,
            enrolments: true,
          },
        },
        modules: {
          include: {
            _count: {
              select: { lessons: true },
            },
          },
        },
        assessment: {
          include: {
            _count: {
              select: { questions: true },
            },
          },
        },
      },
      orderBy: { title: 'asc' },
    });

    const defaultCourseSpecs: Record<string, { modules: number; lessons: number }> = {
      'esg-basics-supply-chains': { modules: 7, lessons: 22 },
      'carbon-markets-irec-fundamentals': { modules: 7, lessons: 25 },
    };

    let formatted = courses.map((c) => {
      const dbModuleCount = c._count.modules;
      let dbLessonCount = 0;
      if (c.modules) {
        dbLessonCount = c.modules.reduce((sum, m) => sum + (m._count?.lessons || 0), 0);
      }

      const fallbackSpec = defaultCourseSpecs[c.slug] || { modules: 7, lessons: 20 };
      const moduleCount = dbModuleCount > 0 ? dbModuleCount : fallbackSpec.modules;
      const lessonCount = dbLessonCount > 0 ? dbLessonCount : fallbackSpec.lessons;
      const questionsCount = c.assessment?._count?.questions || 20;

      return {
        id: c.id,
        title: c.title,
        slug: c.slug,
        duration: c.duration,
        price: c.price,
        modules: moduleCount,
        lessons: lessonCount,
        enrolled: c._count.enrolments || 0,
        status: c.status ? (c.status.charAt(0).toUpperCase() + c.status.slice(1).toLowerCase()) : 'Published',
        assessment: `${questionsCount} Questions (Assessment Track)`,
        passMark: c.assessment?.passMark ?? 80,
        examDurationMinutes: c.assessment?.examDurationMinutes ?? 120,
        maxAttempts: c.assessment?.maxAttempts ?? 3,
        tabSwitchLimit: c.assessment?.tabSwitchLimit ?? 3,
        sampleQuestionCount: c.assessment?.sampleQuestionCount ?? 100,
        updatedAt: 'Live',
      };
    });

    // If courses table empty in DB, provide standard defaults
    if (formatted.length === 0) {
      formatted = [
        {
          id: '1',
          title: 'ESG Basics for Fashion & Manufacturing Supply Chains',
          slug: 'esg-basics-supply-chains',
          duration: '4.5 to 6 hours',
          price: 4499,
          modules: 7,
          lessons: 22,
          enrolled: 0,
          status: 'Published',
          assessment: '20 Questions (19 MCQ + 1 Short Answer)',
          passMark: 80,
          examDurationMinutes: 120,
          maxAttempts: 3,
          tabSwitchLimit: 3,
          sampleQuestionCount: 100,
          updatedAt: 'Live',
        },
        {
          id: '2',
          title: 'Carbon Markets & I-RECs Fundamentals',
          slug: 'carbon-markets-irec-fundamentals',
          duration: '5 to 6.5 hours',
          price: 4499,
          modules: 7,
          lessons: 25,
          enrolled: 0,
          status: 'Published',
          assessment: '20 Questions (19 MCQ + 1 Short Answer)',
          passMark: 80,
          examDurationMinutes: 120,
          maxAttempts: 3,
          tabSwitchLimit: 3,
          sampleQuestionCount: 100,
          updatedAt: 'Live',
        },
      ];
    }

    return NextResponse.json({
      success: true,
      courses: formatted,
    });
  } catch (error: unknown) {
    console.error('Fetch courses error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch courses',
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, slug, duration, hook, description, audience, status } = body;

    if (!title || !slug) {
      return NextResponse.json(
        { success: false, error: 'Course title and slug are required' },
        { status: 400 }
      );
    }

    const cleanSlug = slug.toLowerCase().trim().replace(/[^a-z0-9-]+/g, '-');

    const course = await prisma.course.upsert({
      where: { slug: cleanSlug },
      update: {
        title: title.trim(),
        duration: duration || '4 to 6 hours',
        hook: hook || '',
        description: description || '',
        audience: audience || 'Corporate executives, students, practitioners',
        status: status ? status.toLowerCase() : 'published',
      },
      create: {
        title: title.trim(),
        slug: cleanSlug,
        duration: duration || '4 to 6 hours',
        hook: hook || '',
        description: description || '',
        audience: audience || 'Corporate executives, students, practitioners',
        ilos: JSON.stringify(['Understand fundamentals', 'Complete assessment', 'Earn certificate']),
        status: status ? status.toLowerCase() : 'published',
      },
    });

    return NextResponse.json({
      success: true,
      course,
    });
  } catch (error: unknown) {
    console.error('Create course error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create course',
      },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const {
      slug,
      title,
      duration,
      hook,
      description,
      price,
      status,
      passMark,
      examDurationMinutes,
      maxAttempts,
      tabSwitchLimit,
      sampleQuestionCount,
    } = body;

    if (!slug) {
      return NextResponse.json(
        { success: false, error: 'Course slug is required for updating configuration' },
        { status: 400 }
      );
    }

    const cleanSlug = slug.toLowerCase().trim();

    const parsedPassMark = passMark !== undefined ? Math.min(100, Math.max(1, Number(passMark))) : undefined;
    const parsedDuration = examDurationMinutes !== undefined ? Math.min(600, Math.max(5, Number(examDurationMinutes))) : undefined;
    const parsedMaxAttempts = maxAttempts !== undefined ? Math.max(0, Number(maxAttempts)) : undefined;
    const parsedTabSwitchLimit = tabSwitchLimit !== undefined ? Math.max(0, Number(tabSwitchLimit)) : undefined;
    const parsedSampleCount = sampleQuestionCount !== undefined ? Math.min(500, Math.max(5, Number(sampleQuestionCount))) : undefined;

    // Check if course exists in DB
    const existing = await prisma.course.findUnique({
      where: { slug: cleanSlug },
      include: { assessment: true }
    });

    if (existing) {
      const updatedCourse = await prisma.course.update({
        where: { slug: cleanSlug },
        data: {
          title: title ? title.trim() : undefined,
          duration: duration || undefined,
          hook: hook !== undefined ? hook : undefined,
          description: description !== undefined ? description : undefined,
          price: price !== undefined ? Number(price) : undefined,
          status: status ? status.toLowerCase() : undefined,
        },
      });

      const updatedAssessment = await prisma.assessment.upsert({
        where: { courseId: existing.id },
        update: {
          ...(parsedPassMark !== undefined ? { passMark: parsedPassMark } : {}),
          ...(parsedDuration !== undefined ? { examDurationMinutes: parsedDuration } : {}),
          ...(parsedMaxAttempts !== undefined ? { maxAttempts: parsedMaxAttempts } : {}),
          ...(parsedTabSwitchLimit !== undefined ? { tabSwitchLimit: parsedTabSwitchLimit } : {}),
          ...(parsedSampleCount !== undefined ? { sampleQuestionCount: parsedSampleCount } : {}),
        },
        create: {
          courseId: existing.id,
          passMark: parsedPassMark ?? 80,
          examDurationMinutes: parsedDuration ?? 120,
          maxAttempts: parsedMaxAttempts ?? 3,
          tabSwitchLimit: parsedTabSwitchLimit ?? 3,
          sampleQuestionCount: parsedSampleCount ?? 100,
        },
      });

      return NextResponse.json({
        success: true,
        course: updatedCourse,
        assessment: updatedAssessment,
        message: 'Course and live exam settings saved successfully to database.',
      });
    }

    return NextResponse.json({
      success: false,
      error: `Course "${cleanSlug}" was not found in the database.`,
    }, { status: 404 });

  } catch (error: unknown) {
    console.error('Update course configuration error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update course configuration',
      },
      { status: 500 }
    );
  }
}
