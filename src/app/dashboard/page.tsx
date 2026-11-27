'use client';

import React, { useState, useEffect } from 'react';
import { 
  PlayCircle, 
  Award, 
  Clock, 
  ArrowRight, 
  BookOpen, 
  Download, 
  ShieldCheck, 
  ExternalLink,
  FileText,
  Sparkles,
  Building2,
  CheckCircle2,
  Gift,
  Copy,
  Check,
  Share2,
  MessageCircle,
  Wallet
} from 'lucide-react';
import Link from 'next/link';

interface Certificate {
  id: string;
  serial: string;
  learnerName: string;
  courseTitle: string;
  score: string | null;
  issuedAt: string;
  status: string;
  fileUrl: string | null;
  verificationSlug: string;
}

interface UserProfile {
  id?: string;
  name?: string;
  email?: string;
  company?: string | null;
}

export default function DashboardHome() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [activeCourse, setActiveCourse] = useState<any | null>(null);
  const [loadingCerts, setLoadingCerts] = useState(true);
  const [referralCode, setReferralCode] = useState<string | null>(null);
  const [referralCount, setReferralCount] = useState<number>(0);
  const [rewardBalance, setRewardBalance] = useState<number>(0);
  const [copiedRef, setCopiedRef] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  useEffect(() => {
    // 1. Get logged-in user from localStorage
    try {
      const stored = localStorage.getItem('hestiya_user');
      if (stored) {
        const parsed = JSON.parse(stored);
        setUser(parsed);
        fetchUserCertificates(parsed.email, parsed.id);
        fetchReferral(parsed.email, parsed.id);
        fetchEnrolledCourses(parsed.email, parsed.id);
      } else {
        fetchUserCertificates();
        fetchReferral();
        fetchEnrolledCourses();
      }
    } catch (e) {
      console.error(e);
      fetchUserCertificates();
      fetchReferral();
      fetchEnrolledCourses();
    }
  }, []);

  const fetchEnrolledCourses = async (email?: string, userId?: string) => {
    try {
      const queryParams = new URLSearchParams();
      if (email) queryParams.set('email', email);
      if (userId) queryParams.set('userId', userId);
      const res = await fetch(`/api/student/courses?${queryParams.toString()}`);
      const data = await res.json();
      if (data.success && Array.isArray(data.courses) && data.courses.length > 0) {
        setActiveCourse(data.courses[0]);
      }
    } catch (err) {
      console.error('Failed to load enrolled course:', err);
    }
  };

  const fetchReferral = async (email?: string, userId?: string) => {
    try {
      const queryParams = new URLSearchParams();
      if (email) queryParams.set('email', email);
      if (userId) queryParams.set('userId', userId);
      const res = await fetch(`/api/student/referral?${queryParams.toString()}`);
      const data = await res.json();
      if (data.success && data.referralCode) {
        setReferralCode(data.referralCode);
        setReferralCount(data.stats?.totalReferred || 0);
        setRewardBalance(data.rewardBalance ?? (data.stats?.rewardCashEarned || 0));
      }
    } catch (err) {
      console.error('Failed to load referral:', err);
    }
  };

  const fetchUserCertificates = async (email?: string, userId?: string) => {
    setLoadingCerts(true);
    try {
      const queryParams = new URLSearchParams();
      if (email) queryParams.set('email', email);
      if (userId) queryParams.set('userId', userId);

      const res = await fetch(`/api/student/certificates?${queryParams.toString()}`);
      const data = await res.json();
      if (data.success && data.certificates) {
        setCertificates(data.certificates);
      }
    } catch (err) {
      console.error('Failed to load certificates:', err);
    } finally {
      setLoadingCerts(false);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      
      {/* Welcome Banner (Compact & Sleek) */}
      <div className="bg-primary text-white px-6 py-5 sm:px-8 sm:py-6 rounded-2xl shadow-md shadow-primary/15 flex items-center justify-between relative overflow-hidden">
        {/* Decorative background circle */}
        <div className="absolute -right-10 -top-24 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        
        <div className="relative z-10">
          <h2 className="text-xl sm:text-2xl font-bold mb-1 tracking-tight flex items-center gap-2">
            Welcome back, {user?.name || 'Learner'}! <span className="inline-block animate-wave text-xl sm:text-2xl">👋</span>
          </h2>
          <p className="text-primary-light text-xs sm:text-sm font-medium max-w-lg">
            {user?.company ? (
              <span className="inline-flex items-center gap-1 opacity-90">
                <Building2 className="w-3.5 h-3.5" /> Learning track for {user.company}
              </span>
            ) : (
              "You're making great progress. Continue exactly where you left off."
            )}
          </p>
        </div>
        <div className="hidden sm:block relative z-10 shrink-0 pl-4">
          <div className="w-14 h-14 bg-white/10 rounded-xl flex items-center justify-center backdrop-blur-xs border border-white/20 shadow-md">
            <Award className="w-7 h-7 text-white" />
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* Left Column: Active Courses & My Certificates (Takes 2/3 of space) */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Active Course Card */}
          <div className="space-y-4">
            <h3 className="text-2xl font-bold text-gray-900 tracking-tight">Continue Learning</h3>
            
            {(() => {
              const courseTitle = activeCourse?.title || 'ESG Basics for Fashion & Manufacturing Supply Chains';
              const courseSlug = activeCourse?.slug || 'esg-basics-supply-chains';
              const isCarbon = courseSlug.includes('carbon');
              const totalLessons = activeCourse?.totalLessons || (isCarbon ? 25 : 22);
              const completedCount = activeCourse?.completedLessons ?? 0;
              const progressPct = activeCourse?.progressPercent ?? Math.min(100, Math.round((completedCount / totalLessons) * 100));
              const nextLessonId = activeCourse?.nextLessonId || 1;
              const hasPassed = Boolean(activeCourse?.hasPassed || activeCourse?.certificate);

              return (
                <div className="bg-white rounded-[2rem] border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-6 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-all">
                  <div className="flex flex-col sm:flex-row gap-8">
                    
                    {/* Course Thumbnail */}
                    <div className="w-full sm:w-56 h-40 rounded-2xl overflow-hidden relative shadow-inner shrink-0">
                      <div 
                        className="absolute inset-0 bg-cover bg-center"
                        style={{ backgroundImage: isCarbon 
                          ? "url('https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?q=80&w=400&auto=format&fit=crop')"
                          : "url('https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?q=80&w=400&auto=format&fit=crop')" }}
                      />
                    </div>
                    
                    {/* Course Info */}
                    <div className="flex-1 flex flex-col justify-center">
                      <div>
                        <div className={`inline-block px-3 py-1 font-bold text-xs uppercase tracking-wider rounded-lg mb-3 ${
                          hasPassed
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-700'
                        }`}>
                          {hasPassed ? 'Completed & Certified' : 'In Progress'}
                        </div>
                        <h4 className="text-xl font-bold text-gray-900 leading-tight">
                          {courseTitle}
                        </h4>
                      </div>
                      
                      {/* Progress Bar */}
                      <div className="mt-6 space-y-2">
                        <div className="flex justify-between text-sm text-gray-600 mb-1 font-medium">
                          <span>
                            {hasPassed
                              ? `All ${totalLessons} Lessons Mastered`
                              : `Lesson ${completedCount} of ${totalLessons} Completed`}
                          </span>
                          <span className="font-bold text-primary">{progressPct}%</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden shadow-inner">
                          <div 
                            className="bg-primary h-3 rounded-full relative transition-all duration-500" 
                            style={{ width: `${progressPct}%` }}
                          >
                            <div className="absolute top-0 left-0 right-0 bottom-0 bg-gradient-to-b from-white/20 to-transparent" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Card Footer */}
                  <div className="mt-6 pt-6 border-t border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <span className="text-sm text-gray-500 flex items-center gap-2 font-medium">
                      <Clock className="w-4 h-4" /> {totalLessons} Comprehensive Lessons ({completedCount} Completed)
                    </span>
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <Link
                        href="/dashboard/courses"
                        className="w-full sm:w-auto px-4 py-3 bg-white border border-gray-200 text-gray-800 rounded-xl font-bold text-xs sm:text-sm hover:bg-gray-50 transition-colors flex items-center justify-center gap-1.5"
                      >
                        View Purchase Details
                      </Link>
                      <Link
                        href={`/courses/${courseSlug}/lesson/${nextLessonId}`}
                        className="w-full sm:w-auto px-6 py-3 bg-gray-900 text-white rounded-xl font-bold text-xs sm:text-sm hover:bg-black transition-colors flex items-center justify-center gap-2 shadow-lg shadow-gray-900/20"
                      >
                        <PlayCircle className="w-4 h-4" />
                        <span>{completedCount > 0 ? `Resume Lesson ${nextLessonId}` : 'Start Lesson 1'}</span>
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* DEDICATED STUDENT CERTIFICATES SECTION */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
                  My Earned Certificates
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold">
                    {certificates.length}
                  </span>
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Cryptographically verified certificates uploaded and issued by Hestiya University.
                </p>
              </div>
            </div>

            {loadingCerts ? (
              <div className="bg-white rounded-3xl p-8 border border-gray-100 text-center text-gray-400">
                <Award className="w-8 h-8 animate-pulse text-primary mx-auto mb-2" />
                <p className="text-sm">Checking your verified credentials...</p>
              </div>
            ) : certificates.length === 0 ? (
              <div className="bg-white rounded-3xl p-8 border border-dashed border-gray-200 text-center space-y-3">
                <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mx-auto">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 text-base">No certificates issued yet</h4>
                  <p className="text-xs text-gray-500 max-w-md mx-auto mt-1">
                    Complete your coursework and achieve an 80%+ score on the assessment to earn your official certificate.
                  </p>
                </div>
                <Link
                  href="/dashboard/courses"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline pt-1"
                >
                  View My Purchased Courses <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {certificates.map((cert) => (
                  <div
                    key={cert.id}
                    className="bg-white rounded-3xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-all relative overflow-hidden"
                  >
                    {/* Top banner accent */}
                    <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-500 via-primary to-amber-400" />
                    
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                      
                      {/* Left info */}
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200 inline-flex items-center gap-1">
                            <ShieldCheck className="w-3 h-3" /> {cert.status || 'Verified Active'}
                          </span>
                          <span className="text-xs font-mono font-bold text-gray-600 bg-gray-100 px-2 py-0.5 rounded">
                            {cert.serial}
                          </span>
                        </div>

                        <h4 className="text-lg font-extrabold text-gray-900 leading-snug">
                          {cert.courseTitle}
                        </h4>

                        <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
                          <span>
                            Recipient: <strong className="text-gray-800">{cert.learnerName}</strong>
                          </span>
                          <span>•</span>
                          <span>
                            Score: <strong className="text-emerald-700 font-bold">{cert.score || 'Pass'}</strong>
                          </span>
                          <span>•</span>
                          <span>
                            Issued:{' '}
                            {new Date(cert.issuedAt).toLocaleDateString('en-GB', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </span>
                        </div>
                      </div>

                      {/* Right Actions */}
                      <div className="flex items-center gap-2 shrink-0 pt-2 sm:pt-0">
                        {cert.fileUrl ? (
                          <a
                            href={cert.fileUrl}
                            target="_blank"
                            rel="noreferrer"
                            download
                            className="px-4 py-2.5 bg-primary hover:bg-primary-dark text-white rounded-xl text-xs font-bold shadow-sm transition-all inline-flex items-center gap-1.5"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Download PDF</span>
                          </a>
                        ) : (
                          <Link
                            href={`/verify/${encodeURIComponent(cert.serial)}?print=1`}
                            target="_blank"
                            rel="noreferrer"
                            className="px-4 py-2.5 bg-primary hover:bg-primary-dark text-white rounded-xl text-xs font-bold shadow-sm transition-all inline-flex items-center gap-1.5"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Download / Print PDF</span>
                          </Link>
                        )}
                        <Link
                          href={`/verify/${encodeURIComponent(cert.serial)}`}
                          className="px-3 py-2.5 bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200 rounded-xl text-xs font-semibold transition-all inline-flex items-center gap-1"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Verify</span>
                        </Link>
                      </div>

                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Explore More Placeholder */}
          <Link 
            href="/dashboard/courses" 
            className="block bg-primary/5 border border-primary/20 rounded-[2rem] p-8 text-center hover:bg-primary/10 transition-colors border-dashed"
          >
            <BookOpen className="w-8 h-8 text-primary mx-auto mb-3" />
            <h4 className="text-lg font-bold text-gray-900 mb-1">My Purchased Courses</h4>
            <p className="text-gray-600 text-sm">Review your active course enrolments and purchase details.</p>
          </Link>
          
        </div>

        {/* Right Column: Stats / Next Steps (Takes 1/3 of space) */}
        <div className="space-y-6">
          <h3 className="text-2xl font-bold text-gray-900 tracking-tight">Your Stats</h3>
          
          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            <div className="bg-white p-3 sm:p-4 rounded-2xl border border-gray-100 shadow-sm text-center min-w-0 flex flex-col items-center justify-center">
              <div className="text-2xl sm:text-3xl font-black text-gray-900 mb-1">1</div>
              <div className="text-[9px] sm:text-[10px] text-gray-500 font-bold uppercase tracking-normal sm:tracking-wide leading-tight">
                In Progress
              </div>
            </div>
            <div className="bg-white p-3 sm:p-4 rounded-2xl border border-gray-100 shadow-sm text-center min-w-0 flex flex-col items-center justify-center">
              <div className="text-2xl sm:text-3xl font-black text-primary mb-1">
                {certificates.length}
              </div>
              <div className="text-[9px] sm:text-[10px] text-gray-500 font-bold uppercase tracking-normal sm:tracking-wide leading-tight">
                Certificates
              </div>
            </div>
            <div className="bg-emerald-50/70 p-3 sm:p-4 rounded-2xl border border-emerald-100 shadow-sm text-center min-w-0 flex flex-col items-center justify-center">
              <div className="text-2xl sm:text-3xl font-black text-emerald-950 mb-1 truncate max-w-full">
                ₹{rewardBalance}
              </div>
              <div className="text-[9px] sm:text-[10px] text-emerald-800 font-bold uppercase tracking-normal sm:tracking-wide leading-tight">
                Reward Wallet
              </div>
            </div>
          </div>

          {/* Next Milestone Card */}
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[2rem] p-8 text-white shadow-lg shadow-blue-900/20 relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay pointer-events-none" />
            
            <h4 className="font-bold text-xl mb-3 relative z-10">Next Milestone 🎯</h4>
            <p className="text-blue-100 text-sm leading-relaxed mb-6 relative z-10">
              Complete the Module 3 Assessment to unlock the next chapter on Labour Risks and earn your certificate.
            </p>
            <Link 
              href="/courses/esg-basics-supply-chains" 
              className="w-full py-3 bg-white text-blue-900 font-bold rounded-xl text-sm hover:bg-blue-50 transition-colors shadow-md relative z-10 flex justify-center items-center gap-2"
            >
              Go to Assessment <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Referral Program Card */}
          <div className="bg-gradient-to-br from-emerald-800 to-teal-900 text-white rounded-[2rem] p-7 shadow-lg shadow-emerald-950/15 relative overflow-hidden space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-300">
                <Gift className="w-4 h-4 text-emerald-400" /> Referral Program
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-black bg-amber-400/20 text-amber-200 border border-amber-300/30 px-2 py-0.5 rounded-full uppercase">
                  ₹{rewardBalance} Earned
                </span>
                <span className="text-[10px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-2 py-0.5 rounded-full uppercase">
                  {referralCount} Referred
                </span>
              </div>
            </div>
            <div>
              <h4 className="font-bold text-lg text-white">Invite Colleagues & Earn</h4>
              <p className="text-xs text-emerald-100/80 mt-1 leading-relaxed">
                Colleagues get <strong>10% OFF</strong>, and you earn <strong>₹500 Reward Credit</strong> per enrollment.
              </p>
            </div>

            {/* Code Box */}
            <div className="bg-white/10 backdrop-blur-xs border border-white/20 rounded-xl p-3 flex items-center justify-between">
              <div className="flex flex-col min-w-0 pr-2">
                <span className="text-[10px] uppercase font-bold text-emerald-300">Your Code</span>
                <span className="font-mono font-black text-sm tracking-widest text-emerald-100 truncate">
                  {referralCode || 'GENERATING...'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!referralCode) return;
                  navigator.clipboard.writeText(referralCode);
                  setCopiedRef(true);
                  setTimeout(() => setCopiedRef(false), 2000);
                }}
                className="px-3 py-1.5 bg-white text-emerald-950 rounded-lg text-xs font-bold hover:bg-emerald-50 transition-all flex items-center gap-1.5 cursor-pointer shadow-xs shrink-0"
              >
                {copiedRef ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5 text-emerald-800" />}
                <span>{copiedRef ? 'Copied' : 'Copy Code'}</span>
              </button>
            </div>

            {/* Quick Share Actions */}
            <div className="flex items-center gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => {
                  if (!referralCode) return;
                  const origin = typeof window !== 'undefined' ? window.location.origin : '';
                  const link = `${origin}/register?ref=${referralCode}`;
                  navigator.clipboard.writeText(link);
                  setCopiedLink(true);
                  setTimeout(() => setCopiedLink(false), 2000);
                }}
                className="flex-1 py-2 px-3 bg-white/15 hover:bg-white/25 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 border border-white/20 cursor-pointer"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Share2 className="w-3.5 h-3.5 text-emerald-300" />}
                <span>{copiedLink ? 'Link Copied!' : 'Copy Referral Link'}</span>
              </button>
              {referralCode && (
                <a
                  href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                    `Join me on Hestiya University to upskill in ESG & Sustainability. Use my referral code ${referralCode} to get an instant 10% discount on enrollment: ${
                      typeof window !== 'undefined' ? window.location.origin : ''
                    }/register?ref=${referralCode}`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="py-2 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm shrink-0"
                  title="Share on WhatsApp"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
              )}
            </div>

            <Link
              href="/dashboard/referrals"
              className="w-full py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition-colors flex justify-center items-center gap-2 border border-white/15"
            >
              View Full Referral Network & Wallet <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Student Profile Info Card */}
          {user?.company && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-[2rem] p-6 text-emerald-950">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800 mb-2">
                <Building2 className="w-4 h-4 text-emerald-700" /> Organization Account
              </div>
              <p className="text-sm font-semibold">{user.company}</p>
              <p className="text-xs text-emerald-700 mt-1">
                Your credentials are tied to your corporate email ({user.email}).
              </p>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
