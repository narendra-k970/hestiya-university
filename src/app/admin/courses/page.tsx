'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { 
  PlusCircle, 
  ExternalLink, 
  BookOpen, 
  Search, 
  Loader2, 
  Settings, 
  ShieldCheck, 
  Award, 
  CheckCircle2, 
  Check, 
  X, 
  Shuffle, 
  Layers, 
  ChevronLeft, 
  ChevronRight,
  Users,
  Download,
  Upload
} from 'lucide-react';
import { BankQuestion } from '@/data/courses/question-bank';

interface CourseItem {
  id: string;
  title: string;
  slug: string;
  duration?: string;
  price?: number;
  modules: number;
  lessons: number;
  enrolled: number;
  status: string;
  assessment: string;
  passMark?: number;
  examDurationMinutes?: number;
  maxAttempts?: number;
  tabSwitchLimit?: number;
  sampleQuestionCount?: number;
  updatedAt: string;
}

interface CourseConfigForm {
  slug: string;
  title: string;
  duration: string;
  price: number;
  status: string;
  passMark: number;
  maxAttempts: number;
  examDurationMinutes: number;
  sampleQuestionCount: number;
  tabSwitchLimit: number;
}

const DEFAULT_COURSE_CONFIGS: Record<string, CourseConfigForm> = {
  'esg-basics-supply-chains': {
    slug: 'esg-basics-supply-chains',
    title: 'ESG Basics for Fashion & Manufacturing Supply Chains',
    duration: '4.5 to 6 hours',
    price: 4499,
    status: 'Published',
    passMark: 80,
    maxAttempts: 3,
    examDurationMinutes: 120,
    sampleQuestionCount: 100,
    tabSwitchLimit: 3,
  },
  'carbon-markets-irec-fundamentals': {
    slug: 'carbon-markets-irec-fundamentals',
    title: 'Carbon Markets & I-RECs Fundamentals',
    duration: '5 to 6.5 hours',
    price: 4499,
    status: 'Published',
    passMark: 80,
    maxAttempts: 3,
    examDurationMinutes: 120,
    sampleQuestionCount: 100,
    tabSwitchLimit: 3,
  },
};

export default function AdminCoursesPage() {
  // Navigation View Tabs
  const [activeTab, setActiveTab] = useState<'courses' | 'questions'>('courses');

  // Courses State
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Course Configuration Drawer/Modal State
  const [selectedCourseConfig, setSelectedCourseConfig] = useState<CourseConfigForm | null>(null);
  const [isConfigDrawerOpen, setIsConfigDrawerOpen] = useState(false);
  const [isSavingConfig, setIsSavingConfig] = useState(false);
  const [configSaveSuccess, setConfigSaveSuccess] = useState(false);

  // Live Question Bank State
  type AdminQuestionItem = BankQuestion & {
    courseSlug: string;
    courseTitle: string;
    questionType?: 'exam' | 'quiz';
    isDisabled?: boolean;
    isCustom?: boolean;
    isEdited?: boolean;
  };
  const [questions, setQuestions] = useState<AdminQuestionItem[]>([]);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [questionSearch, setQuestionSearch] = useState('');
  const [selectedCourseFilter, setSelectedCourseFilter] = useState<'all' | 'esg' | 'carbon'>('all');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<'all' | 'exam' | 'quiz'>('all');
  const [selectedModuleFilter, setSelectedModuleFilter] = useState<string>('all');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<'all' | 'active' | 'disabled' | 'custom'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalQuestionsCount, setTotalQuestionsCount] = useState(1000);
  const [poolStats, setPoolStats] = useState({
    totalPool: 1000,
    esgPoolCount: 500,
    carbonPoolCount: 500,
    disabledCount: 0,
    customCount: 0,
    examCount: 0,
    quizCount: 0,
    samplePerExam: 100,
    unbiasedSamplingRatio: '20% (100 sampled per session)',
    randomizationAlgorithm: 'Fisher-Yates Dynamic Permutation',
  });

  // Add / Edit Question Modal State
  const [questionModalMode, setQuestionModalMode] = useState<'add' | 'edit' | null>(null);
  const [questionForm, setQuestionForm] = useState({
    questionId: 0,
    courseSlug: 'esg-basics-supply-chains',
    questionType: 'exam' as 'exam' | 'quiz',
    moduleId: 1,
    topic: '',
    stem: '',
    optionA: '',
    optionB: '',
    optionC: '',
    optionD: '',
    correctAnswer: 'a' as 'a' | 'b' | 'c' | 'd',
    explanation: '',
    isDisabled: false,
  });
  const [savingQuestion, setSavingQuestion] = useState(false);
  const [questionFormError, setQuestionFormError] = useState<string | null>(null);
  const [togglingQuestionId, setTogglingQuestionId] = useState<number | null>(null);

  // Bulk Import / Export State
  const [isBulkImportOpen, setIsBulkImportOpen] = useState(false);
  const [bulkCourseSlug, setBulkCourseSlug] = useState('esg-basics-supply-chains');
  const [bulkFileName, setBulkFileName] = useState('');
  const [bulkParsedQuestions, setBulkParsedQuestions] = useState<
    Array<{
      courseSlug?: string;
      moduleId: number;
      topic: string;
      stem: string;
      options: { a: string; b: string; c: string; d: string };
      correctAnswer: 'a' | 'b' | 'c' | 'd';
      explanation: string;
    }>
  >([]);
  const [bulkImportError, setBulkImportError] = useState<string | null>(null);
  const [bulkImportResult, setBulkImportResult] = useState<string | null>(null);
  const [isImportingBulk, setIsImportingBulk] = useState(false);

  const parseCsvRows = (text: string): string[][] => {
    const rows: string[][] = [];
    let currentRow: string[] = [];
    let currentCell = '';
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      const next = text[i + 1];
      if (inQuotes) {
        if (char === '"' && next === '"') {
          currentCell += '"';
          i++;
        } else if (char === '"') {
          inQuotes = false;
        } else {
          currentCell += char;
        }
      } else if (char === '"') {
        inQuotes = true;
      } else if (char === ',') {
        currentRow.push(currentCell.trim());
        currentCell = '';
      } else if (char === '\r' && next === '\n') {
        currentRow.push(currentCell.trim());
        if (currentRow.some((c) => c.length > 0)) rows.push(currentRow);
        currentRow = [];
        currentCell = '';
        i++;
      } else if (char === '\n' || char === '\r') {
        currentRow.push(currentCell.trim());
        if (currentRow.some((c) => c.length > 0)) rows.push(currentRow);
        currentRow = [];
        currentCell = '';
      } else {
        currentCell += char;
      }
    }
    currentRow.push(currentCell.trim());
    if (currentRow.some((c) => c.length > 0)) rows.push(currentRow);
    return rows;
  };

  const handleExportQuestions = (format: 'csv' | 'json') => {
    const params = new URLSearchParams();
    params.set('course', selectedCourseFilter);
    if (selectedTypeFilter !== 'all') params.set('type', selectedTypeFilter);
    if (selectedModuleFilter !== 'all') params.set('moduleId', String(selectedModuleFilter));
    if (selectedStatusFilter !== 'all') params.set('status', selectedStatusFilter);
    if (questionSearch.trim()) params.set('search', questionSearch.trim());
    params.set('export', format);
    const link = document.createElement('a');
    link.href = `/api/admin/questions?${params.toString()}`;
    link.download = `hestiya-questions-${selectedCourseFilter}.${format}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleDownloadImportTemplate = (format: 'csv' | 'json') => {
    const sample = {
      courseSlug: bulkCourseSlug,
      moduleId: 1,
      topic: 'Scope 3 Supplier Audits',
      stem: 'Which Scope 3 category covers purchased raw materials and textiles?',
      options: {
        a: 'Category 1: Purchased Goods and Services',
        b: 'Category 6: Business Travel',
        c: 'Category 11: Use of Sold Products',
        d: 'Category 15: Investments',
      },
      correctAnswer: 'a' as const,
      explanation: 'Purchased raw materials and intermediate goods fall under Scope 3 Category 1.',
    };

    const content =
      format === 'json'
        ? JSON.stringify({ questions: [sample] }, null, 2)
        : [
            'courseSlug,moduleId,topic,stem,optionA,optionB,optionC,optionD,correctAnswer,explanation',
            `"${sample.courseSlug}",${sample.moduleId},"${sample.topic}","${sample.stem}","${sample.options.a}","${sample.options.b}","${sample.options.c}","${sample.options.d}",${sample.correctAnswer},"${sample.explanation}"`,
          ].join('\r\n');

    const blob = new Blob([content], {
      type: format === 'json' ? 'application/json' : 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `question-import-template.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleBulkFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setBulkImportError(null);
    setBulkImportResult(null);
    setBulkParsedQuestions([]);
    if (!file) {
      setBulkFileName('');
      return;
    }
    setBulkFileName(file.name);

    try {
      const rawText = await file.text();
      if (file.name.toLowerCase().endsWith('.json')) {
        const parsed = JSON.parse(rawText);
        const list = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.questions) ? parsed.questions : null;
        if (!list) {
          setBulkImportError('JSON file must be an array of questions or { "questions": [...] }.');
          return;
        }
        const normalized = list.map((q: Record<string, unknown>) => {
          const opts = (q.options as Record<string, unknown> | undefined) || {};
          const ans = String(q.correctAnswer || 'a').toLowerCase().trim();
          return {
            courseSlug: typeof q.courseSlug === 'string' ? q.courseSlug : undefined,
            moduleId: Number(q.moduleId) || 1,
            topic: String(q.topic || 'Imported Topic'),
            stem: String(q.stem || ''),
            options: {
              a: String(opts.a ?? q.optionA ?? ''),
              b: String(opts.b ?? q.optionB ?? ''),
              c: String(opts.c ?? q.optionC ?? ''),
              d: String(opts.d ?? q.optionD ?? ''),
            },
            correctAnswer: (['a', 'b', 'c', 'd'].includes(ans) ? ans : 'a') as 'a' | 'b' | 'c' | 'd',
            explanation: String(q.explanation || ''),
          };
        });
        setBulkParsedQuestions(normalized);
      } else {
        const rows = parseCsvRows(rawText);
        if (rows.length < 2) {
          setBulkImportError('CSV file must include a header row and at least one question row.');
          return;
        }
        const headers = rows[0].map((h) => h.toLowerCase().trim());
        const idx = (name: string) => headers.indexOf(name.toLowerCase());
        const stemIdx = idx('stem');
        const aIdx = idx('optiona');
        const bIdx = idx('optionb');
        const cIdx = idx('optionc');
        const dIdx = idx('optiond');
        if (stemIdx === -1 || aIdx === -1 || bIdx === -1 || cIdx === -1 || dIdx === -1) {
          setBulkImportError('CSV must include columns: stem, optionA, optionB, optionC, optionD.');
          return;
        }
        const slugIdx = idx('courseslug');
        const modIdx = idx('moduleid');
        const topicIdx = idx('topic');
        const ansIdx = idx('correctanswer');
        const expIdx = idx('explanation');

        const normalized = rows.slice(1).map((cols) => {
          const ans = String((ansIdx !== -1 ? cols[ansIdx] : 'a') || 'a').toLowerCase().trim();
          return {
            courseSlug: slugIdx !== -1 && cols[slugIdx] ? cols[slugIdx] : undefined,
            moduleId: modIdx !== -1 ? Number(cols[modIdx]) || 1 : 1,
            topic: topicIdx !== -1 && cols[topicIdx] ? cols[topicIdx] : 'Imported Topic',
            stem: cols[stemIdx] || '',
            options: {
              a: cols[aIdx] || '',
              b: cols[bIdx] || '',
              c: cols[cIdx] || '',
              d: cols[dIdx] || '',
            },
            correctAnswer: (['a', 'b', 'c', 'd'].includes(ans) ? ans : 'a') as 'a' | 'b' | 'c' | 'd',
            explanation: expIdx !== -1 ? cols[expIdx] || '' : '',
          };
        });
        setBulkParsedQuestions(normalized);
      }
    } catch (err) {
      setBulkImportError(err instanceof Error ? err.message : 'Failed to parse file.');
    }
  };

  const handleBulkImportSubmit = async () => {
    if (bulkParsedQuestions.length === 0) {
      setBulkImportError('Please select a valid CSV or JSON file with questions.');
      return;
    }
    setIsImportingBulk(true);
    setBulkImportError(null);
    setBulkImportResult(null);
    try {
      const res = await fetch('/api/admin/questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseSlug: bulkCourseSlug,
          questions: bulkParsedQuestions,
        }),
      });
      const data = await res.json();
      if (!data.success) {
        setBulkImportError(data.error || 'Bulk import failed.');
      } else {
        setBulkImportResult(
          `Imported ${data.importedCount} question(s)${data.skippedCount ? ` (${data.skippedCount} skipped)` : ''}.`
        );
        setBulkParsedQuestions([]);
        setBulkFileName('');
        fetchQuestions(1);
      }
    } catch (err) {
      setBulkImportError(err instanceof Error ? err.message : 'Failed to import questions.');
    } finally {
      setIsImportingBulk(false);
    }
  };

  // Question Inspector & Randomizer Simulation State
  const [inspectedQuestion, setInspectedQuestion] = useState<AdminQuestionItem | null>(null);
  const [isSimulatingShuffle, setIsSimulatingShuffle] = useState(false);
  const [simulatedResult, setSimulatedResult] = useState<{
    simulatedOptions: { key: string; text: string; originalKey: string }[];
    simulatedCorrectKey: string;
  } | null>(null);

  // 1. Fetch Courses
  const fetchCourses = async () => {
    setLoadingCourses(true);
    try {
      const res = await fetch('/api/admin/courses');
      const data = await res.json();
      if (data.success && Array.isArray(data.courses)) {
        setCourses(data.courses);
      }
    } catch (err) {
      console.error('Error fetching admin courses:', err);
    } finally {
      setLoadingCourses(false);
    }
  };

  // 2. Fetch Live Question Bank
  const fetchQuestions = useCallback(async (page = 1) => {
    setLoadingQuestions(true);
    try {
      const q = new URLSearchParams({
        course: selectedCourseFilter,
        type: selectedTypeFilter,
        moduleId: selectedModuleFilter,
        status: selectedStatusFilter,
        search: questionSearch,
        page: String(page),
        limit: '20',
      });

      const res = await fetch(`/api/admin/questions?${q.toString()}`);
      const data = await res.json();
      if (data.success) {
        setQuestions(data.questions);
        setCurrentPage(data.pagination.page);
        setTotalPages(data.pagination.totalPages);
        setTotalQuestionsCount(data.pagination.totalQuestions);
        if (data.stats) {
          setPoolStats(data.stats);
        }
      }
    } catch (err) {
      console.error('Error fetching admin questions:', err);
    } finally {
      setLoadingQuestions(false);
    }
  }, [selectedCourseFilter, selectedTypeFilter, selectedModuleFilter, selectedStatusFilter, questionSearch]);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/courses')
      .then((res) => res.json())
      .then((data) => {
        if (active && data.success && Array.isArray(data.courses)) {
          setCourses(data.courses);
        }
      })
      .catch((err) => {
        console.error('Error fetching admin courses:', err);
      })
      .finally(() => {
        if (active) setLoadingCourses(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (activeTab === 'questions') {
      const timer = setTimeout(() => {
        fetchQuestions(currentPage);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [activeTab, currentPage, fetchQuestions]);

  // Handle Search Input with debounce
  useEffect(() => {
    if (activeTab === 'questions') {
      const timer = setTimeout(() => {
        fetchQuestions(1);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [activeTab, questionSearch, fetchQuestions]);

  // Handle Open Course Configuration
  const handleOpenConfig = (course: CourseItem) => {
    const fallback = DEFAULT_COURSE_CONFIGS[course.slug];
    const defaultConf: CourseConfigForm = {
      slug: course.slug,
      title: course.title || fallback?.title || course.slug,
      duration: course.duration || fallback?.duration || '5 hours',
      price: course.price ?? fallback?.price ?? 4499,
      status: course.status || fallback?.status || 'Published',
      passMark: course.passMark ?? fallback?.passMark ?? 80,
      maxAttempts: course.maxAttempts ?? fallback?.maxAttempts ?? 3,
      examDurationMinutes: course.examDurationMinutes ?? fallback?.examDurationMinutes ?? 120,
      sampleQuestionCount: course.sampleQuestionCount ?? fallback?.sampleQuestionCount ?? 100,
      tabSwitchLimit: course.tabSwitchLimit ?? fallback?.tabSwitchLimit ?? 3,
    };
    setSelectedCourseConfig(defaultConf);
    setConfigSaveSuccess(false);
    setIsConfigDrawerOpen(true);
  };

  // Save Course Configuration
  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseConfig) return;

    setIsSavingConfig(true);
    setConfigSaveSuccess(false);

    try {
      const res = await fetch('/api/admin/courses', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(selectedCourseConfig),
      });

      const data = await res.json();
      if (data.success) {
        setConfigSaveSuccess(true);
        setTimeout(() => setConfigSaveSuccess(false), 3000);
        fetchCourses();
      } else {
        alert(data.error || 'Failed to update course configuration.');
      }
    } catch (err) {
      console.error(err);
      alert('Error saving configuration.');
    } finally {
      setIsSavingConfig(false);
    }
  };

  // Open Add Question Modal
  const openAddQuestionModal = (defaultType?: 'exam' | 'quiz') => {
    const resolvedType = defaultType || (selectedTypeFilter === 'quiz' ? 'quiz' : 'exam');
    setQuestionForm({
      questionId: 0,
      courseSlug: selectedCourseFilter === 'carbon' ? 'carbon-markets-irec-fundamentals' : 'esg-basics-supply-chains',
      questionType: resolvedType,
      moduleId: selectedModuleFilter !== 'all' ? Number(selectedModuleFilter) || 1 : 1,
      topic: '',
      stem: '',
      optionA: '',
      optionB: '',
      optionC: '',
      optionD: '',
      correctAnswer: 'a',
      explanation: '',
      isDisabled: false,
    });
    setQuestionFormError(null);
    setQuestionModalMode('add');
  };

  // Open Edit Question Modal
  const openEditQuestionModal = (q: AdminQuestionItem) => {
    setQuestionForm({
      questionId: q.id,
      courseSlug: q.courseSlug,
      questionType: q.questionType || 'exam',
      moduleId: q.moduleId,
      topic: q.topic,
      stem: q.stem,
      optionA: q.options.a,
      optionB: q.options.b,
      optionC: q.options.c,
      optionD: q.options.d,
      correctAnswer: q.correctAnswer,
      explanation: q.explanation,
      isDisabled: Boolean(q.isDisabled),
    });
    setQuestionFormError(null);
    setQuestionModalMode('edit');
  };

  // Save Add / Edit Question
  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingQuestion(true);
    setQuestionFormError(null);

    try {
      const method = questionModalMode === 'add' ? 'POST' : 'PUT';
      const res = await fetch('/api/admin/questions', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseSlug: questionForm.courseSlug,
          questionType: questionModalMode === 'add' ? questionForm.questionType : undefined,
          questionId: questionModalMode === 'edit' ? questionForm.questionId : undefined,
          moduleId: questionForm.moduleId,
          topic: questionForm.topic,
          stem: questionForm.stem,
          options: {
            a: questionForm.optionA,
            b: questionForm.optionB,
            c: questionForm.optionC,
            d: questionForm.optionD,
          },
          correctAnswer: questionForm.correctAnswer,
          explanation: questionForm.explanation,
          isDisabled: questionForm.isDisabled,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to save question.');
      }

      setQuestionModalMode(null);
      await fetchQuestions(questionModalMode === 'add' ? 1 : currentPage);
    } catch (err: unknown) {
      setQuestionFormError(err instanceof Error ? err.message : 'Failed to save question.');
    } finally {
      setSavingQuestion(false);
    }
  };

  // Toggle Question Disable / Enable
  const handleToggleQuestionDisabled = async (q: AdminQuestionItem) => {
    setTogglingQuestionId(q.id);
    try {
      const nextDisabled = !q.isDisabled;
      const res = await fetch('/api/admin/questions', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseSlug: q.courseSlug,
          questionId: q.id,
          isDisabled: nextDisabled,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setQuestions((prev) =>
          prev.map((item) =>
            item.id === q.id && item.courseSlug === q.courseSlug
              ? { ...item, isDisabled: nextDisabled }
              : item
          )
        );
        if (inspectedQuestion?.id === q.id && inspectedQuestion?.courseSlug === q.courseSlug) {
          setInspectedQuestion({ ...inspectedQuestion, isDisabled: nextDisabled });
        }
        fetchQuestions(currentPage);
      }
    } catch (err) {
      console.error('Toggle question error:', err);
    } finally {
      setTogglingQuestionId(null);
    }
  };

  // Simulate Option Shuffle for Inspected Question
  const handleSimulateShuffle = async (qId: number) => {
    setIsSimulatingShuffle(true);
    try {
      const res = await fetch(`/api/admin/questions?testShuffleId=${qId}`);
      const data = await res.json();
      if (data.success && data.simulatedOptions) {
        setSimulatedResult({
          simulatedOptions: data.simulatedOptions,
          simulatedCorrectKey: data.simulatedCorrectKey,
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSimulatingShuffle(false);
    }
  };

  const filteredCourses = courses.filter((c) =>
    c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.slug.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans">
      
      {/* ==================================================================== */}
      {/* 1. TOP HEADER & NAVIGATION TABS                                     */}
      {/* ==================================================================== */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-gray-900 tracking-tight">Courses &amp; Question Bank</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            Configure examination cutoffs, proctoring rules, and manage the active question pool.
          </p>
        </div>

        {/* Tab Switcher Pills */}
        <div className="flex items-center bg-gray-200/80 p-1 rounded-xl text-xs font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('courses')}
            className={`px-4 py-2 rounded-lg transition-all cursor-pointer inline-flex items-center gap-1.5 ${
              activeTab === 'courses'
                ? 'bg-white text-gray-900 shadow-sm font-extrabold'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Courses & Exam Settings ({courses.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('questions')}
            className={`px-4 py-2 rounded-lg transition-all cursor-pointer inline-flex items-center gap-1.5 ${
              activeTab === 'questions'
                ? 'bg-white text-gray-900 shadow-sm font-extrabold'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-emerald-700" />
            <span>Live Question Bank (1,000 Pool)</span>
          </button>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* TAB 1: COURSES & EXAM POLICY CONFIGURATION                           */}
      {/* ==================================================================== */}
      {activeTab === 'courses' && (
        <div className="space-y-6">
          
          {/* Info Banner */}
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-800 shrink-0 mt-0.5">
                <ShieldCheck className="w-5 h-5 text-emerald-700" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-emerald-950">
                  Dynamic 100-Question Examination Engine Active
                </h4>
                <p className="text-xs text-emerald-900/80 leading-relaxed max-w-3xl">
                  Each course features a <strong>500-question active pool</strong> (Total: 1,000 Questions). When a student starts an exam session, the system samples 100 unique questions using Fisher-Yates shuffle with scrambled option orders.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('questions')}
              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold transition-all shadow-xs shrink-0 cursor-pointer inline-flex items-center gap-1.5"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Inspect Question Bank</span>
            </button>
          </div>

          {/* Courses Table Container */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            
            {/* Search Bar */}
            <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3 bg-gray-50/50">
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search courses by name or slug..."
                  className="w-full pl-9 pr-4 py-2 text-xs border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
                />
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <span className="font-semibold text-gray-700">Official Curriculum:</span> 2 Tracks Active
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-600 min-w-[700px]">
                <thead className="bg-gray-50/75 text-xs uppercase font-bold text-gray-500 border-b border-gray-100">
                  <tr>
                    <th className="py-3.5 px-6">Course Name</th>
                    <th className="py-3.5 px-4">Content Size</th>
                    <th className="py-3.5 px-4">Enrolments</th>
                    <th className="py-3.5 px-4">Exam Specs</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {loadingCourses ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-xs text-gray-400">
                        <Loader2 className="w-5 h-5 animate-spin mx-auto text-primary mb-2" />
                        Loading live courses from database...
                      </td>
                    </tr>
                  ) : filteredCourses.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-xs text-gray-400">
                        No matching courses found.
                      </td>
                    </tr>
                  ) : (
                    filteredCourses.map((course, idx) => (
                      <tr key={course.id || idx} className="hover:bg-gray-50/50 transition-colors">
                        <td className="py-4 px-6 font-semibold text-gray-900 max-w-sm">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center justify-center font-black text-xs shrink-0">
                              C{idx + 1}
                            </div>
                            <div>
                              <div className="font-bold text-gray-900 leading-snug">{course.title}</div>
                              <div className="text-[11px] text-gray-400 font-mono mt-0.5">{course.slug}</div>
                            </div>
                          </div>
                        </td>

                        <td className="py-4 px-4 text-gray-700 font-medium text-xs">
                          <div className="font-bold text-gray-900">{course.modules} Modules</div>
                          <div className="text-gray-400">{course.lessons} Lessons total</div>
                        </td>

                        <td className="py-4 px-4">
                          <Link 
                            href="/admin/students"
                            className="text-xs font-bold text-emerald-700 hover:text-emerald-900 underline inline-flex items-center gap-1"
                          >
                            <Users className="w-3.5 h-3.5" />
                            <span>{course.enrolled} learners</span>
                          </Link>
                        </td>

                        <td className="py-4 px-4 text-xs font-medium">
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-900 border border-amber-200 font-bold">
                            <Award className="w-3.5 h-3.5 text-amber-700" />
                            <span>80% Benchmark • 100 MCQs</span>
                          </div>
                          <div className="text-[10px] text-gray-400 mt-0.5">120m • 3 Attempts Max</div>
                        </td>

                        <td className="py-4 px-4">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            {course.status}
                          </span>
                        </td>

                        <td className="py-4 px-6 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {/* Configure Button */}
                            <button
                              type="button"
                              onClick={() => handleOpenConfig(course)}
                              className="px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold rounded-lg border border-stone-200 transition-colors inline-flex items-center gap-1 cursor-pointer"
                              title="Configure Exam Settings and Pricing"
                            >
                              <Settings className="w-3.5 h-3.5 text-stone-600" />
                              <span>Configure</span>
                            </button>

                            {/* Inspect Bank Button */}
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedCourseFilter(course.slug.includes('carbon') ? 'carbon' : 'esg');
                                setActiveTab('questions');
                              }}
                              className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold rounded-lg border border-emerald-200 transition-colors inline-flex items-center gap-1 cursor-pointer"
                              title="Inspect this course's 500-question pool"
                            >
                              <Layers className="w-3.5 h-3.5 text-emerald-700" />
                              <span>500 Qs Pool</span>
                            </button>

                            {/* Public Link */}
                            <Link 
                              href={`/courses/${course.slug}`}
                              target="_blank"
                              className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
                              title="Preview Public Page"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 2: LIVE QUESTION BANK INSPECTOR (1,000 ACTIVE POOL)             */}
      {/* ==================================================================== */}
      {activeTab === 'questions' && (
        <div className="space-y-6">
          
          {/* Question Bank Pool Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 rounded-2xl bg-white border border-gray-200 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
                Total Master Pool
              </span>
              <div className="text-2xl font-black text-gray-900 font-serif">
                {poolStats.totalPool} MCQs
              </div>
              <span className="text-[11px] text-emerald-700 font-semibold mt-0.5 block">
                Active in Examination DB
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-gray-200 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
                ESG Basics Pool
              </span>
              <div className="text-2xl font-black text-gray-900 font-serif">
                {poolStats.esgPoolCount} Questions
              </div>
              <span className="text-[11px] text-gray-500 mt-0.5 block">
                Supply Chain & Forensic Audits
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-gray-200 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
                Carbon Markets Pool
              </span>
              <div className="text-2xl font-black text-gray-900 font-serif">
                {poolStats.carbonPoolCount} Questions
              </div>
              <span className="text-[11px] text-gray-500 mt-0.5 block">
                I-RECs, VCM & Article 6
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-gray-200 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
                Dynamic Sampler
              </span>
              <div className="text-2xl font-black text-emerald-700 font-serif">
                100 / 500
              </div>
              <span className="text-[11px] text-gray-500 mt-0.5 block">
                Fisher-Yates 20% Sampling
              </span>
            </div>
          </div>

          {/* Search & Multi-Faceted Filters */}
          <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 shadow-xs space-y-4">
            
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
              {/* Search Bar */}
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={questionSearch}
                  onChange={(e) => setQuestionSearch(e.target.value)}
                  placeholder="Search questions by stem, topic, or keyword (e.g. Scope 3, ZDHC, I-REC, Article 6, Subcontractor)..."
                  className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm border border-gray-200 rounded-xl bg-gray-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700 font-medium"
                />
              </div>

              {/* Course Track Filter & Add Question */}
              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => { setSelectedCourseFilter('all'); setCurrentPage(1); }}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    selectedCourseFilter === 'all'
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                  }`}
                >
                  All ({poolStats.esgPoolCount + poolStats.carbonPoolCount})
                </button>
                <button
                  type="button"
                  onClick={() => { setSelectedCourseFilter('esg'); setCurrentPage(1); }}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    selectedCourseFilter === 'esg'
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                  }`}
                >
                  ESG Basics ({poolStats.esgPoolCount})
                </button>
                <button
                  type="button"
                  onClick={() => { setSelectedCourseFilter('carbon'); setCurrentPage(1); }}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    selectedCourseFilter === 'carbon'
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                  }`}
                >
                  Carbon Markets ({poolStats.carbonPoolCount})
                </button>
                <button
                  type="button"
                  onClick={() => handleExportQuestions('csv')}
                  className="px-3 py-2 rounded-xl text-xs font-bold bg-white hover:bg-stone-50 text-stone-700 border border-stone-200 inline-flex items-center gap-1.5 cursor-pointer"
                  title="Export filtered questions as CSV"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-700" />
                  <span>CSV</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleExportQuestions('json')}
                  className="px-3 py-2 rounded-xl text-xs font-bold bg-white hover:bg-stone-50 text-stone-700 border border-stone-200 inline-flex items-center gap-1.5 cursor-pointer"
                  title="Export filtered questions as JSON"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-700" />
                  <span>JSON</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setBulkImportError(null);
                    setBulkImportResult(null);
                    setIsBulkImportOpen(true);
                  }}
                  className="px-3 py-2 rounded-xl text-xs font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 inline-flex items-center gap-1.5 cursor-pointer"
                  title="Bulk import questions from CSV or JSON"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Import</span>
                </button>
                <button
                  type="button"
                  onClick={() => openAddQuestionModal('exam')}
                  className="px-3 py-2 rounded-xl text-xs font-bold bg-stone-900 hover:bg-stone-800 text-white shadow-xs inline-flex items-center gap-1.5 cursor-pointer ml-1"
                >
                  <PlusCircle className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Add Exam Question</span>
                </button>
                <button
                  type="button"
                  onClick={() => openAddQuestionModal('quiz')}
                  className="px-3 py-2 rounded-xl text-xs font-bold bg-indigo-700 hover:bg-indigo-800 text-white shadow-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <PlusCircle className="w-3.5 h-3.5 text-indigo-200" />
                  <span>Add Quiz Question</span>
                </button>
              </div>
            </div>

            {/* Question Type, Module & Status Filter Pills */}
            <div className="pt-2 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider shrink-0 mr-1">
                  Type:
                </span>
                {([
                  { id: 'all', label: 'All Types' },
                  { id: 'exam', label: `Exam / Test${poolStats.examCount ? ` (${poolStats.examCount})` : ''}` },
                  { id: 'quiz', label: `Lesson Quiz${poolStats.quizCount ? ` (${poolStats.quizCount})` : ''}` },
                ] as const).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => { setSelectedTypeFilter(t.id); setCurrentPage(1); }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      selectedTypeFilter === t.id
                        ? t.id === 'quiz'
                          ? 'bg-indigo-700 text-white shadow-xs'
                          : 'bg-emerald-700 text-white shadow-xs'
                        : 'bg-stone-50 hover:bg-stone-100 text-stone-700 border border-stone-200'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider shrink-0 mr-1">
                  Filter Module:
                </span>
                {['all', '1', '2', '3', '4', '5', '6', '7'].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => { setSelectedModuleFilter(m); setCurrentPage(1); }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      selectedModuleFilter === m
                        ? 'bg-stone-900 text-white shadow-xs'
                        : 'bg-stone-50 hover:bg-stone-100 text-stone-600 border border-stone-200'
                    }`}
                  >
                    {m === 'all' ? 'All Modules' : `Module ${m}`}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider shrink-0 mr-1">
                  Status:
                </span>
                {(['all', 'active', 'disabled', 'custom'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => { setSelectedStatusFilter(st); setCurrentPage(1); }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer capitalize ${
                      selectedStatusFilter === st
                        ? 'bg-emerald-700 text-white shadow-xs'
                        : 'bg-stone-50 hover:bg-stone-100 text-stone-600 border border-stone-200'
                    }`}
                  >
                    {st === 'disabled'
                      ? `Disabled (${poolStats.disabledCount})`
                      : st === 'custom'
                        ? `Custom (${poolStats.customCount})`
                        : st}
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* Questions Table */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            
            <div className="p-4 border-b border-gray-100 flex items-center justify-between text-xs text-gray-500 bg-gray-50/50">
              <span className="font-semibold text-gray-800">
                Showing {questions.length} of {totalQuestionsCount} Matching Questions
              </span>
              <span>
                Page {currentPage} of {totalPages || 1}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm text-gray-600 min-w-[700px]">
                <thead className="bg-gray-50/75 text-[11px] uppercase font-bold text-gray-500 border-b border-gray-100">
                  <tr>
                    <th className="py-3 px-4 w-20">ID</th>
                    <th className="py-3 px-3 w-32">Module / Track</th>
                    <th className="py-3 px-4">Question Stem & Options</th>
                    <th className="py-3 px-4 w-32">Correct Key</th>
                    <th className="py-3 px-4 text-right w-56">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 font-sans">
                  {loadingQuestions ? (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-xs text-gray-400">
                        <Loader2 className="w-5 h-5 animate-spin mx-auto text-emerald-700 mb-2" />
                        Querying live 1,000 question bank...
                      </td>
                    </tr>
                  ) : questions.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-xs text-gray-400">
                        No questions matched your search criteria.
                      </td>
                    </tr>
                  ) : (
                    questions.map((q, idx) => (
                      <tr key={`${q.courseSlug}-${q.id}`} className={`hover:bg-gray-50/60 transition-colors ${q.isDisabled ? 'opacity-55 bg-stone-50/80' : ''}`}>
                        <td className="py-3 px-4 font-mono font-bold text-gray-700 text-xs">
                          <div>#{(currentPage - 1) * 20 + idx + 1}</div>
                          <div className="text-[10px] font-normal text-gray-400">ID: {q.id}</div>
                          <span
                            className={`mt-1 inline-block px-1.5 py-0.5 rounded text-[9px] font-bold ${
                              q.questionType === 'quiz'
                                ? 'bg-indigo-100 text-indigo-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {q.questionType === 'quiz' ? 'QUIZ' : 'TEST'}
                          </span>
                          {q.isCustom && (
                            <span className="mt-1 inline-block px-1.5 py-0.5 rounded text-[9px] font-bold bg-blue-100 text-blue-800">
                              CUSTOM
                            </span>
                          )}
                          {q.isEdited && !q.isCustom && (
                            <span className="mt-1 inline-block px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-100 text-amber-800">
                              EDITED
                            </span>
                          )}
                          {q.isDisabled && (
                            <span className="mt-1 inline-block px-1.5 py-0.5 rounded text-[9px] font-bold bg-rose-100 text-rose-800">
                              DISABLED
                            </span>
                          )}
                        </td>

                        <td className="py-3 px-3">
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-stone-100 text-stone-800 border border-stone-200 block w-fit mb-1">
                            Mod {q.moduleId}
                          </span>
                          <span className="text-[10px] text-gray-400 font-medium truncate block max-w-[110px]" title={q.topic}>
                            {q.topic}
                          </span>
                        </td>

                        <td className="py-3 px-4 max-w-md">
                          <div className={`font-semibold leading-snug line-clamp-2 ${q.isDisabled ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                            {q.stem}
                          </div>
                          <div className="text-[11px] text-gray-400 mt-1 truncate">
                            <strong>A:</strong> {q.options.a} • <strong>B:</strong> {q.options.b}
                          </div>
                        </td>

                        <td className="py-3 px-4">
                          <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-900 border border-emerald-300 inline-flex items-center gap-1">
                            <Check className="w-3 h-3 text-emerald-700" />
                            <span>Option {q.correctAnswer.toUpperCase()}</span>
                          </span>
                        </td>

                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditQuestionModal(q)}
                              className="px-2.5 py-1.5 bg-white hover:bg-blue-50 hover:text-blue-800 text-stone-700 text-xs font-bold rounded-lg border border-stone-200 transition-colors cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              disabled={togglingQuestionId === q.id}
                              onClick={() => handleToggleQuestionDisabled(q)}
                              className={`px-2.5 py-1.5 text-xs font-bold rounded-lg border transition-colors cursor-pointer ${
                                q.isDisabled
                                  ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200'
                                  : 'bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200'
                              }`}
                            >
                              {togglingQuestionId === q.id ? '...' : q.isDisabled ? 'Enable' : 'Disable'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setInspectedQuestion(q);
                                setSimulatedResult(null);
                              }}
                              className="px-2.5 py-1.5 bg-stone-100 hover:bg-emerald-50 hover:text-emerald-900 text-stone-800 text-xs font-bold rounded-lg border border-stone-200 transition-colors cursor-pointer"
                            >
                              Inspect
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="p-4 border-t border-gray-100 flex items-center justify-between bg-gray-50/50 text-xs">
                <button
                  type="button"
                  disabled={currentPage <= 1 || loadingQuestions}
                  onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                  className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 font-bold disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Previous
                </button>

                <span className="font-medium text-gray-600">
                  Page <strong className="text-gray-900">{currentPage}</strong> of <strong>{totalPages}</strong>
                </span>

                <button
                  type="button"
                  disabled={currentPage >= totalPages || loadingQuestions}
                  onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                  className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 font-bold disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
                >
                  Next <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

          </div>

        </div>
      )}

      {/* ==================================================================== */}
      {/* 3. COURSE CONFIGURATION DRAWER / MODAL                              */}
      {/* ==================================================================== */}
      {isConfigDrawerOpen && selectedCourseConfig && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-black/40 backdrop-blur-xs flex justify-end animate-in fade-in duration-150">
          <div 
            className="w-full max-w-xl bg-white h-full shadow-2xl flex flex-col border-l border-stone-200 animate-in slide-in-from-right duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-5 border-b border-stone-200 bg-[#FAF8F5] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-stone-900 text-white flex items-center justify-center">
                  <Settings className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-stone-950 font-serif leading-none">
                    Course Configuration & Exam Policy
                  </h3>
                  <span className="text-xs text-stone-500 mt-1 block">
                    {selectedCourseConfig.title}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsConfigDrawerOpen(false)}
                className="p-1.5 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-200 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveConfig} className="p-6 overflow-y-auto space-y-6 flex-1">
              
              {/* Success Notification */}
              {configSaveSuccess && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-xs font-bold flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                  <span>Configuration saved successfully to live database!</span>
                </div>
              )}

              {/* Basic Course Specs */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-stone-500 uppercase tracking-wider flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-stone-700" /> Course Catalog Attributes
                </h4>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-stone-700">Course Title</label>
                  <input
                    type="text"
                    value={selectedCourseConfig.title}
                    onChange={(e) => setSelectedCourseConfig({ ...selectedCourseConfig, title: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-stone-700">Course Price (INR ₹)</label>
                    <input
                      type="number"
                      value={selectedCourseConfig.price}
                      onChange={(e) => setSelectedCourseConfig({ ...selectedCourseConfig, price: Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-stone-700">Catalog Status</label>
                    <select
                      value={selectedCourseConfig.status}
                      onChange={(e) => setSelectedCourseConfig({ ...selectedCourseConfig, status: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
                    >
                      <option value="Published">Published (Active)</option>
                      <option value="Draft">Draft (Internal)</option>
                      <option value="Retired">Retired</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Exam & Proctoring Rules */}
              <div className="space-y-4 pt-4 border-t border-stone-100">
                <h4 className="text-xs font-bold text-stone-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-amber-700" /> Examination Benchmark & Security Rules
                </h4>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-stone-700">Passing Cutoff (%)</label>
                    <div className="relative">
                      <input
                        type="number"
                        min="50"
                        max="100"
                        value={selectedCourseConfig.passMark}
                        onChange={(e) => setSelectedCourseConfig({ ...selectedCourseConfig, passMark: Number(e.target.value) })}
                        className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
                      />
                      <span className="absolute right-3.5 top-2.5 text-xs font-bold text-stone-400">%</span>
                    </div>
                    <span className="text-[10px] text-stone-400">Default standard: 80% (80/100 Marks)</span>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-stone-700">Time Limit (Minutes)</label>
                    <div className="relative">
                      <input
                        type="number"
                        min="30"
                        max="240"
                        value={selectedCourseConfig.examDurationMinutes}
                        onChange={(e) => setSelectedCourseConfig({ ...selectedCourseConfig, examDurationMinutes: Number(e.target.value) })}
                        className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
                      />
                      <span className="absolute right-3.5 top-2.5 text-xs font-bold text-stone-400">min</span>
                    </div>
                    <span className="text-[10px] text-stone-400">Default: 120 Mins (2 Hours)</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-stone-700">Max Allowed Retakes</label>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={selectedCourseConfig.maxAttempts}
                      onChange={(e) => setSelectedCourseConfig({ ...selectedCourseConfig, maxAttempts: Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
                    />
                    <span className="text-[10px] text-stone-400">Standard: 3 Attempts per enrolment</span>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-stone-700">Proctoring Tab Departure Limit</label>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={selectedCourseConfig.tabSwitchLimit}
                      onChange={(e) => setSelectedCourseConfig({ ...selectedCourseConfig, tabSwitchLimit: Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
                    />
                    <span className="text-[10px] text-stone-400">Exceeding triggers auto-submission</span>
                  </div>
                </div>
              </div>

              {/* Question Sampling Engine Summary */}
              <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-600 space-y-1.5">
                <span className="font-bold text-stone-900 block text-[11px] uppercase tracking-wider">
                  Live Randomization Architecture
                </span>
                <p className="leading-relaxed">
                  • <strong>Pool Size:</strong> 500 Active forensic questions per course.<br />
                  • <strong>Dynamic Paper:</strong> Exactly 100 questions sampled uniformly per student attempt.<br />
                  • <strong>Option Shuffling:</strong> Options A, B, C, D permuted with server-side dynamic answer key mapping.
                </p>
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 border-t border-stone-200 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setIsConfigDrawerOpen(false)}
                  className="px-4 py-2 border border-stone-300 text-stone-700 hover:bg-stone-100 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSavingConfig}
                  className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold transition-all shadow-md inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isSavingConfig ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                  <span>{isSavingConfig ? 'Saving...' : 'Save Configuration'}</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* 4. QUESTION FORENSIC INSPECTOR & RANDOMIZER SIMULATOR MODAL         */}
      {/* ==================================================================== */}
      {inspectedQuestion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div 
            className="bg-white rounded-3xl border border-stone-200 max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-5 border-b border-stone-200 flex items-center justify-between bg-stone-50/80">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold px-2 py-0.5 bg-stone-200 rounded text-stone-800">
                    Question #{inspectedQuestion.id}
                  </span>
                  <span className="text-xs font-bold text-emerald-800">
                    Module {inspectedQuestion.moduleId}: {inspectedQuestion.topic}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-stone-500">
                  {inspectedQuestion.courseTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setInspectedQuestion(null);
                  setSimulatedResult(null);
                }}
                className="p-1.5 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-200 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Body */}
            <div className="p-6 overflow-y-auto space-y-5">
              
              {/* Question Stem */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider block">
                  Question Stem
                </span>
                <p className="text-base font-bold text-stone-900 leading-snug">
                  {inspectedQuestion.stem}
                </p>
              </div>

              {/* Master Options vs Simulated Shuffled Options */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">
                    {simulatedResult ? 'Fisher-Yates Shuffled Options (Student View Simulation)' : 'Master Pool Option Choices'}
                  </span>
                  <span className="text-[11px] font-bold text-emerald-800">
                    Accredited Key: Option {inspectedQuestion.correctAnswer.toUpperCase()}
                  </span>
                </div>

                {simulatedResult ? (
                  <div className="space-y-2 animate-in fade-in duration-150">
                    {simulatedResult.simulatedOptions.map((opt) => {
                      const isCorrect = opt.key === simulatedResult.simulatedCorrectKey;
                      return (
                        <div
                          key={opt.key}
                          className={`p-3 rounded-xl border text-xs sm:text-sm flex items-start gap-3 ${
                            isCorrect
                              ? 'bg-emerald-50 border-emerald-400 text-emerald-950 font-semibold ring-1 ring-emerald-400'
                              : 'bg-stone-50 border-stone-200 text-stone-800'
                          }`}
                        >
                          <span className={`w-6 h-6 rounded-md flex items-center justify-center font-bold text-xs shrink-0 ${
                            isCorrect ? 'bg-emerald-600 text-white' : 'bg-stone-200 text-stone-700'
                          }`}>
                            {opt.key.toUpperCase()}
                          </span>
                          <span className="flex-1 leading-snug">{opt.text}</span>
                          {isCorrect && (
                            <span className="text-[11px] font-bold text-emerald-800 uppercase px-2 py-0.5 rounded bg-emerald-100 shrink-0">
                              Mapped Correct
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {(['a', 'b', 'c', 'd'] as const).map((key) => {
                      const isCorrect = inspectedQuestion.correctAnswer === key;
                      const text = inspectedQuestion.options[key];
                      return (
                        <div
                          key={key}
                          className={`p-3 rounded-xl border text-xs sm:text-sm flex items-start gap-3 ${
                            isCorrect
                              ? 'bg-emerald-50 border-emerald-400 text-emerald-950 font-semibold ring-1 ring-emerald-400'
                              : 'bg-stone-50 border-stone-200 text-stone-800'
                          }`}
                        >
                          <span className={`w-6 h-6 rounded-md flex items-center justify-center font-bold text-xs shrink-0 ${
                            isCorrect ? 'bg-emerald-600 text-white' : 'bg-stone-200 text-stone-700'
                          }`}>
                            {key.toUpperCase()}
                          </span>
                          <span className="flex-1 leading-snug">{text}</span>
                          {isCorrect && (
                            <span className="text-[11px] font-bold text-emerald-800 uppercase px-2 py-0.5 rounded bg-emerald-100 shrink-0">
                              Correct Key
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Forensic Rationale */}
              <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-1 text-xs text-stone-700">
                <span className="font-bold text-stone-900 block text-[11px] uppercase tracking-wider">
                  Forensic Explanation & Syllabus Citation:
                </span>
                <p className="leading-relaxed">{inspectedQuestion.explanation}</p>
              </div>

              {/* Shuffler Test Action */}
              <div className="pt-2 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => handleSimulateShuffle(inspectedQuestion.id)}
                  disabled={isSimulatingShuffle}
                  className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{isSimulatingShuffle ? 'Permuting...' : 'Simulate Option Shuffler'}</span>
                </button>

                {simulatedResult && (
                  <button
                    type="button"
                    onClick={() => setSimulatedResult(null)}
                    className="text-xs font-bold text-stone-500 hover:text-stone-800 underline cursor-pointer"
                  >
                    Reset to Master Key
                  </button>
                )}
              </div>

            </div>

            {/* Footer */}
            <div className="p-4 bg-stone-50 border-t border-stone-200 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const target = inspectedQuestion;
                    setInspectedQuestion(null);
                    setSimulatedResult(null);
                    openEditQuestionModal(target);
                  }}
                  className="px-3.5 py-2 bg-white hover:bg-blue-50 text-blue-800 border border-stone-200 rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  Edit Question
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleQuestionDisabled(inspectedQuestion)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    inspectedQuestion.isDisabled
                      ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200'
                      : 'bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200'
                  }`}
                >
                  {inspectedQuestion.isDisabled ? 'Enable Question' : 'Disable Question'}
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setInspectedQuestion(null);
                  setSimulatedResult(null);
                }}
                className="px-4 py-2 bg-stone-800 hover:bg-stone-900 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Close Inspector
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* ADD / EDIT QUESTION MODAL                                             */}
      {/* ===================================================================== */}
      {questionModalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border border-stone-200 shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div className="p-5 border-b border-stone-100 bg-stone-50 flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-stone-900">
                  {questionModalMode === 'add'
                    ? 'Add New Question to Bank'
                    : `Edit Question #${questionForm.questionId}`}
                </h3>
                <p className="text-xs text-stone-500">
                  Changes sync immediately to the live exam sampling pool.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQuestionModalMode(null)}
                className="p-1.5 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-200/60 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveQuestion} className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs">
              <div className={`grid grid-cols-1 ${questionModalMode === 'add' ? 'sm:grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-3'} gap-3`}>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Course Track</label>
                  <select
                    value={questionForm.courseSlug}
                    disabled={questionModalMode === 'edit'}
                    onChange={(e) => setQuestionForm({ ...questionForm, courseSlug: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white disabled:bg-stone-100 font-semibold text-stone-900"
                  >
                    <option value="esg-basics-supply-chains">ESG Basics</option>
                    <option value="carbon-markets-irec-fundamentals">Carbon Markets</option>
                  </select>
                </div>

                {questionModalMode === 'add' && (
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">Question Type</label>
                    <select
                      value={questionForm.questionType}
                      onChange={(e) =>
                        setQuestionForm({
                          ...questionForm,
                          questionType: e.target.value === 'quiz' ? 'quiz' : 'exam',
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white font-semibold text-stone-900"
                    >
                      <option value="exam">Final Exam / Test</option>
                      <option value="quiz">Lesson Quiz</option>
                    </select>
                  </div>
                )}

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Module Number</label>
                  <input
                    type="number"
                    min={1}
                    max={25}
                    value={questionForm.moduleId}
                    onChange={(e) => setQuestionForm({ ...questionForm, moduleId: Number(e.target.value) || 1 })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 font-semibold text-stone-900"
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Correct Option</label>
                  <select
                    value={questionForm.correctAnswer}
                    onChange={(e) =>
                      setQuestionForm({
                        ...questionForm,
                        correctAnswer: e.target.value as 'a' | 'b' | 'c' | 'd',
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white font-bold text-emerald-800"
                  >
                    <option value="a">Option A</option>
                    <option value="b">Option B</option>
                    <option value="c">Option C</option>
                    <option value="d">Option D</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Topic / Competency Tag</label>
                <input
                  type="text"
                  value={questionForm.topic}
                  onChange={(e) => setQuestionForm({ ...questionForm, topic: e.target.value })}
                  placeholder="e.g., Scope 3 Emissions & Supplier Audits"
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-stone-900 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Question Stem *</label>
                <textarea
                  rows={3}
                  required
                  value={questionForm.stem}
                  onChange={(e) => setQuestionForm({ ...questionForm, stem: e.target.value })}
                  placeholder="Enter the examination question..."
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-stone-900 font-medium"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Option A *</label>
                  <input
                    type="text"
                    required
                    value={questionForm.optionA}
                    onChange={(e) => setQuestionForm({ ...questionForm, optionA: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 text-stone-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Option B *</label>
                  <input
                    type="text"
                    required
                    value={questionForm.optionB}
                    onChange={(e) => setQuestionForm({ ...questionForm, optionB: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 text-stone-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Option C *</label>
                  <input
                    type="text"
                    required
                    value={questionForm.optionC}
                    onChange={(e) => setQuestionForm({ ...questionForm, optionC: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 text-stone-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Option D *</label>
                  <input
                    type="text"
                    required
                    value={questionForm.optionD}
                    onChange={(e) => setQuestionForm({ ...questionForm, optionD: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 text-stone-900"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Curriculum Explanation</label>
                <textarea
                  rows={2}
                  value={questionForm.explanation}
                  onChange={(e) => setQuestionForm({ ...questionForm, explanation: e.target.value })}
                  placeholder="Why is this the correct answer? (Shown in post-exam diagnostic audit)"
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-stone-900"
                />
              </div>

              {questionModalMode === 'edit' && (
                <label className="flex items-center gap-2 pt-1 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={questionForm.isDisabled}
                    onChange={(e) => setQuestionForm({ ...questionForm, isDisabled: e.target.checked })}
                    className="rounded border-stone-300 text-rose-600 focus:ring-rose-500"
                  />
                  <span className="font-bold text-stone-700">
                    Disable this question (exclude from live exams)
                  </span>
                </label>
              )}

              {questionFormError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-semibold">
                  {questionFormError}
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setQuestionModalMode(null)}
                  className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingQuestion}
                  className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {savingQuestion && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{questionModalMode === 'add' ? 'Create Question' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* BULK QUESTION IMPORT MODAL (CSV / JSON)                              */}
      {/* ==================================================================== */}
      {isBulkImportOpen && (
        <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-stone-200 max-w-xl w-full shadow-2xl overflow-hidden">
            <div className="px-6 py-4 bg-stone-50 border-b border-stone-200 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-stone-900">Bulk Import Questions (CSV / JSON)</h3>
                <p className="text-xs text-stone-500">
                  Upload up to 500 MCQ items per batch into the live PostgreSQL question bank.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsBulkImportOpen(false)}
                className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-stone-700 block">
                  Default Target Course (used when row omits courseSlug)
                </label>
                <select
                  value={bulkCourseSlug}
                  onChange={(e) => setBulkCourseSlug(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white font-semibold"
                >
                  <option value="esg-basics-supply-chains">ESG Basics for Supply Chains</option>
                  <option value="carbon-markets-trading">Carbon Markets &amp; Trading</option>
                </select>
              </div>

              <div className="p-4 rounded-2xl border border-dashed border-stone-300 bg-stone-50/70 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-stone-700">Upload .csv or .json File</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleDownloadImportTemplate('csv')}
                      className="text-[11px] font-bold text-emerald-700 hover:underline cursor-pointer"
                    >
                      CSV Template
                    </button>
                    <span className="text-stone-300">•</span>
                    <button
                      type="button"
                      onClick={() => handleDownloadImportTemplate('json')}
                      className="text-[11px] font-bold text-emerald-700 hover:underline cursor-pointer"
                    >
                      JSON Template
                    </button>
                  </div>
                </div>
                <input
                  type="file"
                  accept=".csv,.json,text/csv,application/json"
                  onChange={handleBulkFileSelected}
                  className="block w-full text-xs text-stone-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-emerald-700 file:text-white hover:file:bg-emerald-800 cursor-pointer"
                />
                {bulkFileName && (
                  <p className="text-[11px] font-semibold text-stone-600">
                    Selected: <span className="font-mono text-stone-900">{bulkFileName}</span> ({bulkParsedQuestions.length} rows parsed)
                  </p>
                )}
              </div>

              {bulkImportError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-semibold">
                  {bulkImportError}
                </div>
              )}

              {bulkImportResult && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold">
                  {bulkImportResult}
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setIsBulkImportOpen(false)}
                  className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  disabled={isImportingBulk || bulkParsedQuestions.length === 0}
                  onClick={handleBulkImportSubmit}
                  className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {isImportingBulk && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Import {bulkParsedQuestions.length > 0 ? `${bulkParsedQuestions.length} Questions` : 'Questions'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
