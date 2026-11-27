// ============================================================================
// HESTIYA UNIVERSITY — EXAM EVALUATION & PASSING CRITERIA CONFIGURATION
// Standardized examination rules, question pool specs, and re-attempt policies.
// ============================================================================

export interface AssessmentConfiguration {
  courseSlug: string;
  courseTitle: string;
  totalQuestions: number;             // 100 MCQs per exam session
  questionPoolSize: number;           // 500 Questions in the dynamic pool
  passingPercentage: number;          // 80% passing cutoff
  passingMarks: number;               // 80 out of 100
  timeLimitMinutes: number;           // 120 Minutes (2 Hours)
  maxAttempts: number;                // Maximum 3 examination attempts allowed
  isUnlimitedRetakes: boolean;        // If false, bounded by maxAttempts
  cooldownMinutes: number;            // 0 for immediate retake
  negativeMarking: boolean;           // false: 0 marks deducted for wrong answers
  marksPerQuestion: number;           // 1 mark per question
  randomizeQuestions: boolean;        // true: Shuffles question sequence
  randomizeOptions: boolean;          // true: Shuffles A, B, C, D choices
  certificateTrigger: 'automatic_on_pass';
}

export const ASSESSMENT_CONFIGS: Record<string, AssessmentConfiguration> = {
  'esg-basics-supply-chains': {
    courseSlug: 'esg-basics-supply-chains',
    courseTitle: 'ESG Basics for Fashion & Manufacturing Supply Chains',
    totalQuestions: 100,
    questionPoolSize: 500,
    passingPercentage: 80,
    passingMarks: 80,
    timeLimitMinutes: 120,
    maxAttempts: 3,
    isUnlimitedRetakes: false,
    cooldownMinutes: 0,
    negativeMarking: false,
    marksPerQuestion: 1,
    randomizeQuestions: true,
    randomizeOptions: true,
    certificateTrigger: 'automatic_on_pass',
  },
  'carbon-markets-irecs': {
    courseSlug: 'carbon-markets-irecs',
    courseTitle: 'Carbon Markets & I-RECs Fundamentals',
    totalQuestions: 100,
    questionPoolSize: 500,
    passingPercentage: 80,
    passingMarks: 80,
    timeLimitMinutes: 120,
    maxAttempts: 3,
    isUnlimitedRetakes: false,
    cooldownMinutes: 0,
    negativeMarking: false,
    marksPerQuestion: 1,
    randomizeQuestions: true,
    randomizeOptions: true,
    certificateTrigger: 'automatic_on_pass',
  },
};

export const DEFAULT_ASSESSMENT_CONFIG: AssessmentConfiguration = {
  courseSlug: 'default',
  courseTitle: 'Professional Sustainability Assessment',
  totalQuestions: 100,
  questionPoolSize: 500,
  passingPercentage: 80,
  passingMarks: 80,
  timeLimitMinutes: 120,
  maxAttempts: 3,
  isUnlimitedRetakes: false,
  cooldownMinutes: 0,
  negativeMarking: false,
  marksPerQuestion: 1,
  randomizeQuestions: true,
  randomizeOptions: true,
  certificateTrigger: 'automatic_on_pass',
};

/**
 * Helper to fetch assessment rules by course slug
 */
export function getAssessmentConfig(slug?: string): AssessmentConfiguration {
  if (!slug) return DEFAULT_ASSESSMENT_CONFIG;
  if (slug.includes('carbon')) {
    return ASSESSMENT_CONFIGS['carbon-markets-irecs'];
  }
  return ASSESSMENT_CONFIGS['esg-basics-supply-chains'] || DEFAULT_ASSESSMENT_CONFIG;
}
