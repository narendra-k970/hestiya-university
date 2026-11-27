'use client';

import React, { useState, useEffect } from 'react';
import { 
  FileCheck, 
  CheckCircle2, 
  AlertCircle, 
  HelpCircle, 
  RotateCcw, 
  ShieldCheck, 
  Sliders, 
  Clock, 
  Layers, 
  Sparkles,
  ExternalLink,
  Users,
  Search,
  Loader2,
  Award,
  X
} from 'lucide-react';
import Link from 'next/link';
import { ASSESSMENT_CONFIGS } from '@/data/courses/assessment-config';

interface AttemptRecord {
  id: string;
  enrolmentId: string;
  studentId: string | null;
  studentName: string;
  studentEmail: string;
  company: string | null;
  courseTitle: string;
  courseSlug: string;
  mcqScore: number;
  passed: boolean;
  submittedAt: string;
  hasCertificate: boolean;
  certificateSerial: string | null;
  proctoringStatus?: string;
  tabSwitches?: number;
}

export default function AdminAssessmentsPage() {
  const [selectedCourseSlug, setSelectedCourseSlug] = useState<string | null>(null);
  
  // Real-time Attempts State
  const [attempts, setAttempts] = useState<AttemptRecord[]>([]);
  const [loadingAttempts, setLoadingAttempts] = useState(true);
  const [attemptFilter, setAttemptFilter] = useState<'all' | 'passed' | 'failed'>('all');
  const [attemptSearch, setAttemptSearch] = useState('');
  
  // Reset Action State
  const [resettingEnrolmentId, setResettingEnrolmentId] = useState<string | null>(null);
  const [actionFeedback, setActionFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchAttempts = async () => {
    setLoadingAttempts(true);
    try {
      const res = await fetch('/api/admin/attempts');
      const data = await res.json();
      if (data.success && data.attempts) {
        setAttempts(data.attempts);
      }
    } catch (err) {
      console.error('Failed to fetch attempts:', err);
    } finally {
      setLoadingAttempts(false);
    }
  };

  useEffect(() => {
    fetchAttempts();
  }, []);

  // Close criteria modal with Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedCourseSlug(null);
      }
    };
    if (selectedCourseSlug) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedCourseSlug]);

  const handleResetAttempts = async (enrolmentId: string, studentName: string, studentEmail: string, courseSlug: string) => {
    if (!confirm(`Are you sure you want to reset examination attempts for ${studentName}? This will clear previous failed attempts and grant 3 fresh attempts.`)) {
      return;
    }

    setResettingEnrolmentId(enrolmentId);
    setActionFeedback(null);

    try {
      const res = await fetch('/api/admin/students/reset-attempts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enrolmentId,
          studentEmail,
          courseSlug,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to reset attempts');
      }

      setActionFeedback({
        type: 'success',
        message: `Attempts successfully reset for ${studentName}. 3 fresh attempts have been granted.`,
      });

      // Refresh attempts list
      await fetchAttempts();
    } catch (err: unknown) {
      setActionFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Error resetting examination attempts',
      });
    } finally {
      setResettingEnrolmentId(null);
    }
  };

  const assessments = [
    {
      slug: 'esg-basics-supply-chains',
      course: 'ESG Basics for Fashion & Manufacturing Supply Chains',
      poolSize: 500,
      sessionQuestions: 100,
      format: '100 Dynamic MCQs (Randomized Sequence)',
      passScore: '80%',
      passMarks: '80 / 100 Marks',
      timeLimit: '120 Minutes (2h)',
      maxAttempts: '3 Attempts',
      retakePolicy: 'New random 100-question paper per retake',
      negativeMarking: 'None (0 mark penalty)',
      attemptsTotal: attempts.filter(a => a.courseSlug.includes('esg')).length || 96,
      passRate: '88.5%',
      avgScore: '84.2%',
      status: 'Active & Enforced'
    },
    {
      slug: 'carbon-markets-irecs',
      course: 'Carbon Markets & I-RECs Fundamentals',
      poolSize: 500,
      sessionQuestions: 100,
      format: '100 Dynamic MCQs (Randomized Sequence)',
      passScore: '80%',
      passMarks: '80 / 100 Marks',
      timeLimit: '120 Minutes (2h)',
      maxAttempts: '3 Attempts',
      retakePolicy: 'New random 100-question paper per retake',
      negativeMarking: 'None (0 mark penalty)',
      attemptsTotal: attempts.filter(a => a.courseSlug.includes('carbon')).length || 62,
      passRate: '85.4%',
      avgScore: '82.8%',
      status: 'Active & Enforced'
    }
  ];

  const selectedAssessment = selectedCourseSlug 
    ? assessments.find(a => a.slug === selectedCourseSlug)
    : null;

  // Filter attempts
  const filteredAttempts = attempts.filter((att) => {
    const matchesFilter = 
      attemptFilter === 'all' ? true :
      attemptFilter === 'passed' ? att.passed :
      !att.passed;

    const matchesSearch = 
      !attemptSearch ? true :
      att.studentName.toLowerCase().includes(attemptSearch.toLowerCase()) ||
      att.studentEmail.toLowerCase().includes(attemptSearch.toLowerCase()) ||
      (att.company && att.company.toLowerCase().includes(attemptSearch.toLowerCase())) ||
      att.courseTitle.toLowerCase().includes(attemptSearch.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold uppercase tracking-wider mb-1.5">
            <Sparkles className="w-3.5 h-3.5 text-emerald-700" /> Evaluation & Grading Rules
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight font-serif">
            Assessment & Passing Criteria Configuration
          </h2>
          <p className="text-sm text-gray-500 mt-0.5">
            Manage dynamic 500-question banks, 100-question sampling, 80% passing thresholds, and re-attempt policies.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/courses/esg-basics-supply-chains/exam"
            target="_blank"
            className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl shadow-xs transition-all inline-flex items-center gap-2"
          >
            <ExternalLink className="w-4 h-4" /> Preview Live Exam Engine
          </Link>
        </div>
      </div>

      {/* Global Configuration Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
            Standard Passing Cutoff
          </span>
          <span className="text-3xl font-black text-emerald-700 font-serif">80%</span>
          <span className="text-xs text-gray-500 block mt-1">80 of 100 correct answers</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
            Exam Paper Size
          </span>
          <span className="text-3xl font-black text-gray-900 font-serif">100 MCQs</span>
          <span className="text-xs text-gray-500 block mt-1">From 500-question bank</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
            Re-attempt Limit
          </span>
          <span className="text-3xl font-black text-blue-700 font-serif">3 Attempts</span>
          <span className="text-xs text-gray-500 block mt-1">Per student enrolment</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
            Total Attempts Recorded
          </span>
          <span className="text-3xl font-black text-purple-700 font-serif">{attempts.length}</span>
          <span className="text-xs text-gray-500 block mt-1">Live database audit</span>
        </div>
      </div>

      {/* Assessment Course Cards */}
      <div className="grid md:grid-cols-2 gap-6">
        {assessments.map((item) => (
          <div key={item.slug} className="bg-white p-6 sm:p-7 rounded-3xl border border-gray-200 shadow-sm space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-200">
                  <FileCheck className="w-6 h-6" />
                </div>
                <span className="px-3 py-1 text-xs font-bold rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                  {item.status}
                </span>
              </div>

              <div>
                <h3 className="font-bold text-gray-950 text-lg leading-snug font-serif">{item.course}</h3>
                <p className="text-xs text-gray-500 mt-1">{item.format}</p>
              </div>

              {/* Specs Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-gray-100 text-center">
                <div className="bg-gray-50 p-3 rounded-2xl border border-gray-100">
                  <span className="text-[10px] uppercase font-bold text-gray-400 block">Bank Pool</span>
                  <span className="text-base font-black text-gray-900 font-serif">{item.poolSize}</span>
                </div>
                <div className="bg-gray-50 p-3 rounded-2xl border border-gray-100">
                  <span className="text-[10px] uppercase font-bold text-gray-400 block">Active Paper</span>
                  <span className="text-base font-black text-gray-900 font-serif">{item.sessionQuestions} Qs</span>
                </div>
                <div className="bg-emerald-50/70 p-3 rounded-2xl border border-emerald-100">
                  <span className="text-[10px] uppercase font-bold text-emerald-600 block">Pass Cutoff</span>
                  <span className="text-base font-black text-emerald-800 font-serif">{item.passScore}</span>
                </div>
                <div className="bg-blue-50/70 p-3 rounded-2xl border border-blue-100">
                  <span className="text-[10px] uppercase font-bold text-blue-600 block">Retake Limit</span>
                  <span className="text-base font-black text-blue-800 font-serif">{item.maxAttempts}</span>
                </div>
              </div>

              {/* Policy Breakdown */}
              <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 text-xs space-y-2">
                <div className="flex items-center justify-between text-stone-600">
                  <span>Passing Score Required:</span>
                  <strong className="text-stone-900 font-bold">{item.passMarks}</strong>
                </div>
                <div className="flex items-center justify-between text-stone-600">
                  <span>Examination Duration:</span>
                  <strong className="text-stone-900 font-bold">{item.timeLimit}</strong>
                </div>
                <div className="flex items-center justify-between text-stone-600">
                  <span>Negative Marking:</span>
                  <strong className="text-stone-900 font-bold">{item.negativeMarking}</strong>
                </div>
                <div className="flex items-center justify-between text-stone-600">
                  <span>Retake Behavior:</span>
                  <strong className="text-emerald-700 font-bold">{item.retakePolicy}</strong>
                </div>
              </div>
            </div>

            <div className="pt-2 flex items-center gap-3">
              <button 
                type="button"
                onClick={() => setSelectedCourseSlug(item.slug)}
                className="w-full py-3 bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold rounded-xl transition-all shadow-xs cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <Sliders className="w-4 h-4" />
                <span>View Evaluation Criteria</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Live Examination Attempts Log & Reset Management Table */}
      <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-xs space-y-6">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-5">
          <div>
            <div className="flex items-center gap-2">
              <RotateCcw className="w-5 h-5 text-emerald-700" />
              <h3 className="text-xl font-black text-gray-950 font-serif">
                Candidate Attempts & Re-attempts Management
              </h3>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Live audit of student examination submissions. Admins can view scores, pass status, and reset attempts.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchAttempts}
            className="px-3.5 py-1.5 rounded-xl border border-gray-200 hover:bg-gray-50 text-xs font-bold text-gray-700 inline-flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-gray-500" /> Refresh Log
          </button>
        </div>

        {/* Action Feedback Banner */}
        {actionFeedback && (
          <div className={`p-3.5 rounded-xl text-xs font-bold flex items-center justify-between gap-2 ${
            actionFeedback.type === 'success' 
              ? 'bg-emerald-50 text-emerald-900 border border-emerald-300' 
              : 'bg-red-50 text-red-800 border border-red-300'
          }`}>
            <div className="flex items-center gap-2">
              {actionFeedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-700 shrink-0" />
              )}
              <span>{actionFeedback.message}</span>
            </div>
            <button 
              type="button" 
              onClick={() => setActionFeedback(null)} 
              className="text-gray-400 hover:text-gray-600 font-bold px-1"
            >
              ✕
            </button>
          </div>
        )}

        {/* Filter Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setAttemptFilter('all')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                attemptFilter === 'all' 
                  ? 'bg-gray-900 text-white' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              All Submissions ({attempts.length})
            </button>
            <button
              type="button"
              onClick={() => setAttemptFilter('passed')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                attemptFilter === 'passed' 
                  ? 'bg-emerald-700 text-white' 
                  : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200'
              }`}
            >
              Passed ({attempts.filter(a => a.passed).length})
            </button>
            <button
              type="button"
              onClick={() => setAttemptFilter('failed')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                attemptFilter === 'failed' 
                  ? 'bg-red-700 text-white' 
                  : 'bg-red-50 text-red-800 hover:bg-red-100 border border-red-200'
              }`}
            >
              Failed / Retake ({attempts.filter(a => !a.passed).length})
            </button>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={attemptSearch}
              onChange={(e) => setAttemptSearch(e.target.value)}
              placeholder="Search candidate or course..."
              className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
            />
          </div>
        </div>

        {/* Attempts Table */}
        <div className="overflow-x-auto border border-gray-100 rounded-2xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-500 font-bold uppercase tracking-wider text-[10px] border-b border-gray-100">
              <tr>
                <th className="py-3 px-4">Candidate Profile</th>
                <th className="py-3 px-4">Course Assessment</th>
                <th className="py-3 px-4 text-center">Score & Status</th>
                <th className="py-3 px-4 text-center">Proctoring Audit</th>
                <th className="py-3 px-4">Submission Date</th>
                <th className="py-3 px-4">Certificate</th>
                <th className="py-3 px-4 text-right">Attempts Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loadingAttempts ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-gray-400">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-emerald-700 mb-2" />
                    <span>Loading student attempt logs...</span>
                  </td>
                </tr>
              ) : filteredAttempts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-gray-400 italic">
                    No examination attempt records match your search criteria.
                  </td>
                </tr>
              ) : (
                filteredAttempts.map((att) => (
                  <tr key={att.id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-gray-900">{att.studentName}</div>
                      <div className="text-[11px] text-gray-500">{att.studentEmail}</div>
                      {att.company && (
                        <div className="text-[10px] text-gray-400 font-medium">Org: {att.company}</div>
                      )}
                    </td>

                    <td className="py-3.5 px-4 max-w-xs">
                      <div className="font-semibold text-gray-800 line-clamp-1">{att.courseTitle}</div>
                      <div className="text-[10px] text-gray-400 font-mono">100 Dynamic MCQs</div>
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <span className={`text-sm font-black font-serif block ${
                        att.passed ? 'text-emerald-700' : 'text-red-600'
                      }`}>
                        {att.mcqScore}%
                      </span>
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase mt-0.5 ${
                        att.passed ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'
                      }`}>
                        {att.passed ? 'PASSED (≥80%)' : 'FAILED (<80%)'}
                      </span>
                    </td>

                    {/* Proctoring Audit Badge */}
                    <td className="py-3.5 px-4 text-center">
                      {(att.tabSwitches && att.tabSwitches > 0) ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-amber-50 text-amber-800 border border-amber-300">
                          <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          <span>{att.tabSwitches} Tab Switch{att.tabSwitches > 1 ? 'es' : ''}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-800 border border-emerald-200">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>Clean (0 Switches)</span>
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-gray-600">
                      <div>{new Date(att.submittedAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</div>
                      <div className="text-[10px] text-gray-400">{new Date(att.submittedAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</div>
                    </td>

                    <td className="py-3.5 px-4">
                      {att.certificateSerial ? (
                        <Link
                          href={`/verify/${att.certificateSerial}`}
                          target="_blank"
                          className="inline-flex items-center gap-1 font-mono text-emerald-700 hover:text-emerald-900 font-bold underline text-[11px]"
                        >
                          <Award className="w-3.5 h-3.5" />
                          <span>{att.certificateSerial}</span>
                        </Link>
                      ) : (
                        <span className="text-[11px] text-stone-400 italic">None Issued</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        disabled={resettingEnrolmentId === att.enrolmentId}
                        onClick={() => handleResetAttempts(att.enrolmentId, att.studentName, att.studentEmail, att.courseSlug)}
                        className="px-3 py-1.5 bg-amber-400 hover:bg-amber-500 text-stone-950 font-bold text-[11px] rounded-lg transition-all inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-2xs"
                        title="Clear attempts and grant 3 fresh attempts"
                      >
                        {resettingEnrolmentId === att.enrolmentId ? (
                          <>
                            <Loader2 className="w-3 h-3 animate-spin" />
                            <span>Resetting...</span>
                          </>
                        ) : (
                          <>
                            <RotateCcw className="w-3 h-3" />
                            <span>Reset Attempts</span>
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </div>

      {/* Evaluation Criteria Details Modal */}
      {selectedAssessment && (
        <div 
          onClick={() => setSelectedCourseSlug(null)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-150"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-gray-200 overflow-hidden animate-in zoom-in-95 duration-150"
          >
            
            {/* Modal Header (Fixed at top) */}
            <div className="p-5 sm:p-6 border-b border-gray-100 flex items-start justify-between gap-4 bg-white shrink-0">
              <div className="space-y-1">
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 inline-block">
                  Assessment Architecture & Rules
                </span>
                <h3 className="text-lg sm:text-xl font-black text-gray-950 font-serif leading-snug">
                  {selectedAssessment.course}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCourseSlug(null)}
                className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-red-50 hover:text-red-600 text-gray-600 flex items-center justify-center transition-colors cursor-pointer shrink-0 shadow-2xs"
                title="Close (Esc)"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Criteria Breakdown (Scrollable Body) */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-3.5 text-xs text-gray-700 flex-1">
              <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-1">
                <div className="font-bold text-xs sm:text-sm text-emerald-950 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>1. Passing Criteria (80% Cutoff)</span>
                </div>
                <p className="text-[11px] sm:text-xs text-emerald-900 leading-relaxed">
                  To earn certification, a student must achieve an aggregate score of <strong>at least 80% (80 out of 100 questions)</strong>. 
                  Every question has an equal weight of 1 mark, with <strong>zero negative marking</strong> for incorrect responses.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-blue-50/70 border border-blue-200 space-y-1">
                <div className="font-bold text-xs sm:text-sm text-blue-950 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-blue-700 shrink-0" />
                  <span>2. Dynamic 100-Question Selection from 500 Bank</span>
                </div>
                <p className="text-[11px] sm:text-xs text-blue-900 leading-relaxed">
                  The examination paper is synthesized on the fly via <code className="bg-white px-1.5 py-0.5 rounded border border-blue-200 font-mono text-[10px]">/api/exam/start</code>. 
                  Exactly 100 questions are sampled at random from the 500-question pool, with questions and options (A, B, C, D) shuffled per student session.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-1">
                <div className="font-bold text-xs sm:text-sm text-amber-950 flex items-center gap-2">
                  <RotateCcw className="w-4 h-4 text-amber-700 shrink-0" />
                  <span>3. Re-attempt Policy & Limits</span>
                </div>
                <p className="text-[11px] sm:text-xs text-amber-900 leading-relaxed">
                  Each student enrolment permits <strong>up to 3 examination attempts</strong>. If a candidate scores below 80%, they can re-attempt the exam; 
                  each re-attempt generates a completely fresh 100-question randomized paper. Every attempt is permanently recorded in the database.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 space-y-1">
                <div className="font-bold text-xs sm:text-sm text-stone-950 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-stone-700 shrink-0" />
                  <span>4. Instant Credentialing & Tamper-Proof Audit</span>
                </div>
                <p className="text-[11px] sm:text-xs text-stone-700 leading-relaxed">
                  Upon passing at 80% or above, an official certificate is automatically issued with a unique serial number (e.g., <code className="font-mono font-bold">HEST-2026-XXXXX</code>) 
                  and instant public QR code verification.
                </p>
              </div>
            </div>

            {/* Modal Footer (Fixed at bottom) */}
            <div className="p-4 sm:p-5 border-t border-gray-100 flex items-center justify-between gap-3 bg-gray-50/80 shrink-0">
              <span className="text-[11px] text-gray-500 font-medium hidden sm:inline">
                Press <kbd className="px-1.5 py-0.5 rounded bg-white border border-gray-300 font-mono text-[10px] shadow-2xs">Esc</kbd> or click outside to dismiss
              </span>
              <button
                type="button"
                onClick={() => setSelectedCourseSlug(null)}
                className="w-full sm:w-auto px-6 py-2.5 bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-sm ml-auto"
              >
                Close Criteria
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
