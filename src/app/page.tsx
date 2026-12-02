'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { 
  ArrowRight, 
  CheckCircle2, 
  Award, 
  ShieldCheck, 
  BookOpen, 
  Clock, 
  Sparkles, 
  FileCheck, 
  ChevronDown, 
  ChevronRight, 
  ExternalLink,
  Users,
  Layers,
  Factory,
  BarChart3,
  Check,
  Search,
  Building2,
  Mail
} from 'lucide-react';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import CoursePurchaseModal from '@/components/CoursePurchaseModal';
import AdvisorModal from '@/components/AdvisorModal';

export default function Home() {
  const router = useRouter();
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [verifySerialInput, setVerifySerialInput] = useState('');
  const [isAdvisorModalOpen, setIsAdvisorModalOpen] = useState(false);
  const [selectedPurchaseCourse, setSelectedPurchaseCourse] = useState<{
    slug: string;
    title: string;
  } | null>(null);

  const toggleFaq = (index: number) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSerial = verifySerialInput.trim();
    if (cleanSerial) {
      router.push(`/verify/${encodeURIComponent(cleanSerial)}`);
    } else {
      router.push(`/verify/HEST-2026-X89K2`);
    }
  };

  // Course data enriched with dynamic assessment & pricing details
  const courses = [
    {
      id: 1,
      slug: "esg-basics-supply-chains",
      title: "ESG Basics for Fashion & Manufacturing Supply Chains",
      badge: "Flagship Program",
      hook: "A company can look spotless on financial audits and still be sitting on a catastrophic Scope 3 liability nobody was tracking.",
      duration: "4.5 to 6 hours",
      modules: 7,
      lessons: 22,
      level: "Foundational to Practitioner",
      examFormat: "100 Dynamic MCQs",
      passCutoff: "80% Standard",
      retakes: "3 Retakes Included",
      poolSize: "500 Question Bank",
      image: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?q=80&w=1200&auto=format&fit=crop",
      highlights: [
        "Map Tier 1 to Tier 4 suppliers and find where the footprint hides",
        "Understand wet processing, dyeing and ZDHC chemical compliance",
        "Calculate Scope 1, 2 and 3 greenhouse gas emissions",
        "Prepare for German LkSG and EU CSDDD requirements"
      ]
    },
    {
      id: 2,
      slug: "carbon-markets-irec-fundamentals",
      title: "Carbon Markets & I-RECs Fundamentals",
      badge: "Specialized Track",
      hook: "Every company wants to be seen as sustainable, but wanting it and proving it through genuine additionality are very different things.",
      duration: "4.5 to 6 hours",
      modules: 7,
      lessons: 25,
      level: "Intermediate Specialist",
      examFormat: "100 Dynamic MCQs",
      passCutoff: "80% Standard",
      retakes: "3 Retakes Included",
      poolSize: "500 Question Bank",
      image: "https://images.unsplash.com/photo-1466611653911-95081537e5b7?q=80&w=1200&auto=format&fit=crop",
      highlights: [
        "Compare voluntary and compliance carbon markets, including the EU ETS",
        "Test credits for additionality, permanence and baseline validation",
        "Understand how I-RECs work and where they fit in Scope 2 reporting",
        "Spot greenwashing and double counting"
      ]
    }
  ];

  const frameworks = [
    { name: "GHG Protocol", desc: "Scope 1, 2 & 3 Standard" },
    { name: "EU CSDDD & CSRD", desc: "Omnibus I Aligned Due Diligence" },
    { name: "German LkSG", desc: "Supply Chain Due Diligence Act" },
    { name: "ZDHC Standard", desc: "Chemical Management to Zero" },
    { name: "I-REC Standard", desc: "Verifiable Renewable Energy" },
    { name: "ILO Conventions", desc: "Fundamental Labour Rights" }
  ];

  // Exactly 8 FAQs updated with assessment and re-attempt rules
  const faqs = [
    {
      question: "What are the best sustainability courses for supply chain professionals?",
      answer: "The best ones teach applied skills: supplier mapping, Scope 1, 2 and 3 emissions, and audit readiness. Hestiya offers two self-paced courses built this way, each taking 4.5 to 6 hours and ending in a verifiable certificate."
    },
    {
      question: "What is Scope 3 and why does it matter?",
      answer: "Scope 3 covers all indirect emissions in a company’s value chain, such as purchased goods, transport and product use. It is often the largest share of a footprint, and buyers increasingly ask suppliers for this data."
    },
    {
      question: "What is an I-REC?",
      answer: "An I-REC (International Renewable Energy Certificate) shows that one megawatt-hour of electricity came from a renewable source. Companies use I-RECs to support market-based Scope 2 claims."
    },
    {
      question: "How do voluntary and compliance carbon markets differ?",
      answer: "Compliance markets, such as the EU Emissions Trading System, are created by law and require regulated companies to hold allowances. Voluntary markets let organisations buy credits by choice to fund reductions or removals."
    },
    {
      question: "Do CSRD, CSDDD and LkSG still matter after the EU Omnibus changes?",
      answer: "Yes, in narrower form. Directive (EU) 2026/470, in force since 18 March 2026, limits CSRD and CSDDD to larger companies. Germany’s LkSG keeps core due diligence duties but drops annual reporting. Suppliers to in-scope companies still receive data requests."
    },
    {
      question: "How are Hestiya’s assessments conducted, and what is the pass mark?",
      answer: "Courses are self-paced with checkpoint quizzes after each module and an automated 100-question final examination. The passing cutoff is 80% (80 out of 100 correct answers), with zero negative marking. Each exam session dynamically draws 100 questions from a 500-question pool with randomized sequence and shuffled options. If you score below 80%, up to 3 re-attempts are included with fresh randomized question sets. Once you pass, your official certificate is issued instantly with a unique serial number and public verification link."
    },
    {
      question: "What happens if a student fails the examination, and how many re-attempts are allowed?",
      answer: "If you score below 80%, your scorecard highlights specific topic areas for review. You can review the course lessons and retake the examination up to 3 times at no additional cost. Every retake generates a completely new randomized 100-question paper from our 500-question pool."
    },
    {
      question: "How can employers and auditors verify a Hestiya University certificate?",
      answer: "Every certificate carries a tamper-proof cryptographic serial number (such as HEST-2026-X89K2) and a direct QR code verification link. Employers and auditors can look up the serial on Hestiya’s public registry to confirm the candidate's name, course, score, and issue status in real time."
    }
  ];

  const whatYouWillLearn = [
    {
      id: "01",
      question: "How do ESG and supply chains connect?",
      answer: "You will map a supply chain from Tier 1 to Tier 4 and separate what a company controls directly from what sits with its suppliers. That distinction decides which emissions and risks a business can act on first.",
      icon: Factory,
      accent: "bg-amber-100 text-amber-900 border-amber-200"
    },
    {
      id: "02",
      question: "What are Scope 1, 2 and 3 emissions?",
      answer: "Under the GHG Protocol, Scope 1 covers direct emissions from sources a company owns or controls, and Scope 2 covers emissions from the electricity, steam, heat or cooling it buys. Scope 3 covers all other indirect emissions in the value chain, from purchased goods to the use of products, and the GHG Protocol sorts them into 15 categories. You will learn how to calculate each scope and where the data comes from.",
      icon: BarChart3,
      accent: "bg-emerald-100 text-emerald-900 border-emerald-200"
    },
    {
      id: "03",
      question: "How do carbon markets and I-RECs work?",
      answer: "Carbon markets trade credits that represent emission reductions or removals. You will learn the difference between voluntary markets and compliance markets such as the EU Emissions Trading System, and how additionality, permanence and baseline validation affect a credit’s quality. An I-REC (International Renewable Energy Certificate) is a tracking certificate for renewable electricity, and you will learn how it supports Scope 2 reporting.",
      icon: Award,
      accent: "bg-blue-100 text-blue-900 border-blue-200"
    },
    {
      id: "04",
      question: "What does environmental compliance look like in practice?",
      answer: "You will study textile wet processing, chemical management under ZDHC, labour principles and governance, and what auditors look for when they check a factory. The aim is audit readiness: knowing what evidence to hold before someone asks for it.",
      icon: ShieldCheck,
      accent: "bg-purple-100 text-purple-900 border-purple-200"
    }
  ];

  const targetAudiences = [
    {
      number: "01",
      title: "Supply chain and sourcing teams",
      desc: "Learn to map suppliers, ask better questions about materials and processes, and respond when a customer requests emissions or due diligence data.",
      bg: "bg-amber-50 border-amber-200 text-amber-900"
    },
    {
      number: "02",
      title: "Sustainability and ESG leads",
      desc: "Build a working grasp of Scope 1, 2 and 3 accounting and carbon market claims. These are sustainability management courses in the practical sense: they help you decide what to measure and what to say.",
      bg: "bg-emerald-50 border-emerald-200 text-emerald-900"
    },
    {
      number: "03",
      title: "Auditors and legal counsel",
      desc: "See how environmental and labour risks appear on the factory floor, and which evidence supports a compliance or due diligence position.",
      bg: "bg-blue-50 border-blue-200 text-blue-900"
    },
    {
      number: "04",
      title: "Students and career changers",
      desc: "Gain a credential and a vocabulary that sustainability employers recognise, from the GHG Protocol to I-RECs.",
      bg: "bg-purple-50 border-purple-200 text-purple-900"
    }
  ];

  const assessmentSteps = [
    {
      step: "1",
      title: "Enroll and start straight away",
      description: "Access is instant, and there is no live class schedule to fit around."
    },
    {
      step: "2",
      title: "Learn in short lessons",
      description: "Each lesson takes 12 to 20 minutes, so you can fit a module between meetings."
    },
    {
      step: "3",
      title: "Check your understanding",
      description: "Checkpoint quizzes test each module as you go."
    },
    {
      step: "4",
      title: "Pass at 80%",
      description: "The pass mark is 80%, because audit work leaves little room for guesswork. Retakes are included."
    },
    {
      step: "5",
      title: "Earn your certificate",
      description: "Pass, and your certificate is issued with its own serial number."
    }
  ];

  return (
    <div className="min-h-screen font-sans text-stone-900 selection:bg-amber-300 selection:text-stone-950 flex flex-col bg-[#F7F5F0]">
      
      {/* Hero & Top Navigation Container */}
      <div 
        className="relative w-full overflow-hidden"
        style={{
          backgroundColor: '#F7F5F0',
          backgroundImage: `
            radial-gradient(#D5CFBF 1.25px, transparent 1.25px),
            linear-gradient(135deg, #F1F5ED 0%, #FAF8F5 40%, #FAF2E8 100%)
          `,
          backgroundSize: '26px 26px, 100% 100%'
        }}
      >
        
        {/* Navigation Bar */}
        <Header />

        {/* Hero Section */}
        <section className="pt-14 pb-20 lg:pt-20 lg:pb-24 max-w-7xl mx-auto px-6">
          <div className="max-w-4xl mx-auto text-center space-y-7">
            
            {/* Value Proposition Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FEF3C7] border border-[#FDE68A] text-[#92400E] text-xs sm:text-sm font-bold shadow-xs">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
              <span>Self-paced · Retakes included · Verifiable certificate</span>
            </div>

            {/* Main Headline from Google Doc */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-stone-950 leading-[1.14]">
              Sustainability Courses for{' '}
              <span className="text-emerald-800 underline decoration-amber-400 decoration-wavy decoration-from-font">
                ESG, Scope 3 & Carbon Markets
              </span>{' '}
              Professionals
            </h1>

            {/* Subheading from Google Doc */}
            <p className="text-lg sm:text-xl text-stone-700 max-w-3xl mx-auto font-normal leading-relaxed">
              Hestiya University teaches the practical side of sustainable supply chains: mapping suppliers, calculating Scope 1, 2 and 3 emissions, and understanding carbon markets and I-RECs. Learn at your own pace, pass at 80%, and earn a certificate that employers and auditors can verify.
            </p>

            {/* Hero CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-3">
              <Link 
                href="/courses" 
                className="w-full sm:w-auto px-8 py-4 bg-[#F59E0B] hover:bg-[#D97706] text-stone-950 rounded-xl font-bold text-base shadow-[0_4px_16px_rgba(245,158,11,0.35)] transition-all transform hover:-translate-y-0.5 inline-flex items-center justify-center gap-2"
              >
                Explore sustainability courses <ArrowRight className="w-4 h-4" />
              </Link>
              <Link 
                href="/register" 
                className="w-full sm:w-auto px-8 py-4 bg-white hover:bg-stone-50 text-stone-900 border border-[#DDD6C8] rounded-xl font-semibold text-base shadow-xs hover:border-stone-400 transition-all inline-flex items-center justify-center gap-2"
              >
                Enrol now
              </Link>
            </div>

            {/* Trust Points */}
            <div className="pt-8 flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-xs sm:text-sm text-stone-600">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span><strong>Self-paced</strong> · 12 to 20 minute lessons</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span><strong>Retakes included</strong> · 80% passing standard</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span><strong>Verifiable certificate</strong> with unique serial number</span>
              </div>
            </div>

          </div>
        </section>

      </div>

      {/* Narrative Section: Online sustainability courses built for real supply chain work */}
      <section id="about" className="bg-white border-y border-[#E7E2D7] py-16 scroll-mt-20">
        <div id="why-hestiya" className="scroll-mt-20" />
        <div className="max-w-4xl mx-auto px-6 text-center space-y-6">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-stone-100 text-stone-800 text-xs font-bold uppercase tracking-wider">
            Built for Practice
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-stone-950 tracking-tight leading-tight">
            Online sustainability courses built for real supply chain work
          </h2>
          <div className="space-y-4 text-stone-700 text-base sm:text-lg leading-relaxed text-left sm:text-center">
            <p>
              Hestiya University offers online sustainability courses for people who work in supply chains, ESG, audit and compliance. Each course is self-paced, runs 4.5 to 6 hours, and ends with an assessment and a serial-numbered certificate. The courses cover ESG fundamentals, Scope 3 emissions, carbon markets, I-RECs and the rules that shape supplier due diligence, including the GHG Protocol, the EU’s CSRD and CSDDD, and Germany’s LkSG.
            </p>
            <p className="text-stone-600 text-base">
              You will not find theory for its own sake here. Lessons are 12 to 20 minutes long and use situations you will meet at work: a supplier asking for emissions data, an audit of a dyehouse, a renewable energy claim that needs checking.
            </p>
          </div>
        </div>
      </section>

      {/* Regulatory Standards & Frameworks Ribbon */}
      <section className="bg-[#FAF8F5] border-b border-[#E7E2D7] py-8">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-center text-xs font-bold uppercase tracking-wider text-stone-500 mb-6">
            Curriculum mapped to global regulatory standards & carbon directives
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {frameworks.map((fw, idx) => (
              <div 
                key={idx} 
                className="bg-white border border-[#EBE7DF] rounded-xl p-3.5 text-center flex flex-col justify-center items-center hover:border-emerald-500 transition-colors shadow-2xs"
              >
                <span className="font-bold text-xs text-stone-900">{fw.name}</span>
                <span className="text-[11px] text-stone-500 mt-0.5">{fw.desc}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section: What will you learn in Hestiya’s sustainability courses? */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider">
              Core Curriculum Focus
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-stone-950 tracking-tight">
              What will you learn in Hestiya’s sustainability courses?
            </h2>
            <p className="text-stone-600 text-base sm:text-lg">
              Designed around concrete commercial challenges, compliance investigations, and carbon accounting workflows.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {whatYouWillLearn.map((item) => {
              const IconComponent = item.icon;
              return (
                <div 
                  key={item.id}
                  className="bg-[#FAF8F5] border border-[#E7E2D7] rounded-3xl p-8 hover:border-emerald-600 transition-all hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)] flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-stone-400">
                        TOPIC {item.id}
                      </span>
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${item.accent}`}>
                        <IconComponent className="w-5 h-5" />
                      </div>
                    </div>
                    <h3 className="text-xl font-bold text-stone-950">
                      {item.question}
                    </h3>
                    <p className="text-sm text-stone-600 leading-relaxed">
                      {item.answer}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Green Skills Callout Banner */}
          <div className="mt-12 bg-gradient-to-br from-emerald-900 to-stone-950 text-white rounded-3xl p-8 sm:p-10 shadow-lg relative overflow-hidden">
            <div className="absolute -top-16 -right-16 w-64 h-64 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
            
            <div className="relative z-10 max-w-3xl space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-400/20 text-emerald-300 text-xs font-bold uppercase tracking-wider border border-emerald-400/30">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Market Context
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Green skills that supply chain teams are asked for now
              </h3>
              <p className="text-stone-200 text-sm sm:text-base leading-relaxed">
                Green skills are the knowledge and abilities needed to measure, reduce and report environmental impact. For supply chain, sourcing and compliance teams, that now means reading emissions data, questioning sustainability claims and answering due diligence questionnaires.
              </p>
              <p className="text-stone-300 text-sm leading-relaxed pt-1">
                The EU has narrowed CSRD and CSDDD through its Omnibus I reforms, and Germany has moved to drop LkSG’s annual reporting duty. Large buyers still ask suppliers for evidence, and a professional who can produce it is useful in any of those regimes.
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* Course Catalog Section (Courses preserved as requested) */}
      <section id="courses" className="py-20 bg-[#FAF8F5] border-t border-[#E7E2D7]">
        <div className="max-w-7xl mx-auto px-6">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-stone-200 text-stone-800 text-xs font-bold uppercase tracking-wider mb-2">
                Course Catalog
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-stone-950 tracking-tight">
                Explore our sustainability certification courses
              </h2>
              <p className="text-stone-600 text-sm sm:text-base mt-2">
                Both courses are environmental sustainability courses built around compliance tasks, and each one ends with a certificate you can verify.
              </p>
            </div>
            <Link 
              href="/courses" 
              className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-800 hover:text-emerald-950 hover:underline"
            >
              See all sustainability courses <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {courses.map((course) => (
              <div 
                key={course.id} 
                className="bg-white rounded-3xl border border-[#E5E0D8] overflow-hidden flex flex-col justify-between hover:shadow-[0_16px_40px_rgba(0,0,0,0.08)] transition-all group hover:border-emerald-600/40"
              >
                <div>
                  {/* Image banner with overlay tag */}
                  <div className="relative h-64 w-full overflow-hidden">
                    <div 
                      className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                      style={{ backgroundImage: `url('${course.image}')` }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-950/85 via-stone-950/40 to-transparent" />
                    
                    {/* Top Badges */}
                    <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                      <span className="px-3.5 py-1.5 rounded-full bg-amber-400 text-stone-950 font-extrabold text-xs shadow-xs">
                        {course.badge}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-emerald-900/90 text-emerald-200 border border-emerald-500/30 text-[11px] font-bold shadow-xs backdrop-blur-xs">
                        {course.passCutoff} • 100 MCQs
                      </span>
                    </div>

                    {/* Bottom Metadata Bar */}
                    <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white text-xs font-semibold">
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-amber-300" /> {course.duration}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-amber-300" /> {course.modules} Modules • {course.lessons} Lessons
                      </span>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-7 sm:p-8 space-y-5">
                    <div className="space-y-2">
                      <h3 className="text-2xl font-extrabold text-stone-950 leading-snug group-hover:text-emerald-800 transition-colors font-serif">
                        {course.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-stone-600 leading-relaxed italic">
                        &ldquo;{course.hook}&rdquo;
                      </p>
                    </div>

                    {/* Examination & Feature Badges */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-bold">
                        100 Dynamic MCQs
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-stone-100 text-stone-700 border border-stone-200 text-[11px] font-bold">
                        500 Question Pool
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-800 border border-blue-200 text-[11px] font-bold">
                        3 Retakes Included
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-bold">
                        Verifiable Serial Credential
                      </span>
                    </div>

                    {/* Key Syllabus Focus */}
                    <div className="pt-2 space-y-2.5">
                      <p className="text-xs font-bold uppercase tracking-wider text-stone-400">Core Curriculum Competencies:</p>
                      {course.highlights.map((h, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs text-stone-700">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                          <span className="leading-relaxed">{h}</span>
                        </div>
                      ))}
                    </div>

                    {/* Program Access Box */}
                    <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-stone-400 block">Program Access</span>
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-sm font-black text-stone-900">Open Enrolment</span>
                          <span className="text-[11px] text-stone-500">• Self-Paced</span>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                        Exam & Certificate Included
                      </span>
                    </div>

                  </div>
                </div>

                {/* Bottom Action Footer */}
                <div className="p-7 sm:p-8 pt-0 space-y-2.5">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Link 
                      href={`/courses/${course.slug}`}
                      className="w-full sm:w-1/2 py-3 px-3.5 rounded-xl border border-stone-300 hover:bg-stone-100 text-stone-800 font-bold text-xs sm:text-sm transition-colors text-center cursor-pointer inline-flex items-center justify-center gap-1.5"
                    >
                      <BookOpen className="w-4 h-4 text-stone-500" />
                      <span>View Syllabus</span>
                    </Link>

                    <Link 
                      href={`/courses/${course.slug}/exam`}
                      className="w-full sm:w-1/2 py-3 px-3.5 rounded-xl border border-emerald-300 hover:bg-emerald-50 text-emerald-800 font-bold text-xs sm:text-sm transition-colors text-center cursor-pointer inline-flex items-center justify-center gap-1.5"
                    >
                      <Award className="w-4 h-4 text-emerald-600" />
                      <span>Exam Portal</span>
                    </Link>
                  </div>

                  <Link 
                    href={`/register?course=${course.slug}`}
                    className="w-full py-3.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs sm:text-sm shadow-md shadow-emerald-950/10 transition-all flex items-center justify-center gap-2 cursor-pointer transform active:scale-98"
                  >
                    <span>Start Learning</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>

              </div>
            ))}
          </div>

        </div>
      </section>

      {/* Section: Who are these sustainability courses for? */}
      <section className="py-20 bg-white border-t border-[#E7E2D7]">
        <div className="max-w-7xl mx-auto px-6">
          
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-stone-100 text-stone-800 text-xs font-bold uppercase tracking-wider">
              Audience & Purpose
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-stone-950 tracking-tight">
              Who are these sustainability courses for?
            </h2>
            <p className="text-stone-600 text-base sm:text-lg">
              The courses suit anyone who needs to turn sustainability requirements into daily work. You do not need to be a specialist to start.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {targetAudiences.map((aud) => (
              <div 
                key={aud.number}
                className="bg-[#FAF8F5] border border-[#E5E0D8] p-6 rounded-2xl space-y-3 hover:border-emerald-500 transition-all hover:shadow-xs flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-stone-200 text-stone-800 flex items-center justify-center font-bold text-sm">
                    {aud.number}
                  </div>
                  <h4 className="font-bold text-stone-900 text-base">
                    {aud.title}
                  </h4>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    {aud.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* Section: How do Hestiya’s online courses and assessments work? */}
      <section className="py-20 bg-[#FAF8F5] border-t border-[#E7E2D7]">
        <div className="max-w-7xl mx-auto px-6">
          
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-amber-100 text-amber-900 text-xs font-bold uppercase tracking-wider">
              Assessment Flow
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-stone-950 tracking-tight">
              How do Hestiya’s online courses and assessments work?
            </h2>
            <p className="text-stone-600 text-base sm:text-lg">
              A clear 5-step learning workflow designed to fit around your existing professional commitments.
            </p>
          </div>

          <div className="grid md:grid-cols-5 gap-4">
            {assessmentSteps.map((s) => (
              <div 
                key={s.step} 
                className="bg-white border border-[#E5E0D8] p-6 rounded-2xl space-y-3 relative flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="w-8 h-8 rounded-full bg-amber-400 text-stone-950 font-extrabold flex items-center justify-center text-sm">
                    {s.step}
                  </div>
                  <h3 className="font-bold text-stone-900 text-sm leading-snug pt-1">
                    {s.title}
                  </h3>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    {s.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* Section: A sustainability certificate online that employers can verify */}
      <section id="credentials" className="py-20 bg-white border-t border-[#E7E2D7]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Column: Verification Explanation */}
            <div className="lg:col-span-6 space-y-6">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-blue-100 text-blue-900 text-xs font-bold uppercase tracking-wider">
                <ShieldCheck className="w-3.5 h-3.5" /> Verifiable Trust
              </span>
              
              <h2 className="text-3xl sm:text-4xl font-extrabold text-stone-950 tracking-tight leading-tight">
                A sustainability certificate online that employers can verify
              </h2>

              <p className="text-stone-600 text-base leading-relaxed">
                Anyone can claim a course on a CV. A Hestiya certificate carries a unique serial number (for example, <code className="bg-stone-100 px-1.5 py-0.5 rounded text-stone-800 font-mono font-semibold">HEST-2026-X89K2</code>), a score and a public verification link, so an employer, client or auditor can check it themselves.
              </p>

              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-emerald-50 text-emerald-800 mt-1 flex-shrink-0">
                    <FileCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-stone-900 text-sm">Serial number tracking</h3>
                    <p className="text-xs text-stone-600 mt-0.5 leading-relaxed">
                      Every certificate has its own number, which is looked up in the Hestiya registry.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-amber-50 text-amber-800 mt-1 flex-shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-stone-900 text-sm">Public verification</h3>
                    <p className="text-xs text-stone-600 mt-0.5 leading-relaxed">
                      Enter the serial number on the verification page to see the holder, course and status.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-blue-50 text-blue-800 mt-1 flex-shrink-0">
                    <ExternalLink className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-stone-900 text-sm">One-click sharing</h3>
                    <p className="text-xs text-stone-600 mt-0.5 leading-relaxed">
                      Add the certificate to LinkedIn or your resume with a tamper-proof verification link.
                    </p>
                  </div>
                </div>
              </div>

              {/* Serial Verification Form */}
              <div className="pt-4">
                <form onSubmit={handleVerifySubmit} className="flex flex-col sm:flex-row gap-2 max-w-md">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input 
                      type="text"
                      placeholder="e.g. HEST-2026-X89K2"
                      value={verifySerialInput}
                      onChange={(e) => setVerifySerialInput(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-[#FAF8F5] border border-[#DDD6C8] rounded-xl text-xs sm:text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-3 bg-stone-950 hover:bg-emerald-800 text-white text-xs sm:text-sm font-bold rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Verify Certificate
                  </button>
                </form>
              </div>

            </div>

            {/* Right Column: Visual Certificate Card Mockup */}
            <div className="lg:col-span-6">
              <div className="bg-[#FAF8F5] border-2 border-[#E5E0D8] rounded-3xl p-8 sm:p-10 shadow-[0_20px_50px_rgba(0,0,0,0.08)] relative overflow-hidden">
                
                {/* Decorative Seal Background */}
                <div className="absolute -top-12 -right-12 w-48 h-48 bg-amber-200/30 rounded-full blur-2xl pointer-events-none" />

                <div className="border-4 border-double border-[#D5CFBF] p-6 sm:p-8 rounded-2xl bg-white space-y-6">
                  
                  {/* Certificate Header */}
                  <div className="flex items-center justify-between border-b border-stone-200 pb-4">
                    <div className="flex items-center gap-2">
                      <Image src="/images/logo.png" alt="Hestiya" width={28} height={28} className="w-7 h-7 object-contain" />
                      <span className="font-extrabold text-sm tracking-tight text-stone-950">
                        HESTIYA UNIVERSITY
                      </span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px] uppercase tracking-wider">
                      Verified Credential
                    </span>
                  </div>

                  {/* Certificate Body */}
                  <div className="text-center space-y-2 py-2">
                    <p className="text-[11px] uppercase tracking-widest text-stone-400 font-bold">This certifies that</p>
                    <h3 className="text-2xl font-serif font-bold text-stone-950">Aiden Sharma</h3>
                    <p className="text-xs text-stone-600 max-w-sm mx-auto">
                      has successfully satisfied all rigorous curriculum requirements and scored 92% in the examination for
                    </p>
                    <h4 className="text-sm font-bold text-emerald-800 pt-1">
                      ESG Basics for Fashion & Manufacturing Supply Chains
                    </h4>
                  </div>

                  {/* Certificate Footer Details */}
                  <div className="pt-4 border-t border-stone-200 flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-500 font-mono">
                    <div>
                      <span>SERIAL: </span>
                      <strong className="text-stone-800 font-mono">HEST-2026-X89K2</strong>
                    </div>
                    <div>
                      <span>STATUS: </span>
                      <strong className="text-emerald-700">VERIFIED ACTIVE</strong>
                    </div>
                  </div>

                </div>

                <div className="text-center pt-4">
                  <Link 
                    href="/verify/HEST-2026-X89K2"
                    className="text-xs text-emerald-800 hover:text-emerald-950 font-semibold underline"
                  >
                    Click to preview public live verification page
                  </Link>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Section: Sustainability training for teams */}
      <section className="py-20 bg-[#FAF8F5] border-t border-[#E7E2D7]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="relative overflow-hidden bg-gradient-to-br from-[#0D211A] via-[#102920] to-[#091611] border border-emerald-900/60 rounded-3xl p-8 sm:p-12 lg:p-14 shadow-xl shadow-emerald-950/15 space-y-10 text-white">
            {/* Subtle ambient glow */}
            <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-emerald-500/15 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-amber-400/10 blur-3xl" />

            {/* Top Row: Title, Subtitle & Action */}
            <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-8 pb-8 border-b border-white/10">
              <div className="space-y-4 max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-bold uppercase tracking-wider">
                  <Building2 className="w-4 h-4 text-emerald-400" />
                  <span>Corporate Training</span>
                </div>
                <h3 className="text-3xl sm:text-4xl font-black text-white tracking-tight font-serif">
                  Sustainability training for teams
                </h3>
                <p className="text-stone-300 text-base sm:text-lg leading-relaxed">
                  Training a whole department on ESG, Scope 3 and carbon market basics? Talk to an Education Advisor about enrolling your team in corporate sustainability courses tailored to your supply chain.
                </p>
              </div>

              <div className="flex flex-col gap-3 shrink-0 bg-white/[0.05] border border-white/10 rounded-2xl p-4 sm:p-5 backdrop-blur-sm lg:min-w-[290px]">
                <button
                  type="button"
                  onClick={() => setIsAdvisorModalOpen(true)}
                  className="w-full px-6 py-3.5 bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-extrabold rounded-xl text-sm shadow-lg shadow-emerald-950/30 transition-all inline-flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  <Mail className="w-4 h-4" />
                  <span>Talk to an Education Advisor</span>
                </button>
                <a
                  href="mailto:admissions@hestiya.earth?subject=Corporate%20Sustainability%20Training%20Inquiry"
                  className="w-full px-5 py-3 bg-white/10 hover:bg-white/15 text-stone-100 font-semibold rounded-xl text-xs transition-colors inline-flex items-center justify-center gap-2 text-center border border-white/15"
                >
                  <span>Email admissions@hestiya.earth</span>
                </a>
              </div>
            </div>

            {/* 4 Enterprise Pillars Grid */}
            <div className="relative grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              
              <div className="p-5 rounded-2xl bg-white/[0.05] hover:bg-white/[0.08] border border-white/10 hover:border-emerald-400/30 transition-all space-y-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 flex items-center justify-center">
                  <Users className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-white text-sm">Flexible Team Cohorts</h4>
                <p className="text-xs text-stone-300 leading-relaxed">
                  Onboard teams from 5 to 500+ employees with centralized cohort management and learner progress tracking.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-white/[0.05] hover:bg-white/[0.08] border border-white/10 hover:border-amber-400/30 transition-all space-y-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/30 text-amber-300 flex items-center justify-center">
                  <Clock className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-white text-sm">Zero Schedule Clashes</h4>
                <p className="text-xs text-stone-300 leading-relaxed">
                  100% self-paced 12–20 minute modular lessons so employees complete training without missing work commitments.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-white/[0.05] hover:bg-white/[0.08] border border-white/10 hover:border-sky-400/30 transition-all space-y-3">
                <div className="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-400/30 text-sky-300 flex items-center justify-center">
                  <Factory className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-white text-sm">Applied Sector Scenarios</h4>
                <p className="text-xs text-stone-300 leading-relaxed">
                  Practical case studies focused on garment supply chains, manufacturing emissions, and carbon attribute claims.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-white/[0.05] hover:bg-white/[0.08] border border-white/10 hover:border-purple-400/30 transition-all space-y-3">
                <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-400/30 text-purple-300 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-white text-sm">Audit-Verifiable Seals</h4>
                <p className="text-xs text-stone-300 leading-relaxed">
                  Individual serial-numbered certificates for every team member to prove compliance to international buyers.
                </p>
              </div>

            </div>

            {/* Bottom Proof Strip */}
            <div className="relative pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs text-stone-300 font-medium">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Aligned with EU CSRD, CSDDD, German LkSG &amp; GHG Protocol
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Dedicated Academic Advisor Support Included
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Instant Public Registry Verification
              </span>
            </div>

          </div>
        </div>
      </section>

      {/* Section: FAQs (All 8 questions from Google Doc) */}
      <section id="faq" className="py-20 bg-white border-t border-[#E7E2D7]">
        <div className="max-w-4xl mx-auto px-6">
          
          <div className="text-center space-y-3 mb-14">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-stone-100 text-stone-800 text-xs font-bold uppercase tracking-wider">
              FAQS
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-stone-950 tracking-tight">
              Frequently asked questions
            </h2>
            <p className="text-stone-600 text-sm sm:text-base">
              Clear answers regarding courses, assessments, compliance standards, and certification.
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => {
              const isOpen = activeFaq === index;
              return (
                <div 
                  key={index} 
                  className="border border-[#E5E0D8] rounded-2xl overflow-hidden transition-all bg-[#FAF8F5] hover:border-emerald-600/60 hover:shadow-xs"
                >
                  <button
                    type="button"
                    onClick={() => toggleFaq(index)}
                    suppressHydrationWarning
                    className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 text-stone-800 hover:text-emerald-800 transition-colors cursor-pointer select-none"
                  >
                    <span className="text-base sm:text-lg font-medium text-stone-900 leading-snug cursor-pointer">
                      {index + 1}. {faq.question}
                    </span>
                    <ChevronDown className={`w-5 h-5 flex-shrink-0 transition-transform duration-300 text-stone-500 cursor-pointer ${isOpen ? 'rotate-180 text-emerald-700' : ''}`} />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-6 text-sm text-stone-600 leading-relaxed border-t border-[#EAE5DB] pt-4">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* Bottom Anchor Conversion Banner */}
      <section className="bg-[#0B1E17] text-white py-20 relative overflow-hidden">
        {/* Glow Accents */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-600/15 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-amber-500/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-5xl mx-auto px-6 relative z-10 text-center space-y-8">
          
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-emerald-300 text-xs sm:text-sm font-semibold">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Self-paced · Retakes included · Verifiable certificate</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Sustainability Courses for ESG, Scope 3 & Carbon Markets Professionals
          </h2>

          <p className="text-stone-300 text-base sm:text-lg max-w-3xl mx-auto leading-relaxed font-light">
            Hestiya University teaches the practical side of sustainable supply chains: mapping suppliers, calculating Scope 1, 2 and 3 emissions, and understanding carbon markets and I-RECs. Learn at your own pace, pass at 80%, and earn a certificate that employers and auditors can verify.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link 
              href="/courses" 
              className="w-full sm:w-auto px-8 py-4 bg-[#F59E0B] hover:bg-[#D97706] text-stone-950 font-bold rounded-xl text-base shadow-lg transition-all transform hover:-translate-y-0.5 inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              Explore sustainability courses <ArrowRight className="w-4 h-4" />
            </Link>
            <Link 
              href="/register" 
              className="w-full sm:w-auto px-8 py-4 bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold rounded-xl text-base transition-all inline-flex items-center justify-center cursor-pointer"
            >
              Enrol now
            </Link>
          </div>

          <div className="pt-6 flex flex-wrap items-center justify-center gap-8 text-xs text-stone-400">
            <span>✓ Instant Access</span>
            <span>✓ Self-Paced Schedule</span>
            <span>✓ Verifiable Certificate</span>
            <span>✓ Retakes Included</span>
          </div>

        </div>
      </section>

      {/* Direct In-Page Course Purchase & Enrolment Modal */}
      {selectedPurchaseCourse && (
        <CoursePurchaseModal
          isOpen={!!selectedPurchaseCourse}
          onClose={() => setSelectedPurchaseCourse(null)}
          courseSlug={selectedPurchaseCourse.slug}
          courseTitle={selectedPurchaseCourse.title}
        />
      )}

      {/* Education Advisor Modal for Team Training */}
      <AdvisorModal
        isOpen={isAdvisorModalOpen}
        onClose={() => setIsAdvisorModalOpen(false)}
        title="Corporate Sustainability Training Inquiry"
        subtitle="Connect with our academic faculty to discuss team cohorts, enterprise seat licensing, or custom supply chain syllabus alignment."
      />

      {/* Footer */}
      <Footer dark={false} />

    </div>
  );
}
