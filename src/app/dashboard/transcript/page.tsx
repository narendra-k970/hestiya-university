'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Globe,
  GraduationCap,
  Loader2,
  Lock,
  Save,
  Sparkles,
} from 'lucide-react';
import AcademicTranscriptDocument from '@/components/AcademicTranscriptDocument';
import TranscriptPrintActions from '@/components/TranscriptPrintActions';
import type { AcademicTranscriptData } from '@/lib/transcript';

interface StoredUser {
  id?: string;
  email?: string;
  name?: string;
}

export default function DashboardTranscriptPage() {
  const [storedUser, setStoredUser] = useState<StoredUser | null>(null);
  const [transcript, setTranscript] = useState<AcademicTranscriptData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Portfolio settings form state
  const [isPublic, setIsPublic] = useState(false);
  const [portfolioSlug, setPortfolioSlug] = useState('');
  const [headline, setHeadline] = useState('');
  const [bio, setBio] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const fetchTranscriptData = async (u?: StoredUser | null) => {
    let targetUser = u ?? null;
    if (!targetUser && typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem('hestiya_user');
        if (raw) {
          targetUser = JSON.parse(raw);
        }
      } catch {
        // Ignore parse error
      }
    }

    const params = new URLSearchParams();
    if (targetUser?.id) params.set('userId', targetUser.id);
    if (targetUser?.email) params.set('email', targetUser.email);

    const res = await fetch(`/api/student/transcript?${params.toString()}`);
    const data = await res.json();

    if (!res.ok || !data.success) {
      throw new Error(data.error || 'Unable to load your academic transcript.');
    }

    return {
      transcript: data.transcript as AcademicTranscriptData,
      targetUser,
    };
  };

  const applyTranscript = (t: AcademicTranscriptData, targetUser: StoredUser | null) => {
    if (targetUser) setStoredUser(targetUser);
    setTranscript(t);
    setIsPublic(t.learner.isPortfolioPublic);
    setPortfolioSlug(t.learner.portfolioSlug || '');
    setHeadline(t.learner.headline || '');
    setBio(t.learner.bio || '');
    setLinkedinUrl(t.learner.linkedinUrl || '');
  };

  const loadTranscript = async (u?: StoredUser | null) => {
    setLoading(true);
    setError(null);
    try {
      const { transcript: t, targetUser } = await fetchTranscriptData(u);
      applyTranscript(t, targetUser);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load transcript.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetchTranscriptData()
      .then(({ transcript: t, targetUser }) => {
        if (!active) return;
        applyTranscript(t, targetUser);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Failed to load transcript.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSavePortfolio = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveError(null);
    setSaveSuccess(null);

    try {
      const res = await fetch('/api/student/portfolio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: storedUser?.id || transcript?.learner.id,
          email: storedUser?.email || transcript?.learner.email,
          isPortfolioPublic: isPublic,
          portfolioSlug: portfolioSlug.trim(),
          headline: headline.trim(),
          bio: bio.trim(),
          linkedinUrl: linkedinUrl.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to save portfolio settings.');
      }

      setIsPublic(data.portfolio.isPortfolioPublic);
      setPortfolioSlug(data.portfolio.portfolioSlug || '');
      setHeadline(data.portfolio.headline || '');
      setBio(data.portfolio.bio || '');
      setLinkedinUrl(data.portfolio.linkedinUrl || '');

      if (transcript) {
        setTranscript({
          ...transcript,
          learner: {
            ...transcript.learner,
            isPortfolioPublic: data.portfolio.isPortfolioPublic,
            portfolioSlug: data.portfolio.portfolioSlug,
            headline: data.portfolio.headline,
            bio: data.portfolio.bio,
            linkedinUrl: data.portfolio.linkedinUrl,
          },
        });
      }

      setSaveSuccess(
        data.portfolio.isPortfolioPublic
          ? 'Public portfolio is live and updated!'
          : 'Portfolio settings saved (currently private).'
      );
    } catch (err: unknown) {
      setSaveError(err instanceof Error ? err.message : 'Failed to update portfolio.');
    } finally {
      setSaving(false);
    }
  };

  const publicPath = transcript?.learner.portfolioSlug
    ? `/portfolio/${transcript.learner.portfolioSlug}`
    : null;

  const handleCopyPublicUrl = () => {
    if (!publicPath || typeof window === 'undefined') return;
    navigator.clipboard.writeText(`${window.location.origin}${publicPath}`);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto print:max-w-none print:space-y-0">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200 mb-2">
            <GraduationCap className="w-3.5 h-3.5" /> Registrar &amp; Public Profile
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
            Academic Transcript &amp; Public Portfolio
          </h2>
          <p className="text-sm text-gray-500 mt-0.5">
            Download your official Hestiya University transcript or publish a verifiable learner portfolio for employers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {transcript && (
            <TranscriptPrintActions
              learnerName={transcript.learner.name}
              learnerCode={transcript.learner.learnerCode}
              shareUrl={isPublic && publicPath ? publicPath : undefined}
            />
          )}
        </div>
      </div>

      {/* Loading / Error States */}
      {loading && (
        <div className="bg-white rounded-3xl border border-gray-200 p-12 flex flex-col items-center justify-center text-gray-500 gap-3">
          <Loader2 className="w-7 h-7 animate-spin text-emerald-700" />
          <p className="text-sm font-semibold">Compiling official academic transcript...</p>
        </div>
      )}

      {!loading && error && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-5 flex items-start gap-3 text-red-800">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-bold">Could not load transcript</p>
            <p className="text-red-700 mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {!loading && !error && transcript && (
        <>
          {/* Public Learner Portfolio Settings Card */}
          <section className="bg-white rounded-3xl border border-gray-200 shadow-xs p-6 sm:p-8 space-y-6 print:hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-gray-100">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {isPublic ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                      <Globe className="w-3.5 h-3.5" /> Public Portfolio Enabled
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-gray-100 text-gray-600">
                      <Lock className="w-3.5 h-3.5" /> Private (Only Visible to You)
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-extrabold text-gray-900">
                  Public Learner Portfolio Settings
                </h3>
                <p className="text-xs text-gray-500">
                  Control whether recruiters and auditors can view your verified transcript, credentials, and competencies at a public URL.
                </p>
              </div>

              {isPublic && publicPath && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleCopyPublicUrl}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 hover:bg-gray-100 text-xs font-bold text-gray-700 transition-colors cursor-pointer"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy URL</span>
                      </>
                    )}
                  </button>
                  <Link
                    href={publicPath}
                    target="_blank"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold transition-colors"
                  >
                    <span>View Live</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
            </div>

            <form onSubmit={handleSavePortfolio} className="space-y-5">
              {/* Visibility Toggle */}
              <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-gray-50 border border-gray-200/80">
                <div>
                  <p className="text-sm font-bold text-gray-900">
                    Make my Learner Portfolio public
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Your private email and phone number are never shown on your public portfolio.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isPublic}
                  onClick={() => setIsPublic((prev) => !prev)}
                  className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                    isPublic ? 'bg-emerald-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-sm transition duration-200 ${
                      isPublic ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Custom Handle */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    Public Portfolio URL Handle
                  </label>
                  <div className="flex items-center rounded-xl border border-gray-300 bg-white overflow-hidden focus-within:ring-2 focus-within:ring-emerald-500/30 focus-within:border-emerald-600">
                    <span className="px-3 py-2.5 bg-gray-50 border-r border-gray-200 text-xs text-gray-500 font-mono select-none">
                      /portfolio/
                    </span>
                    <input
                      type="text"
                      value={portfolioSlug}
                      onChange={(e) => setPortfolioSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                      placeholder="your-name-2026"
                      className="w-full px-3 py-2.5 text-sm font-mono text-gray-900 focus:outline-none"
                    />
                  </div>
                  <p className="text-[11px] text-gray-400 mt-1">
                    Leave blank to auto-generate when enabling public visibility.
                  </p>
                </div>

                {/* Professional Headline */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    Professional Headline
                  </label>
                  <input
                    type="text"
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    maxLength={120}
                    placeholder="e.g., ESG & Supply Chain Sustainability Analyst"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Bio */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    Short Bio / Sustainability Focus
                  </label>
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    maxLength={600}
                    rows={3}
                    placeholder="Brief summary of your ESG, carbon accounting, or supply chain governance focus..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-600 resize-none"
                  />
                </div>

                {/* LinkedIn URL */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    LinkedIn Profile URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={linkedinUrl}
                    onChange={(e) => setLinkedinUrl(e.target.value)}
                    placeholder="https://www.linkedin.com/in/your-profile"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-600"
                  />
                  <p className="text-[11px] text-gray-400 mt-1.5 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-500" />
                    Displayed as a verified social link on your public portfolio.
                  </p>
                </div>
              </div>

              {saveError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{saveError}</span>
                </div>
              )}

              {saveSuccess && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{saveSuccess}</span>
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>Save Portfolio Settings</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>

          {/* Official Academic Transcript Document */}
          <AcademicTranscriptDocument transcript={transcript} isPublicView={false} />
        </>
      )}
    </div>
  );
}
