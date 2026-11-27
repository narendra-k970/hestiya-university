'use client';

import React, { useState, useEffect, useRef, useTransition } from 'react';
import Link from 'next/link';
import { 
  Bookmark, 
  BookmarkCheck, 
  Edit3, 
  StickyNote, 
  Download, 
  Printer, 
  Copy, 
  Trash2, 
  Check, 
  X, 
  Sparkles, 
  AlertTriangle, 
  ShieldAlert, 
  CheckCircle2, 
  FileText, 
  Search, 
  HelpCircle, 
  ArrowRight,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Tag,
  BookOpen,
  Eye,
  Maximize2
} from 'lucide-react';
import { DiagnosticReport, QuestionAuditItem } from '@/data/courses/diagnostic-engine';
import { CourseLesson } from '@/data/courses/esg-basics';

export interface LessonNoteItem {
  lessonId: number;
  lessonRef: string;
  lessonTitle: string;
  moduleOrder: number;
  moduleTitle: string;
  text: string;
  tags: string[];
  updatedAt: string;
}

interface LessonNotesAndBookmarksProps {
  courseSlug: string;
  lessonId: number;
  lessonRef: string;
  lessonTitle: string;
  moduleOrder: number;
  moduleTitle: string;
  takeaways: string[];
  allLessons: CourseLesson[];
  isOpen?: boolean;
  onClose?: () => void;
}

const PRESET_NOTE_TAGS = [
  { id: 'exam-prep', label: 'Exam Revision', icon: '🔖', color: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  { id: 'formula', label: 'Formula / Protocol', icon: '🧪', color: 'bg-blue-50 text-blue-800 border-blue-200' },
  { id: 'weakness', label: 'Post-Exam Weakness', icon: '⚠️', color: 'bg-amber-50 text-amber-900 border-amber-200' },
  { id: 'takeaway', label: 'Key Takeaway', icon: '💡', color: 'bg-purple-50 text-purple-800 border-purple-200' },
  { id: 'audit', label: 'Forensic Finding', icon: '🔍', color: 'bg-rose-50 text-rose-800 border-rose-200' }
];

export default function LessonNotesAndBookmarks({
  courseSlug,
  lessonId,
  lessonRef,
  lessonTitle,
  moduleOrder,
  moduleTitle,
  takeaways,
  allLessons,
  isOpen: controlledIsOpen,
  onClose
}: LessonNotesAndBookmarksProps) {
  // Navigation & Drawer View States
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const isDrawerOpen = controlledIsOpen !== undefined ? controlledIsOpen : internalIsOpen;
  const toggleDrawer = () => {
    if (controlledIsOpen !== undefined && onClose) {
      onClose();
    } else {
      setInternalIsOpen(!internalIsOpen);
    }
  };

  const [activeTab, setActiveTab] = useState<'current' | 'bookmarks' | 'all-notes' | 'diagnostic'>('current');
  
  // Note Editor State
  const [noteText, setNoteText] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>(['exam-prep']);
  const [lastSavedTime, setLastSavedTime] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  
  // Bookmarks State
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [allBookmarks, setAllBookmarks] = useState<number[]>([]);
  
  // All Course Notes Map
  const [allNotesMap, setAllNotesMap] = useState<Record<number, LessonNoteItem>>({});
  const [allNotesSearch, setAllNotesSearch] = useState('');

  // Post-Exam Diagnostic Integration State
  const [diagnosticReport, setDiagnosticReport] = useState<DiagnosticReport | null>(null);
  const [isMissedModalOpen, setIsMissedModalOpen] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const syncTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (syncTimeoutRef.current) {
        clearTimeout(syncTimeoutRef.current);
      }
    };
  }, []);

  // --------------------------------------------------------------------------
  // 1. INITIALIZATION: Load Notes, Bookmarks & Post-Exam Diagnostic Report
  // --------------------------------------------------------------------------
  useEffect(() => {
    let active = true;
    try {
      // 1. Load local cache immediately for instant UI rendering
      const bookmarksKey = `hestiya_bookmarks_${courseSlug}`;
      const savedBookmarks: number[] = JSON.parse(localStorage.getItem(bookmarksKey) || '[]');
      setAllBookmarks(savedBookmarks);
      setIsBookmarked(savedBookmarks.includes(lessonId));

      const allNotesKey = `hestiya_all_notes_${courseSlug}`;
      const savedNotes: Record<number, LessonNoteItem> = JSON.parse(localStorage.getItem(allNotesKey) || '{}');
      setAllNotesMap(savedNotes);

      if (savedNotes[lessonId]) {
        setNoteText(savedNotes[lessonId].text || '');
        setSelectedTags(savedNotes[lessonId].tags || ['exam-prep']);
        setLastSavedTime(savedNotes[lessonId].updatedAt);
      } else {
        setNoteText('');
        setSelectedTags(['exam-prep']);
        setLastSavedTime(null);
      }

      const diagKey = `hestiya_diagnostic_${courseSlug}`;
      const savedDiag = localStorage.getItem(diagKey);
      if (savedDiag) {
        try {
          const parsed = JSON.parse(savedDiag);
          if (parsed && (parsed.summary || parsed.moduleBreakdown)) {
            setDiagnosticReport(parsed);
          }
        } catch {}
      }

      // 2. Sync authoritative notes, bookmarks & diagnostic from PostgreSQL
      let email = '';
      let userId = '';
      try {
        const stored = localStorage.getItem('hestiya_user');
        if (stored) {
          const u = JSON.parse(stored);
          email = u.email || '';
          userId = u.id || '';
        }
      } catch {}

      const q = new URLSearchParams({ courseSlug });
      if (email) q.set('email', email);
      if (userId) q.set('userId', userId);

      fetch(`/api/student/notes?${q.toString()}`)
        .then(res => res.json())
        .then(data => {
          if (!active || !data.success) return;

          if (data.latestDiagnostic && !savedDiag) {
            setDiagnosticReport(data.latestDiagnostic);
          }

          if (data.authenticated) {
            const dbBookmarks: number[] = Array.isArray(data.bookmarks) ? data.bookmarks : [];
            const dbNotesMap: Record<number, LessonNoteItem> = data.notesMap || {};

            setAllBookmarks(dbBookmarks);
            setIsBookmarked(dbBookmarks.includes(lessonId));
            localStorage.setItem(bookmarksKey, JSON.stringify(dbBookmarks));

            setAllNotesMap(dbNotesMap);
            localStorage.setItem(allNotesKey, JSON.stringify(dbNotesMap));

            if (dbNotesMap[lessonId]) {
              setNoteText(dbNotesMap[lessonId].text || '');
              setSelectedTags(dbNotesMap[lessonId].tags || ['exam-prep']);
              setLastSavedTime(dbNotesMap[lessonId].updatedAt);
            } else {
              setNoteText('');
              setSelectedTags(['exam-prep']);
              setLastSavedTime(null);
            }
          }
        })
        .catch(() => {});

    } catch (e) {
      console.warn('Notes initialization error:', e);
    }
    return () => {
      active = false;
    };
  }, [courseSlug, lessonId]);

  // --------------------------------------------------------------------------
  // 2. AUTO-SAVE NOTE ENGINE (Local cache + debounced PostgreSQL sync)
  // --------------------------------------------------------------------------
  const saveCurrentNote = (textToSave: string, tagsToSave: string[]) => {
    setIsSaving(true);
    const nowIso = new Date().toISOString();

    try {
      const allNotesKey = `hestiya_all_notes_${courseSlug}`;
      const currentMap: Record<number, LessonNoteItem> = JSON.parse(localStorage.getItem(allNotesKey) || '{}');

      if (textToSave.trim()) {
        const item: LessonNoteItem = {
          lessonId,
          lessonRef,
          lessonTitle,
          moduleOrder,
          moduleTitle,
          text: textToSave,
          tags: tagsToSave,
          updatedAt: nowIso
        };
        currentMap[lessonId] = item;
      } else {
        delete currentMap[lessonId];
      }

      localStorage.setItem(allNotesKey, JSON.stringify(currentMap));
      setAllNotesMap(currentMap);
      setLastSavedTime(nowIso);

      if (syncTimeoutRef.current) {
        clearTimeout(syncTimeoutRef.current);
      }

      syncTimeoutRef.current = setTimeout(() => {
        let email = '';
        let userId = '';
        try {
          const stored = localStorage.getItem('hestiya_user');
          if (stored) {
            const u = JSON.parse(stored);
            email = u.email || '';
            userId = u.id || '';
          }
        } catch {}

        fetch('/api/student/notes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            courseSlug,
            lessonId,
            lessonRef,
            lessonTitle,
            moduleOrder,
            moduleTitle,
            noteText: textToSave,
            tags: tagsToSave,
            isBookmarked,
            email,
            userId
          })
        })
          .then(res => res.json())
          .then(data => {
            if (data?.success && data.savedAt) {
              setLastSavedTime(data.savedAt);
            }
          })
          .catch(() => {})
          .finally(() => {
            setIsSaving(false);
          });
      }, 450);

    } catch (err) {
      console.warn('Note save error:', err);
      setIsSaving(false);
    }
  };

  const handleNoteChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newText = e.target.value;
    setNoteText(newText);
    saveCurrentNote(newText, selectedTags);
  };

  const toggleTag = (tagId: string) => {
    const updated = selectedTags.includes(tagId)
      ? selectedTags.filter(t => t !== tagId)
      : [...selectedTags, tagId];
    setSelectedTags(updated);
    saveCurrentNote(noteText, updated);
  };

  // --------------------------------------------------------------------------
  // 3. BOOKMARK TOGGLE ENGINE
  // --------------------------------------------------------------------------
  const handleToggleBookmark = () => {
    const nextStatus = !isBookmarked;
    setIsBookmarked(nextStatus);

    try {
      const bookmarksKey = `hestiya_bookmarks_${courseSlug}`;
      const currentList: number[] = JSON.parse(localStorage.getItem(bookmarksKey) || '[]');
      
      let updated: number[];
      if (nextStatus) {
        updated = Array.from(new Set([...currentList, lessonId])).sort((a, b) => a - b);
      } else {
        updated = currentList.filter(id => id !== lessonId);
      }

      localStorage.setItem(bookmarksKey, JSON.stringify(updated));
      setAllBookmarks(updated);

      // Background API sync
      let email = '';
      let userId = '';
      try {
        const stored = localStorage.getItem('hestiya_user');
        if (stored) {
          const u = JSON.parse(stored);
          email = u.email || '';
          userId = u.id || '';
        }
      } catch {}

      fetch('/api/student/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseSlug,
          lessonId,
          lessonRef,
          lessonTitle,
          moduleOrder,
          moduleTitle,
          noteText,
          tags: selectedTags,
          isBookmarked: nextStatus,
          email,
          userId
        })
      }).catch(() => {});

    } catch (err) {
      console.warn('Bookmark toggle error:', err);
    }
  };

  // --------------------------------------------------------------------------
  // 4. EDITOR HELPERS: Insert Takeaways, Markdown formatting, Copy, Export
  // --------------------------------------------------------------------------
  const handleInsertTakeaways = () => {
    const takeawaysText = `\n\n### 💡 Lesson ${lessonRef} Key Audit Formulas & Rules:\n` +
      takeaways.map(t => `• ${t}`).join('\n') + '\n';
    const updated = (noteText ? noteText.trim() + '\n' : '') + takeawaysText;
    setNoteText(updated);
    saveCurrentNote(updated, selectedTags);
  };

  const handleInsertSnippet = (snippet: string) => {
    if (!textareaRef.current) return;
    const start = textareaRef.current.selectionStart || 0;
    const end = textareaRef.current.selectionEnd || 0;
    const updated = noteText.substring(0, start) + snippet + noteText.substring(end);
    setNoteText(updated);
    saveCurrentNote(updated, selectedTags);
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        textareaRef.current.setSelectionRange(start + snippet.length, start + snippet.length);
      }
    }, 50);
  };

  const handleCopyNote = () => {
    if (!noteText.trim()) return;
    navigator.clipboard.writeText(noteText);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const handleDownloadSingleNote = () => {
    if (!noteText.trim()) return;
    const blob = new Blob([
      `# Hestiya University — Lesson ${lessonRef} Smart Notes\n` +
      `Course: ${courseSlug}\n` +
      `Module ${moduleOrder}: ${moduleTitle}\n` +
      `Lesson: ${lessonTitle}\n` +
      `Tags: ${selectedTags.join(', ')}\n` +
      `Last Modified: ${lastSavedTime || new Date().toLocaleString()}\n\n` +
      `------------------------------------------------------------\n\n` +
      noteText
    ], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Lesson-${lessonRef}-Notes.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadAllCourseNotes = () => {
    const notesArray = Object.values(allNotesMap).sort((a, b) => a.lessonId - b.lessonId);
    if (notesArray.length === 0) return;

    let content = `# HESTIYA UNIVERSITY — FULL COURSE REVISION NOTEBOOK\n` +
      `Course: ${courseSlug}\n` +
      `Generated: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}\n` +
      `Total Notes: ${notesArray.length} Lessons\n\n` +
      `============================================================\n\n`;

    notesArray.forEach((item) => {
      content += `## Lesson ${item.lessonRef}: ${item.lessonTitle}\n` +
        `Module ${item.moduleOrder}: ${item.moduleTitle}\n` +
        `Tags: ${item.tags.join(', ')}\n\n` +
        `${item.text}\n\n` +
        `------------------------------------------------------------\n\n`;
    });

    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${courseSlug}-Course-Revision-Notebook.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrintNotes = () => {
    window.print();
  };

  // --------------------------------------------------------------------------
  // 5. POST-EXAM DIAGNOSTIC METRICS FOR THIS LESSON
  // --------------------------------------------------------------------------
  const moduleDiagnostic = diagnosticReport?.moduleBreakdown?.find(
    m => m.moduleOrder === moduleOrder || m.moduleId === moduleOrder
  );

  const isModuleWeakness = moduleDiagnostic && moduleDiagnostic.percentage < 80;
  const isModuleMastered = moduleDiagnostic && moduleDiagnostic.percentage >= 80;

  // Filter missed questions from the diagnostic report belonging to this module
  const missedQuestionsInThisModule = (diagnosticReport?.questionReview || []).filter(
    q => (q.moduleId === moduleOrder || q.moduleTitle.toLowerCase().includes(moduleTitle.toLowerCase())) && !q.isCorrect
  );

  // Filter notes in all-notes tab
  const filteredAllNotes = Object.values(allNotesMap).filter(item => {
    if (!allNotesSearch.trim()) return true;
    const q = allNotesSearch.toLowerCase();
    return (
      item.lessonTitle.toLowerCase().includes(q) ||
      item.lessonRef.toLowerCase().includes(q) ||
      item.text.toLowerCase().includes(q) ||
      item.tags.some(t => t.toLowerCase().includes(q))
    );
  });

  return (
    <>
      {/* ==================================================================== */}
      {/* 1. TOP STICKY BAR ACTIONS (BOOKMARK BUTTON & NOTES TRIGGER)         */}
      {/* ==================================================================== */}
      <div className="flex items-center gap-2">
        {/* Bookmark Action */}
        <button
          type="button"
          onClick={handleToggleBookmark}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer border ${
            isBookmarked
              ? 'bg-amber-100 hover:bg-amber-200 text-amber-950 border-amber-300 shadow-xs'
              : 'bg-stone-50 hover:bg-stone-100 text-stone-700 border-stone-200'
          }`}
          title={isBookmarked ? 'Bookmarked for Exam Revision' : 'Bookmark this lesson'}
        >
          {isBookmarked ? (
            <BookmarkCheck className="w-4 h-4 text-amber-700 fill-amber-500" />
          ) : (
            <Bookmark className="w-4 h-4 text-stone-400" />
          )}
          <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
        </button>

        {/* Notes Action Trigger */}
        <button
          type="button"
          onClick={toggleDrawer}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer border ${
            noteText.trim()
              ? 'bg-emerald-100 hover:bg-emerald-200 text-emerald-950 border-emerald-300 shadow-xs'
              : 'bg-stone-50 hover:bg-stone-100 text-stone-700 border-stone-200'
          }`}
          title="Open In-Lesson Smart Notes"
        >
          <StickyNote className={`w-4 h-4 ${noteText.trim() ? 'text-emerald-700 fill-emerald-200' : 'text-stone-400'}`} />
          <span>Notes {noteText.trim() ? `(${noteText.trim().split(/\s+/).length}w)` : ''}</span>
        </button>
      </div>

      {/* ==================================================================== */}
      {/* 2. IN-LESSON POST-EXAM DIAGNOSTIC ADVISORY BANNER                   */}
      {/* ==================================================================== */}
      {diagnosticReport && moduleDiagnostic && (
        <div className={`p-4 sm:p-5 rounded-2xl border-2 transition-all my-5 ${
          isModuleWeakness
            ? 'bg-amber-50/90 border-amber-300 text-amber-950 shadow-sm'
            : 'bg-emerald-50/80 border-emerald-300 text-emerald-950'
        }`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-xl shrink-0 mt-0.5 ${
                isModuleWeakness ? 'bg-amber-200 text-amber-900' : 'bg-emerald-200 text-emerald-900'
              }`}>
                {isModuleWeakness ? (
                  <ShieldAlert className="w-5 h-5 text-amber-800" />
                ) : (
                  <CheckCircle2 className="w-5 h-5 text-emerald-800" />
                )}
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`px-2 py-0.5 rounded-md text-[11px] font-black uppercase tracking-wider ${
                    isModuleWeakness ? 'bg-amber-200/80 text-amber-950' : 'bg-emerald-200/80 text-emerald-950'
                  }`}>
                    Post-Exam Diagnostic Insight
                  </span>
                  <span className="text-xs font-bold">
                    Module {moduleOrder}: {moduleDiagnostic.percentage}% Accuracy ({moduleDiagnostic.masteryLevel})
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-stone-800 leading-relaxed font-medium">
                  {isModuleWeakness
                    ? `⚠️ You missed questions in Module ${moduleOrder} during your last exam attempt. Review this lesson's key formulas and bookmark it before retaking the assessment.`
                    : `✅ You demonstrated high proficiency (${moduleDiagnostic.percentage}%) on this topic during your assessment. Keep these notes for quick reference.`
                  }
                </p>
              </div>
            </div>

            {/* Diagnostic Actions */}
            <div className="flex flex-wrap items-center gap-2 shrink-0 self-start sm:self-auto pl-11 sm:pl-0">
              {missedQuestionsInThisModule.length > 0 && (
                <button
                  type="button"
                  onClick={() => setIsMissedModalOpen(true)}
                  className="px-3 py-1.5 rounded-xl bg-white hover:bg-stone-100 text-stone-900 border border-stone-300 text-xs font-bold transition-all inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5 text-amber-700" />
                  <span>Review {missedQuestionsInThisModule.length} Missed Exam Questions</span>
                </button>
              )}

              {isModuleWeakness && !isBookmarked && (
                <button
                  type="button"
                  onClick={handleToggleBookmark}
                  className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-all inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>Flag for Retake</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* 3. MISSED EXAM QUESTIONS POPUP MODAL                                */}
      {/* ==================================================================== */}
      {isMissedModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div 
            className="bg-white rounded-3xl border border-stone-200 max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-5 border-b border-stone-200 flex items-center justify-between bg-stone-50/80">
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-amber-700" /> Post-Exam Question Audit
                </span>
                <h3 className="text-base sm:text-lg font-bold text-stone-950 font-serif">
                  Missed Questions: Module {moduleOrder} ({moduleTitle})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsMissedModalOpen(false)}
                className="p-1.5 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-200 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Questions List */}
            <div className="p-5 overflow-y-auto space-y-5 divide-y divide-stone-100">
              {missedQuestionsInThisModule.map((q, idx) => (
                <div key={q.id || idx} className={idx > 0 ? "pt-5 space-y-3" : "space-y-3"}>
                  <div className="flex items-start gap-2">
                    <span className="px-2 py-0.5 bg-rose-100 text-rose-800 rounded font-mono font-bold text-xs shrink-0 mt-0.5">
                      Q#{q.serialNumber || idx + 1}
                    </span>
                    <h4 className="text-sm font-bold text-stone-900 leading-snug">
                      {q.stem}
                    </h4>
                  </div>

                  {/* Answers Comparison */}
                  <div className="grid sm:grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-950">
                      <span className="font-bold text-rose-800 block text-[10px] uppercase">Your Selected Answer:</span>
                      <p className="mt-0.5 font-medium">{q.studentAnswerText || 'Unanswered / Incomplete'}</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950">
                      <span className="font-bold text-emerald-800 block text-[10px] uppercase">Accredited Correct Answer:</span>
                      <p className="mt-0.5 font-medium">{q.correctAnswerText}</p>
                    </div>
                  </div>

                  {/* Forensic Explanation */}
                  <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 text-xs text-stone-700 space-y-1">
                    <span className="font-bold text-stone-900 block text-[11px] uppercase tracking-wider">Forensic Rationale:</span>
                    <p className="leading-relaxed">{q.explanation}</p>
                  </div>

                  {/* Copy snippet button */}
                  <button
                    type="button"
                    onClick={() => {
                      const snippet = `\n[EXAM WEAKNESS REVIEW Q#${q.serialNumber || idx + 1}]:\n• Question: ${q.stem}\n• Correct Rule: ${q.correctAnswerText}\n• Rationale: ${q.explanation}\n`;
                      handleInsertSnippet(snippet);
                      setIsMissedModalOpen(false);
                      setInternalIsOpen(true);
                    }}
                    className="text-xs font-bold text-emerald-800 hover:text-emerald-950 hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>+ Copy Key Rule to My Lesson Notes</span>
                  </button>
                </div>
              ))}
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-stone-50 border-t border-stone-200 flex justify-end">
              <button
                type="button"
                onClick={() => setIsMissedModalOpen(false)}
                className="px-4 py-2 bg-stone-800 hover:bg-stone-900 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Close Audit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* 4. SMART NOTES & BOOKMARK DRAWER / SIDE PANEL                       */}
      {/* ==================================================================== */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-black/40 backdrop-blur-xs flex justify-end animate-in fade-in duration-150">
          <div 
            className="w-full max-w-xl bg-white h-full shadow-2xl flex flex-col border-l border-stone-200 animate-in slide-in-from-right duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="p-5 border-b border-stone-200 bg-[#FAF8F5] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-700 text-white flex items-center justify-center shadow-xs">
                  <StickyNote className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-stone-950 font-serif leading-none">
                    Smart Notes & Revision Engine
                  </h3>
                  <span className="text-xs text-stone-500 mt-1 block">
                    Lesson {lessonRef} — {lessonTitle}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={toggleDrawer}
                className="p-1.5 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-200 transition-colors cursor-pointer"
                title="Close Notes"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Navigation Tabs */}
            <div className="flex items-center border-b border-stone-200 bg-stone-50 px-4 text-xs font-bold text-stone-600">
              <button
                type="button"
                onClick={() => setActiveTab('current')}
                className={`py-3 px-3 border-b-2 transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                  activeTab === 'current'
                    ? 'border-emerald-700 text-emerald-900 bg-white'
                    : 'border-transparent hover:text-stone-900'
                }`}
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Lesson {lessonRef} Note</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('bookmarks')}
                className={`py-3 px-3 border-b-2 transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                  activeTab === 'bookmarks'
                    ? 'border-emerald-700 text-emerald-900 bg-white'
                    : 'border-transparent hover:text-stone-900'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>Bookmarks ({allBookmarks.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('all-notes')}
                className={`py-3 px-3 border-b-2 transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                  activeTab === 'all-notes'
                    ? 'border-emerald-700 text-emerald-900 bg-white'
                    : 'border-transparent hover:text-stone-900'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Course Notebook ({Object.keys(allNotesMap).length})</span>
              </button>

              {diagnosticReport && (
                <button
                  type="button"
                  onClick={() => setActiveTab('diagnostic')}
                  className={`py-3 px-3 border-b-2 transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                    activeTab === 'diagnostic'
                      ? 'border-emerald-700 text-emerald-900 bg-white'
                      : 'border-transparent hover:text-stone-900'
                  }`}
                >
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
                  <span>Exam Diagnostic</span>
                </button>
              )}
            </div>

            {/* ================================================================ */}
            {/* TAB 1: CURRENT LESSON NOTE EDITOR                                */}
            {/* ================================================================ */}
            {activeTab === 'current' && (
              <div className="p-5 flex-1 flex flex-col space-y-4 overflow-y-auto">
                
                {/* Note Tags Selector */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block">
                    Revision Tag:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {PRESET_NOTE_TAGS.map((t) => {
                      const isSelected = selectedTags.includes(t.id);
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => toggleTag(t.id)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all inline-flex items-center gap-1.5 border cursor-pointer ${
                            isSelected
                              ? 'bg-emerald-700 text-white border-emerald-800 shadow-xs'
                              : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                          }`}
                        >
                          <span>{t.icon}</span>
                          <span>{t.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Formatting Shortcuts Toolbar */}
                <div className="p-2 bg-stone-50 rounded-xl border border-stone-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleInsertSnippet('**bold text**')}
                      className="px-2 py-1 font-bold text-stone-700 hover:bg-stone-200 rounded"
                      title="Bold text"
                    >
                      B
                    </button>
                    <button
                      type="button"
                      onClick={() => handleInsertSnippet('\n• ')}
                      className="px-2 py-1 font-bold text-stone-700 hover:bg-stone-200 rounded"
                      title="Bullet point"
                    >
                      • List
                    </button>
                    <button
                      type="button"
                      onClick={() => handleInsertSnippet('\n[FORMULA]: ')}
                      className="px-2 py-1 font-mono text-[11px] font-bold text-blue-700 bg-blue-50 border border-blue-200 rounded"
                      title="Insert Formula Box"
                    >
                      + Formula
                    </button>
                    <button
                      type="button"
                      onClick={() => handleInsertSnippet('\n[AUDIT FINDING]: ')}
                      className="px-2 py-1 text-[11px] font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded"
                      title="Insert Audit Finding Box"
                    >
                      + Audit Finding
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleInsertTakeaways}
                    className="px-2.5 py-1 text-[11px] font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg inline-flex items-center gap-1 cursor-pointer"
                    title="Insert Core Takeaways into Note"
                  >
                    <Sparkles className="w-3 h-3 text-emerald-700" />
                    <span>Insert Takeaways</span>
                  </button>
                </div>

                {/* Textarea */}
                <div className="flex-1 flex flex-col min-h-[220px]">
                  <textarea
                    ref={textareaRef}
                    value={noteText}
                    onChange={handleNoteChange}
                    placeholder={`Write your personal audit notes, key calculation formulas, or revision summaries for Lesson ${lessonRef}...\n\nExample:\n• Tier 3 subcontracting flags occur when water effluent spikes past 22:00.\n• GHG Protocol Scope 3 formula: Σ (Activity Data × Emission Factor)...`}
                    className="w-full flex-1 p-4 bg-stone-50/60 hover:bg-white focus:bg-white border border-stone-200 focus:border-emerald-600 rounded-2xl text-sm leading-relaxed text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-3 focus:ring-emerald-600/10 transition-all resize-none font-mono"
                  />
                </div>

                {/* Bottom Status Bar */}
                <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${isSaving ? 'bg-amber-500 animate-pulse' : 'bg-emerald-600'}`} />
                    <span>
                      {isSaving ? 'Saving changes...' : lastSavedTime ? `Auto-saved at ${new Date(lastSavedTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : 'Empty note'}
                    </span>
                  </div>
                  <span className="font-mono">
                    {noteText.trim().split(/\s+/).filter(Boolean).length} words • {noteText.length} chars
                  </span>
                </div>

                {/* Note Actions Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleCopyNote}
                      disabled={!noteText.trim()}
                      className="px-3 py-1.5 rounded-xl border border-stone-200 text-stone-700 hover:bg-stone-50 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                    >
                      {copySuccess ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copySuccess ? 'Copied!' : 'Copy'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleDownloadSingleNote}
                      disabled={!noteText.trim()}
                      className="px-3 py-1.5 rounded-xl border border-stone-200 text-stone-700 hover:bg-stone-50 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download .md</span>
                    </button>

                    <button
                      type="button"
                      onClick={handlePrintNotes}
                      disabled={!noteText.trim()}
                      className="px-3 py-1.5 rounded-xl border border-stone-200 text-stone-700 hover:bg-stone-50 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Print</span>
                    </button>
                  </div>

                  {noteText.trim() && (
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm('Clear this lesson note?')) {
                          setNoteText('');
                          saveCurrentNote('', selectedTags);
                        }
                      }}
                      className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                      title="Clear Note"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

              </div>
            )}

            {/* ================================================================ */}
            {/* TAB 2: ALL BOOKMARKED LESSONS IN THIS COURSE                     */}
            {/* ================================================================ */}
            {activeTab === 'bookmarks' && (
              <div className="p-5 flex-1 overflow-y-auto space-y-4">
                <div className="flex items-center justify-between text-xs text-stone-500">
                  <span>Flagged for Exam Revision ({allBookmarks.length} Lessons)</span>
                  <span className="font-semibold text-emerald-800">Quick Jump Navigation</span>
                </div>

                {allBookmarks.length === 0 ? (
                  <div className="p-8 text-center bg-stone-50 rounded-2xl border border-stone-200 space-y-3">
                    <Bookmark className="w-8 h-8 text-stone-300 mx-auto" />
                    <h4 className="text-sm font-bold text-stone-800">No Bookmarked Lessons Yet</h4>
                    <p className="text-xs text-stone-500 max-w-sm mx-auto">
                      Click the "Bookmark" button while reading any lesson to flag it here for fast revision before your examination.
                    </p>
                    <button
                      type="button"
                      onClick={handleToggleBookmark}
                      className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      <span>Bookmark Current Lesson {lessonRef}</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {allBookmarks.map((bId) => {
                      const lessonObj = allLessons.find(l => l.id === bId);
                      if (!lessonObj) return null;
                      const hasNote = Boolean(allNotesMap[bId]?.text?.trim());
                      const isCurrent = bId === lessonId;

                      return (
                        <div
                          key={bId}
                          className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                            isCurrent
                              ? 'bg-emerald-50/70 border-emerald-300 ring-1 ring-emerald-400'
                              : 'bg-white hover:bg-stone-50 border-stone-200'
                          }`}
                        >
                          <div className="space-y-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 rounded bg-stone-100 font-mono text-[10px] font-bold text-stone-700">
                                Lesson {lessonObj.ref}
                              </span>
                              <span className="text-[11px] font-semibold text-stone-500 truncate">
                                Module {lessonObj.moduleOrder}: {lessonObj.moduleTitle}
                              </span>
                            </div>
                            <h5 className="text-xs sm:text-sm font-bold text-stone-900 truncate">
                              {lessonObj.title}
                            </h5>
                            <div className="flex items-center gap-2 text-[10px] text-stone-500">
                              <span>⏱ {lessonObj.duration}</span>
                              {hasNote && (
                                <span className="text-emerald-700 font-semibold flex items-center gap-0.5">
                                  <StickyNote className="w-3 h-3" /> Has Notes
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <Link
                              href={`/courses/${courseSlug}/lesson/${lessonObj.id}`}
                              onClick={toggleDrawer}
                              className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1 shadow-xs"
                            >
                              <span>Open</span>
                              <ArrowRight className="w-3 h-3" />
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ================================================================ */}
            {/* TAB 3: CONSOLIDATED COURSE NOTEBOOK (ALL LESSONS)                */}
            {/* ================================================================ */}
            {activeTab === 'all-notes' && (
              <div className="p-5 flex-1 overflow-y-auto space-y-4">
                
                {/* Search & Export Header */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-stone-700 uppercase tracking-wider">
                      Master Course Notebook ({Object.keys(allNotesMap).length} Lessons with Notes)
                    </span>
                    <button
                      type="button"
                      onClick={handleDownloadAllCourseNotes}
                      disabled={Object.keys(allNotesMap).length === 0}
                      className="px-2.5 py-1 text-[11px] font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg inline-flex items-center gap-1 cursor-pointer disabled:opacity-40"
                    >
                      <Download className="w-3 h-3" />
                      <span>Export All Notebook</span>
                    </button>
                  </div>

                  {/* Search Input */}
                  <div className="relative">
                    <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={allNotesSearch}
                      onChange={(e) => setAllNotesSearch(e.target.value)}
                      placeholder="Search across all your lesson notes..."
                      className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
                    />
                  </div>
                </div>

                {/* Notes List */}
                {filteredAllNotes.length === 0 ? (
                  <div className="p-8 text-center bg-stone-50 rounded-2xl border border-stone-200 space-y-2">
                    <FileText className="w-8 h-8 text-stone-300 mx-auto" />
                    <h4 className="text-sm font-bold text-stone-800">No Notes Found</h4>
                    <p className="text-xs text-stone-500">
                      {allNotesSearch ? 'No notes matched your search query.' : 'You have not written any notes yet for this course.'}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredAllNotes.map((item) => (
                      <div
                        key={item.lessonId}
                        className="p-4 rounded-2xl border border-stone-200 bg-white hover:border-emerald-300 transition-all space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-900 border border-emerald-200 font-mono text-[10px] font-bold">
                              Lesson {item.lessonRef}
                            </span>
                            <span className="text-xs font-bold text-stone-900">
                              {item.lessonTitle}
                            </span>
                          </div>
                          <Link
                            href={`/courses/${courseSlug}/lesson/${item.lessonId}`}
                            onClick={toggleDrawer}
                            className="text-xs font-bold text-emerald-700 hover:text-emerald-900 inline-flex items-center gap-0.5"
                          >
                            <span>Go to Lesson</span>
                            <ExternalLink className="w-3 h-3" />
                          </Link>
                        </div>

                        <div className="p-3 bg-stone-50 rounded-xl text-xs font-mono text-stone-800 whitespace-pre-wrap leading-relaxed max-h-36 overflow-y-auto">
                          {item.text}
                        </div>

                        <div className="flex items-center justify-between text-[10px] text-stone-400 pt-1">
                          <span>Updated: {new Date(item.updatedAt).toLocaleDateString()}</span>
                          <span className="text-stone-500 font-medium">Tags: {item.tags.join(', ')}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ================================================================ */}
            {/* TAB 4: POST-EXAM DIAGNOSTIC SCORECARD                            */}
            {/* ================================================================ */}
            {activeTab === 'diagnostic' && diagnosticReport && (
              <div className="p-5 flex-1 overflow-y-auto space-y-4">
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-1">
                  <span className="font-bold flex items-center gap-1.5 uppercase tracking-wider text-[10px]">
                    <ShieldAlert className="w-4 h-4 text-amber-700" /> Prescriptive Exam Scorecard
                  </span>
                  <p>
                    Overall Score: <strong>{diagnosticReport.summary.overallScore}%</strong> • Mastered: {diagnosticReport.summary.masteredModulesCount} Modules • Weaknesses: {diagnosticReport.weaknesses.length} Focus Areas
                  </p>
                </div>

                <div className="space-y-2.5">
                  {diagnosticReport.moduleBreakdown.map((mod) => {
                    const isCurrentMod = mod.moduleOrder === moduleOrder;
                    const isWeak = mod.percentage < 80;

                    return (
                      <div
                        key={mod.moduleId}
                        className={`p-3.5 rounded-2xl border transition-all space-y-2 ${
                          isCurrentMod
                            ? 'bg-emerald-50/70 border-emerald-400 ring-1 ring-emerald-400'
                            : isWeak
                            ? 'bg-amber-50/40 border-amber-200'
                            : 'bg-white border-stone-200'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-stone-900">
                            Module {mod.moduleOrder}: {mod.moduleTitle}
                          </span>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            isWeak ? 'bg-amber-100 text-amber-950' : 'bg-emerald-100 text-emerald-950'
                          }`}>
                            {mod.percentage}% • {mod.masteryLevel}
                          </span>
                        </div>

                        <div className="w-full bg-stone-100 h-1.5 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${isWeak ? 'bg-amber-500' : 'bg-emerald-600'}`}
                            style={{ width: `${mod.percentage}%` }}
                          />
                        </div>

                        <p className="text-[11px] text-stone-600 italic">
                          {mod.recommendation}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Drawer Footer */}
            <div className="p-4 bg-stone-50 border-t border-stone-200 flex items-center justify-between">
              <span className="text-[11px] text-stone-500 font-medium">
                Auto-synchronized across sessions
              </span>
              <button
                type="button"
                onClick={toggleDrawer}
                className="px-4 py-2 bg-stone-800 hover:bg-stone-900 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Done
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* 5. FLOATING QUICK NOTEPAD PILL (BOTTOM-RIGHT FIXED)                 */}
      {/* ==================================================================== */}
      <div className="fixed bottom-6 right-6 z-40 hidden sm:block">
        <button
          type="button"
          onClick={toggleDrawer}
          className="px-4 py-3 bg-stone-900 hover:bg-stone-800 text-white rounded-2xl shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-0.5 flex items-center gap-2.5 border border-stone-700 cursor-pointer group"
        >
          <div className="relative">
            <StickyNote className="w-4 h-4 text-emerald-400" />
            {isBookmarked && (
              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-amber-400" />
            )}
          </div>
          <span className="text-xs font-bold tracking-wide">
            {noteText.trim() ? 'My Smart Notes' : 'Take Lesson Notes'}
          </span>
          {noteText.trim() && (
            <span className="px-1.5 py-0.5 rounded-md bg-emerald-950 text-emerald-300 text-[10px] font-mono font-bold">
              Saved
            </span>
          )}
        </button>
      </div>
    </>
  );
}
