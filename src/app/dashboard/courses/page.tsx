'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  BookOpen, 
  PlayCircle, 
  Award, 
  CheckCircle2, 
  Clock, 
  ShieldCheck, 
  CreditCard, 
  FileCheck, 
  ArrowRight, 
  ExternalLink,
  Loader2,
  Sparkles,
  AlertTriangle,
  RefreshCw,
  History,
  ChevronDown,
  ChevronUp,
  FileText,
  Search,
  X,
  GraduationCap
} from 'lucide-react';

interface AttemptRecord {
  id: string;
  mcqScore: number;
  passed: boolean;
  submittedAt: string;
}

interface PurchasedCourse {
  id: string;
  courseId: string;
  title: string;
  slug: string;
  duration: string;
  description: string;
  price: number;
  finalAmount: number;
  discountAmount: number;
  paymentStatus: string;
  paymentMethod: string;
  purchaseDate: string;
  enrolmentStatus: string;
  progressPercent: number;
  completedLessons: number;
  totalLessons: number;
  nextLessonId: number;
  attemptsCount?: number;
  maxAttempts?: number;
  attemptsRemaining?: number;
  hasPassed?: boolean;
  bestScore?: number | null;
  latestAttempt?: AttemptRecord | null;
  attempts?: AttemptRecord[];
  certificate?: {
    serial: string;
    score: string;
    issuedAt: string;
    status: string;
  } | null;
}

export default function StudentPurchasedCoursesPage() {
  const [courses, setCourses] = useState<PurchasedCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedAttempts, setExpandedAttempts] = useState<{ [courseId: string]: boolean }>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'in_progress' | 'ready_exam' | 'certified'>('all');
  const [sortBy, setSortBy] = useState<'recent' | 'progress' | 'title'>('recent');

  const toggleAttempts = (courseId: string) => {
    setExpandedAttempts((prev) => ({
      ...prev,
      [courseId]: !prev[courseId],
    }));
  };

  useEffect(() => {
    const fetchCourses = async () => {
      setLoading(true);
      try {
        let userEmail = '';
        let userId = '';
        try {
          const stored = localStorage.getItem('hestiya_user');
          if (stored) {
            const parsed = JSON.parse(stored);
            userEmail = parsed.email || '';
            userId = parsed.id || '';
          }
        } catch (e) {
          console.error(e);
        }

        const queryParams = new URLSearchParams();
        if (userEmail) queryParams.set('email', userEmail);
        if (userId) queryParams.set('userId', userId);

        const res = await fetch(`/api/student/courses?${queryParams.toString()}`);
        const data = await res.json();
        if (data.success && Array.isArray(data.courses)) {
          setCourses(data.courses);
        }
      } catch (err) {
        console.error('Failed to load purchased courses:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  const isCertifiedCourse = (c: PurchasedCourse) => Boolean(c.hasPassed || c.certificate);
  const isReadyForExam = (c: PurchasedCourse) => !isCertifiedCourse(c) && c.progressPercent >= 100;
  const isInProgressCourse = (c: PurchasedCourse) => !isCertifiedCourse(c) && c.progressPercent < 100;

  const filteredCourses = courses
    .filter((c) => {
      if (statusFilter === 'certified' && !isCertifiedCourse(c)) return false;
      if (statusFilter === 'ready_exam' && !isReadyForExam(c)) return false;
      if (statusFilter === 'in_progress' && !isInProgressCourse(c)) return false;

      const q = searchQuery.trim().toLowerCase();
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        (c.certificate?.serial || '').toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (sortBy === 'progress') return b.progressPercent - a.progressPercent;
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      return new Date(b.purchaseDate).getTime() - new Date(a.purchaseDate).getTime();
    });

  return (
    <div className="space-y-8 max-w-6xl mx-auto font-sans">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200 mb-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
            <span>Active Student Portal</span>
          </div>
          <h2 className="text-2xl font-black text-gray-900 tracking-tight">
            My Purchased Courses
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
            Complete details of your purchased programs, curriculum progress, payment confirmations, and earned credentials.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            href="/dashboard/transcript"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold transition-colors"
          >
            <GraduationCap className="w-4 h-4" />
            <span>Transcript</span>
          </Link>
          <Link
            href="/courses"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Browse Catalog</span>
          </Link>
          <span className="px-3 py-2 bg-slate-100 text-slate-800 text-xs font-bold rounded-xl border border-slate-200">
            Enrolled: {loading ? '...' : courses.length}
          </span>
        </div>
      </div>

      {/* Search & Status Filter Toolbar */}
      {!loading && courses.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-200/90 p-4 shadow-2xs space-y-3">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search your courses by title, topic, or certificate serial..."
                className="w-full pl-10 pr-9 py-2.5 text-xs sm:text-sm border border-gray-200 rounded-xl bg-gray-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-emerald-700 font-medium"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <div className="inline-flex items-center bg-gray-100 rounded-xl p-1 gap-1">
                {(
                  [
                    { id: 'all', label: `All (${courses.length})` },
                    { id: 'in_progress', label: `In Progress (${courses.filter(isInProgressCourse).length})` },
                    { id: 'ready_exam', label: `Ready for Exam (${courses.filter(isReadyForExam).length})` },
                    { id: 'certified', label: `Certified (${courses.filter(isCertifiedCourse).length})` },
                  ] as const
                ).map((pill) => (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setStatusFilter(pill.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      statusFilter === pill.id
                        ? 'bg-white text-emerald-900 shadow-2xs'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'recent' | 'progress' | 'title')}
                aria-label="Sort courses"
                className="px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-bold text-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 cursor-pointer"
              >
                <option value="recent">Newest Enrolled</option>
                <option value="progress">Highest Progress</option>
                <option value="title">Title A–Z</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      {loading ? (
        <div className="py-20 text-center text-gray-400 bg-white rounded-2xl border border-gray-100 shadow-xs">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary mb-3" />
          <p className="font-semibold text-gray-700 text-sm">Loading your purchased courses...</p>
          <p className="text-xs text-gray-400 mt-1">Verifying your active enrolments and progress.</p>
        </div>
      ) : courses.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-2xl border border-gray-100 shadow-xs p-8 space-y-4">
          <BookOpen className="w-12 h-12 text-gray-300 mx-auto" />
          <h3 className="text-lg font-bold text-gray-900">No active course enrolments found</h3>
          <p className="text-xs text-gray-500 max-w-md mx-auto">
            You do not have any purchased courses linked to your account yet.
          </p>
          <Link
            href="/courses"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary-dark text-white text-xs font-bold rounded-xl transition-all shadow-md"
          >
            Explore Available Courses
          </Link>
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="py-12 text-center bg-white rounded-2xl border border-gray-200 shadow-xs p-8 space-y-3">
          <Search className="w-9 h-9 text-gray-300 mx-auto" />
          <h3 className="text-base font-bold text-gray-900">No courses match your filters</h3>
          <p className="text-xs text-gray-500">
            Try clearing your search query or switching the status filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setStatusFilter('all');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredCourses.map((course, idx) => (
            <div 
              key={course.id || idx}
              className="bg-white rounded-3xl border border-gray-200/90 p-6 sm:p-8 shadow-xs hover:border-emerald-500/50 transition-all space-y-6"
            >
              {/* Header Strip */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-5">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-900 flex items-center justify-center font-bold text-base shrink-0 shadow-2xs mt-0.5">
                    <BookOpen className="w-6 h-6 text-amber-800" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200 inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-700" /> Verified Purchase
                      </span>
                      <span className="text-xs text-gray-400">•</span>
                      <span className="text-xs text-gray-500 font-medium">Self-Paced Track</span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-black text-gray-900 leading-tight">
                      {course.title}
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      {course.duration} · {course.totalLessons} Comprehensive Lessons · 7 Forensic Modules
                    </p>
                  </div>
                </div>

                <div className="flex flex-col items-start sm:items-end gap-1.5 shrink-0">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
                    STATUS: {course.paymentStatus || 'PAID'}
                  </span>
                  <span className="text-[11px] text-gray-400 font-medium">
                    Order Ref: #{course.id.substring(0, 10).toUpperCase()}
                  </span>
                </div>
              </div>

              {/* Forensic Details Grid: Purchase Info + Progress + Certification */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                
                {/* 1. Payment Amount */}
                <div className="bg-[#FAF8F5] border border-[#E7E2D7] rounded-2xl p-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block mb-1">
                    Amount Paid
                  </span>
                  <span className="text-base sm:text-lg font-black text-stone-900 block">
                    ₹{(course.finalAmount || 4999).toLocaleString('en-IN')}
                  </span>
                  <span className="text-[11px] text-emerald-700 font-semibold mt-0.5 block">
                    ✓ Paid in Full
                  </span>
                </div>

                {/* 2. Original Value */}
                <div className="bg-[#FAF8F5] border border-[#E7E2D7] rounded-2xl p-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block mb-1">
                    Payment Method
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-stone-800 block truncate">
                    {course.paymentMethod || 'Online Payment'}
                  </span>
                  <span className="text-[11px] text-stone-500 font-medium mt-0.5 block">
                    Direct Enrolment
                  </span>
                </div>

                {/* 3. Purchase Date */}
                <div className="bg-[#FAF8F5] border border-[#E7E2D7] rounded-2xl p-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block mb-1">
                    Purchase Date
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-stone-800 block">
                    {course.purchaseDate 
                      ? new Date(course.purchaseDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
                      : 'Recent'}
                  </span>
                  <span className="text-[11px] text-stone-500 font-medium mt-0.5 block">
                    Lifetime Access
                  </span>
                </div>

                {/* 4. Examination Standard */}
                <div className="bg-[#FAF8F5] border border-[#E7E2D7] rounded-2xl p-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block mb-1">
                    Passing Standard
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-stone-800 block">
                    80% Threshold
                  </span>
                  <span className="text-[11px] text-stone-500 font-medium mt-0.5 block">
                    Retakes Included
                  </span>
                </div>

              </div>

              {/* Course Progress Section */}
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5 space-y-3">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-1 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-gray-900 text-sm">Curriculum Progression</span>
                    <span className="text-gray-400">•</span>
                    <span className="text-gray-600 font-medium">
                      Lesson {course.completedLessons} of {course.totalLessons} Completed
                    </span>
                  </div>
                  <span className="font-black text-emerald-800 text-sm">
                    {course.progressPercent}% Complete
                  </span>
                </div>

                <div className="w-full bg-gray-200 h-3 rounded-full overflow-hidden shadow-inner">
                  <div 
                    className="bg-emerald-600 h-full rounded-full transition-all duration-700 shadow-sm"
                    style={{ width: `${course.progressPercent}%` }}
                  />
                </div>
              </div>

              {/* Exam Attempts & Score Tracker Card */}
              {(() => {
                const attemptsCount = course.attemptsCount ?? (course.attempts?.length || 0);
                const maxAttempts = course.maxAttempts ?? 3;
                const attemptsRemaining = course.attemptsRemaining ?? Math.max(0, maxAttempts - attemptsCount);
                const hasPassed = Boolean(course.hasPassed || course.certificate || (course.bestScore && course.bestScore >= 80));
                const attemptsList = course.attempts || [];
                const isExpanded = !!expandedAttempts[course.id];

                return (
                  <div className="bg-white rounded-2xl border border-stone-200/90 p-5 space-y-4 shadow-2xs">
                    
                    {/* Top Row: Title, Attempt Badges & Status */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-stone-100 text-stone-700 flex items-center justify-center shrink-0">
                          <History className="w-4 h-4 text-stone-800" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm font-black text-stone-900 tracking-tight">
                              Final Examination & Attempts Tracker
                            </h4>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-stone-100 text-stone-600 border border-stone-200">
                              Pass Mark: 80% (100 MCQs)
                            </span>
                          </div>
                          <p className="text-xs text-stone-500 mt-0.5">
                            Max 3 attempts permitted • Dynamic question pool selection
                          </p>
                        </div>
                      </div>

                      {/* Status Badging */}
                      <div>
                        {hasPassed ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-emerald-100 text-emerald-800 border border-emerald-300">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                            <span>Passed & Certified ({course.bestScore ? `${course.bestScore}%` : (course.certificate?.score || '80%+')}</span>)
                          </span>
                        ) : attemptsRemaining === 0 ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-rose-100 text-rose-800 border border-rose-300">
                            <AlertTriangle className="w-3.5 h-3.5 text-rose-700" />
                            <span>Attempts Exhausted (3/3 Used)</span>
                          </span>
                        ) : attemptsCount > 0 ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-amber-100 text-amber-800 border border-amber-300">
                            <RefreshCw className="w-3.5 h-3.5 text-amber-700" />
                            <span>In Retake ({attemptsRemaining} attempt{attemptsRemaining === 1 ? '' : 's'} remaining)</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-slate-100 text-slate-800 border border-slate-300">
                            <Clock className="w-3.5 h-3.5 text-slate-600" />
                            <span>Exam Ready (3 of 3 Available)</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Performance Summary Metrics */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                      <div className="bg-[#FAF8F5] p-3 rounded-xl border border-[#E7E2D7]">
                        <span className="text-[10px] uppercase font-bold text-stone-500 block">Attempts Taken</span>
                        <strong className="text-stone-900 text-sm font-black">
                          {attemptsCount} / {maxAttempts}
                        </strong>
                      </div>
                      <div className="bg-[#FAF8F5] p-3 rounded-xl border border-[#E7E2D7]">
                        <span className="text-[10px] uppercase font-bold text-stone-500 block">Remaining Retakes</span>
                        <strong className={`text-sm font-black ${attemptsRemaining === 0 && !hasPassed ? 'text-rose-600' : 'text-stone-900'}`}>
                          {hasPassed ? 'Completed' : `${attemptsRemaining} Available`}
                        </strong>
                      </div>
                      <div className="bg-[#FAF8F5] p-3 rounded-xl border border-[#E7E2D7]">
                        <span className="text-[10px] uppercase font-bold text-stone-500 block">Highest Score</span>
                        <strong className="text-stone-900 text-sm font-black">
                          {course.bestScore !== null && course.bestScore !== undefined 
                            ? `${course.bestScore}%` 
                            : (course.certificate?.score || '—')}
                        </strong>
                      </div>
                      <div className="bg-[#FAF8F5] p-3 rounded-xl border border-[#E7E2D7]">
                        <span className="text-[10px] uppercase font-bold text-stone-500 block">Latest Status</span>
                        <strong className={`text-sm font-black ${
                          hasPassed ? 'text-emerald-700' : attemptsCount === 0 ? 'text-slate-600' : attemptsRemaining === 0 ? 'text-rose-600' : 'text-amber-700'
                        }`}>
                          {hasPassed ? 'QUALIFIED' : attemptsCount === 0 ? 'NOT STARTED' : attemptsRemaining === 0 ? 'FAILED' : 'NEEDS 80%'}
                        </strong>
                      </div>
                    </div>

                    {/* Exhausted notice if student used all 3 attempts without passing */}
                    {attemptsRemaining === 0 && !hasPassed && (
                      <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2.5">
                        <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold">Maximum examination attempts (3/3) have been reached.</p>
                          <p className="text-[11px] text-rose-700 mt-0.5 leading-relaxed">
                            Under University policy, students who do not achieve the 80% threshold within 3 attempts may request an administrative attempt reset. Contact support or use the Advisor modal to request re-evaluation.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Expandable Attempt History Table */}
                    {attemptsList.length > 0 && (
                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() => toggleAttempts(course.id)}
                          className="w-full flex items-center justify-between py-2 px-3 rounded-xl bg-stone-50 hover:bg-stone-100 text-stone-700 text-xs font-bold transition-colors cursor-pointer"
                        >
                          <span className="inline-flex items-center gap-1.5">
                            <History className="w-3.5 h-3.5 text-stone-500" />
                            <span>View All Attempt Details ({attemptsList.length})</span>
                          </span>
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4 text-stone-500" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-stone-500" />
                          )}
                        </button>

                        {isExpanded && (
                          <div className="mt-2.5 border border-stone-200 rounded-xl overflow-hidden text-xs animate-in fade-in duration-200">
                            <table className="w-full text-left">
                              <thead className="bg-[#FAF8F5] border-b border-stone-200 text-[10px] uppercase font-bold text-stone-500">
                                <tr>
                                  <th className="py-2 px-3">Attempt #</th>
                                  <th className="py-2 px-3">Submitted On</th>
                                  <th className="py-2 px-3">Score Achieved</th>
                                  <th className="py-2 px-3">Result</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-stone-100">
                                {attemptsList.map((att, attIdx) => {
                                  const isPass = att.passed ?? (att.mcqScore >= 80);
                                  return (
                                    <tr key={att.id || attIdx} className="hover:bg-stone-50/60">
                                      <td className="py-2 px-3 font-mono font-bold text-stone-800">
                                        Attempt {attemptsList.length - attIdx}
                                      </td>
                                      <td className="py-2 px-3 text-stone-600">
                                        {att.submittedAt 
                                          ? new Date(att.submittedAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
                                          : 'Recently'}
                                      </td>
                                      <td className="py-2 px-3 font-black text-stone-900">
                                        {att.mcqScore}%
                                      </td>
                                      <td className="py-2 px-3">
                                        {isPass ? (
                                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                            ✓ Pass (≥80%)
                                          </span>
                                        ) : (
                                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800">
                                            ✗ Fail (&lt;80%)
                                          </span>
                                        )}
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    )}

                  </div>
                );
              })()}

              {/* Certificate & Actions Row */}
              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-t border-gray-100">
                
                {/* Certificate Status Left */}
                <div>
                  {course.certificate ? (
                    <div className="flex flex-wrap items-center gap-2.5">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold">
                        <Award className="w-4 h-4 text-emerald-600" />
                        <span>Serial: <strong className="font-mono">{course.certificate.serial}</strong></span>
                        <span className="text-emerald-600 font-extrabold">({course.certificate.score || 'Pass'})</span>
                      </div>
                      <Link 
                        href={`/verify/${course.certificate.serial}`}
                        target="_blank"
                        className="text-xs font-bold text-emerald-800 hover:text-emerald-950 underline inline-flex items-center gap-1"
                      >
                        <span>View Verification Page</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <Clock className="w-4 h-4 text-amber-500" />
                      <span>Exam Ready · Complete lessons and score 80% to earn your serial-numbered certificate.</span>
                    </div>
                  )}
                </div>

                {/* Direct Learning Actions */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                  <Link
                    href={`/courses/${course.slug}/lesson/${course.nextLessonId || 1}`}
                    className="px-6 py-3 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs sm:text-sm rounded-xl transition-all shadow-md shadow-emerald-900/15 inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <PlayCircle className="w-4 h-4" />
                    <span>{course.progressPercent > 0 ? 'Resume Lesson' : 'Start Course'}</span>
                  </Link>

                  {course.certificate ? (
                    <Link
                      href={`/verify/${course.certificate.serial}?print=1`}
                      target="_blank"
                      className="px-5 py-3 bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold text-xs sm:text-sm rounded-xl shadow-md transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Award className="w-4 h-4 text-stone-950" />
                      <span>Print / PDF Certificate</span>
                    </Link>
                  ) : (course.attemptsRemaining ?? 3) === 0 && !course.hasPassed ? (
                    <button
                      type="button"
                      disabled
                      className="px-5 py-3 bg-stone-100 text-stone-400 font-bold text-xs sm:text-sm rounded-xl border border-stone-200 inline-flex items-center justify-center gap-2 cursor-not-allowed"
                    >
                      <AlertTriangle className="w-4 h-4 text-stone-400" />
                      <span>3/3 Retakes Used</span>
                    </button>
                  ) : (
                    <Link
                      href={`/courses/${course.slug}/exam`}
                      className="px-5 py-3 bg-white hover:bg-stone-50 text-stone-900 font-bold text-xs sm:text-sm rounded-xl border border-stone-300 transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Award className="w-4 h-4 text-amber-600" />
                      <span>
                        {(course.attemptsCount ?? 0) > 0 
                          ? `Retake Exam (${course.attemptsRemaining ?? 2} Left)` 
                          : 'Take Final Exam'}
                      </span>
                    </Link>
                  )}
                </div>

              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
}
