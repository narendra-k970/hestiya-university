'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  Clock, 
  BookOpen, 
  ArrowRight, 
  GraduationCap, 
  ShieldCheck, 
  Award, 
  CheckCircle2, 
  Layers, 
  Factory, 
  FileCheck2, 
  Users, 
  Building2, 
  ChevronDown, 
  ChevronRight, 
  Check, 
  X, 
  MessageSquare, 
  Sparkles, 
  BarChart3, 
  Globe2,
  FileSpreadsheet,
  AlertCircle,
  Lock,
  Mail,
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  RotateCcw,
  Tag,
  Flame,
  CheckCircle,
  HelpCircle
} from 'lucide-react';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import AdvisorModal from '@/components/AdvisorModal';

export interface CourseTrack {
  id: string;
  slug: string;
  category: 'supply-chain' | 'carbon-markets' | 'compliance';
  tag: string;
  badgeColor: string;
  title: string;
  hook: string;
  description: string;
  duration: string;
  durationHours: number;
  modulesCount: number;
  lessonsCount: number;
  passMark: string;
  level: string;
  levelCategory: 'foundational' | 'intermediate' | 'advanced';
  keyTopics: string[];
  caseStudy: string;
  image: string;
  frameworks: string[];
  price: number;
  originalPrice: number;
  isUpcoming?: boolean;
}

const coursesData: CourseTrack[] = [
  {
    id: 'esg-basics',
    slug: 'esg-basics-supply-chains',
    category: 'supply-chain',
    tag: 'Flagship Track',
    badgeColor: 'bg-emerald-100 text-emerald-950 border-emerald-200',
    title: 'ESG Basics for Fashion & Manufacturing Supply Chains',
    hook: 'A company can look spotless on every financial ledger while harboring catastrophic liabilities three tiers deep in its supply chain.',
    description: 'An intensive, forensic journey through modern global manufacturing. Master Tier 1–4 supply chain mapping, wastewater effluent testing logs, unapproved sub-contracting shifts, ZDHC chemical protocols, and how Scope 3 emissions accumulate where brand oversight is weakest.',
    duration: '4.5 – 6 Hours',
    durationHours: 5,
    modulesCount: 7,
    lessonsCount: 22,
    passMark: '80% Benchmark',
    level: 'Foundational to Practitioner',
    levelCategory: 'foundational',
    keyTopics: [
      'Tier 1 to Tier 4 Supply Chain Mapping & Forensic Audits',
      'Wet Processing, Textile Dyeing & ZDHC Chemical Liabilities',
      'Scope 3 GHG Accounting in Cut-Make-Trim (CMT) Facilities',
      'The 5 ILO Fundamental Principles & Real Labor Realities',
      'The Three Lines Model: Closing the Accountability Gap'
    ],
    caseStudy: 'The "ABC Apparel" Forensic Audit: How a high-street fashion brand missed subcontractor wastewater dumping despite an "A" sustainability rating.',
    image: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?q=80&w=1200&auto=format&fit=crop',
    frameworks: ['GHG Protocol Scope 3', 'ZDHC MRSL 3.1', 'ILO Core Conventions', 'Three Lines Model', 'CSRD', 'CSDDD'],
    price: 4499,
    originalPrice: 4999
  },
  {
    id: 'carbon-markets',
    slug: 'carbon-markets-irec-fundamentals',
    category: 'carbon-markets',
    tag: 'Specialized Track',
    badgeColor: 'bg-amber-100 text-amber-950 border-amber-200',
    title: 'Carbon Markets & I-RECs Fundamentals',
    hook: 'Every corporation claims to be pursuing Net-Zero. Proving additionality and avoiding double-counting is where credibility is won or lost.',
    description: 'Deconstruct voluntary vs. compliance carbon markets (VCM & ETS). Learn additionality verification, permanence risk, Article 6 of the Paris Agreement, and how International Renewable Energy Certificates (I-RECs) are issued, retired, and audited across global energy grids.',
    duration: '5 – 6.5 Hours',
    durationHours: 6,
    modulesCount: 7,
    lessonsCount: 25,
    passMark: '80% Benchmark',
    level: 'Intermediate Specialist',
    levelCategory: 'intermediate',
    keyTopics: [
      'Voluntary Carbon Markets (VCM) vs Compliance Cap-and-Trade (ETS)',
      'Additionality & Baseline Forensics: Separating real offsets from paper credits',
      'I-REC & EAC Mechanics: Tracking registry issuance and retirement audits',
      'Scope 2 Accounting: Location-Based vs Market-Based GHG Protocol standards',
      'Article 6.2 & 6.4: Corresponding adjustments and sovereign carbon sovereignty'
    ],
    caseStudy: 'Grid Displacement vs Paper Offsets: An audit of a 50 MW solar park I-REC issuance and corporate claim validation.',
    image: 'https://images.unsplash.com/photo-1466611653911-95081537e5b7?q=80&w=1200&auto=format&fit=crop',
    frameworks: ['I-REC Standard', 'GHG Protocol Scope 2 Guidance', 'Verra VCS', 'Gold Standard', 'UNFCCC Article 6'],
    price: 4499,
    originalPrice: 4999
  }
];

const POPULAR_SEARCH_TAGS = [
  'Scope 3 GHG',
  'I-RECs & EACs',
  'ZDHC Chemicals',
  'Carbon Markets',
  'Article 6 Paris',
  'Forensic Audits'
];

export default function CourseCataloguePage() {
  // Discovery & Filtering States
  const [searchQuery, setSearchQuery] = useState('');
  const [activeDomain, setActiveDomain] = useState<'all' | 'supply-chain' | 'carbon-markets'>('all');
  const [activeLevel, setActiveLevel] = useState<'all' | 'foundational' | 'intermediate' | 'advanced'>('all');
  const [activeDuration, setActiveDuration] = useState<'all' | 'under-5' | '5-plus'>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'duration-asc' | 'duration-desc' | 'title-asc' | 'lessons-desc'>('featured');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  // FAQ Accordion State
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  // Advisor Modal State
  const [isAdvisorModalOpen, setIsAdvisorModalOpen] = useState(false);

  // Search input ref for keyboard shortcut focus
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Student enrolment state (read from user session if logged in)
  const [enrolledMap, setEnrolledMap] = useState<Record<string, {
    enrolmentStatus: string;
    progressPercent: number;
    completedLessons: number;
    totalLessons: number;
    hasPassed: boolean;
    certificateSerial?: string | null;
  }>>({});

  useEffect(() => {
    try {
      const stored = localStorage.getItem('hestiya_user');
      if (stored) {
        const u = JSON.parse(stored);
        if (u?.email) {
          fetch(`/api/student/courses?email=${encodeURIComponent(u.email)}`)
            .then(res => res.json())
            .then(data => {
              if (data?.success && Array.isArray(data.courses)) {
                const map: Record<string, any> = {};
                data.courses.forEach((c: any) => {
                  map[c.slug] = {
                    enrolmentStatus: c.enrolmentStatus || 'in_progress',
                    progressPercent: c.progressPercent || 0,
                    completedLessons: c.completedLessons || 0,
                    totalLessons: c.totalLessons || 22,
                    hasPassed: c.hasPassed || !!c.certificate,
                    certificateSerial: c.certificate?.serial,
                  };
                });
                setEnrolledMap(map);
              }
            })
            .catch(() => {});
        }
      }
    } catch {
      // Ignore
    }
  }, []);

  // Keyboard shortcut listener: press "/" to focus search bar
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement !== searchInputRef.current) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'Escape' && document.activeElement === searchInputRef.current) {
        setSearchQuery('');
        searchInputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Reset all search and filter controls
  const handleResetFilters = () => {
    setSearchQuery('');
    setActiveDomain('all');
    setActiveLevel('all');
    setActiveDuration('all');
    setSortBy('featured');
  };

  const isFiltered = Boolean(
    searchQuery.trim() ||
    activeDomain !== 'all' ||
    activeLevel !== 'all' ||
    activeDuration !== 'all' ||
    sortBy !== 'featured'
  );

  // Multi-faceted filtering & sorting logic
  const filteredCourses = coursesData.filter((c) => {
    // 1. Domain category filter
    if (activeDomain !== 'all' && c.category !== activeDomain) {
      return false;
    }

    // 2. Level category filter
    if (activeLevel !== 'all' && c.levelCategory !== activeLevel) {
      return false;
    }

    // 3. Duration filter
    if (activeDuration === 'under-5' && c.durationHours >= 5) {
      return false;
    }
    if (activeDuration === '5-plus' && c.durationHours < 5) {
      return false;
    }

    // 4. Multi-field search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchTitle = c.title.toLowerCase().includes(q);
      const matchHook = c.hook.toLowerCase().includes(q);
      const matchDesc = c.description.toLowerCase().includes(q);
      const matchTopics = c.keyTopics.some(t => t.toLowerCase().includes(q));
      const matchFrameworks = c.frameworks.some(f => f.toLowerCase().includes(q));
      const matchCase = c.caseStudy.toLowerCase().includes(q);
      const matchTag = c.tag.toLowerCase().includes(q);
      const matchLevel = c.level.toLowerCase().includes(q);

      return (
        matchTitle ||
        matchHook ||
        matchDesc ||
        matchTopics ||
        matchFrameworks ||
        matchCase ||
        matchTag ||
        matchLevel
      );
    }

    return true;
  }).sort((a, b) => {
    if (sortBy === 'duration-asc') return a.durationHours - b.durationHours;
    if (sortBy === 'duration-desc') return b.durationHours - a.durationHours;
    if (sortBy === 'title-asc') return a.title.localeCompare(b.title);
    if (sortBy === 'lessons-desc') return b.lessonsCount - a.lessonsCount;
    return 0; // featured order default
  });

  const faqItems = [
    {
      q: 'How are Hestiya credentials verified by employers and auditors?',
      a: 'Every student who completes our curriculum and achieves an 80%+ score on the assessment is issued a tamper-evident cryptographic certificate. Each credential contains a unique serial number (e.g., HEST-2026-X89K2) and a permanent public verification URL (/verify/[serial]). Auditors, compliance heads, and hiring managers can verify issuance dates, assessment scores, and syllabus mastery in real-time without logging in.'
    },
    {
      q: 'Are these courses self-paced or cohort-based with live classes?',
      a: 'Our curriculum is 100% self-paced and optimized for working professionals. Lessons are structured in high-impact 12 to 18-minute units with checkpoint quizzes, interactive slides, and case study breakdowns. You have lifetime access to course materials and can complete modules around your schedule.'
    },
    {
      q: 'What is the passing benchmark for the certification exam?',
      a: 'A score of 80% or higher is required to unlock your verified credential. If you do not pass on your first attempt, you can review specific module checkpoints and retake the final assessment without penalty.'
    },
    {
      q: 'Can our company enroll an entire procurement or audit cohort?',
      a: 'Yes. We offer Corporate Cohort packages with bulk student seating, centralized manager progress dashboards, downloadable SCORM LMS packages for your internal learning system, and customized private audit workshops.'
    },
    {
      q: 'What makes Hestiya courses different from generic ESG webinars?',
      a: 'Most sustainability courses focus on broad definitions and PR promises. Hestiya courses are built like forensic audit inspections: we teach you how suppliers falsify overtime timecards, how effluent treatment plants are bypassed at midnight, how unbundled I-RECs are double-counted, and how to verify real data using GHG Protocol formulas.'
    },
    {
      q: 'Is there any prerequisite knowledge required before taking these courses?',
      a: 'None for our flagship ESG Basics track—we build from core principles to advanced audit frameworks. For the Carbon Markets track, a basic familiarity with energy metrics (kWh, MWh) or corporate sustainability concepts is helpful, though all foundational formulas are taught step-by-step.'
    }
  ];

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#111827] flex flex-col font-sans selection:bg-[#15803d] selection:text-white">
      
      {/* 1. Universal Top Header */}
      <Header />

      {/* 2. Hero Header Section */}
      <header className="py-14 md:py-20 border-b border-[#E5E0D8] relative overflow-hidden bg-gradient-to-b from-[#F7F5F0] via-[#F2EFE9] to-[#F7F5F0]">
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="max-w-3xl space-y-5">
            
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100/90 border border-emerald-300 text-emerald-950 text-xs font-bold tracking-wide uppercase">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              Forensic Environmental & Supply Chain Certification
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-[#111827] leading-[1.1] tracking-tight font-serif">
              Master the supply chains and carbon markets the world runs on.
            </h1>

            <p className="text-base sm:text-lg text-[#4B5563] leading-relaxed font-normal">
              Zero PR puff pieces. Our curriculum delivers the forensic methods, chemical protocols, and regulatory mechanics that auditors, ESG controllers, and supply chain leaders need to spot liabilities before regulators do.
            </p>

            <div className="flex flex-wrap items-center gap-5 pt-2 text-xs sm:text-sm font-semibold text-stone-700">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#15803d]" />
                <span>100% Self-Paced Text & Visuals</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#15803d]" />
                <span>Permanent Public Verifiable Credentials</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#15803d]" />
                <span>Real Industrial Case Studies & Audit Files</span>
              </div>
            </div>

          </div>
        </div>
      </header>

      {/* 3. Course Search, Category Filters & Instant Discovery */}
      <main className="max-w-7xl mx-auto px-6 py-12 flex-1 w-full space-y-8">
        
        {/* Course Search & Filter Command Box */}
        <div className="bg-white rounded-3xl border border-[#E5E0D8] p-5 sm:p-7 shadow-sm space-y-5">
          
          {/* Main Search Input */}
          <div className="relative w-full">
            <Search className="w-5 h-5 text-emerald-700 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search courses by topic (e.g. Scope 3, I-REC, ZDHC, Carbon Markets)..."
              className="w-full pl-12 pr-12 py-3.5 bg-stone-50/90 hover:bg-stone-50 focus:bg-white border border-stone-200 focus:border-[#15803d] rounded-2xl text-sm sm:text-base font-medium text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-4 focus:ring-emerald-700/10 transition-all shadow-inner"
            />
            
            {searchQuery && (
              <div className="absolute right-3.5 top-1/2 -translate-y-1/2 flex items-center">
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="p-1 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-200/60 transition-colors cursor-pointer"
                  title="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Quick-Pill Recommendations */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider flex items-center gap-1 shrink-0">
              <Flame className="w-3.5 h-3.5 text-amber-500" /> Popular Topics:
            </span>
            {POPULAR_SEARCH_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setSearchQuery(tag)}
                className={`px-2.5 py-1 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  searchQuery.toLowerCase() === tag.toLowerCase()
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'bg-stone-100 hover:bg-emerald-50 hover:text-emerald-900 text-stone-700 border border-stone-200/80'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>

          {/* Domain Category Filter Tabs & Filter Toggles */}
          <div className="pt-4 border-t border-stone-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            
            {/* Domain Category Pills */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveDomain('all')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  activeDomain === 'all'
                    ? 'bg-[#15803d] text-white shadow-sm'
                    : 'bg-stone-50 text-stone-700 hover:bg-stone-100 border border-stone-200'
                }`}
              >
                All Programs ({coursesData.length})
              </button>

              <button
                type="button"
                onClick={() => setActiveDomain('supply-chain')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  activeDomain === 'supply-chain'
                    ? 'bg-[#15803d] text-white shadow-sm'
                    : 'bg-stone-50 text-stone-700 hover:bg-stone-100 border border-stone-200'
                }`}
              >
                Supply Chain & Textile Audits (1)
              </button>

              <button
                type="button"
                onClick={() => setActiveDomain('carbon-markets')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  activeDomain === 'carbon-markets'
                    ? 'bg-[#15803d] text-white shadow-sm'
                    : 'bg-stone-50 text-stone-700 hover:bg-stone-100 border border-stone-200'
                }`}
              >
                Carbon Markets & I-RECs (1)
              </button>
            </div>

            {/* Sort & Toggle Filter Dropdown */}
            <div className="flex items-center gap-2 w-full md:w-auto justify-between md:justify-end">
              <button
                type="button"
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer border ${
                  showAdvancedFilters || activeLevel !== 'all' || activeDuration !== 'all'
                    ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
                    : 'bg-stone-50 text-stone-700 hover:bg-stone-100 border-stone-200'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Filters</span>
                {(activeLevel !== 'all' || activeDuration !== 'all') && (
                  <span className="w-2 h-2 rounded-full bg-emerald-600 inline-block" />
                )}
              </button>

              {/* Sort By Dropdown */}
              <div className="relative inline-flex items-center gap-1.5">
                <ArrowUpDown className="w-3.5 h-3.5 text-stone-400 absolute left-3 pointer-events-none" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="pl-8 pr-8 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-semibold text-stone-700 hover:bg-stone-100 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 cursor-pointer appearance-none"
                >
                  <option value="featured">Featured & Recommended</option>
                  <option value="duration-asc">Duration: Shortest First</option>
                  <option value="duration-desc">Duration: Longest First</option>
                  <option value="title-asc">Title: A to Z</option>
                  <option value="lessons-desc">Most Lessons</option>
                </select>
                <ChevronDown className="w-3 h-3 text-stone-400 absolute right-3 pointer-events-none" />
              </div>
            </div>

          </div>

          {/* Advanced Multi-Faceted Filter Drawer */}
          {showAdvancedFilters && (
            <div className="pt-4 border-t border-stone-100 grid sm:grid-cols-2 gap-4 animate-in fade-in duration-150">
              {/* Level Filter */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block">
                  Difficulty Level
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'all', label: 'All Levels' },
                    { id: 'foundational', label: 'Foundational' },
                    { id: 'intermediate', label: 'Intermediate' },
                    { id: 'advanced', label: 'Executive' }
                  ].map((lvl) => (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() => setActiveLevel(lvl.id as any)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        activeLevel === lvl.id
                          ? 'bg-stone-900 text-white'
                          : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                      }`}
                    >
                      {lvl.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Duration Filter */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block">
                  Estimated Course Duration
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'all', label: 'All Durations' },
                    { id: 'under-5', label: 'Under 5 Hours' },
                    { id: '5-plus', label: '5+ Hours' }
                  ].map((dur) => (
                    <button
                      key={dur.id}
                      type="button"
                      onClick={() => setActiveDuration(dur.id as any)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        activeDuration === dur.id
                          ? 'bg-stone-900 text-white'
                          : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                      }`}
                    >
                      {dur.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Discovery Results Header & Active Filter Pills */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
          <div className="flex items-center gap-2 text-xs text-stone-500">
            <span className="font-bold text-stone-900">
              Showing {filteredCourses.length} of {coursesData.length} programs
            </span>
            {searchQuery && (
              <span className="text-stone-400">
                matching &ldquo;<strong className="text-stone-800">{searchQuery}</strong>&rdquo;
              </span>
            )}
          </div>

          {isFiltered && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs font-bold text-red-600 hover:text-red-700 hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset All Filters</span>
              </button>
            </div>
          )}
        </div>

        {/* Empty State: No Courses Match Search */}
        {filteredCourses.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#E5E0D8] p-12 sm:p-16 text-center space-y-5 shadow-xs">
            <div className="w-16 h-16 rounded-2xl bg-stone-100 text-stone-400 flex items-center justify-center mx-auto">
              <Search className="w-8 h-8" />
            </div>
            <div className="space-y-1.5 max-w-md mx-auto">
              <h3 className="text-xl sm:text-2xl font-bold font-serif text-stone-900">
                No matching programs found
              </h3>
              <p className="text-xs sm:text-sm text-stone-500 leading-relaxed">
                We couldn&apos;t locate any courses matching your search query &ldquo;<strong className="text-stone-800">{searchQuery}</strong>&rdquo; and selected filters.
              </p>
            </div>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-6 py-3 bg-[#15803d] hover:bg-[#166534] text-white text-xs font-bold rounded-xl shadow-md transition-all inline-flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Clear All Filters & Show All Courses</span>
              </button>
              <button
                type="button"
                onClick={() => setIsAdvisorModalOpen(true)}
                className="px-6 py-3 bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold rounded-xl transition-all cursor-pointer inline-flex items-center gap-2"
              >
                <HelpCircle className="w-4 h-4 text-stone-600" />
                <span>Request Custom Program</span>
              </button>
            </div>
          </div>
        ) : (
          /* Course Cards Grid */
          <div className="grid lg:grid-cols-2 gap-8">
            {filteredCourses.map((course) => {
              const enrollment = enrolledMap[course.slug];
              const isEnrolled = Boolean(enrollment);
              const hasPassed = Boolean(enrollment?.hasPassed);

              return (
                <div 
                  key={course.id} 
                  className="bg-white rounded-3xl border border-[#E5E0D8] shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden group hover:border-[#15803d]/40 relative"
                >
                  {/* Card Header & Media */}
                  <div className="space-y-6">
                    
                    {/* Visual Image Banner */}
                    <div className="relative h-60 w-full overflow-hidden bg-stone-100">
                      <Image 
                        src={course.image} 
                        alt={course.title}
                        fill
                        unoptimized
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                        sizes="(max-width: 768px) 100vw, 50vw"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
                      
                      {/* Top Badges */}
                      <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border shadow-sm ${course.badgeColor}`}>
                          {course.tag}
                        </span>

                        {/* Smart Student Enrollment Badge */}
                        {isEnrolled && (
                          hasPassed ? (
                            <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-600 text-white shadow-md inline-flex items-center gap-1.5">
                              <Award className="w-3.5 h-3.5" />
                              <span>Certified Candidate</span>
                            </span>
                          ) : (
                            <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-amber-400 text-stone-950 shadow-md inline-flex items-center gap-1.5">
                              <Sparkles className="w-3.5 h-3.5 text-stone-900" />
                              <span>Enrolled • {enrollment.completedLessons}/{enrollment.totalLessons} Lessons</span>
                            </span>
                          )
                        )}
                      </div>

                      {/* Course Title Overlay */}
                      <div className="absolute bottom-4 left-4 right-4 text-white">
                        <span className="text-xs font-mono uppercase tracking-wider text-emerald-300 block mb-1">
                          {course.level} • {course.duration}
                        </span>
                        <h3 className="text-xl sm:text-2xl font-black font-serif leading-tight">
                          {course.title}
                        </h3>
                      </div>
                    </div>

                    {/* Body Content */}
                    <div className="px-6 sm:px-8 space-y-5">
                      <p className="text-sm sm:text-base text-stone-600 leading-relaxed font-normal">
                        {course.description}
                      </p>

                      {/* Key Syllabus Outcomes */}
                      <div className="space-y-2.5 pt-2 border-t border-stone-100">
                        <span className="text-xs font-bold uppercase tracking-wider text-stone-400 block">
                          Core Forensic Competencies:
                        </span>
                        <ul className="space-y-1.5">
                          {course.keyTopics.map((topic, idx) => (
                            <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-stone-800">
                              <CheckCircle2 className="w-4 h-4 text-[#15803d] shrink-0 mt-0.5" />
                              <span className="leading-snug">{topic}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Case Study Callout */}
                      <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-amber-200/80 space-y-1">
                        <span className="text-[11px] font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1.5">
                          <Sparkles className="w-3 h-3 text-amber-600" /> Real-World Applied Case:
                        </span>
                        <p className="text-xs text-stone-700 font-medium italic">
                          &ldquo;{course.caseStudy}&rdquo;
                        </p>
                      </div>

                      {/* Framework Pills */}
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {course.frameworks.map((fw, fIdx) => (
                          <span key={fIdx} className="text-[11px] font-semibold text-stone-600 bg-stone-100 px-2.5 py-1 rounded-md">
                            {fw}
                          </span>
                        ))}
                      </div>

                    </div>

                  </div>

                  {/* Card Footer Bar */}
                  <div className="p-6 sm:p-8 pt-6 border-t border-[#E5E0D8] bg-stone-50/50 mt-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="space-y-1">
                      {course.isUpcoming ? (
                        <div className="flex items-baseline gap-2">
                          <span className="text-base font-extrabold text-blue-900 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200">
                            Enrolment Opens Q1 2027
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-baseline gap-2">
                          <span className="text-xl font-black font-mono text-stone-900">₹{course.price.toLocaleString('en-IN')}</span>
                          <span className="text-xs text-stone-400 line-through font-mono">₹{course.originalPrice.toLocaleString('en-IN')}</span>
                          <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                            10% OFF with Referral
                          </span>
                        </div>
                      )}
                      <div className="text-xs text-stone-500 font-medium">
                        {course.modulesCount} Modules • {course.lessonsCount} Forensic Lessons • 100-MCQ Exam
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full sm:w-auto">
                      <Link
                        href={`/courses/${course.slug}`}
                        className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-stone-300 hover:bg-stone-100 text-stone-800 text-sm font-semibold transition-all text-center cursor-pointer"
                      >
                        View Syllabus
                      </Link>

                      {course.isUpcoming ? (
                        <button
                          type="button"
                          onClick={() => setIsAdvisorModalOpen(true)}
                          className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <span>Inquire / Syllabus</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      ) : isEnrolled ? (
                        <Link
                          href={`/courses/${course.slug}`}
                          className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-bold shadow-md shadow-emerald-950/20 hover:shadow-lg transition-all flex items-center justify-center gap-2 group/btn cursor-pointer"
                        >
                          <span>{hasPassed ? 'Review Course' : 'Resume Learning'}</span>
                          <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                        </Link>
                      ) : (
                        <Link
                          href={`/courses/${course.slug}`}
                          className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#15803d] hover:bg-[#166534] text-white text-sm font-bold shadow-md shadow-emerald-950/20 hover:shadow-lg transition-all flex items-center justify-center gap-2 group/btn cursor-pointer"
                        >
                          <span>Enroll (10% OFF)</span>
                          <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                        </Link>
                      )}
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        )}

        {/* 4. Why Hestiya Courses vs Generic ESG Webinars Comparison Table */}
        <section className="bg-white rounded-3xl border border-[#E5E0D8] p-8 sm:p-12 shadow-sm space-y-8 mt-16">
          <div className="max-w-2xl space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#15803d]">Forensic Rigor</span>
            <h3 className="text-2xl sm:text-3xl font-black font-serif text-[#111827]">
              Why Hestiya vs. Generic Corporate ESG Training
            </h3>
            <p className="text-sm text-stone-600">
              Most sustainability education was written by marketing departments. Our courses are built like third-party forensic audits.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm min-w-[600px] border-collapse">
              <thead>
                <tr className="border-b-2 border-stone-200">
                  <th className="py-3 px-4 font-bold text-stone-500 uppercase tracking-wider">Evaluation Dimension</th>
                  <th className="py-3 px-4 font-bold text-stone-400 uppercase tracking-wider">Generic ESG Webinars</th>
                  <th className="py-3 px-4 font-bold text-[#15803d] uppercase tracking-wider bg-emerald-50/50 rounded-t-xl">Hestiya Courses</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-stone-700">
                <tr>
                  <td className="py-4 px-4 font-semibold text-stone-900">Curriculum Depth</td>
                  <td className="py-4 px-4 text-stone-500">High-level definitions (What does E, S, G stand for?)</td>
                  <td className="py-4 px-4 font-bold text-stone-950 bg-emerald-50/30">Tier 1–4 supplier mapping, ZDHC chemical wastewater math, Scope 3 boundaries</td>
                </tr>
                <tr>
                  <td className="py-4 px-4 font-semibold text-stone-900">Audit Fraud Realities</td>
                  <td className="py-4 px-4 text-stone-500">Assumes suppliers always report honest self-checklists</td>
                  <td className="py-4 px-4 font-bold text-stone-950 bg-emerald-50/30">Dissects double-bookkeeping, shadow subcontracting shifts & midnight ETP bypasses</td>
                </tr>
                <tr>
                  <td className="py-4 px-4 font-semibold text-stone-900">Carbon Markets</td>
                  <td className="py-4 px-4 text-stone-500">Equates planting trees with unconditional Net-Zero claims</td>
                  <td className="py-4 px-4 font-bold text-stone-950 bg-emerald-50/30">Additionality testing, baseline manipulation, I-REC tracking & Article 6 sovereign rules</td>
                </tr>
                <tr>
                  <td className="py-4 px-4 font-semibold text-stone-900">Credential Integrity</td>
                  <td className="py-4 px-4 text-stone-500">Unverifiable PDF certificates that anyone can forge</td>
                  <td className="py-4 px-4 font-bold text-stone-950 bg-emerald-50/30">Cryptographic serials, blockchain ledger lookup & instant public verification</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* 5. Corporate Cohorts & Team Training Banner */}
        <section className="bg-gradient-to-br from-[#111827] via-[#1F2937] to-[#111827] text-white rounded-3xl p-8 sm:p-14 shadow-xl border border-stone-800 space-y-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="max-w-3xl space-y-4 relative z-10">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-1.5">
              <Building2 className="w-4 h-4" /> Enterprise & Supplier Cohorts
            </span>

            <h3 className="text-3xl sm:text-4xl font-black font-serif leading-tight">
              Train your entire procurement, sourcing, and sustainability team.
            </h3>

            <p className="text-stone-300 text-sm sm:text-base leading-relaxed">
              We partner with global retail brands, textile export consortiums, and certification bodies to upskill supply chain teams. Bulk enrollment, manager analytics, and custom company workshops are available.
            </p>

            <div className="flex flex-wrap gap-4 pt-4">
              <button
                type="button"
                onClick={() => setIsAdvisorModalOpen(true)}
                className="px-6 py-3.5 rounded-xl bg-[#15803d] hover:bg-[#166534] text-white text-sm font-bold shadow-lg transition-all cursor-pointer flex items-center gap-2"
              >
                <span>Talk to an Education Advisor</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>

        {/* 6. Frequently Asked Questions */}
        <section className="space-y-6 pt-8">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#15803d]">Clarity First</span>
            <h3 className="text-3xl font-black font-serif text-[#111827]">Frequently Asked Questions</h3>
            <p className="text-sm text-stone-600">Everything you need to know about our certifications and format.</p>
          </div>

          <div className="max-w-3xl mx-auto divide-y divide-[#E5E0D8] bg-white rounded-3xl border border-[#E5E0D8] p-6 sm:p-8 shadow-xs">
            {faqItems.map((item, idx) => (
              <div key={idx} className="py-4 first:pt-0 last:pb-0">
                <button
                  type="button"
                  onClick={() => setExpandedFaq(expandedFaq === idx ? null : idx)}
                  className="w-full flex justify-between items-center text-left gap-4 text-stone-800 hover:text-[#15803d] transition-colors cursor-pointer py-1"
                >
                  <span className="text-base sm:text-lg font-medium text-stone-900 leading-snug">{item.q}</span>
                  <ChevronDown className={`w-5 h-5 text-stone-400 shrink-0 transition-transform duration-200 ${
                    expandedFaq === idx ? 'rotate-180 text-[#15803d]' : ''
                  }`} />
                </button>
                {expandedFaq === idx && (
                  <p className="pt-3 text-stone-600 text-sm sm:text-base leading-relaxed animate-in fade-in duration-200">
                    {item.a}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>

      </main>

      {/* Unified Education Advisor Modal */}
      <AdvisorModal 
        isOpen={isAdvisorModalOpen} 
        onClose={() => setIsAdvisorModalOpen(false)} 
        title="Talk to an Education Advisor"
        subtitle="Get custom enterprise pricing, syllabus details, or team onboarding support."
      />

      {/* 7. Universal Footer */}
      <Footer />

    </div>
  );
}
