import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import prisma from '@/lib/prisma';
import { getLiveAssessmentConfig } from '@/lib/exam-config';
import { generateDiagnosticReport } from '@/data/courses/diagnostic-engine';
import { notifyLearner } from '@/lib/notifications';

// ============================================================================
// EXAM SUBMIT API - POST /api/exam/submit
// ----------------------------------------------------------------------------
// Grades student answers against the tamper-proof server answer key, calculates
// the exact percentage score (out of 100 questions), checks 80% passing cutoff,
// records the examination attempt in the database, and issues certificate on passing.
// ============================================================================

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { 
      examSessionToken, 
      answers = {}, 
      courseSlug = 'esg-basics-supply-chains',
      learnerName,
      learnerEmail,
      proctoringData 
    } = body;

    if (!examSessionToken) {
      return NextResponse.json(
        { success: false, error: 'Invalid or missing exam session token.' },
        { status: 400 }
      );
    }

    const jwtSecret = process.env.JWT_SECRET || 'hestiya_university_exam_secure_secret_key_2026';

    interface ExamSessionPayload {
      serverAnswerKey: Record<number, { correctKey: string; moduleId?: number; moduleTitle?: string }>;
      totalQuestions?: number;
      attemptNumber?: number;
    }

    // Verify session token
    let sessionPayload: ExamSessionPayload;
    try {
      sessionPayload = jwt.verify(examSessionToken, jwtSecret) as ExamSessionPayload;
    } catch {
      return NextResponse.json(
        { success: false, error: 'Exam session expired or tampered. Please restart the exam.' },
        { status: 401 }
      );
    }

    const { serverAnswerKey, totalQuestions = 100 } = sessionPayload;
    const config = await getLiveAssessmentConfig(courseSlug);

    // Grade answers
    let correctCount = 0;
    const questionIds = Object.keys(serverAnswerKey);

    questionIds.forEach((qIdStr) => {
      const qId = Number(qIdStr);
      const studentAnswer = answers[qId];
      const correctExpectedKey = serverAnswerKey[qId]?.correctKey;

      if (studentAnswer && correctExpectedKey && studentAnswer === correctExpectedKey) {
        correctCount += 1;
      }
    });

    const evaluatedTotal = questionIds.length || totalQuestions;
    const finalPercentage = Math.round((correctCount / evaluatedTotal) * 100);
    const passed = finalPercentage >= config.passingPercentage; // 80% threshold

    // Generate comprehensive module-wise diagnostic & weakness report
    const diagnosticReport = generateDiagnosticReport(courseSlug, serverAnswerKey, answers);

    let certificateRecord: {
      id: string;
      serial: string;
      score: string | null;
      issuedAt: Date;
      learnerName: string;
      courseTitle: string;
    } | null = null;
    let userId: string | null = null;
    let enrolmentId: string | null = null;
    let currentAttemptNumber = sessionPayload.attemptNumber || 1;
    let attemptsRemaining = config.isUnlimitedRetakes ? 'Unlimited' : Math.max(0, config.maxAttempts - currentAttemptNumber);

    // Database updates: Link student user, enrolment, and record official Attempt
    if (learnerEmail) {
      try {
        const user = await prisma.user.findUnique({
          where: { email: learnerEmail.toLowerCase().trim() },
          include: {
            enrolments: {
              where: {
                course: {
                  slug: courseSlug,
                },
              },
              include: {
                attempts: true,
                certificate: true,
              },
            },
          },
        });

        if (user) {
          userId = user.id;

          // Find or create course enrolment
          if (user.enrolments && user.enrolments.length > 0) {
            const enrolment = user.enrolments[0];
            enrolmentId = enrolment.id;

            // Record official attempt in database with proctoring audit metadata & diagnostic summary
            const attemptAuditData = {
              proctoring: proctoringData || null,
              diagnosticSummary: {
                strongestModule: diagnosticReport.summary.strongestModule,
                weakestModule: diagnosticReport.summary.weakestModule,
                masteredCount: diagnosticReport.summary.masteredModulesCount,
                moduleBreakdown: diagnosticReport.moduleBreakdown.map(m => ({
                  id: m.moduleId,
                  title: m.moduleTitle,
                  percentage: m.percentage,
                  masteryLevel: m.masteryLevel
                }))
              }
            };

            const proctoringAuditJson = JSON.stringify(attemptAuditData);
            const proctoringSwitches = Number(proctoringData?.tabSwitches || 0);
            const proctoringStatus = proctoringSwitches > 0 ? `FLAGGED_${proctoringSwitches}_SWITCHES` : 'VERIFIED_CLEAN';

            await prisma.attempt.create({
              data: {
                enrolmentId: enrolment.id,
                mcqScore: finalPercentage,
                passed,
                shortAnswerText: proctoringAuditJson,
                shortAnswerResult: proctoringStatus,
              },
            });

            // Re-count attempts from database
            const totalAttempts = await prisma.attempt.count({
              where: { enrolmentId: enrolment.id },
            });
            currentAttemptNumber = totalAttempts;
            attemptsRemaining = config.isUnlimitedRetakes 
              ? 'Unlimited' 
              : Math.max(0, config.maxAttempts - totalAttempts);

            // If passed, mark enrolment completed
            if (passed) {
              await prisma.enrolment.update({
                where: { id: enrolment.id },
                data: {
                  status: 'completed',
                  completedAt: new Date(),
                },
              });

              // Check if certificate already exists
              if (enrolment.certificate) {
                certificateRecord = enrolment.certificate;
              }
            }
          }
        }
      } catch (dbError) {
        console.warn('Could not record attempt in database:', dbError);
      }
    }

    // Auto-generate official certificate if passed and not yet created
    if (passed && !certificateRecord) {
      try {
        const randomCode = Math.random().toString(36).substring(2, 7).toUpperCase();
        const serial = `HEST-${new Date().getFullYear()}-${randomCode}`;
        const verificationSlug = serial.toLowerCase();

        const finalCourseTitle = config.courseTitle || (
          courseSlug.includes('carbon')
            ? 'Carbon Markets & I-RECs Fundamentals'
            : 'ESG Basics for Fashion & Manufacturing Supply Chains'
        );

        const finalName = (learnerName || 'Hestiya Certified Candidate').trim();

        certificateRecord = await prisma.certificate.create({
          data: {
            serial,
            verificationSlug,
            learnerName: finalName,
            courseTitle: finalCourseTitle,
            score: `${finalPercentage}%`,
            status: 'Valid',
            userId: userId || undefined,
            enrolmentId: enrolmentId || undefined,
          },
        });
      } catch (certError) {
        console.error('Error creating certificate record:', certError);
      }
    }

    // Send automated in-app notification & Resend email alert
    if (userId || learnerEmail) {
      const courseDisplay = config.courseTitle || courseSlug;
      if (passed) {
        await notifyLearner({
          userId,
          email: learnerEmail,
          learnerName: learnerName || 'Learner',
          type: certificateRecord ? 'CERTIFICATE_ISSUED' : 'EXAM_PASSED',
          title: certificateRecord
            ? 'Exam Passed & Certificate Issued'
            : `Exam Passed (${finalPercentage}%)`,
          message: certificateRecord
            ? `Congratulations! You passed ${courseDisplay} with ${finalPercentage}%. Your official certificate (${certificateRecord.serial}) has been issued.`
            : `Congratulations! You passed ${courseDisplay} with ${finalPercentage}% (pass mark: ${config.passingPercentage}%).`,
          link: certificateRecord ? `/verify/${certificateRecord.serial}` : '/dashboard/certificates',
          ctaLabel: certificateRecord ? 'View & Verify Certificate' : 'View Certificates',
        });
      } else {
        await notifyLearner({
          userId,
          email: learnerEmail,
          learnerName: learnerName || 'Learner',
          type: 'EXAM_FAILED',
          title: `Exam Result: ${finalPercentage}%`,
          message: `You scored ${finalPercentage}% in ${courseDisplay} (pass mark: ${config.passingPercentage}%). ${
            attemptsRemaining === 'Unlimited'
              ? 'You have unlimited retakes available.'
              : `You have ${attemptsRemaining} attempt(s) remaining.`
          }`,
          link: `/courses/${courseSlug}/exam`,
          ctaLabel: 'Review & Retake Exam',
        });
      }
    }

    return NextResponse.json({
      success: true,
      score: finalPercentage,
      correctCount,
      totalQuestions: evaluatedTotal,
      passingPercentage: config.passingPercentage, // 80%
      passingMarks: config.passingMarks,           // 80 marks
      passed,
      attemptNumber: currentAttemptNumber,
      maxAttempts: config.maxAttempts,
      attemptsRemaining,
      proctoringSummary: {
        tabSwitches: Number(proctoringData?.tabSwitches || 0),
        tabSwitchLimit: config.tabSwitchLimit,
        status: (Number(proctoringData?.tabSwitches || 0) > 0) ? 'FLAGGED' : 'VERIFIED_CLEAN',
        incidentsCount: Array.isArray(proctoringData?.incidents) ? proctoringData.incidents.length : 0,
      },
      diagnosticReport,
      certificate: certificateRecord ? {
        id: certificateRecord.id,
        serial: certificateRecord.serial,
        verificationUrl: `/verify/${certificateRecord.serial}`,
        score: certificateRecord.score,
        issuedAt: certificateRecord.issuedAt,
        learnerName: certificateRecord.learnerName,
        courseTitle: certificateRecord.courseTitle,
      } : null,
      message: passed
        ? `Congratulations! You passed the comprehensive examination with ${finalPercentage}%. Your official certificate has been issued.`
        : `You scored ${finalPercentage}%. The passing standard is ${config.passingPercentage}% (${Math.round((config.passingPercentage / 100) * evaluatedTotal)}/${evaluatedTotal} correct answers). Review the course modules and retake the examination.`
    });

  } catch (error: unknown) {
    console.error('Error submitting exam:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to submit and grade exam',
      },
      { status: 500 }
    );
  }
}
