'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  ArrowRight, 
  CheckCircle2, 
  BookOpen, 
  Clock, 
  Sparkles, 
  ShieldCheck, 
  FileText, 
  ChevronDown, 
  Award, 
  AlertTriangle, 
  Info, 
  ListOrdered,
  HelpCircle,
  Check,
  XCircle,
  RotateCcw
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { ESG_COURSE_DATA, CourseLesson } from '@/data/courses/esg-basics';
import { CARBON_COURSE_DATA } from '@/data/courses/carbon-markets';
import { getLessonQuiz, LessonQuizQuestion } from '@/data/courses/lesson-quizzes';
import LessonNotesAndBookmarks from '@/components/LessonNotesAndBookmarks';

export default function LessonDetailPage() {
  const routerParams = useParams();
  const router = useRouter();

  const rawSlug = (routerParams?.slug as string) || 'esg-basics-supply-chains';
  const rawLessonId = (routerParams?.lessonId as string) || '1';
  
  // Dynamically resolve course dataset based on slug
  const isCarbon = rawSlug.toLowerCase().includes('carbon');
  const activeCourse = isCarbon ? CARBON_COURSE_DATA : ESG_COURSE_DATA;
  const totalLessons = activeCourse.totalLessons;

  const parsedId = parseInt(rawLessonId, 10);
  const currentLessonId = isNaN(parsedId) || parsedId < 1 ? 1 : Math.min(parsedId, totalLessons);

  // Flatten all lessons from active course
  const allLessons: CourseLesson[] = activeCourse.modules.flatMap(m => m.lessons);
  const currentLesson = allLessons.find(l => l.id === currentLessonId) || allLessons[0];

  const [isSyllabusDrawerOpen, setIsSyllabusDrawerOpen] = useState(false);

  // --------------------------------------------------------------------------
  // Checkpoint Quiz & Completion State
  // --------------------------------------------------------------------------
  const [quizQuestions, setQuizQuestions] = useState<LessonQuizQuestion[]>([]);
  const [quizAnswers, setQuizAnswers] = useState<{ [qId: number]: number }>({});
  const [completedLessons, setCompletedLessons] = useState<number[]>([]);
  const [quizCompleted, setQuizCompleted] = useState<boolean>(false);
  const [isSavingProgress, setIsSavingProgress] = useState<boolean>(false);

  // Background server sync helper
  const syncProgressToServer = async (lessonId: number, score?: number, passed: boolean = true) => {
    try {
      let email = '';
      let userId = '';
      try {
        const stored = localStorage.getItem('hestiya_user');
        if (stored) {
          const parsed = JSON.parse(stored);
          email = parsed.email || '';
          userId = parsed.id || '';
        }
      } catch {}

      await fetch('/api/student/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseSlug: rawSlug,
          lessonId,
          passedQuiz: passed,
          quizScore: score,
          email,
          userId,
        }),
      });
    } catch (err) {
      console.warn('Background progress sync notice:', err);
    }
  };

  // 1. Load initial progress from server & localStorage
  useEffect(() => {
    const fetchInitialProgress = async () => {
      try {
        let email = '';
        let userId = '';
        try {
          const stored = localStorage.getItem('hestiya_user');
          if (stored) {
            const parsed = JSON.parse(stored);
            email = parsed.email || '';
            userId = parsed.id || '';
          }
        } catch {}

        const q = new URLSearchParams();
        q.set('courseSlug', rawSlug);
        if (email) q.set('email', email);
        if (userId) q.set('userId', userId);

        const res = await fetch(`/api/student/progress?${q.toString()}`);
        const data = await res.json();
        if (data.success && Array.isArray(data.completedLessons)) {
          const overallKey = `hestiya_completed_lessons_${rawSlug}`;
          const localList: number[] = JSON.parse(localStorage.getItem(overallKey) || '[]');
          const merged = Array.from(new Set([...localList, ...data.completedLessons])).sort((a, b) => a - b);
          setCompletedLessons(merged);
          localStorage.setItem(overallKey, JSON.stringify(merged));
        }
      } catch (err) {
        console.warn('Initial progress sync error:', err);
      }
    };

    fetchInitialProgress();
  }, [rawSlug]);

  // 2. Load quiz questions for current lesson
  useEffect(() => {
    const questions = getLessonQuiz(rawSlug, currentLesson.id, {
      title: currentLesson.title,
      moduleTitle: currentLesson.moduleTitle,
      takeaways: currentLesson.takeaways,
    });
    setQuizQuestions(questions);

    // Reset current answers unless previously completed
    try {
      const storageKey = `hestiya_quiz_${rawSlug}_lesson_${currentLesson.id}`;
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.answers) setQuizAnswers(parsed.answers);
        if (parsed.completed) setQuizCompleted(true);
      } else {
        setQuizAnswers({});
        setQuizCompleted(false);
      }

      // Load overall completed lessons list
      const overallKey = `hestiya_completed_lessons_${rawSlug}`;
      const overallSaved = localStorage.getItem(overallKey);
      if (overallSaved) {
        setCompletedLessons(JSON.parse(overallSaved));
      }
    } catch {
      // Ignore localStorage errors
    }
  }, [rawSlug, currentLesson.id, currentLesson.title, currentLesson.moduleTitle, currentLesson.takeaways]);

  // Handle Manual "Mark as Completed"
  const handleMarkLessonComplete = async () => {
    setIsSavingProgress(true);
    try {
      const overallKey = `hestiya_completed_lessons_${rawSlug}`;
      const currentList: number[] = JSON.parse(localStorage.getItem(overallKey) || '[]');
      if (!currentList.includes(currentLesson.id)) {
        const updated = [...currentList, currentLesson.id].sort((a, b) => a - b);
        localStorage.setItem(overallKey, JSON.stringify(updated));
        setCompletedLessons(updated);
      }
      await syncProgressToServer(currentLesson.id, undefined, true);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSavingProgress(false);
    }
  };

  // Handle Option Click
  const handleSelectOption = (questionId: number, optionIndex: number) => {
    const newAnswers = { ...quizAnswers, [questionId]: optionIndex };
    setQuizAnswers(newAnswers);

    // Check if all questions are answered
    if (quizQuestions.length > 0 && Object.keys(newAnswers).length === quizQuestions.length) {
      // Calculate score
      let score = 0;
      quizQuestions.forEach((q) => {
        if (newAnswers[q.id] === q.correctAnswer) {
          score += 1;
        }
      });

      const passed = score >= Math.ceil(quizQuestions.length * 0.6); // 60% passing mark
      if (passed) {
        setQuizCompleted(true);
        // Persist lesson quiz completion locally and on server
        try {
          const storageKey = `hestiya_quiz_${rawSlug}_lesson_${currentLesson.id}`;
          localStorage.setItem(storageKey, JSON.stringify({ completed: true, score, answers: newAnswers }));

          const overallKey = `hestiya_completed_lessons_${rawSlug}`;
          const currentList: number[] = JSON.parse(localStorage.getItem(overallKey) || '[]');
          if (!currentList.includes(currentLesson.id)) {
            const updated = [...currentList, currentLesson.id].sort((a, b) => a - b);
            localStorage.setItem(overallKey, JSON.stringify(updated));
            setCompletedLessons(updated);
          }
        } catch {
          // Ignore
        }

        // Sync with backend API
        syncProgressToServer(currentLesson.id, score, true);
      }
    }
  };

  const handleResetQuiz = () => {
    setQuizAnswers({});
    setQuizCompleted(false);
    try {
      const storageKey = `hestiya_quiz_${rawSlug}_lesson_${currentLesson.id}`;
      localStorage.removeItem(storageKey);
    } catch {
      // Ignore
    }
  };

  // Metrics
  const answeredCount = Object.keys(quizAnswers).length;
  const correctCount = quizQuestions.filter((q) => quizAnswers[q.id] === q.correctAnswer).length;
  const isLessonCompleted = completedLessons.includes(currentLesson.id) || quizCompleted;

  const prevLesson = currentLessonId > 1 ? allLessons.find(l => l.id === currentLessonId - 1) : null;
  const nextLesson = currentLessonId < totalLessons ? allLessons.find(l => l.id === currentLessonId + 1) : null;

  return (
    <div className="min-h-screen bg-[#FDFBF7] font-sans selection:bg-[#15803d] selection:text-white flex flex-col justify-between text-[#1F2937]">
      
      {/* 1. Universal Header Navigation */}
      <Header />

      {/* 2. Top Sticky Lesson Progress Bar */}
      <div className="bg-white border-b border-[#E7E2D7] sticky top-20 z-30 shadow-xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          
          <div className="flex items-center gap-3">
            <Link 
              href={`/courses/${rawSlug}`}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-600 hover:text-emerald-700 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Syllabus
            </Link>

            <span className="text-stone-300">|</span>

            {/* Quick Lesson Navigator Button */}
            <button
              onClick={() => setIsSyllabusDrawerOpen(!isSyllabusDrawerOpen)}
              suppressHydrationWarning
              className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
            >
              <ListOrdered className="w-3.5 h-3.5" />
              <span>Lesson {currentLesson.ref} ({currentLesson.id}/{totalLessons})</span>
              {isLessonCompleted && <Check className="w-3.5 h-3.5 text-emerald-600 ml-0.5" />}
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isSyllabusDrawerOpen ? 'rotate-180' : ''}`} />
            </button>
          </div>

          <div className="hidden sm:flex items-center gap-3 text-xs font-medium text-stone-500">
            <span>Module {currentLesson.moduleOrder} of 7</span>
            <div className="w-24 sm:w-32 bg-stone-100 rounded-full h-2 overflow-hidden border border-stone-200">
              <div 
                className="bg-emerald-700 h-full rounded-full transition-all duration-300" 
                style={{ width: `${(completedLessons.length / totalLessons) * 100}%` }} 
              />
            </div>
            <span className="font-mono font-bold text-stone-700">{completedLessons.length}/{totalLessons} Completed</span>
          </div>

        </div>

        {/* Lesson Switcher Dropdown Drawer */}
        {isSyllabusDrawerOpen && (
          <div className="bg-[#FAF8F5] border-b border-[#E7E2D7] px-4 sm:px-6 py-4 max-h-96 overflow-y-auto animate-in fade-in duration-150">
            <div className="max-w-6xl mx-auto space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-stone-500">Jump to any Lesson</span>
                <span className="text-xs text-stone-400">Total: 7 Modules • {totalLessons} Lessons ({completedLessons.length} Completed)</span>
              </div>
              <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                {allLessons.map((l) => {
                  const isActive = l.id === currentLesson.id;
                  const isDone = completedLessons.includes(l.id);
                  return (
                    <Link
                      key={l.id}
                      href={`/courses/${rawSlug}/lesson/${l.id}`}
                      onClick={() => setIsSyllabusDrawerOpen(false)}
                      className={`p-2.5 rounded-xl border text-left text-xs transition-all relative ${
                        isActive
                          ? 'bg-emerald-700 text-white border-emerald-800 font-bold shadow-xs'
                          : isDone
                          ? 'bg-emerald-50/70 text-emerald-950 border-emerald-200 font-semibold'
                          : 'bg-white text-stone-700 hover:bg-emerald-50 border-stone-200 font-medium'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] opacity-80 mb-0.5">
                        <span>Lesson {l.ref}</span>
                        {isDone && <Check className="w-3 h-3 text-emerald-700 shrink-0" />}
                      </div>
                      <div className="truncate font-semibold">{l.title}</div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 3. Main Lesson Content Container */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8 flex-1 w-full">
        
        {/* Lesson Header Card */}
        <div className="space-y-3.5 border-b border-[#E7E2D7] pb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" /> Module {currentLesson.moduleOrder}: {currentLesson.moduleTitle}
          </div>

          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-stone-950 tracking-tight font-serif leading-snug">
            Lesson {currentLesson.ref} — {currentLesson.title}
          </h1>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs font-medium text-stone-500 pt-0.5">
            <span className="flex items-center gap-1.5 text-stone-700">
              <Clock className="w-3.5 h-3.5 text-emerald-700" /> {currentLesson.duration}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5 text-stone-700">
              <BookOpen className="w-3.5 h-3.5 text-emerald-700" /> Lesson {currentLesson.id} of {totalLessons}
            </span>
            <span>•</span>
            <span className="text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded text-[11px] font-semibold">
              Official Master Copy
            </span>
            <span>•</span>
            <span className="text-emerald-900 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded text-[11px] font-bold flex items-center gap-1">
              <Award className="w-3.5 h-3.5 text-emerald-700" /> 5-Question Quiz Included
            </span>
          </div>

          {/* Post-Exam In-Lesson Smart Notes, Bookmarking & Diagnostic Advisory Engine */}
          <div className="pt-2">
            <LessonNotesAndBookmarks
              courseSlug={rawSlug}
              lessonId={currentLesson.id}
              lessonRef={currentLesson.ref}
              lessonTitle={currentLesson.title}
              moduleOrder={currentLesson.moduleOrder}
              moduleTitle={currentLesson.moduleTitle}
              takeaways={currentLesson.takeaways}
              allLessons={allLessons}
            />
          </div>

          {/* One-Line Hook Card */}
          <div className="p-4 sm:p-5 bg-[#111827] rounded-2xl text-white mt-4 shadow-sm border border-stone-800">
            <div className="flex items-start gap-3">
              <div className="w-7 h-7 rounded-lg bg-emerald-900/60 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                <FileText className="w-3.5 h-3.5" />
              </div>
              <p className="text-sm sm:text-base font-light leading-relaxed text-stone-200 italic font-serif">
                "{currentLesson.hook}"
              </p>
            </div>
          </div>
        </div>

        {/* Written Article Body */}
        <article className="space-y-8 text-stone-800 text-base sm:text-lg leading-relaxed font-normal">
          
          {/* Main Content Paragraphs */}
          <div className="space-y-4">
            {currentLesson.content.map((paragraph, pIdx) => (
              <p key={pIdx} className="leading-relaxed">
                {paragraph}
              </p>
            ))}
          </div>

          {/* Subsections */}
          {currentLesson.subsections && currentLesson.subsections.map((sub, sIdx) => (
            <section key={sIdx} className="space-y-4 pt-4 border-t border-stone-200">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-950 font-serif tracking-tight">
                {sub.heading}
              </h2>
              
              <div className="space-y-3.5">
                {sub.paragraphs.map((p, pIdx) => (
                  <p key={pIdx} className="leading-relaxed">
                    {p}
                  </p>
                ))}
              </div>

              {sub.callout && (
                <div className={`p-5 sm:p-6 rounded-2xl border my-4 space-y-1.5 ${
                  sub.callout.type === 'warning'
                    ? 'bg-amber-50/80 border-amber-200 text-amber-950'
                    : sub.callout.type === 'context'
                    ? 'bg-blue-50/80 border-blue-200 text-blue-950'
                    : 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                }`}>
                  <div className="flex items-center gap-2 font-bold text-sm">
                    {sub.callout.type === 'warning' ? (
                      <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                    ) : (
                      <Info className="w-4 h-4 text-emerald-700 shrink-0" />
                    )}
                    <span>{sub.callout.title}</span>
                  </div>
                  <p className="text-sm font-medium leading-relaxed whitespace-pre-line">
                    {sub.callout.text}
                  </p>
                </div>
              )}
            </section>
          ))}

          {/* Applied Case Study Box (if present in lesson) */}
          {currentLesson.caseStudy && (
            <section className="bg-white p-6 sm:p-8 rounded-3xl border-2 border-emerald-200 shadow-sm space-y-4 my-6">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full w-fit">
                <ShieldCheck className="w-4 h-4 text-emerald-700" /> Forensic Applied Case Study
              </div>
              <h3 className="text-2xl font-bold text-stone-950 font-serif">
                {currentLesson.caseStudy.title}
              </h3>
              
              {currentLesson.caseStudy.situation && (
                <div className="space-y-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-stone-500 block">The Operational Situation:</span>
                  <p className="text-sm sm:text-base text-stone-700 leading-relaxed">{currentLesson.caseStudy.situation}</p>
                </div>
              )}

              {currentLesson.caseStudy.breakdown && (
                <div className="space-y-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-stone-500 block">Investigative Finding:</span>
                  <p className="text-sm sm:text-base text-stone-700 leading-relaxed">{currentLesson.caseStudy.breakdown}</p>
                </div>
              )}

              {currentLesson.caseStudy.resolution && (
                <div className="space-y-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-stone-500 block">Regulatory Outcome:</span>
                  <p className="text-sm sm:text-base text-stone-700 leading-relaxed">{currentLesson.caseStudy.resolution}</p>
                </div>
              )}

              <div className="p-4 bg-emerald-50/70 rounded-2xl border border-emerald-200">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-900 block mb-1">Key Strategic Lesson:</span>
                <p className="text-sm text-emerald-950 font-medium leading-relaxed italic">
                  "{currentLesson.caseStudy.lesson}"
                </p>
              </div>
            </section>
          )}

          {/* Key Takeaways Card */}
          <div className="bg-[#FAF8F5] p-6 sm:p-8 rounded-3xl border border-[#E7E2D7] space-y-4 mt-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="text-lg font-bold text-stone-900 font-serif flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                Lesson {currentLesson.ref} Core Takeaways
              </h3>

              <button
                type="button"
                onClick={handleMarkLessonComplete}
                disabled={isLessonCompleted || isSavingProgress}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-2 self-start sm:self-auto cursor-pointer ${
                  isLessonCompleted
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : 'bg-emerald-800 hover:bg-emerald-900 text-white shadow-xs'
                }`}
              >
                {isLessonCompleted ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Lesson Completed</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{isSavingProgress ? 'Saving...' : 'Mark Lesson Complete'}</span>
                  </>
                )}
              </button>
            </div>

            <ul className="space-y-2.5">
              {currentLesson.takeaways.map((takeaway, tIdx) => (
                <li key={tIdx} className="flex items-start gap-3 text-sm sm:text-base text-stone-700">
                  <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold">
                    ✓
                  </div>
                  <span className="leading-snug">{takeaway}</span>
                </li>
              ))}
            </ul>
          </div>

        </article>

        {/* ================================================================ */}
        {/* INTERACTIVE LESSON CHECKPOINT QUIZ (5 QUESTIONS)                */}
        {/* ================================================================ */}
        <section className="bg-white rounded-3xl border-2 border-emerald-300 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-200 pb-5">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black uppercase tracking-wider mb-1.5">
                <Award className="w-3.5 h-3.5" /> Lesson {currentLesson.ref} Knowledge Checkpoint
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-stone-950 font-serif">
                Forensic Checkpoint Quiz ({quizQuestions.length} Questions)
              </h3>
              <p className="text-xs sm:text-sm text-stone-500 mt-1">
                Complete this checkpoint quiz to verify your comprehension of Lesson {currentLesson.ref} and complete this milestone.
              </p>
            </div>
            
            <div className="flex items-center gap-3 shrink-0">
              <div className="px-3.5 py-1.5 rounded-xl bg-stone-100 border border-stone-200 text-xs font-bold text-stone-800">
                Score: <span className="text-emerald-700 font-black">{correctCount}</span> / {quizQuestions.length}
              </div>
              {answeredCount > 0 && (
                <button
                  type="button"
                  onClick={handleResetQuiz}
                  className="p-2 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-100 transition-colors"
                  title="Reset Quiz"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Questions Container */}
          <div className="space-y-6 divide-y divide-stone-100">
            {quizQuestions.map((q, qIdx) => {
              const selectedOption = quizAnswers[q.id];
              const isAnswered = selectedOption !== undefined;
              const isCorrect = selectedOption === q.correctAnswer;

              return (
                <div key={q.id} className={qIdx > 0 ? "pt-6 space-y-3" : "space-y-3"}>
                  <div className="flex items-start gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-stone-100 text-stone-700 font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                      {qIdx + 1}
                    </span>
                    <h4 className="text-sm sm:text-base font-bold text-stone-900 leading-snug">
                      {q.question}
                    </h4>
                  </div>

                  {/* Options */}
                  <div className="grid grid-cols-1 gap-2 pt-1 pl-8">
                    {q.options.map((option, optIdx) => {
                      const isOptionSelected = selectedOption === optIdx;
                      const isOptionCorrect = optIdx === q.correctAnswer;

                      let buttonStyle = "border-stone-200 bg-stone-50/60 hover:bg-stone-100 text-stone-800";
                      if (isAnswered) {
                        if (isOptionCorrect) {
                          buttonStyle = "border-emerald-500 bg-emerald-50/80 text-emerald-950 font-semibold ring-1 ring-emerald-500";
                        } else if (isOptionSelected && !isCorrect) {
                          buttonStyle = "border-rose-400 bg-rose-50/80 text-rose-950 ring-1 ring-rose-400";
                        } else {
                          buttonStyle = "border-stone-200 bg-stone-50/40 text-stone-400 opacity-70";
                        }
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() => handleSelectOption(q.id, optIdx)}
                          className={`w-full text-left p-3 sm:p-3.5 rounded-xl border text-xs sm:text-sm transition-all flex items-start gap-3 cursor-pointer ${buttonStyle}`}
                        >
                          <span className={`w-5 h-5 rounded-md flex items-center justify-center text-xs font-black shrink-0 ${
                            isOptionSelected
                              ? isCorrect
                                ? 'bg-emerald-600 text-white'
                                : 'bg-rose-500 text-white'
                              : isAnswered && isOptionCorrect
                              ? 'bg-emerald-600 text-white'
                              : 'bg-stone-200 text-stone-700'
                          }`}>
                            {String.fromCharCode(65 + optIdx)}
                          </span>
                          <span className="leading-snug flex-1">{option}</span>
                          {isAnswered && isOptionCorrect && (
                            <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          )}
                          {isAnswered && isOptionSelected && !isCorrect && (
                            <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Forensic Explanation Callout */}
                  {isAnswered && (
                    <div className={`mt-3 pl-8 animate-in fade-in duration-200 text-xs sm:text-sm p-3.5 rounded-xl border ${
                      isCorrect 
                        ? 'bg-emerald-50/60 border-emerald-200 text-emerald-950' 
                        : 'bg-amber-50/70 border-amber-200 text-amber-950'
                    }`}>
                      <div className="font-bold flex items-center gap-1.5 mb-1">
                        {isCorrect ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-amber-600" />
                        )}
                        <span>{isCorrect ? 'Correct!' : 'Forensic Rationale:'}</span>
                      </div>
                      <p className="leading-relaxed opacity-90">{q.explanation}</p>
                    </div>
                  )}

                </div>
              );
            })}
          </div>

          {/* Quiz Completion Banner */}
          {answeredCount === quizQuestions.length && (
            <div className={`p-5 rounded-2xl border text-center space-y-2 animate-in fade-in duration-200 ${
              correctCount >= 3 
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950' 
                : 'bg-amber-50 border-amber-300 text-amber-950'
            }`}>
              <div className="w-10 h-10 rounded-full bg-white shadow-xs flex items-center justify-center mx-auto text-emerald-700">
                {correctCount >= 3 ? <CheckCircle2 className="w-6 h-6 text-emerald-600" /> : <HelpCircle className="w-6 h-6 text-amber-600" />}
              </div>
              <h4 className="text-base sm:text-lg font-bold">
                {correctCount >= 3 
                  ? `Checkpoint Mastered! (${correctCount}/${quizQuestions.length} Correct)` 
                  : `Score: ${correctCount}/${quizQuestions.length}. Mastery Recommended`}
              </h4>
              <p className="text-xs sm:text-sm opacity-90 max-w-md mx-auto">
                {correctCount >= 3 
                  ? `Lesson ${currentLesson.ref} has been verified and recorded as completed in your portal. You are clear to advance to the next unit.` 
                  : `You answered ${correctCount} correctly. We recommend reviewing the rationales above and retaking the checkpoint to ensure exam readiness.`}
              </p>
              {correctCount >= 3 ? (
                <div className="pt-2">
                  {nextLesson ? (
                    <Link
                      href={`/courses/${rawSlug}/lesson/${nextLesson.id}`}
                      className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold transition-all shadow-md inline-flex items-center gap-1.5"
                    >
                      <span>Advance to Lesson {nextLesson.ref} — {nextLesson.title}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  ) : (
                    <Link
                      href={`/courses/${rawSlug}/exam`}
                      className="px-6 py-3 bg-amber-500 hover:bg-amber-600 text-stone-950 rounded-xl text-xs font-black transition-all shadow-md inline-flex items-center gap-2"
                    >
                      <Award className="w-4 h-4 text-stone-950" />
                      <span>Curriculum Complete ({totalLessons}/{totalLessons}) • Take Final 100-MCQ Exam</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleResetQuiz}
                  className="mt-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs"
                >
                  Retake Checkpoint Quiz
                </button>
              )}
            </div>
          )}

        </section>

        {/* 4. Bottom Previous / Next / Final Exam Action Bar */}
        <div className="pt-8 border-t-2 border-[#E7E2D7] flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {prevLesson ? (
            <Link
              href={`/courses/${rawSlug}/lesson/${prevLesson.id}`}
              className="w-full sm:w-auto px-5 py-3 rounded-xl border border-stone-300 hover:bg-stone-100 text-stone-800 text-sm font-semibold transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous: Lesson {prevLesson.ref}</span>
            </Link>
          ) : (
            <div className="hidden sm:block" />
          )}

          {nextLesson ? (
            <Link
              href={`/courses/${rawSlug}/lesson/${nextLesson.id}`}
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-bold shadow-md shadow-emerald-950/10 transition-all inline-flex items-center justify-center gap-2 cursor-pointer group"
            >
              <span>Next: Lesson {nextLesson.ref} — {nextLesson.title}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          ) : (
            /* ================================================================ */
            /* FINAL LESSON REACHED: UNLOCK FINAL EXAM CTA                      */
            /* ================================================================ */
            <div className="w-full sm:w-auto flex flex-col sm:flex-row items-center gap-3">
              <Link
                href={`/courses/${rawSlug}/exam`}
                className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-[#F59E0B] hover:bg-[#D97706] text-stone-950 text-base font-extrabold shadow-lg transition-all inline-flex items-center justify-center gap-2.5 cursor-pointer transform hover:-translate-y-0.5"
              >
                <Award className="w-5 h-5 text-stone-950" />
                <span>Take Final Certification Exam</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          )}

        </div>

      </main>

      {/* 5. Footer */}
      <Footer />

    </div>
  );
}
