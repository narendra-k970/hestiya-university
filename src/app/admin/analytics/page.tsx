'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  Award,
  BarChart3,
  CheckCircle2,
  Download,
  FileCheck,
  Loader2,
  ShieldAlert,
  ShieldCheck,
  Target,
  TrendingUp,
  XCircle,
} from 'lucide-react';

interface OverviewStats {
  totalAttempts: number;
  passedAttempts: number;
  failedAttempts: number;
  overallPassRate: number;
  averageScore: number;
  highestScore: number;
  lowestScore: number;
  flaggedProctoringCount: number;
  cleanRate: number;
  totalTabSwitches: number;
  certificatesIssued: number;
}

interface CoursePerformanceItem {
  courseId: string;
  courseSlug: string;
  courseTitle: string;
  passMark: number;
  enrolledCount: number;
  completedCount: number;
  completionRate: number;
  certificatesIssued: number;
  totalAttempts: number;
  passedAttempts: number;
  failedAttempts: number;
  passRate: number;
  averageScore: number;
  highestScore: number;
  lowestScore: number;
  flaggedAttempts: number;
  totalTabSwitches: number;
}

interface ScoreBucket {
  label: string;
  sublabel: string;
  count: number;
  percentage: number;
}

interface DailyTrendItem {
  date: string;
  attempts: number;
  passed: number;
  passRate: number;
  averageScore: number;
}

interface RecentAttemptItem {
  id: string;
  studentName: string;
  studentEmail: string;
  courseTitle: string;
  courseSlug: string;
  mcqScore: number;
  passed: boolean;
  tabSwitches: number;
  proctoringStatus: string;
  submittedAt: string;
}

type DateRange = 'all' | '7d' | '30d' | '90d';

export default function AdminAnalyticsPage() {
  const [range, setRange] = useState<DateRange>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [overview, setOverview] = useState<OverviewStats>({
    totalAttempts: 0,
    passedAttempts: 0,
    failedAttempts: 0,
    overallPassRate: 0,
    averageScore: 0,
    highestScore: 0,
    lowestScore: 0,
    flaggedProctoringCount: 0,
    cleanRate: 100,
    totalTabSwitches: 0,
    certificatesIssued: 0,
  });
  const [coursePerformance, setCoursePerformance] = useState<CoursePerformanceItem[]>([]);
  const [scoreDistribution, setScoreDistribution] = useState<ScoreBucket[]>([]);
  const [dailyTrend, setDailyTrend] = useState<DailyTrendItem[]>([]);
  const [recentAttempts, setRecentAttempts] = useState<RecentAttemptItem[]>([]);

  useEffect(() => {
    let active = true;
    fetch(`/api/admin/analytics?range=${range}`)
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (!data.success) {
          setError(data.error || 'Failed to load exam analytics.');
          return;
        }
        setError(null);
        setOverview(data.overview);
        setCoursePerformance(data.coursePerformance || []);
        setScoreDistribution(data.scoreDistribution || []);
        setDailyTrend(data.dailyTrend || []);
        setRecentAttempts(data.recentAttempts || []);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to fetch analytics.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [range]);

  const handleExportCsv = () => {
    const headers = [
      'Course Title',
      'Slug',
      'Enrolled',
      'Attempts',
      'Passed',
      'Failed',
      'Pass Rate (%)',
      'Average Score (%)',
      'Pass Mark (%)',
      'Highest Score (%)',
      'Lowest Score (%)',
      'Certificates Issued',
      'Flagged Attempts',
    ];
    const rows = coursePerformance.map((c) => [
      `"${c.courseTitle.replace(/"/g, '""')}"`,
      c.courseSlug,
      c.enrolledCount,
      c.totalAttempts,
      c.passedAttempts,
      c.failedAttempts,
      c.passRate,
      c.averageScore,
      c.passMark,
      c.highestScore,
      c.lowestScore,
      c.certificatesIssued,
      c.flaggedAttempts,
    ]);

    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `hestiya-exam-analytics-${range}-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const maxDailyAttempts = Math.max(1, ...dailyTrend.map((d) => d.attempts));

  return (
    <div className="space-y-6 sm:space-y-8 max-w-7xl mx-auto font-sans">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200 mb-2">
            <BarChart3 className="w-3.5 h-3.5" /> Exam Intelligence
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
            Exam Performance &amp; Course Analytics
          </h2>
          <p className="text-sm text-gray-500 mt-0.5">
            Track course-wise pass rates, average examination scores, score distributions, and proctoring integrity.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 flex-nowrap self-start lg:self-center">
          {/* Range Pills */}
          <div className="inline-flex items-center bg-white border border-gray-200 rounded-xl p-1 shadow-2xs shrink-0 whitespace-nowrap">
            {(
              [
                { id: 'all', label: 'All Time' },
                { id: '7d', label: '7D' },
                { id: '30d', label: '30D' },
                { id: '90d', label: '90D' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setLoading(true);
                  setRange(opt.id);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  range === opt.id
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={loading || coursePerformance.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-sm cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-center gap-2.5">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
              Total Exam Attempts
            </span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <FileCheck className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-black text-gray-900">
            {loading ? '...' : overview.totalAttempts}
          </p>
          <p className="text-xs text-gray-500">
            <span className="font-bold text-emerald-700">{overview.passedAttempts} passed</span>
            {' • '}
            <span className="font-bold text-rose-600">{overview.failedAttempts} failed</span>
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
              Overall Pass Rate
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Target className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-black text-emerald-800">
            {loading ? '...' : `${overview.overallPassRate}%`}
          </p>
          <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-600 rounded-full transition-all duration-500"
              style={{ width: `${overview.overallPassRate}%` }}
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
              Average Exam Score
            </span>
            <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-black text-gray-900">
            {loading ? '...' : `${overview.averageScore}%`}
          </p>
          <p className="text-xs text-gray-500">
            Range: <strong>{overview.lowestScore}%</strong> – <strong>{overview.highestScore}%</strong>
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
              Proctoring Integrity
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-black text-gray-900">
            {loading ? '...' : `${overview.cleanRate}%`}
          </p>
          <p className="text-xs text-gray-500">
            {overview.flaggedProctoringCount} flagged ({overview.totalTabSwitches} tab switches)
          </p>
        </div>
      </div>

      {/* Course-Wise Pass Rates & Average Scores */}
      <section className="bg-white rounded-3xl border border-gray-200 shadow-xs overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-gray-900">
              Course-Wise Pass Rates &amp; Average Scores
            </h3>
            <p className="text-xs text-gray-500">
              Examination performance, score spread, and certification yield per course track.
            </p>
          </div>
          <span className="text-xs font-semibold text-gray-500">
            {coursePerformance.length} Active Tracks
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm text-gray-600 min-w-[780px]">
            <thead className="bg-gray-50/80 text-[11px] uppercase font-bold text-gray-500 border-b border-gray-100">
              <tr>
                <th className="py-3.5 px-5">Course</th>
                <th className="py-3.5 px-4">Enrolled</th>
                <th className="py-3.5 px-4">Attempts (P/F)</th>
                <th className="py-3.5 px-4">Pass Rate</th>
                <th className="py-3.5 px-4">Avg Score</th>
                <th className="py-3.5 px-4">High / Low</th>
                <th className="py-3.5 px-4">Certificates</th>
                <th className="py-3.5 px-4 text-right">Proctoring Flags</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-gray-400">
                    <Loader2 className="w-5 h-5 animate-spin mx-auto text-emerald-700 mb-2" />
                    Loading course analytics...
                  </td>
                </tr>
              ) : coursePerformance.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-gray-400">
                    No course examination records found for this timeframe.
                  </td>
                </tr>
              ) : (
                coursePerformance.map((c) => (
                  <tr key={c.courseId} className="hover:bg-gray-50/60 transition-colors">
                    <td className="py-4 px-5">
                      <p className="font-bold text-gray-900">{c.courseTitle}</p>
                      <p className="text-[11px] text-gray-400 font-mono mt-0.5">
                        Pass cutoff: {c.passMark}%
                      </p>
                    </td>
                    <td className="py-4 px-4 font-semibold text-gray-800">
                      {c.enrolledCount}
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <span className="font-bold text-gray-900">{c.totalAttempts}</span>
                      <span className="text-xs text-gray-400 ml-1.5">
                        ({c.passedAttempts}P / {c.failedAttempts}F)
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`font-black text-sm w-11 ${
                            c.totalAttempts === 0
                              ? 'text-gray-400'
                              : c.passRate >= 75
                                ? 'text-emerald-700'
                                : c.passRate >= 50
                                  ? 'text-amber-700'
                                  : 'text-rose-600'
                          }`}
                        >
                          {c.totalAttempts === 0 ? '—' : `${c.passRate}%`}
                        </span>
                        <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              c.passRate >= 75
                                ? 'bg-emerald-600'
                                : c.passRate >= 50
                                  ? 'bg-amber-500'
                                  : 'bg-rose-500'
                            }`}
                            style={{ width: `${c.passRate}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      {c.totalAttempts === 0 ? (
                        <span className="text-gray-400">—</span>
                      ) : (
                        <span
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${
                            c.averageScore >= c.passMark
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}
                        >
                          {c.averageScore}%
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-xs text-gray-600 whitespace-nowrap">
                      {c.totalAttempts === 0
                        ? '—'
                        : `${c.highestScore}% / ${c.lowestScore}%`}
                    </td>
                    <td className="py-4 px-4">
                      <span className="inline-flex items-center gap-1 font-bold text-gray-800">
                        <Award className="w-3.5 h-3.5 text-amber-600" />
                        {c.certificatesIssued}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-right">
                      {c.flaggedAttempts > 0 ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">
                          <ShieldAlert className="w-3 h-3" />
                          {c.flaggedAttempts}
                        </span>
                      ) : (
                        <span className="text-xs text-emerald-700 font-semibold">Clean</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Score Distribution & Daily Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Score Distribution */}
        <section className="bg-white rounded-3xl border border-gray-200 p-6 shadow-xs space-y-5">
          <div>
            <h3 className="text-base font-extrabold text-gray-900">Score Distribution</h3>
            <p className="text-xs text-gray-500">
              Breakdown of candidate exam scores across performance bands.
            </p>
          </div>

          <div className="space-y-3.5">
            {scoreDistribution.map((bucket) => (
              <div key={bucket.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-gray-900">{bucket.label}</span>
                    <span className="text-gray-400 ml-2">{bucket.sublabel}</span>
                  </div>
                  <span className="font-bold text-gray-700">
                    {bucket.count} ({bucket.percentage}%)
                  </span>
                </div>
                <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      bucket.label.startsWith('80') || bucket.label.startsWith('90')
                        ? 'bg-emerald-600'
                        : bucket.label.startsWith('70')
                          ? 'bg-amber-500'
                          : 'bg-rose-500'
                    }`}
                    style={{ width: `${bucket.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Daily Attempt Trend */}
        <section className="bg-white rounded-3xl border border-gray-200 p-6 shadow-xs space-y-5">
          <div>
            <h3 className="text-base font-extrabold text-gray-900">Recent Exam Activity Trend</h3>
            <p className="text-xs text-gray-500">
              Daily exam submissions, pass rate, and average score over the last 14 active days.
            </p>
          </div>

          {dailyTrend.length === 0 ? (
            <div className="py-12 text-center text-xs text-gray-400 border border-dashed border-gray-200 rounded-2xl">
              No exam submissions recorded in this period yet.
            </div>
          ) : (
            <div className="space-y-2.5">
              {dailyTrend.map((day) => {
                const widthPct = Math.max(8, Math.round((day.attempts / maxDailyAttempts) * 100));
                return (
                  <div key={day.date} className="grid grid-cols-12 items-center gap-3 text-xs">
                    <span className="col-span-3 font-mono text-gray-500">{day.date}</span>
                    <div className="col-span-5 h-5 bg-gray-100 rounded-lg overflow-hidden">
                      <div
                        className="h-full bg-emerald-600/90 rounded-lg flex items-center px-2 text-[10px] font-bold text-white"
                        style={{ width: `${widthPct}%` }}
                      >
                        {day.attempts}
                      </div>
                    </div>
                    <div className="col-span-4 text-right whitespace-nowrap">
                      <span className="font-bold text-emerald-700">{day.passRate}% pass</span>
                      <span className="text-gray-400 ml-1.5">({day.averageScore}% avg)</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Recent Exam Submissions */}
      <section className="bg-white rounded-3xl border border-gray-200 shadow-xs overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-extrabold text-gray-900">Recent Exam Submissions</h3>
            <p className="text-xs text-gray-500">Latest 10 graded examination attempts.</p>
          </div>
          <Link
            href="/admin/assessments"
            className="text-xs font-bold text-emerald-700 hover:text-emerald-900 underline"
          >
            Manage All Attempts →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm text-gray-600 min-w-[650px]">
            <thead className="bg-gray-50/80 text-[11px] uppercase font-bold text-gray-500 border-b border-gray-100">
              <tr>
                <th className="py-3 px-5">Student</th>
                <th className="py-3 px-4">Course</th>
                <th className="py-3 px-4">Score</th>
                <th className="py-3 px-4">Result</th>
                <th className="py-3 px-4">Proctoring</th>
                <th className="py-3 px-5 text-right">Submitted</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {recentAttempts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-gray-400">
                    No recent exam submissions found.
                  </td>
                </tr>
              ) : (
                recentAttempts.map((att) => (
                  <tr key={att.id} className="hover:bg-gray-50/60">
                    <td className="py-3.5 px-5">
                      <p className="font-bold text-gray-900">{att.studentName}</p>
                      <p className="text-[11px] text-gray-400">{att.studentEmail}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium text-gray-700">
                      {att.courseTitle}
                    </td>
                    <td className="py-3.5 px-4 font-black text-gray-900">{att.mcqScore}%</td>
                    <td className="py-3.5 px-4">
                      {att.passed ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                          <CheckCircle2 className="w-3 h-3" /> Passed
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-700">
                          <XCircle className="w-3 h-3" /> Failed
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-xs">
                      {att.tabSwitches > 0 ? (
                        <span className="font-bold text-amber-700">
                          {att.tabSwitches} tab switch{att.tabSwitches === 1 ? '' : 'es'}
                        </span>
                      ) : (
                        <span className="text-emerald-700 font-semibold">Clean</span>
                      )}
                    </td>
                    <td className="py-3.5 px-5 text-right text-xs text-gray-500 whitespace-nowrap">
                      {new Date(att.submittedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
