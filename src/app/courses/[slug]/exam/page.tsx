'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  ArrowRight, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Award, 
  AlertCircle, 
  ShieldCheck, 
  Loader2, 
  Flag, 
  RotateCcw, 
  Sparkles, 
  Check, 
  ExternalLink,
  ChevronRight,
  BookOpen,
  HelpCircle,
  Eye,
  FileCheck,
  Download,
  Maximize2,
  Minimize2,
  AlertTriangle,
  Lock,
  Copy,
  ShieldAlert,
  BarChart3,
  Target,
  TrendingUp,
  Lightbulb,
  Filter,
  Printer,
  Search,
  ChevronDown,
  ChevronUp,
  Layers
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CertificateSocialShare from '@/components/CertificateSocialShare';
import { ExamQuestionClient } from '@/data/courses/question-bank';
import { DiagnosticReport } from '@/data/courses/diagnostic-engine';

export default function CourseExamPage() {
  const routerParams = useParams();
  const router = useRouter();

  const slug = (routerParams?.slug as string) || 'esg-basics-supply-chains';
  const courseTitle = slug.includes('carbon')
    ? 'Carbon Markets & I-RECs Fundamentals'
    : 'ESG Basics for Fashion & Manufacturing Supply Chains';

  // Exam States: 'briefing' | 'active' | 'submitting' | 'results'
  const [examState, setExamState] = useState<'briefing' | 'active' | 'submitting' | 'results'>('briefing');

  // Candidate identity
  const [candidateName, setCandidateName] = useState('');
  const [candidateEmail, setCandidateEmail] = useState('');

  // Live Admin-Configured Exam Settings
  const [liveConfig, setLiveConfig] = useState<{
    durationMinutes: number;
    maxAttempts: number;
    isUnlimitedRetakes: boolean;
    tabSwitchLimit: number;
    passingPercentage: number;
    totalQuestions: number;
  }>({
    durationMinutes: 120,
    maxAttempts: 3,
    isUnlimitedRetakes: false,
    tabSwitchLimit: 3,
    passingPercentage: 80,
    totalQuestions: 100,
  });

  // Attempt & Policy State
  const [attemptInfo, setAttemptInfo] = useState<{
    currentAttemptNumber?: number;
    maxAttempts?: number;
    attemptsRemaining?: number | string;
  }>({});

  // Questions and Session
  const [questions, setQuestions] = useState<ExamQuestionClient[]>([]);
  const [examSessionToken, setExamSessionToken] = useState<string | null>(null);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);

  // Active Exam Navigation State
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<{ [questionId: number]: string }>({});
  const [flagged, setFlagged] = useState<{ [questionId: number]: boolean }>({});

  // Timer: 120 minutes (7200 seconds)
  const [secondsRemaining, setSecondsRemaining] = useState<number>(120 * 60);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);

  // Results State
  const [evaluating, setEvaluating] = useState(false);
  const [examResult, setExamResult] = useState<{
    score: number;
    correctCount: number;
    totalQuestions: number;
    passingPercentage: number;
    passingMarks?: number;
    passed: boolean;
    attemptNumber?: number;
    maxAttempts?: number;
    attemptsRemaining?: number | string;
    certificate?: {
      id: string;
      serial: string;
      verificationUrl: string;
      score: string;
      learnerName: string;
      courseTitle: string;
    };
    proctoringSummary?: {
      tabSwitches: number;
      tabSwitchLimit?: number;
      status: string;
      incidentsCount: number;
    };
    diagnosticReport?: DiagnosticReport;
    message: string;
  } | null>(null);

  // Diagnostic Report Interactive State
  const [diagnosticTab, setDiagnosticTab] = useState<'breakdown' | 'weaknesses' | 'questions'>('breakdown');
  const [auditFilter, setAuditFilter] = useState<'all' | 'incorrect' | 'correct'>('all');
  const [auditSearch, setAuditSearch] = useState('');
  const [expandedQuestionId, setExpandedQuestionId] = useState<number | null>(null);

  // Proctoring & Integrity Engine State
  const [tabSwitches, setTabSwitches] = useState<number>(0);
  const [proctoringIncidents, setProctoringIncidents] = useState<Array<{ type: string; timestamp: number; details: string }>>([]);
  const [proctoringAlert, setProctoringAlert] = useState<{
    isOpen: boolean;
    level: 'warning' | 'urgent' | 'terminated';
    title: string;
    message: string;
    switchCount: number;
  } | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [clipboardNotice, setClipboardNotice] = useState<string | null>(null);
  const [acknowledgedProctoring, setAcknowledgedProctoring] = useState(false);
  const isSubmittingRef = useRef(false);
  const clipboardTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Show transient toast alert for clipboard/right-click violations
  const showClipboardNotice = (msg: string) => {
    if (clipboardTimeoutRef.current) {
      clearTimeout(clipboardTimeoutRef.current);
    }
    setClipboardNotice(msg);
    clipboardTimeoutRef.current = setTimeout(() => {
      setClipboardNotice(null);
    }, 3200);
  };

  // Fullscreen toggle handler
  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      } else {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
          setIsFullscreen(false);
        }
      }
    } catch {
      // User or browser may prevent fullscreen; non-blocking
    }
  };

  // Listen to fullscreen changes to keep state synchronized
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Fetch live admin-configured exam settings on mount
  useEffect(() => {
    let active = true;
    fetch(`/api/exam/start?courseSlug=${encodeURIComponent(slug)}`)
      .then((res) => res.json())
      .then((data) => {
        if (!active || !data?.success) return;
        setLiveConfig({
          durationMinutes: data.durationMinutes ?? 120,
          maxAttempts: data.maxAttempts ?? 3,
          isUnlimitedRetakes: Boolean(data.isUnlimitedRetakes),
          tabSwitchLimit: data.tabSwitchLimit ?? 3,
          passingPercentage: data.passingPercentage ?? 80,
          totalQuestions: data.totalQuestions ?? 100,
        });
      })
      .catch(() => {
        // Fallback to defaults if offline
      });
    return () => {
      active = false;
    };
  }, [slug]);

  // Read stored user from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('hestiya_user');
      if (stored) {
        const u = JSON.parse(stored);
        if (u) {
          setCandidateName(u.name || '');
          setCandidateEmail(u.email || '');
        }
      }
    } catch {
      // Ignore
    }
  }, []);

  const SESSION_STORAGE_KEY = `hestiya_exam_active_${slug}`;

  // Restore active session on mount if one was in progress
  useEffect(() => {
    try {
      const activeSessionStr = localStorage.getItem(SESSION_STORAGE_KEY);
      if (activeSessionStr) {
        const saved = JSON.parse(activeSessionStr);
        if (saved && saved.examSessionToken && saved.questions && saved.questions.length > 0) {
          const elapsedSecs = Math.floor((Date.now() - (saved.savedAt || Date.now())) / 1000);
          const remaining = Math.max(0, (saved.secondsRemaining || 7200) - elapsedSecs);
          if (remaining > 10) {
            setQuestions(saved.questions);
            setExamSessionToken(saved.examSessionToken);
            setAnswers(saved.answers || {});
            setFlagged(saved.flagged || {});
            setCurrentIndex(saved.currentIndex || 0);
            setSecondsRemaining(remaining);
            if (saved.candidateName) setCandidateName(saved.candidateName);
            if (saved.candidateEmail) setCandidateEmail(saved.candidateEmail);
            if (typeof saved.tabSwitches === 'number') setTabSwitches(saved.tabSwitches);
            if (Array.isArray(saved.proctoringIncidents)) setProctoringIncidents(saved.proctoringIncidents);
            if (saved.liveConfig) setLiveConfig(saved.liveConfig);
            setAcknowledgedProctoring(true);
            setExamState('active');
          } else {
            localStorage.removeItem(SESSION_STORAGE_KEY);
          }
        }
      }
    } catch {
      // Ignore parse errors
    }
  }, [slug, SESSION_STORAGE_KEY]);

  // Persist exam state to localStorage whenever answers, flagged, index, or proctoring state change
  useEffect(() => {
    if (examState === 'active' && examSessionToken && questions.length > 0) {
      try {
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({
          examSessionToken,
          questions,
          answers,
          flagged,
          currentIndex,
          secondsRemaining,
          savedAt: Date.now(),
          candidateName,
          candidateEmail,
          tabSwitches,
          proctoringIncidents,
          liveConfig,
        }));
      } catch {
        // Ignore storage errors
      }
    }
  }, [examState, examSessionToken, questions, answers, flagged, currentIndex, secondsRemaining, candidateName, candidateEmail, tabSwitches, proctoringIncidents, liveConfig, SESSION_STORAGE_KEY]);

  // Timer Countdown Effect
  useEffect(() => {
    if (examState !== 'active') return;

    const timer = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          // Auto submit when time runs out
          handleSubmitExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [examState]);

  // Format Seconds to HH:MM:SS
  const formatTime = (secs: number) => {
    const hours = Math.floor(secs / 3600);
    const minutes = Math.floor((secs % 3600) / 60);
    const seconds = secs % 60;
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  };

  // Live Tab-Switch & Window Blur Detection (Anti-Cheating Proctor)
  useEffect(() => {
    if (examState !== 'active') return;

    const handleVisibilityChange = () => {
      if (isSubmittingRef.current || isSubmitModalOpen) return;

      if (document.hidden) {
        const timestamp = Date.now();
        setTabSwitches((prev) => {
          const nextCount = prev + 1;
          const newIncident = {
            type: 'TAB_BLUR_OR_SWITCH',
            timestamp,
            details: `Candidate departed from active exam window (Incident #${nextCount}).`,
          };
          setProctoringIncidents((prevIncidents) => [...prevIncidents, newIncident]);

          const maxSwitches = liveConfig.tabSwitchLimit;

          if (maxSwitches > 0 && nextCount >= maxSwitches) {
            setProctoringAlert({
              isOpen: true,
              level: 'terminated',
              title: `Examination Disqualified & Auto-Submitted (${nextCount} of ${maxSwitches})`,
              message: `You have exceeded the maximum allowable window departures (${maxSwitches}/${maxSwitches}). Your exam has been locked and automatically submitted for evaluation.`,
              switchCount: nextCount,
            });
            // Trigger automatic submission on reaching tab-switch limit
            handleSubmitExam();
          } else if (maxSwitches > 0 && nextCount === maxSwitches - 1) {
            setProctoringAlert({
              isOpen: true,
              level: 'urgent',
              title: `CRITICAL WARNING: Final Departure Warning (${nextCount} of ${maxSwitches})`,
              message: 'One additional window departure will trigger immediate examination disqualification and auto-submission of your current answers.',
              switchCount: nextCount,
            });
          } else {
            setProctoringAlert({
              isOpen: true,
              level: 'warning',
              title: maxSwitches > 0
                ? `Warning: Window Departure Detected (${nextCount} of ${maxSwitches})`
                : `Notice: Window Departure Logged (#${nextCount})`,
              message: 'Navigating away from the active examination tab or switching applications is strictly prohibited. Your activity has been logged in your candidate audit trail.',
              switchCount: nextCount,
            });
          }

          return nextCount;
        });
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [examState, isSubmitModalOpen, liveConfig.tabSwitchLimit]);

  // Start Exam: Calls /api/exam/start
  const handleStartExam = async () => {
    if (!candidateName.trim()) {
      setStartError('Please enter your full name as you wish it to appear on your certificate.');
      return;
    }

    if (!acknowledgedProctoring) {
      setStartError('Please review and check the proctoring & examination integrity agreement before starting.');
      return;
    }

    setLoadingQuestions(true);
    setStartError(null);
    setTabSwitches(0);
    setProctoringIncidents([]);
    setProctoringAlert(null);
    isSubmittingRef.current = false;

    try {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignore
    }

    try {
      const res = await fetch('/api/exam/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseSlug: slug,
          learnerEmail: candidateEmail.trim() || undefined,
          learnerName: candidateName.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success || !data.questions) {
        throw new Error(data.error || 'Failed to start examination session.');
      }

      const resolvedDuration = data.durationMinutes || liveConfig.durationMinutes || 120;
      setLiveConfig({
        durationMinutes: resolvedDuration,
        maxAttempts: data.maxAttempts ?? liveConfig.maxAttempts,
        isUnlimitedRetakes: Boolean(data.isUnlimitedRetakes),
        tabSwitchLimit: data.tabSwitchLimit ?? liveConfig.tabSwitchLimit,
        passingPercentage: data.passingPercentage ?? liveConfig.passingPercentage,
        totalQuestions: data.totalQuestions ?? data.questions.length,
      });

      setQuestions(data.questions);
      setExamSessionToken(data.examSessionToken);
      setAttemptInfo({
        currentAttemptNumber: data.currentAttemptNumber,
        maxAttempts: data.maxAttempts,
        attemptsRemaining: data.attemptsRemaining,
      });
      setSecondsRemaining(resolvedDuration * 60);
      setAnswers({});
      setFlagged({});
      setCurrentIndex(0);
      setExamState('active');

      // Attempt to enter fullscreen smoothly on user interaction
      try {
        if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
          setIsFullscreen(true);
        }
      } catch {
        // Non-blocking if browser policies restrict
      }

    } catch (err: unknown) {
      setStartError(err instanceof Error ? err.message : 'An error occurred while preparing your exam.');
    } finally {
      setLoadingQuestions(false);
    }
  };

  // Record Answer
  const handleSelectOption = (questionId: number, optionKey: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: optionKey,
    }));
  };

  // Toggle Flag for Review
  const handleToggleFlag = (questionId: number) => {
    setFlagged((prev) => ({
      ...prev,
      [questionId]: !prev[questionId],
    }));
  };

  // Submit Exam: Calls /api/exam/submit
  const handleSubmitExam = async () => {
    isSubmittingRef.current = true;
    setIsSubmitModalOpen(false);
    setExamState('submitting');
    setEvaluating(true);

    try {
      const res = await fetch('/api/exam/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          examSessionToken,
          answers,
          courseSlug: slug,
          learnerName: candidateName,
          learnerEmail: candidateEmail,
          proctoringData: {
            tabSwitches,
            incidents: proctoringIncidents,
            fullScreenMaintained: isFullscreen,
          },
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to submit examination.');
      }

      try {
        localStorage.removeItem(SESSION_STORAGE_KEY);
      } catch {
        // Ignore
      }

      setExamResult(data);
      if (data.diagnosticReport) {
        try {
          localStorage.setItem(`hestiya_diagnostic_${slug}`, JSON.stringify(data.diagnosticReport));
          localStorage.setItem(`hestiya_latest_exam_${slug}`, JSON.stringify({
            score: data.score,
            passed: data.passed,
            attemptNumber: data.attemptNumber,
            timestamp: new Date().toISOString()
          }));
        } catch {
          // Ignore
        }
      }
      setExamState('results');

    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Error evaluating examination. Please try again.');
      setExamState('active');
    } finally {
      setEvaluating(false);
    }
  };

  const currentQ = questions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const flaggedCount = Object.values(flagged).filter(Boolean).length;
  const unansweredCount = questions.length - answeredCount;

  return (
    <div className="min-h-screen bg-[#FDFBF7] font-sans selection:bg-[#15803d] selection:text-white flex flex-col justify-between text-[#1F2937]">
      
      {/* 1. Header Navigation */}
      <Header />

      {/* ==================================================================== */}
      {/* SCREEN 1: PRE-EXAM BRIEFING & CANDIDATE REGISTRATION                 */}
      {/* ==================================================================== */}
      {examState === 'briefing' && (
        <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 flex-1 w-full space-y-8">
          
          <div className="text-center space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
              Capstone Certification Assessment
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-stone-950 font-serif tracking-tight">
              Final Examination Portal
            </h1>
            <p className="text-stone-600 text-sm sm:text-base max-w-2xl mx-auto">
              {courseTitle}
            </p>
          </div>

          <div className="bg-white rounded-3xl border border-stone-200 p-6 sm:p-10 shadow-xl space-y-8">
            
            {/* Exam Rules & Specs Grid */}
            <div className="grid sm:grid-cols-2 md:grid-cols-5 gap-3 text-center">
              <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200">
                <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block mb-1">
                  Questions
                </span>
                <span className="text-xl sm:text-2xl font-black text-stone-900 font-serif">{liveConfig.totalQuestions} MCQs</span>
                <span className="text-[10px] text-stone-500 block mt-0.5">From 500 pool</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200">
                <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block mb-1">
                  Time Allowed
                </span>
                <span className="text-xl sm:text-2xl font-black text-stone-900 font-serif">{liveConfig.durationMinutes} Mins</span>
                <span className="text-[10px] text-stone-500 block mt-0.5">
                  {liveConfig.durationMinutes >= 60
                    ? `${Math.round((liveConfig.durationMinutes / 60) * 10) / 10} Hours timed`
                    : `${liveConfig.durationMinutes} Mins timed`}
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200">
                <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block mb-1">
                  Passing Cutoff
                </span>
                <span className="text-xl sm:text-2xl font-black text-emerald-700 font-serif">{liveConfig.passingPercentage}% Score</span>
                <span className="text-[10px] text-stone-500 block mt-0.5">
                  {Math.round((liveConfig.passingPercentage / 100) * liveConfig.totalQuestions)}/{liveConfig.totalQuestions} to pass
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200">
                <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block mb-1">
                  Re-attempt Limit
                </span>
                <span className="text-xl sm:text-2xl font-black text-blue-700 font-serif">
                  {liveConfig.isUnlimitedRetakes ? 'Unlimited' : `${liveConfig.maxAttempts} Attempts`}
                </span>
                <span className="text-[10px] text-stone-500 block mt-0.5">Free retakes</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 sm:col-span-2 md:col-span-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block mb-1">
                  Credential
                </span>
                <span className="text-xl sm:text-2xl font-black text-amber-700 font-serif">Instant</span>
                <span className="text-[10px] text-stone-500 block mt-0.5">Serial-coded cert</span>
              </div>
            </div>

            {/* Candidate Verification Form */}
            <div className="p-6 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-950">
                <ShieldCheck className="w-5 h-5 text-emerald-700" />
                <span>Verify Your Candidate Profile for Official Certificate Issuance</span>
              </div>
              
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Candidate Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={candidateName}
                    onChange={(e) => setCandidateName(e.target.value)}
                    placeholder="e.g. Rachel Adams"
                    className="w-full px-3.5 py-2.5 bg-white border border-stone-300 rounded-xl text-sm font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-700"
                  />
                  <span className="text-[11px] text-stone-500 mt-0.5 block">
                    This exact name will be permanently registered on your blockchain/serial certificate.
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Student Email Address
                  </label>
                  <input
                    type="email"
                    value={candidateEmail}
                    onChange={(e) => setCandidateEmail(e.target.value)}
                    placeholder="rachel@company.com"
                    className="w-full px-3.5 py-2.5 bg-white border border-stone-300 rounded-xl text-sm font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-700"
                  />
                  <span className="text-[11px] text-stone-500 mt-0.5 block">
                    Used to record your exam attempt in your student portal dashboard.
                  </span>
                </div>
              </div>
            </div>

            {/* Security & Instructions Callout */}
            <div className="space-y-2 text-xs text-stone-600">
              <span className="font-bold text-stone-800 uppercase tracking-wider block">Important Examination Instructions & Rules:</span>
              <ul className="space-y-1.5 list-disc pl-5">
                <li><strong>Dynamic {liveConfig.totalQuestions}-Question Selection:</strong> Every student receives a unique paper of {liveConfig.totalQuestions} questions dynamically sampled from our 500-question pool, with questions and answer options shuffled in random order.</li>
                <li><strong>Passing Standard:</strong> You must score at least <strong>{liveConfig.passingPercentage}% ({Math.round((liveConfig.passingPercentage / 100) * liveConfig.totalQuestions)} out of {liveConfig.totalQuestions} marks)</strong> to pass and earn your credential. Each question carries 1 mark. There is <strong>no negative marking</strong>.</li>
                <li><strong>Re-attempt Limit:</strong> {liveConfig.isUnlimitedRetakes ? <><strong>Unlimited examination attempts</strong> are allowed per enrolment.</> : <>Up to <strong>{liveConfig.maxAttempts} examination attempts</strong> are allowed per enrolment.</>} If you do not meet the {liveConfig.passingPercentage}% passing cutoff, you can retake the assessment; each retake automatically generates a completely fresh randomized {liveConfig.totalQuestions}-question paper.</li>
                <li><strong>Proctoring Tab-Switch Limit:</strong> Switching tabs or leaving the exam window is monitored. {liveConfig.tabSwitchLimit > 0 ? <>Exceeding <strong>{liveConfig.tabSwitchLimit} window departures</strong> triggers automatic disqualification and submission.</> : <>All window departures are logged in your audit trail.</>}</li>
                <li><strong>Auto-Save & Navigation:</strong> You can jump freely between questions using the Question Navigator palette on the right. Your selections auto-save instantly.</li>
                <li><strong>Instant Issuance:</strong> Upon scoring {liveConfig.passingPercentage}% or above, your official cryptographically verifiable certificate is issued immediately with a unique serial number and public verification link.</li>
              </ul>
            </div>

            {/* Proctoring & Integrity Protocol Card */}
            <div className="p-6 rounded-2xl bg-amber-50/60 border border-amber-200/80 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-bold text-stone-900">
                  <ShieldAlert className="w-5 h-5 text-amber-600" />
                  <span>Automated Proctoring & Anti-Cheating Protocol</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-200">
                  Real-time Integrity Audit
                </span>
              </div>

              <div className="grid sm:grid-cols-2 gap-3 text-xs text-stone-600">
                <div className="p-3 bg-white/80 rounded-xl border border-amber-200/60 space-y-1">
                  <span className="font-bold text-stone-900 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600" /> Window & Tab Monitoring
                  </span>
                  <p className="text-[11px] text-stone-500">
                    Maximum <strong>3 window departures</strong> allowed. Exceeding 3 departures triggers immediate disqualification and auto-submission.
                  </p>
                </div>

                <div className="p-3 bg-white/80 rounded-xl border border-amber-200/60 space-y-1">
                  <span className="font-bold text-stone-900 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-amber-600" /> Clipboard & Copy Protection
                  </span>
                  <p className="text-[11px] text-stone-500">
                    Text selection, copying questions, and right-click context menus are restricted during active examination.
                  </p>
                </div>

                <div className="p-3 bg-white/80 rounded-xl border border-amber-200/60 space-y-1">
                  <span className="font-bold text-stone-900 flex items-center gap-1.5">
                    <Maximize2 className="w-3.5 h-3.5 text-amber-600" /> Fullscreen Recommended
                  </span>
                  <p className="text-[11px] text-stone-500">
                    Assessment is optimized for full-screen focus. Window states are logged continuously.
                  </p>
                </div>

                <div className="p-3 bg-white/80 rounded-xl border border-amber-200/60 space-y-1">
                  <span className="font-bold text-stone-900 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-600" /> Permanent Audit Trail
                  </span>
                  <p className="text-[11px] text-stone-500">
                    Audit logs are securely serialized with your attempt and reviewed for certificate verification.
                  </p>
                </div>
              </div>

              {/* Mandatory Acknowledgment Checkbox */}
              <label className="flex items-start gap-3 p-4 bg-white rounded-xl border-2 border-amber-300/80 cursor-pointer hover:bg-amber-50/50 transition-colors">
                <input
                  type="checkbox"
                  checked={acknowledgedProctoring}
                  onChange={(e) => setAcknowledgedProctoring(e.target.checked)}
                  className="mt-0.5 w-4 h-4 text-emerald-700 rounded border-stone-300 focus:ring-emerald-600 cursor-pointer"
                />
                <span className="text-xs text-stone-800 leading-relaxed font-semibold">
                  I agree to adhere to the <strong>Examination Integrity & Anti-Cheating Protocol</strong>. I acknowledge that window departures are tracked, clipboard actions are locked, and exceeding 3 tab switches will result in immediate examination termination and auto-submission.
                </span>
              </label>
            </div>

            {startError && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{startError}</span>
              </div>
            )}

            {/* Start Button */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-stone-200">
              <Link
                href={`/courses/${slug}`}
                className="text-xs font-bold text-stone-600 hover:text-stone-900 inline-flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" /> Return to Course Syllabus
              </Link>

              <button
                type="button"
                onClick={handleStartExam}
                disabled={loadingQuestions}
                className="w-full sm:w-auto px-8 py-4 bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-sm rounded-2xl shadow-lg shadow-emerald-950/20 transition-all inline-flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed transform active:scale-95"
              >
                {loadingQuestions ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Generating Your Unique 100-Question Paper...
                  </>
                ) : (
                  <>
                    <span>Begin 100-Question Examination</span>
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </div>

          </div>
        </main>
      )}

      {/* ==================================================================== */}
      {/* SCREEN 2: ACTIVE 100-QUESTION TIMED EXAMINATION INTERFACE            */}
      {/* ==================================================================== */}
      {examState === 'active' && currentQ && (
        <div 
          className="flex-1 flex flex-col w-full select-none"
          onContextMenu={(e) => {
            e.preventDefault();
            showClipboardNotice('Right-click context menu is restricted during the active examination.');
          }}
          onCopy={(e) => {
            e.preventDefault();
            showClipboardNotice('Copying exam questions or choices is disabled by proctoring policies.');
          }}
          onCut={(e) => {
            e.preventDefault();
            showClipboardNotice('Cutting text is restricted.');
          }}
        >
          
          {/* Sticky Top Bar: Timer, Proctoring, Progress & Quick Submit */}
          <div className="sticky top-20 z-30 bg-white border-b border-stone-200 shadow-xs">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
              
              <div className="flex items-center gap-3">
                <span className="font-serif font-black text-sm sm:text-base text-stone-900 truncate">
                  Question {currentIndex + 1} of {questions.length}
                </span>
                <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full text-xs font-bold bg-stone-100 text-stone-600 border border-stone-200">
                  Answered: {answeredCount}/{questions.length}
                </span>
              </div>

              {/* Proctoring Status Live Indicator & Fullscreen Focus Toggle */}
              <div className="flex items-center gap-2">
                <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-stone-100 border border-stone-200 text-xs">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600"></span>
                  </span>
                  <span className="font-bold text-stone-700">Proctoring</span>
                  <span className="text-stone-300">|</span>
                  <span className={`font-mono font-bold ${tabSwitches > 0 ? 'text-amber-600' : 'text-stone-500'}`}>
                    {liveConfig.tabSwitchLimit > 0
                      ? `${tabSwitches}/${liveConfig.tabSwitchLimit} Departures`
                      : `${tabSwitches} Departures`}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={toggleFullscreen}
                  title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen Focus'}
                  className="p-2 rounded-xl border border-stone-200 hover:bg-stone-100 text-stone-700 transition-colors cursor-pointer"
                >
                  {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
              </div>

              {/* Timer Display */}
              <div className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl font-mono text-sm sm:text-base font-extrabold border ${
                secondsRemaining < 600
                  ? 'bg-red-50 text-red-700 border-red-300 animate-pulse'
                  : 'bg-stone-900 text-white border-stone-800'
              }`}>
                <Clock className="w-4 h-4 text-emerald-400" />
                <span>{formatTime(secondsRemaining)}</span>
              </div>

              {/* Submit CTA */}
              <button
                type="button"
                onClick={() => setIsSubmitModalOpen(true)}
                className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs transition-all cursor-pointer"
              >
                Submit Exam
              </button>

            </div>
          </div>

          {/* Critical Time Alerts Banner */}
          {secondsRemaining <= 120 && (
            <div className="bg-red-600 text-white text-xs font-bold px-4 py-2 text-center animate-pulse flex items-center justify-center gap-2 shadow-sm">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>CRITICAL TIME ALERT: Less than 2 minutes remaining! Finalize your answers immediately. Assessment will auto-submit when the countdown expires.</span>
            </div>
          )}
          {secondsRemaining > 120 && secondsRemaining <= 600 && (
            <div className="bg-amber-500 text-stone-950 text-xs font-bold px-4 py-2 text-center flex items-center justify-center gap-2 shadow-sm">
              <Clock className="w-4 h-4 shrink-0" />
              <span>Time Advisory: 10 minutes remaining. Verify your flagged questions before the timer reaches 00:00.</span>
            </div>
          )}

          {/* Main Exam Workspace: 2-Column (Question + Palette) */}
          <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex-1 w-full grid lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Area: Current Question Card */}
            <div className="lg:col-span-8 bg-white rounded-3xl border border-stone-200 p-6 sm:p-10 shadow-sm space-y-6">
              
              <div className="flex items-center justify-between border-b border-stone-100 pb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                  {currentQ.topic || 'Curriculum Competency'}
                </span>

                <button
                  type="button"
                  onClick={() => handleToggleFlag(currentQ.id)}
                  className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full border transition-colors cursor-pointer ${
                    flagged[currentQ.id]
                      ? 'bg-amber-100 text-amber-900 border-amber-300'
                      : 'bg-stone-50 text-stone-600 hover:bg-stone-100 border-stone-200'
                  }`}
                >
                  <Flag className={`w-3.5 h-3.5 ${flagged[currentQ.id] ? 'fill-amber-600 text-amber-600' : ''}`} />
                  <span>{flagged[currentQ.id] ? 'Flagged for Review' : 'Mark for Review'}</span>
                </button>
              </div>

              {/* Question Stem */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-stone-400 font-mono">Q{currentIndex + 1}.</span>
                <h2 className="text-xl sm:text-2xl font-bold text-stone-950 font-serif leading-snug">
                  {currentQ.stem}
                </h2>
              </div>

              {/* 4 Radio Options */}
              <div className="space-y-3 pt-2">
                {currentQ.options.map((opt) => {
                  const isSelected = answers[currentQ.id] === opt.key;
                  return (
                    <button
                      type="button"
                      key={opt.key}
                      onClick={() => handleSelectOption(currentQ.id, opt.key)}
                      className={`w-full text-left p-4 rounded-2xl border transition-all flex items-start gap-3.5 cursor-pointer ${
                        isSelected
                          ? 'border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-600/20 text-emerald-950 font-semibold shadow-xs'
                          : 'border-stone-200 bg-stone-50/40 hover:bg-stone-50 hover:border-stone-300 text-stone-800'
                      }`}
                    >
                      <span className={`w-6 h-6 rounded-lg font-bold text-xs flex items-center justify-center shrink-0 uppercase transition-colors ${
                        isSelected
                          ? 'bg-emerald-700 text-white'
                          : 'bg-white border border-stone-300 text-stone-600'
                      }`}>
                        {opt.key}
                      </span>
                      <span className="text-sm leading-relaxed pt-0.5">
                        {opt.text}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Bottom Card Navigation */}
              <div className="pt-6 border-t border-stone-100 flex items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                  className="px-5 py-2.5 rounded-xl border border-stone-300 hover:bg-stone-100 disabled:opacity-40 disabled:cursor-not-allowed text-stone-800 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" /> Previous
                </button>

                <div className="text-xs text-stone-400 font-medium">
                  {answers[currentQ.id] ? 'Answer recorded' : 'Select an answer'}
                </div>

                <button
                  type="button"
                  disabled={currentIndex === questions.length - 1}
                  onClick={() => setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1))}
                  className="px-6 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  Next <ArrowRight className="w-4 h-4" />
                </button>
              </div>

            </div>

            {/* Right Area: 100-Question Palette Navigator */}
            <div className="lg:col-span-4 bg-white rounded-3xl border border-stone-200 p-5 shadow-sm space-y-4">
              
              <div className="space-y-1">
                <h3 className="font-bold text-sm text-stone-900 font-serif">Question Navigator</h3>
                <p className="text-[11px] text-stone-500">Jump to any question instantly</p>
              </div>

              {/* Status Legend */}
              <div className="flex flex-wrap items-center gap-3 text-[10px] font-bold pb-2 border-b border-stone-100">
                <span className="inline-flex items-center gap-1">
                  <span className="w-3 h-3 rounded bg-emerald-700 inline-block" /> Answered ({answeredCount})
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-3 h-3 rounded bg-amber-400 inline-block" /> Flagged ({flaggedCount})
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-3 h-3 rounded bg-stone-100 border border-stone-300 inline-block" /> Unanswered ({unansweredCount})
                </span>
              </div>

              {/* 100 Question Grid */}
              <div className="grid grid-cols-5 sm:grid-cols-10 lg:grid-cols-5 gap-1.5 max-h-[460px] overflow-y-auto p-1">
                {questions.map((q, idx) => {
                  const isAnswered = answers[q.id] !== undefined;
                  const isFlagged = flagged[q.id];
                  const isCurrent = idx === currentIndex;

                  let btnStyle = 'bg-stone-50 text-stone-600 hover:bg-stone-100 border-stone-200';
                  if (isAnswered) {
                    btnStyle = 'bg-emerald-700 text-white border-emerald-800 font-bold';
                  }
                  if (isFlagged) {
                    btnStyle = 'bg-amber-400 text-stone-950 border-amber-500 font-extrabold ring-1 ring-amber-400';
                  }
                  if (isCurrent) {
                    btnStyle += ' ring-2 ring-emerald-500 ring-offset-1 font-black';
                  }

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      className={`h-9 rounded-xl border text-xs transition-all flex items-center justify-center cursor-pointer ${btnStyle}`}
                      title={`Question ${idx + 1}`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setIsSubmitModalOpen(true)}
                  className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer"
                >
                  Review & Final Submit
                </button>
              </div>

            </div>

          </main>

        </div>
      )}

      {/* ==================================================================== */}
      {/* SUBMISSION CONFIRMATION MODAL                                        */}
      {/* ==================================================================== */}
      {isSubmitModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-stone-200 text-center space-y-6">
            
            <div className="w-14 h-14 bg-amber-100 text-amber-800 rounded-2xl flex items-center justify-center mx-auto">
              <HelpCircle className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h3 className="text-2xl font-bold text-stone-950 font-serif">Submit Examination?</h3>
              <p className="text-xs sm:text-sm text-stone-600">
                You are about to submit your examination for instant automated grading.
              </p>
            </div>

            {/* Summary Statistics */}
            <div className="grid grid-cols-3 gap-2 bg-stone-50 p-3.5 rounded-2xl border border-stone-200 text-xs">
              <div>
                <span className="text-stone-400 text-[10px] uppercase font-bold block">Answered</span>
                <span className="text-base font-extrabold text-emerald-700">{answeredCount}</span>
              </div>
              <div>
                <span className="text-stone-400 text-[10px] uppercase font-bold block">Flagged</span>
                <span className="text-base font-extrabold text-amber-700">{flaggedCount}</span>
              </div>
              <div>
                <span className="text-stone-400 text-[10px] uppercase font-bold block">Unanswered</span>
                <span className="text-base font-extrabold text-stone-700">{unansweredCount}</span>
              </div>
            </div>

            {unansweredCount > 0 && (
              <p className="text-xs text-amber-800 bg-amber-50 p-2.5 rounded-xl border border-amber-200">
                Notice: You have <strong>{unansweredCount} unanswered questions</strong>. Unanswered questions receive 0 points.
              </p>
            )}

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsSubmitModalOpen(false)}
                className="w-1/2 py-3 rounded-xl border border-stone-300 hover:bg-stone-100 text-stone-800 text-xs font-bold transition-all cursor-pointer"
              >
                Continue Exam
              </button>
              <button
                type="button"
                onClick={handleSubmitExam}
                className="w-1/2 py-3 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-extrabold rounded-xl shadow-md transition-all cursor-pointer"
              >
                Yes, Submit Now
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* PROCTORING ALERT & TERMINATION MODAL                                 */}
      {/* ==================================================================== */}
      {proctoringAlert && proctoringAlert.isOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border-2 border-amber-400 text-center space-y-6">
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto ${
              proctoringAlert.level === 'terminated' 
                ? 'bg-red-100 text-red-700' 
                : 'bg-amber-100 text-amber-800'
            }`}>
              <ShieldAlert className="w-9 h-9" />
            </div>

            <div className="space-y-2">
              <span className={`text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full ${
                proctoringAlert.level === 'terminated'
                  ? 'bg-red-100 text-red-800 border border-red-300'
                  : 'bg-amber-100 text-amber-900 border border-amber-300'
              }`}>
                Proctoring Violation: {proctoringAlert.switchCount} of 3 Departures
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-stone-950 font-serif pt-1">
                {proctoringAlert.title}
              </h3>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                {proctoringAlert.message}
              </p>
            </div>

            <div className="p-3.5 bg-stone-50 rounded-xl border border-stone-200 text-xs text-stone-600 text-left space-y-1 font-mono">
              <div>• <strong>Integrity Rule:</strong> Maximum 3 window blurs or tab navigations allowed.</div>
              <div>• <strong>Current Incident Count:</strong> {proctoringAlert.switchCount} / 3 logged.</div>
              <div>• <strong>Recorded Action:</strong> Timestamped & submitted with final attempt record.</div>
            </div>

            <div className="pt-2">
              {proctoringAlert.level === 'terminated' ? (
                <button
                  type="button"
                  onClick={() => setProctoringAlert(null)}
                  className="w-full py-3.5 bg-red-700 hover:bg-red-800 text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-lg transition-all cursor-pointer"
                >
                  Acknowledge Disqualification & View Results
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setProctoringAlert(null)}
                  className="w-full py-3.5 bg-stone-900 hover:bg-stone-800 text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-lg transition-all cursor-pointer"
                >
                  I Understand — Return to Active Exam
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TRANSIENT CLIPBOARD / CONTEXT MENU NOTICE TOAST                      */}
      {/* ==================================================================== */}
      {clipboardNotice && (
        <div className="fixed bottom-6 right-6 z-50 bg-stone-900/95 text-white text-xs font-semibold px-4 py-3 rounded-2xl border border-stone-700 shadow-2xl flex items-center gap-2.5 animate-in fade-in slide-in-from-bottom-2">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{clipboardNotice}</span>
        </div>
      )}

      {/* ==================================================================== */}
      {/* SCREEN 3: EVALUATION LOADING                                         */}
      {/* ==================================================================== */}
      {examState === 'submitting' && (
        <main className="max-w-md mx-auto px-4 py-24 text-center space-y-4 my-auto">
          <Loader2 className="w-12 h-12 animate-spin text-emerald-700 mx-auto" />
          <h2 className="text-2xl font-bold text-stone-950 font-serif">Evaluating Your 100 Answers...</h2>
          <p className="text-xs text-stone-500">
            Matching answers against the server-side audit key and computing your official passing score.
          </p>
        </main>
      )}

      {/* ==================================================================== */}
      {/* SCREEN 4: FINAL RESULTS & CERTIFICATE CLAIM                          */}
      {/* ==================================================================== */}
      {examState === 'results' && examResult && (
        <main className="max-w-5xl mx-auto px-4 sm:px-6 py-12 flex-1 w-full space-y-8 animate-in zoom-in-95 duration-200">
          
          <div className="bg-white rounded-3xl border-2 border-emerald-300 p-8 sm:p-12 shadow-xl text-center space-y-8">
            
            {examResult.passed ? (
              /* PASSED STATE */
              <>
                <div className="w-20 h-20 bg-emerald-100 text-emerald-700 rounded-3xl flex items-center justify-center mx-auto shadow-sm">
                  <CheckCircle2 className="w-12 h-12" />
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-black uppercase tracking-widest text-emerald-700 block">
                    Examination Passed • Credential Issued
                  </span>
                  <h1 className="text-3xl sm:text-4xl font-extrabold text-stone-950 font-serif">
                    Congratulations, {candidateName}!
                  </h1>
                  <p className="text-sm text-stone-600 max-w-lg mx-auto">
                    You have successfully passed the comprehensive examination for <br />
                    <strong className="text-stone-900 font-bold">{courseTitle}</strong>.
                  </p>
                </div>

                {/* Score Showcase */}
                <div className="grid grid-cols-3 gap-4 max-w-md mx-auto bg-stone-50 p-5 rounded-2xl border border-stone-200">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400 block">Your Score</span>
                    <span className="text-3xl font-black text-emerald-700 font-serif">{examResult.score}%</span>
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400 block">Correct</span>
                    <span className="text-3xl font-black text-stone-900 font-serif">{examResult.correctCount}/100</span>
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400 block">Required</span>
                    <span className="text-3xl font-black text-stone-500 font-serif">80%</span>
                  </div>
                </div>

                {/* Proctoring Integrity Summary Box */}
                {examResult.proctoringSummary && (
                  <div className="max-w-md mx-auto p-4 rounded-2xl bg-stone-50 border border-stone-200 text-left flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-xl shrink-0 ${
                        examResult.proctoringSummary.status === 'CLEAN'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        <ShieldCheck className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-stone-900 flex items-center gap-2">
                          <span>Proctoring Integrity Verification</span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                            examResult.proctoringSummary.status === 'CLEAN'
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : 'bg-amber-100 text-amber-800 border border-amber-300'
                          }`}>
                            {examResult.proctoringSummary.status === 'CLEAN' ? 'Verified Clean' : 'Flagged for Review'}
                          </span>
                        </div>
                        <p className="text-[11px] text-stone-500 mt-0.5">
                          {examResult.proctoringSummary.status === 'CLEAN'
                            ? '0 window departures detected. Strict anti-cheating compliance maintained.'
                            : `${examResult.proctoringSummary.tabSwitches} window departure(s) logged during test.`}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-[10px] font-bold text-stone-400 block uppercase">Departures</span>
                      <span className="text-sm font-black text-stone-800">
                        {examResult.proctoringSummary.tabSwitches} / {examResult.proctoringSummary.tabSwitchLimit ?? liveConfig.tabSwitchLimit}
                      </span>
                    </div>
                  </div>
                )}

                {/* Issued Certificate Details */}
                {examResult.certificate && (
                  <div className="p-6 bg-emerald-50/80 rounded-2xl border border-emerald-200 text-left space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs font-bold text-emerald-950">
                        <Award className="w-4 h-4 text-emerald-700" />
                        <span>Official Registered Certificate</span>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-200 text-emerald-900">
                        Status: Valid
                      </span>
                    </div>

                    <div className="bg-white p-3.5 rounded-xl border border-emerald-200 font-mono text-xs space-y-1">
                      <div><span className="text-stone-400">Recipient:</span> <strong className="text-stone-900">{examResult.certificate.learnerName}</strong></div>
                      <div><span className="text-stone-400">Certificate Serial:</span> <strong className="text-emerald-800 font-bold">{examResult.certificate.serial}</strong></div>
                      <div><span className="text-stone-400">Score Recorded:</span> <strong className="text-stone-900">{examResult.certificate.score}</strong></div>
                    </div>

                    <div className="flex flex-col sm:flex-row flex-wrap items-center gap-3 pt-2">
                      <Link
                        href={`${examResult.certificate.verificationUrl}?print=1`}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full sm:w-auto px-6 py-3 bg-[#F59E0B] hover:bg-[#D97706] text-stone-950 rounded-xl text-xs font-bold shadow-md transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                        <span>Download / Print PDF</span>
                      </Link>

                      <Link
                        href={examResult.certificate.verificationUrl}
                        className="w-full sm:w-auto px-6 py-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow-md transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>View Public Verifiable Credential</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>

                      <Link
                        href="/dashboard"
                        className="w-full sm:w-auto px-6 py-3 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-xs font-bold transition-all inline-flex items-center justify-center cursor-pointer"
                      >
                        Go to Student Dashboard
                      </Link>
                    </div>

                    {/* LinkedIn 1-Click Credential & Social Sharing */}
                    <div className="pt-3 border-t border-emerald-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <span className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                        <span>Add Credential to LinkedIn & Share:</span>
                      </span>
                      <CertificateSocialShare
                        serial={examResult.certificate.serial}
                        courseTitle={examResult.certificate.courseTitle}
                        learnerName={examResult.certificate.learnerName}
                        score={examResult.certificate.score}
                      />
                    </div>
                  </div>
                )}
              </>
            ) : (
              /* FAILED / RETAKE STATE */
              <>
                <div className="w-20 h-20 bg-amber-100 text-amber-800 rounded-3xl flex items-center justify-center mx-auto shadow-sm">
                  <XCircle className="w-12 h-12" />
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-black uppercase tracking-widest text-amber-800 block">
                    Passing Standard Not Reached
                  </span>
                  <h1 className="text-3xl sm:text-4xl font-extrabold text-stone-950 font-serif">
                    You Scored {examResult.score}%
                  </h1>
                  <p className="text-sm text-stone-600 max-w-lg mx-auto">
                    The passing cutoff is <strong>80% (80 correct answers)</strong>. You answered {examResult.correctCount} of 100 questions correctly.
                  </p>
                </div>

                {/* Attempt Status Metric Box */}
                <div className="grid grid-cols-3 gap-3 max-w-md mx-auto bg-stone-50 p-4 rounded-2xl border border-stone-200 text-center">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block">Your Score</span>
                    <span className="text-2xl font-black text-amber-700 font-serif">{examResult.score}%</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block">Attempt</span>
                    <span className="text-2xl font-black text-stone-900 font-serif">
                      {examResult.attemptNumber || 1} / {examResult.maxAttempts || 3}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block">Retakes Left</span>
                    <span className={`text-2xl font-black font-serif ${
                      (examResult.attemptsRemaining === 0 || examResult.attemptsRemaining === '0')
                        ? 'text-red-600'
                        : 'text-emerald-700'
                    }`}>
                      {examResult.attemptsRemaining ?? 2}
                    </span>
                  </div>
                </div>

                {/* Proctoring Integrity Summary Box */}
                {examResult.proctoringSummary && (
                  <div className="max-w-md mx-auto p-4 rounded-2xl bg-stone-50 border border-stone-200 text-left flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-xl shrink-0 ${
                        examResult.proctoringSummary.status === 'CLEAN'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        <ShieldCheck className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-stone-900 flex items-center gap-2">
                          <span>Proctoring Integrity Verification</span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                            examResult.proctoringSummary.status === 'CLEAN'
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : 'bg-amber-100 text-amber-800 border border-amber-300'
                          }`}>
                            {examResult.proctoringSummary.status === 'CLEAN' ? 'Verified Clean' : 'Flagged for Review'}
                          </span>
                        </div>
                        <p className="text-[11px] text-stone-500 mt-0.5">
                          {examResult.proctoringSummary.status === 'CLEAN'
                            ? '0 departures detected. Anti-cheating guidelines followed.'
                            : `${examResult.proctoringSummary.tabSwitches} departure(s) recorded during exam.`}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-[10px] font-bold text-stone-400 block uppercase">Departures</span>
                      <span className="text-sm font-black text-stone-800">
                        {examResult.proctoringSummary.tabSwitches} / {examResult.proctoringSummary.tabSwitchLimit ?? liveConfig.tabSwitchLimit}
                      </span>
                    </div>
                  </div>
                )}

                <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-amber-950 text-left space-y-2">
                  <p className="font-bold flex items-center gap-1.5">
                    <HelpCircle className="w-4 h-4 text-amber-700" /> Re-attempt Policy & Guidelines:
                  </p>
                  <p>1. <strong>Passing Threshold:</strong> Minimum 80% (80/100 correct answers) required for official certificate registration.</p>
                  <p>2. <strong>Dynamic Question Pool:</strong> Each retake samples a completely fresh set of 100 questions randomized from our 500-question pool.</p>
                  <p>3. <strong>Retake Allowance:</strong> Up to 3 total attempts per student enrolment are included.</p>
                  {(examResult.attemptsRemaining === 0 || examResult.attemptsRemaining === '0') && (
                    <p className="text-red-700 font-bold bg-red-100/60 p-2 rounded-lg">
                      Alert: You have reached the maximum 3 examination attempts. If you need an attempt reset, please contact student advisory support.
                    </p>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
                  {(examResult.attemptsRemaining === 0 || examResult.attemptsRemaining === '0') ? (
                    <Link
                      href="/courses"
                      className="w-full sm:w-auto px-7 py-3.5 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-sm font-bold shadow-md transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Contact Advisor for Reset</span>
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={handleStartExam}
                      className="w-full sm:w-auto px-7 py-3.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-sm font-bold shadow-md transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Retake Exam (New 100-Question Set)</span>
                    </button>
                  )}

                  <Link
                    href={`/courses/${slug}`}
                    className="w-full sm:w-auto px-6 py-3.5 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-sm font-bold transition-all inline-flex items-center justify-center cursor-pointer"
                  >
                    Review Course Lessons
                  </Link>
                </div>
              </>
            )}

          </div>

          {/* ==================================================================== */}
          {/* POST-EXAM WEAKNESS & MODULE-WISE DIAGNOSTIC REPORT                   */}
          {/* ==================================================================== */}
          {examResult.diagnosticReport && (
            <div className="bg-white rounded-3xl border border-stone-200 p-6 sm:p-10 shadow-xl text-left space-y-8 animate-in fade-in duration-200">
              
              {/* Diagnostic Header */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-200 pb-6">
                <div>
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold uppercase tracking-wider mb-2">
                    <BarChart3 className="w-3.5 h-3.5 text-emerald-700" />
                    Diagnostic Competency & Weakness Analytics
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-950 font-serif">
                    Module-Wise Performance & Diagnostic Report
                  </h2>
                  <p className="text-stone-500 text-xs sm:text-sm mt-1">
                    Granular breakdown of your 100-question paper across all curriculum competency modules for {courseTitle}.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="px-4 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold rounded-xl transition-all inline-flex items-center gap-2 cursor-pointer shadow-xs"
                  >
                    <Printer className="w-4 h-4 text-stone-600" />
                    <span>Print Diagnostic Transcript</span>
                  </button>
                </div>
              </div>

              {/* Executive Metrics Overview */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
                {/* 1. Mastery Quotient */}
                <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block mb-1">
                    Curriculum Mastery
                  </span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-2xl sm:text-3xl font-black text-stone-900 font-serif">
                      {examResult.diagnosticReport.summary.masteredModulesCount}
                    </span>
                    <span className="text-xs text-stone-500 font-medium">
                      / {examResult.diagnosticReport.moduleBreakdown.length} Modules (≥80%)
                    </span>
                  </div>
                  <span className="text-[11px] text-emerald-700 font-bold block mt-1">
                    {examResult.diagnosticReport.summary.masteredModulesCount >= 5 
                      ? 'High Overall Proficiency' 
                      : 'Requires Selective Revision'}
                  </span>
                </div>

                {/* 2. Strongest Domain */}
                <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block mb-1">
                    Strongest Domain
                  </span>
                  <div className="text-sm font-extrabold text-emerald-950 truncate" title={examResult.diagnosticReport.summary.strongestModule.title}>
                    {examResult.diagnosticReport.summary.strongestModule.title}
                  </div>
                  <div className="flex items-center gap-1.5 mt-1">
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-700" />
                    <span className="text-xs font-bold text-emerald-800">
                      {examResult.diagnosticReport.summary.strongestModule.percentage}% Accuracy
                    </span>
                  </div>
                </div>

                {/* 3. Primary Growth Area / Weakness */}
                <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 block mb-1">
                    Primary Focus Area
                  </span>
                  <div className="text-sm font-extrabold text-amber-950 truncate" title={examResult.diagnosticReport.summary.weakestModule.title}>
                    {examResult.diagnosticReport.summary.weakestModule.title}
                  </div>
                  <div className="flex items-center gap-1.5 mt-1">
                    <Target className="w-3.5 h-3.5 text-amber-700" />
                    <span className="text-xs font-bold text-amber-800">
                      {examResult.diagnosticReport.summary.weakestModule.percentage}% Accuracy
                    </span>
                  </div>
                </div>

                {/* 4. Accuracy Ratio */}
                <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block mb-1">
                    Question Accuracy
                  </span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-2xl sm:text-3xl font-black text-emerald-700 font-serif">
                      {examResult.diagnosticReport.summary.correctCount}
                    </span>
                    <span className="text-xs text-stone-500 font-medium">
                      / {examResult.diagnosticReport.summary.evaluatedTotal} Correct
                    </span>
                  </div>
                  <span className="text-[11px] text-stone-500 block mt-1">
                    {examResult.diagnosticReport.summary.incorrectCount} missed questions
                  </span>
                </div>
              </div>

              {/* Diagnostic Interactive Navigation Tabs */}
              <div className="flex flex-wrap items-center gap-2 border-b border-stone-200">
                <button
                  type="button"
                  onClick={() => setDiagnosticTab('breakdown')}
                  className={`px-4 py-3 font-bold text-xs sm:text-sm border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
                    diagnosticTab === 'breakdown'
                      ? 'border-emerald-700 text-emerald-900 bg-emerald-50/50'
                      : 'border-transparent text-stone-500 hover:text-stone-800'
                  }`}
                >
                  <Layers className="w-4 h-4" />
                  <span>Module Performance Breakdown</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDiagnosticTab('weaknesses')}
                  className={`px-4 py-3 font-bold text-xs sm:text-sm border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
                    diagnosticTab === 'weaknesses'
                      ? 'border-emerald-700 text-emerald-900 bg-emerald-50/50'
                      : 'border-transparent text-stone-500 hover:text-stone-800'
                  }`}
                >
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span>Weakness Analysis & Remediation Plan</span>
                  {examResult.diagnosticReport.weaknesses.length > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] bg-amber-100 text-amber-800 font-black">
                      {examResult.diagnosticReport.weaknesses.length}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setDiagnosticTab('questions')}
                  className={`px-4 py-3 font-bold text-xs sm:text-sm border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
                    diagnosticTab === 'questions'
                      ? 'border-emerald-700 text-emerald-900 bg-emerald-50/50'
                      : 'border-transparent text-stone-500 hover:text-stone-800'
                  }`}
                >
                  <FileCheck className="w-4 h-4 text-stone-600" />
                  <span>100-Question Audit & Explanations</span>
                </button>
              </div>

              {/* TAB 1: MODULE PERFORMANCE BREAKDOWN */}
              {diagnosticTab === 'breakdown' && (
                <div className="space-y-4">
                  <div className="grid gap-4">
                    {examResult.diagnosticReport.moduleBreakdown.map((mod) => (
                      <div key={mod.moduleId} className="p-5 rounded-2xl bg-stone-50/70 border border-stone-200 hover:border-stone-300 transition-all space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-black uppercase tracking-wider text-stone-400 bg-white px-2 py-0.5 rounded border border-stone-200">
                                Module {mod.moduleOrder}
                              </span>
                              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                                mod.masteryLevel === 'Mastered'
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                  : mod.masteryLevel === 'Proficient'
                                  ? 'bg-blue-100 text-blue-800 border border-blue-300'
                                  : 'bg-red-100 text-red-800 border border-red-300'
                              }`}>
                                {mod.masteryLevel}
                              </span>
                            </div>
                            <h4 className="font-bold text-stone-950 text-base font-serif mt-1">
                              {mod.moduleTitle}
                            </h4>
                          </div>

                          <div className="text-right shrink-0">
                            <div className={`text-2xl font-black font-serif ${
                              mod.percentage >= 80 ? 'text-emerald-700' : mod.percentage >= 60 ? 'text-blue-700' : 'text-red-700'
                            }`}>
                              {mod.percentage}%
                            </div>
                            <span className="text-[11px] text-stone-500">
                              {mod.correctQuestions} of {mod.totalQuestions} questions correct
                            </span>
                          </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="w-full bg-stone-200 rounded-full h-2.5 overflow-hidden">
                          <div
                            className={`h-2.5 rounded-full transition-all duration-500 ${
                              mod.percentage >= 80
                                ? 'bg-emerald-600'
                                : mod.percentage >= 60
                                ? 'bg-blue-600'
                                : 'bg-red-500'
                            }`}
                            style={{ width: `${mod.percentage}%` }}
                          />
                        </div>

                        {/* Prescriptive Recommendation */}
                        <div className="p-3 bg-white rounded-xl border border-stone-200 text-xs text-stone-600 space-y-2">
                          <div className="flex items-start gap-2">
                            <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                            <div>
                              <strong className="text-stone-900">Revision Focus:</strong> {mod.recommendation}
                            </div>
                          </div>

                          {mod.recommendedLessons.length > 0 && (
                            <div className="pt-2 border-t border-stone-100 flex flex-wrap items-center gap-2">
                              <span className="text-[11px] font-bold text-stone-400">Target Lessons:</span>
                              {mod.recommendedLessons.map((l) => (
                                <Link
                                  key={l.id}
                                  href={l.url}
                                  target="_blank"
                                  className="px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-emerald-50 hover:text-emerald-800 text-[11px] font-bold text-stone-700 border border-stone-200 transition-colors inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <span>Lesson {l.ref}: {l.title}</span>
                                  <ChevronRight className="w-3 h-3 text-stone-400" />
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 2: WEAKNESS ANALYSIS & TARGETED REMEDIATION */}
              {diagnosticTab === 'weaknesses' && (
                <div className="space-y-6">
                  <div className="p-4 bg-amber-50/80 rounded-2xl border border-amber-200 text-xs text-amber-950 flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <h4 className="font-extrabold text-sm text-amber-950">Targeted Curriculum Remediation Plan</h4>
                      <p className="text-amber-900/90 leading-relaxed">
                        Based on your evaluation, these modules represent the areas where answers did not meet the 80% competency benchmark. Complete the targeted lessons below before re-attempting the examination.
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-4">
                    {examResult.diagnosticReport.weaknesses.map((w, idx) => (
                      <div key={w.moduleId} className="p-6 rounded-2xl bg-white border-2 border-amber-300 shadow-sm space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <span className="w-7 h-7 rounded-xl bg-amber-100 text-amber-900 font-black text-xs flex items-center justify-center shrink-0">
                              #{idx + 1}
                            </span>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                                  w.priority === 'High' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                                }`}>
                                  {w.priority} Priority Gap
                                </span>
                                <span className="text-xs text-stone-400 font-mono">Module {w.moduleId}</span>
                              </div>
                              <h4 className="text-lg font-bold text-stone-950 font-serif mt-0.5">
                                {w.moduleTitle}
                              </h4>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <span className="text-2xl font-black font-serif text-amber-700">{w.percentage}%</span>
                            <span className="text-[11px] text-stone-500 block">
                              {w.correctQuestions} / {w.totalQuestions} correct
                            </span>
                          </div>
                        </div>

                        <div className="p-3.5 bg-stone-50 rounded-xl border border-stone-200 text-xs text-stone-700 leading-relaxed">
                          <strong className="text-stone-900">Recommended Action:</strong> {w.suggestedAction}
                        </div>

                        {/* Lesson Direct Action Cards */}
                        <div className="space-y-2">
                          <span className="text-xs font-bold text-stone-600 block">
                            Recommended Lessons for Immediate Review:
                          </span>
                          <div className="grid sm:grid-cols-2 gap-2">
                            {w.recommendedLessons.map((l) => (
                              <Link
                                key={l.id}
                                href={l.url}
                                target="_blank"
                                className="p-3 rounded-xl bg-stone-50 hover:bg-emerald-50/70 border border-stone-200 hover:border-emerald-300 text-xs font-semibold text-stone-800 transition-all flex items-center justify-between group cursor-pointer"
                              >
                                <div className="truncate pr-2">
                                  <span className="font-mono text-stone-400 font-bold mr-1.5">{l.ref}</span>
                                  <span className="group-hover:text-emerald-900 transition-colors">{l.title}</span>
                                </div>
                                <ExternalLink className="w-3.5 h-3.5 text-stone-400 group-hover:text-emerald-700 shrink-0" />
                              </Link>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 3: 100-QUESTION AUDIT & EXPLANATIONS */}
              {diagnosticTab === 'questions' && (
                <div className="space-y-4">
                  {/* Filter & Search Bar */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 bg-stone-50 rounded-2xl border border-stone-200">
                    <div className="flex items-center gap-1.5 w-full sm:w-auto">
                      <button
                        type="button"
                        onClick={() => setAuditFilter('all')}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          auditFilter === 'all'
                            ? 'bg-stone-900 text-white'
                            : 'bg-white text-stone-600 hover:bg-stone-100 border border-stone-200'
                        }`}
                      >
                        All (100)
                      </button>
                      <button
                        type="button"
                        onClick={() => setAuditFilter('incorrect')}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          auditFilter === 'incorrect'
                            ? 'bg-red-700 text-white'
                            : 'bg-white text-stone-600 hover:bg-stone-100 border border-stone-200'
                        }`}
                      >
                        Missed ({examResult.diagnosticReport.summary.incorrectCount})
                      </button>
                      <button
                        type="button"
                        onClick={() => setAuditFilter('correct')}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          auditFilter === 'correct'
                            ? 'bg-emerald-700 text-white'
                            : 'bg-white text-stone-600 hover:bg-stone-100 border border-stone-200'
                        }`}
                      >
                        Correct ({examResult.diagnosticReport.summary.correctCount})
                      </button>
                    </div>

                    <div className="relative w-full sm:w-64">
                      <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-3" />
                      <input
                        type="text"
                        value={auditSearch}
                        onChange={(e) => setAuditSearch(e.target.value)}
                        placeholder="Search question keyword..."
                        className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600/30 font-medium"
                      />
                    </div>
                  </div>

                  {/* Question Cards List */}
                  <div className="space-y-3 max-h-[600px] overflow-y-auto p-1">
                    {examResult.diagnosticReport.questionReview
                      .filter((item) => {
                        if (auditFilter === 'incorrect') return !item.isCorrect;
                        if (auditFilter === 'correct') return item.isCorrect;
                        return true;
                      })
                      .filter((item) => {
                        if (!auditSearch.trim()) return true;
                        const q = auditSearch.toLowerCase();
                        return (
                          item.stem.toLowerCase().includes(q) ||
                          item.topic.toLowerCase().includes(q) ||
                          item.explanation.toLowerCase().includes(q)
                        );
                      })
                      .map((item) => {
                        const isExpanded = expandedQuestionId === item.id;
                        return (
                          <div
                            key={item.id}
                            className={`p-4 rounded-2xl border transition-all ${
                              item.isCorrect
                                ? 'bg-white border-stone-200'
                                : 'bg-red-50/20 border-red-200'
                            }`}
                          >
                            <div
                              onClick={() => setExpandedQuestionId(isExpanded ? null : item.id)}
                              className="flex items-start justify-between gap-3 cursor-pointer select-none"
                            >
                              <div className="flex items-start gap-2.5">
                                <span className={`w-6 h-6 rounded-lg text-xs font-black flex items-center justify-center shrink-0 mt-0.5 ${
                                  item.isCorrect
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-red-100 text-red-800'
                                }`}>
                                  {item.isCorrect ? '✓' : '✗'}
                                </span>
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className="text-[10px] font-bold text-stone-400 font-mono">
                                      Q{item.serialNumber}
                                    </span>
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-stone-100 text-stone-600">
                                      {item.topic}
                                    </span>
                                  </div>
                                  <h4 className="text-xs sm:text-sm font-bold text-stone-900 mt-1 leading-snug">
                                    {item.stem}
                                  </h4>
                                </div>
                              </div>

                              <button
                                type="button"
                                className="p-1 text-stone-400 hover:text-stone-700 shrink-0 cursor-pointer"
                              >
                                {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                              </button>
                            </div>

                            {/* Expanded Audit Detail */}
                            {isExpanded && (
                              <div className="mt-4 pt-4 border-t border-stone-100 space-y-3 animate-in fade-in duration-150">
                                <div className="grid sm:grid-cols-2 gap-2 text-xs">
                                  <div className={`p-3 rounded-xl border ${
                                    item.isCorrect
                                      ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                                      : 'bg-red-50 border-red-200 text-red-950'
                                  }`}>
                                    <span className="text-[10px] font-bold uppercase tracking-wider block opacity-70 mb-0.5">
                                      Your Selected Answer:
                                    </span>
                                    <div className="font-semibold flex items-center gap-1.5">
                                      <span className="uppercase font-mono font-bold">({item.studentAnswer || 'None'}):</span>
                                      <span>{item.studentAnswerText}</span>
                                    </div>
                                  </div>

                                  <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 text-emerald-950">
                                    <span className="text-[10px] font-bold uppercase tracking-wider block opacity-70 mb-0.5 text-emerald-700">
                                      Accredited Correct Answer:
                                    </span>
                                    <div className="font-semibold flex items-center gap-1.5 text-emerald-950">
                                      <span className="uppercase font-mono font-bold">({item.correctAnswer}):</span>
                                      <span>{item.correctAnswerText}</span>
                                    </div>
                                  </div>
                                </div>

                                <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 text-xs text-stone-700 space-y-1">
                                  <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block">
                                    Pedagogical Rationale & Standard:
                                  </span>
                                  <p className="leading-relaxed">
                                    {item.explanation}
                                  </p>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}

            </div>
          )}

        </main>
      )}

      {/* 5. Footer */}
      <Footer />

    </div>
  );
}
