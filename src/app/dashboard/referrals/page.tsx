'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Gift,
  Copy,
  Check,
  Share2,
  Users,
  Award,
  Sparkles,
  ArrowRight,
  ExternalLink,
  CheckCircle2,
  Clock,
  Mail,
  MessageCircle,
  HelpCircle,
} from 'lucide-react';

interface ReferredStudent {
  id: string;
  name: string;
  email: string;
  status: string;
  enrolledCourse: string;
  enrolmentStatus: string;
  joinedAt: string;
}

interface ReferralData {
  referralCode: string;
  referralLink: string;
  referredBy: { name: string } | null;
  myDiscountPercent: number;
  rewardBalance: number;
  stats: {
    totalReferred: number;
    rewardPoints: number;
    rewardCashEarned: number;
    rewardPerReferral: number;
    referralDiscountPercent: number;
  };
  referredStudents: ReferredStudent[];
}

export default function StudentReferralsPage() {
  const [data, setData] = useState<ReferralData | null>(null);
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    fetchReferralData();
  }, []);

  const fetchReferralData = async () => {
    setLoading(true);
    try {
      let emailParam = '';
      let userIdParam = '';
      try {
        const stored = localStorage.getItem('hestiya_user');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed.email) emailParam = `email=${encodeURIComponent(parsed.email)}`;
          if (parsed.id) userIdParam = `userId=${encodeURIComponent(parsed.id)}`;
        }
      } catch {
        // Ignore
      }

      const qs = [emailParam, userIdParam].filter(Boolean).join('&');
      const res = await fetch(`/api/student/referral${qs ? `?${qs}` : ''}`);
      const json = await res.json();
      if (json.success) {
        setData(json);
      }
    } catch (err) {
      console.error('Failed to load referral details:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCode = () => {
    if (!data?.referralCode) return;
    navigator.clipboard.writeText(data.referralCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const clientOrigin = typeof window !== 'undefined' ? window.location.origin : '';
  const currentReferralLink = (clientOrigin && data?.referralCode)
    ? `${clientOrigin}/register?ref=${data.referralCode}`
    : (data?.referralLink || '');

  const handleCopyLink = () => {
    const link = currentReferralLink || data?.referralLink;
    if (!link) return;
    navigator.clipboard.writeText(link);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const shareText = `Join me on Hestiya University to upskill in ESG & Sustainability. Use my referral code ${data?.referralCode || ''} to get an instant 10% DISCOUNT on your certification!`;
  const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(
    `${shareText} Enroll here: ${currentReferralLink}`
  )}`;
  const emailUrl = `mailto:?subject=${encodeURIComponent(
    'Exclusive 10% Discount: Hestiya University ESG Certification'
  )}&body=${encodeURIComponent(
    `Hi,\n\nI am taking executive certifications on Hestiya University and wanted to share my exclusive referral link with you.\n\nYou will get an instant 10% DISCOUNT on course enrollment by using my referral link or code:\n\nReferral Link: ${
      currentReferralLink
    }\nReferral Code: ${data?.referralCode || ''}\n\nBest regards!`
  )}`;
  const linkedinUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
    currentReferralLink || 'https://hestiya.com'
  )}`;

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12 font-sans selection:bg-emerald-600 selection:text-white">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-stone-900 text-white px-6 py-8 sm:px-10 sm:py-9 rounded-3xl shadow-xl shadow-emerald-950/15 relative overflow-hidden">
        <div className="absolute -right-12 -top-12 w-64 h-64 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-bold uppercase tracking-wider mb-3">
            <Gift className="w-3.5 h-3.5" /> Learner Referral Program
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Invite Colleagues & Build Your Sustainability Network
          </h1>
          <p className="text-emerald-100/90 text-sm mt-2 leading-relaxed">
            Every learner receives a unique referral code upon enrollment. Share your link with team members, colleagues, or peers to empower them with industry-recognized certifications.
          </p>
          {data?.referredBy && (
            <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/10 backdrop-blur-xs border border-white/15 text-xs text-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>You were invited to Hestiya University by <strong>{data.referredBy.name}</strong></span>
            </div>
          )}
        </div>
      </div>

      {/* Referral Code & Quick Share Box */}
      <div className="grid lg:grid-cols-3 gap-6">
        
        {/* Main Sharing Card (2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-stone-200/90 p-6 sm:p-8 shadow-sm space-y-6">
          <div>
            <span className="text-xs font-black uppercase tracking-wider text-emerald-700">
              Your Unique Credentials
            </span>
            <h2 className="text-xl font-bold text-stone-900 mt-1">
              Share Your Referral Code or Direct Link
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 mt-1">
              When someone registers using your code or link, their enrollment automatically links to your profile.
            </p>
          </div>

          {/* Referral Code Display */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-stone-700 block">
              Referral Code
            </label>
            <div className="flex items-center gap-2">
              <div className="flex-1 bg-stone-50 border-2 border-dashed border-emerald-300 rounded-2xl px-4 py-3 flex items-center justify-between">
                <span className="font-mono text-lg sm:text-xl font-black tracking-widest text-emerald-950">
                  {loading ? 'GENERATING...' : data?.referralCode || 'HEST-XXXXXX'}
                </span>
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  Active
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyCode}
                className="px-4 sm:px-5 py-3.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-2xl text-xs sm:text-sm font-bold shadow-md shadow-emerald-900/10 transition-all flex items-center gap-2 shrink-0 cursor-pointer"
              >
                {copiedCode ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedCode ? 'Copied!' : 'Copy Code'}</span>
              </button>
            </div>
          </div>

          {/* Referral Link Display */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-stone-700 block">
              Direct Enrollment Link
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={loading ? 'Loading link...' : currentReferralLink}
                className="flex-1 bg-stone-50 border border-stone-200 rounded-2xl px-4 py-3 text-xs sm:text-sm text-stone-700 font-mono focus:outline-none select-all"
              />
              <button
                type="button"
                onClick={handleCopyLink}
                className="px-4 sm:px-5 py-3.5 bg-stone-900 hover:bg-black text-white rounded-2xl text-xs sm:text-sm font-bold shadow-md transition-all flex items-center gap-2 shrink-0 cursor-pointer"
              >
                {copiedLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedLink ? 'Copied!' : 'Copy Link'}</span>
              </button>
            </div>
          </div>

          {/* Social Share Buttons */}
          <div className="pt-2 border-t border-stone-100">
            <label className="text-xs font-bold text-stone-600 block mb-3">
              One-Click Share with Colleagues:
            </label>
            <div className="flex flex-wrap gap-2.5">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold inline-flex items-center gap-2 transition-all"
              >
                <MessageCircle className="w-4 h-4 text-emerald-600" />
                <span>WhatsApp</span>
              </a>

              <a
                href={linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 text-xs font-bold inline-flex items-center gap-2 transition-all"
              >
                <Share2 className="w-4 h-4 text-blue-600" />
                <span>LinkedIn</span>
              </a>

              <a
                href={emailUrl}
                className="px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 border border-stone-300 text-xs font-bold inline-flex items-center gap-2 transition-all"
              >
                <Mail className="w-4 h-4 text-stone-600" />
                <span>Email Invitation</span>
              </a>
            </div>
          </div>
        </div>

        {/* Stats Column */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-stone-200/90 p-6 sm:p-7 shadow-sm space-y-5">
            <h3 className="text-lg font-bold text-stone-900 tracking-tight flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-700" /> Your Referral Stats
            </h3>

            <div className="grid grid-cols-2 gap-3.5">
              <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-100 text-center">
                <span className="text-3xl font-black text-emerald-950 block">
                  {loading ? '...' : data?.stats.totalReferred ?? 0}
                </span>
                <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wide mt-1 block">
                  Colleagues Enrolled
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-100 text-center">
                <span className="text-3xl font-black text-amber-950 block">
                  ₹{loading ? '...' : data?.rewardBalance ?? (data?.stats.rewardCashEarned ?? 0)}
                </span>
                <span className="text-[11px] font-bold text-amber-800 uppercase tracking-wide mt-1 block">
                  Reward Wallet
                </span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 text-xs text-stone-600 space-y-2">
              <div className="font-bold text-stone-900 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-emerald-700" /> Mutual Rewards Active
                </span>
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  10% OFF + ₹500
                </span>
              </div>
              <ul className="text-[11px] space-y-1 text-stone-600">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span><strong>Friend gets:</strong> 10% instant discount on their course.</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span><strong>You get:</strong> ₹500 reward balance & 100 reward points!</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Quick How-It-Works */}
          <div className="bg-gradient-to-br from-stone-900 to-stone-800 text-white rounded-3xl p-6 shadow-md space-y-4">
            <h4 className="font-bold text-sm tracking-wide text-emerald-400 uppercase flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> How It Works
            </h4>
            <ol className="space-y-3 text-xs text-stone-300">
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center shrink-0 text-[11px]">1</span>
                <span>Send your link or referral code to colleagues and peers.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center shrink-0 text-[11px]">2</span>
                <span>They get an <strong>instant 10% discount</strong> on their course enrollment.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center shrink-0 text-[11px]">3</span>
                <span>You receive <strong>₹500 Reward Credit</strong> in your wallet and 100 reward points!</span>
              </li>
            </ol>
          </div>
        </div>

      </div>

      {/* Referred Students Table */}
      <div className="bg-white rounded-3xl border border-stone-200/90 shadow-sm p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-xl font-bold text-stone-900 tracking-tight flex items-center gap-2">
              Referred Learners Network
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold">
                {data?.referredStudents.length || 0}
              </span>
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Colleagues who have registered and enrolled through your referral link.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center text-stone-400 space-y-2">
            <Gift className="w-8 h-8 animate-pulse text-emerald-700 mx-auto" />
            <p className="text-xs">Loading your referral connections...</p>
          </div>
        ) : !data?.referredStudents || data.referredStudents.length === 0 ? (
          <div className="p-10 border border-dashed border-stone-300 rounded-2xl text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
              <Gift className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-stone-900 text-sm">No referrals recorded yet</h4>
              <p className="text-xs text-stone-500 max-w-sm mx-auto mt-1">
                Share your referral code <strong className="font-mono text-emerald-900 font-bold">{data?.referralCode}</strong> with your colleagues to invite them.
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyLink}
              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" /> Copy Referral Link
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-stone-200 text-stone-500 uppercase text-[10px] tracking-wider font-extrabold">
                  <th className="py-3 px-3">Student Name</th>
                  <th className="py-3 px-3">Course Enrolled</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Joined Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {data.referredStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-stone-50/80 transition-colors">
                    <td className="py-3.5 px-3">
                      <div className="font-bold text-stone-900 text-sm">{student.name}</div>
                      <div className="text-[11px] text-stone-400 font-mono">{student.email}</div>
                    </td>
                    <td className="py-3.5 px-3 font-medium text-stone-800">
                      {student.enrolledCourse}
                    </td>
                    <td className="py-3.5 px-3">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Enrolled
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-stone-500 font-medium">
                      {new Date(student.joinedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
