// ============================================================================
// HESTIYA UNIVERSITY — POST-EXAM WEAKNESS & MODULE-WISE DIAGNOSTIC ENGINE
// Computes topic-wise mastery levels, identifies candidate weakness areas,
// provides prescriptive lesson revision links, and compiles 100-question audit.
// ============================================================================

import { BankQuestion, GLOBAL_ESG_POOL, GLOBAL_CARBON_POOL } from './question-bank';
import { ESG_COURSE_DATA } from './esg-basics';
import { CARBON_COURSE_DATA } from './carbon-markets';

export interface ModuleDiagnostic {
  moduleId: number;
  moduleOrder: number;
  moduleTitle: string;
  moduleSummary: string;
  totalQuestions: number;
  correctQuestions: number;
  percentage: number;
  masteryLevel: 'Mastered' | 'Proficient' | 'Needs Review';
  recommendation: string;
  recommendedLessons: Array<{
    id: number;
    title: string;
    ref: string;
    url: string;
  }>;
}

export interface WeaknessFocusArea {
  moduleId: number;
  moduleTitle: string;
  percentage: number;
  correctQuestions: number;
  totalQuestions: number;
  priority: 'High' | 'Medium';
  suggestedAction: string;
  recommendedLessons: Array<{
    id: number;
    title: string;
    ref: string;
    url: string;
  }>;
}

export interface QuestionAuditItem {
  id: number;
  serialNumber: number;
  stem: string;
  topic: string;
  moduleId: number;
  moduleTitle: string;
  studentAnswer: string | null;
  studentAnswerText: string;
  correctAnswer: string;
  correctAnswerText: string;
  isCorrect: boolean;
  explanation: string;
}

export interface DiagnosticReport {
  summary: {
    overallScore: number;
    passed: boolean;
    evaluatedTotal: number;
    correctCount: number;
    incorrectCount: number;
    strongestModule: { id: number; title: string; percentage: number };
    weakestModule: { id: number; title: string; percentage: number };
    masteredModulesCount: number;
    proficientModulesCount: number;
    needsReviewModulesCount: number;
  };
  moduleBreakdown: ModuleDiagnostic[];
  weaknesses: WeaknessFocusArea[];
  questionReview: QuestionAuditItem[];
}

// Module prescriptive guidance repository
const ESG_MODULE_GUIDES: Record<number, { recommendation: string; defaultLessonIds: number[] }> = {
  1: {
    recommendation: 'Review foundational ESG risk-management lenses, supplier tier boundaries, and why unmapped indirect suppliers represent primary vulnerability.',
    defaultLessonIds: [1, 2, 3]
  },
  2: {
    recommendation: 'Strengthen Scope 1 (direct), Scope 2 (purchased grid electricity), and Scope 3 (value chain & purchased goods) accounting principles.',
    defaultLessonIds: [4, 5, 6]
  },
  3: {
    recommendation: 'Re-examine the distinction between carbon offsets (tCO2e avoided/removed) and I-RECs (renewable generation attributes) in corporate decarbonisation.',
    defaultLessonIds: [7, 8, 9]
  },
  4: {
    recommendation: 'Revisit core ILO labour standards, forensic supplier social auditing, wage transparency, and anti-subcontracting controls.',
    defaultLessonIds: [10, 11, 12]
  },
  5: {
    recommendation: 'Master the Three Lines Model, structural accountability assignment, board governance, and internal verification controls.',
    defaultLessonIds: [13, 14, 15]
  },
  6: {
    recommendation: 'Analyze fast fashion speed-to-market impacts, returns logistics emissions, and regional supply chain dynamics in production hubs.',
    defaultLessonIds: [16, 17, 18]
  },
  7: {
    recommendation: 'Review independent assurance mechanisms, mandatory global disclosures (CSRD, CSDDD, SEC), and anti-greenwashing claim defense.',
    defaultLessonIds: [19, 20, 21, 22]
  }
};

const CARBON_MODULE_GUIDES: Record<number, { recommendation: string; defaultLessonIds: number[] }> = {
  1: {
    recommendation: 'Review climate commodities taxonomy, net-zero mitigation hierarchies, and the precise definitions of carbon offsets vs renewable electricity attributes.',
    defaultLessonIds: [1, 2, 3]
  },
  2: {
    recommendation: 'Revisit the 4-stage project cycle (Design, Validation, Verification, Issuance) and the essential role of independent VVBs.',
    defaultLessonIds: [4, 5, 6, 7]
  },
  3: {
    recommendation: 'Study pricing determinants: vintage, project methodology, permanence, SDG co-benefits, and additionality benchmarks.',
    defaultLessonIds: [8, 9, 10, 11]
  },
  4: {
    recommendation: 'Master the registry retirement lifecycle (Verra, Gold Standard, Evident) to prevent double-counting and support legitimate public claims.',
    defaultLessonIds: [12, 13, 14, 15]
  },
  5: {
    recommendation: 'Deep-dive into Article 6 (6.2 and 6.4) of the Paris Agreement, corresponding adjustments, and international compliance transfers.',
    defaultLessonIds: [16, 17, 18, 19]
  },
  6: {
    recommendation: 'Reinforce knowledge on registry tracking serials, double-claiming avoidance, and regulatory enforcement against deceptive climate claims.',
    defaultLessonIds: [20, 21, 22]
  },
  7: {
    recommendation: 'Synthesize capstone procurement strategy, corporate claims boundaries, and defensible residual emissions offsetting.',
    defaultLessonIds: [23, 24, 25]
  }
};

/**
 * Resolves which master module a question belongs to
 */
export function resolveQuestionModule(
  q: BankQuestion,
  courseSlug: string
): {
  moduleId: number;
  moduleOrder: number;
  moduleTitle: string;
  moduleSummary: string;
  recommendation: string;
  lessons: Array<{ id: number; title: string; ref: string; url: string }>;
} {
  const isCarbon = courseSlug.includes('carbon');
  const courseData = isCarbon ? CARBON_COURSE_DATA : ESG_COURSE_DATA;
  const guideMap = isCarbon ? CARBON_MODULE_GUIDES : ESG_MODULE_GUIDES;

  // 1. Try finding by direct module id (1..7)
  let found = courseData.modules.find(m => m.id === q.moduleId);

  // 2. If not found, try finding by lesson id matching q.moduleId
  if (!found) {
    found = courseData.modules.find(m => m.lessons.some(l => l.id === q.moduleId));
  }

  // 3. Fallback: derive module from modulo
  if (!found) {
    const fallbackId = ((Math.abs(q.moduleId || 1) - 1) % courseData.modules.length) + 1;
    found = courseData.modules.find(m => m.id === fallbackId) || courseData.modules[0];
  }

  const guide = guideMap[found.id] || {
    recommendation: 'Review course lessons and syllabus materials for this module.',
    defaultLessonIds: found.lessons.slice(0, 3).map(l => l.id)
  };

  const lessons = found.lessons.map(l => ({
    id: l.id,
    title: l.title,
    ref: l.ref,
    url: `/courses/${courseSlug}/lesson/${l.id}`
  }));

  return {
    moduleId: found.id,
    moduleOrder: found.order,
    moduleTitle: found.title,
    moduleSummary: found.summary,
    recommendation: guide.recommendation,
    lessons
  };
}

/**
 * Generates a comprehensive Post-Exam Diagnostic & Weakness Analysis Report
 */
export function generateDiagnosticReport(
  courseSlug: string,
  serverAnswerKey: Record<number, { correctKey: string; optionsMap?: Record<string, string> }>,
  answers: Record<number, string>
): DiagnosticReport {
  const isCarbon = courseSlug.includes('carbon');
  const pool = isCarbon ? GLOBAL_CARBON_POOL : GLOBAL_ESG_POOL;
  const courseData = isCarbon ? CARBON_COURSE_DATA : ESG_COURSE_DATA;

  // Build quick question lookup map
  const questionMap = new Map<number, BankQuestion>();
  pool.forEach(q => questionMap.set(q.id, q));

  // Initialize module stats accumulator
  interface ModuleAccumulator {
    moduleId: number;
    moduleOrder: number;
    moduleTitle: string;
    moduleSummary: string;
    total: number;
    correct: number;
    recommendation: string;
    lessons: Array<{ id: number; title: string; ref: string; url: string }>;
  }

  const moduleStatsMap = new Map<number, ModuleAccumulator>();

  // Prepopulate all course modules so all 7 appear in report even if sampling had slight variance
  courseData.modules.forEach(m => {
    const guideMap = isCarbon ? CARBON_MODULE_GUIDES : ESG_MODULE_GUIDES;
    const guide = guideMap[m.id] || {
      recommendation: 'Review syllabus lessons for this domain.',
      defaultLessonIds: []
    };

    moduleStatsMap.set(m.id, {
      moduleId: m.id,
      moduleOrder: m.order,
      moduleTitle: m.title,
      moduleSummary: m.summary,
      total: 0,
      correct: 0,
      recommendation: guide.recommendation,
      lessons: m.lessons.map(l => ({
        id: l.id,
        title: l.title,
        ref: l.ref,
        url: `/courses/${courseSlug}/lesson/${l.id}`
      }))
    });
  });

  const questionIds = Object.keys(serverAnswerKey).map(Number);
  const questionReview: QuestionAuditItem[] = [];

  let totalEvaluated = 0;
  let totalCorrect = 0;

  questionIds.forEach((qId, index) => {
    const keyData = serverAnswerKey[qId];
    if (!keyData) return;

    totalEvaluated++;
    const correctExpectedKey = keyData.correctKey;
    const studentAnswer = answers[qId] ? answers[qId].toLowerCase() : null;
    const isCorrect = studentAnswer !== null && studentAnswer === correctExpectedKey.toLowerCase();

    if (isCorrect) {
      totalCorrect++;
    }

    const q = questionMap.get(qId);
    let moduleInfo: ReturnType<typeof resolveQuestionModule>;

    if (q) {
      moduleInfo = resolveQuestionModule(q, courseSlug);
    } else {
      // Fallback if dynamic question not in map
      const modId = (index % courseData.modules.length) + 1;
      const mod = courseData.modules.find(m => m.id === modId) || courseData.modules[0];
      moduleInfo = {
        moduleId: mod.id,
        moduleOrder: mod.order,
        moduleTitle: mod.title,
        moduleSummary: mod.summary,
        recommendation: 'Review course curriculum lessons.',
        lessons: mod.lessons.map(l => ({ id: l.id, title: l.title, ref: l.ref, url: `/courses/${courseSlug}/lesson/${l.id}` }))
      };
    }

    // Accumulate in module stats
    const modAcc = moduleStatsMap.get(moduleInfo.moduleId);
    if (modAcc) {
      modAcc.total += 1;
      if (isCorrect) {
        modAcc.correct += 1;
      }
    }

    // Resolve human-readable option texts
    let studentAnswerText = 'Unanswered / Skipped';
    let correctAnswerText = `Option ${correctExpectedKey.toUpperCase()}`;

    if (keyData.optionsMap) {
      if (studentAnswer && keyData.optionsMap[studentAnswer]) {
        studentAnswerText = keyData.optionsMap[studentAnswer];
      }
      if (keyData.optionsMap[correctExpectedKey]) {
        correctAnswerText = keyData.optionsMap[correctExpectedKey];
      }
    } else if (q && q.options) {
      const qOpt = q.options as Record<string, string>;
      if (studentAnswer && qOpt[studentAnswer]) {
        studentAnswerText = qOpt[studentAnswer];
      }
      if (qOpt[correctExpectedKey]) {
        correctAnswerText = qOpt[correctExpectedKey];
      }
    }

    questionReview.push({
      id: qId,
      serialNumber: index + 1,
      stem: q?.stem || `Curriculum Examination Question #${index + 1}`,
      topic: q?.topic || moduleInfo.moduleTitle,
      moduleId: moduleInfo.moduleId,
      moduleTitle: moduleInfo.moduleTitle,
      studentAnswer,
      studentAnswerText,
      correctAnswer: correctExpectedKey,
      correctAnswerText,
      isCorrect,
      explanation: q?.explanation || 'Reflects standard Hestiya accredited ESG curriculum competencies and audit protocols.'
    });
  });

  // Compile module breakdown
  const moduleBreakdown: ModuleDiagnostic[] = Array.from(moduleStatsMap.values())
    .map(mod => {
      const pct = mod.total > 0 ? Math.round((mod.correct / mod.total) * 100) : 100;
      let masteryLevel: 'Mastered' | 'Proficient' | 'Needs Review' = 'Needs Review';
      if (pct >= 80) {
        masteryLevel = 'Mastered';
      } else if (pct >= 60) {
        masteryLevel = 'Proficient';
      }

      return {
        moduleId: mod.moduleId,
        moduleOrder: mod.moduleOrder,
        moduleTitle: mod.moduleTitle,
        moduleSummary: mod.moduleSummary,
        totalQuestions: mod.total,
        correctQuestions: mod.correct,
        percentage: pct,
        masteryLevel,
        recommendation: mod.recommendation,
        recommendedLessons: mod.lessons
      };
    })
    .sort((a, b) => a.moduleOrder - b.moduleOrder);

  // Identify top weakness focus areas (modules where percentage < 80%, sorted lowest first)
  const sortedByWeakness = [...moduleBreakdown].sort((a, b) => a.percentage - b.percentage);
  
  // Pick modules with score < 80% or bottom 2 modules
  const weaknessCandidates = sortedByWeakness.filter(m => m.percentage < 80);
  const targetWeaknesses = (weaknessCandidates.length > 0 ? weaknessCandidates : sortedByWeakness.slice(0, 2));

  const weaknesses: WeaknessFocusArea[] = targetWeaknesses.map(m => ({
    moduleId: m.moduleId,
    moduleTitle: m.moduleTitle,
    percentage: m.percentage,
    correctQuestions: m.correctQuestions,
    totalQuestions: m.totalQuestions,
    priority: m.percentage < 60 ? 'High' : 'Medium',
    suggestedAction: m.percentage < 60
      ? `High-priority gap (${m.percentage}%): Review all ${m.recommendedLessons.length} lessons in this module before re-attempting.`
      : `Moderate gap (${m.percentage}%): Quick refresher recommended on core terminology and scenario applications.`,
    recommendedLessons: m.recommendedLessons
  }));

  // Summary Metrics
  const overallPercentage = totalEvaluated > 0 ? Math.round((totalCorrect / totalEvaluated) * 100) : 0;
  const passed = overallPercentage >= 80;

  const strongest = [...moduleBreakdown].sort((a, b) => b.percentage - a.percentage)[0] || {
    moduleId: 1,
    moduleTitle: 'Foundations',
    percentage: overallPercentage
  };

  const weakest = [...moduleBreakdown].sort((a, b) => a.percentage - b.percentage)[0] || {
    moduleId: 1,
    moduleTitle: 'Foundations',
    percentage: overallPercentage
  };

  const masteredCount = moduleBreakdown.filter(m => m.masteryLevel === 'Mastered').length;
  const proficientCount = moduleBreakdown.filter(m => m.masteryLevel === 'Proficient').length;
  const needsReviewCount = moduleBreakdown.filter(m => m.masteryLevel === 'Needs Review').length;

  return {
    summary: {
      overallScore: overallPercentage,
      passed,
      evaluatedTotal: totalEvaluated,
      correctCount: totalCorrect,
      incorrectCount: totalEvaluated - totalCorrect,
      strongestModule: {
        id: strongest.moduleId,
        title: strongest.moduleTitle,
        percentage: strongest.percentage
      },
      weakestModule: {
        id: weakest.moduleId,
        title: weakest.moduleTitle,
        percentage: weakest.percentage
      },
      masteredModulesCount: masteredCount,
      proficientModulesCount: proficientCount,
      needsReviewModulesCount: needsReviewCount
    },
    moduleBreakdown,
    weaknesses,
    questionReview
  };
}
