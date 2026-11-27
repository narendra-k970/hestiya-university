import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import {
  ArrowLeft,
  Building2,
  Calendar,
  ExternalLink,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import AcademicTranscriptDocument from '@/components/AcademicTranscriptDocument';
import TranscriptPrintActions from '@/components/TranscriptPrintActions';
import { getPublicPortfolioBySlug } from '@/lib/transcript';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const result = await getPublicPortfolioBySlug(decodeURIComponent(slug || ''));

  if (!result.isPublic || !result.data) {
    return {
      title: 'Learner Portfolio | Hestiya University',
      description: 'Official Academic Transcript & Verified Learner Portfolio at Hestiya University.',
    };
  }

  const { learner, summary } = result.data;
  return {
    title: `${learner.name} — Verified Learner Portfolio | Hestiya University`,
    description: `${learner.headline || 'Verified Sustainability Learner'} • ${summary.certificatesEarned} Verified Credentials • Official Academic Transcript from Hestiya University.`,
  };
}

export default async function PublicLearnerPortfolioPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug || '').trim();
  const result = await getPublicPortfolioBySlug(decodedSlug);

  if (!result.found || !result.isPublic || !result.data) {
    return (
      <div className="min-h-screen bg-[#F7F5F0] font-sans text-stone-900 flex flex-col justify-between">
        <Header />
        <main className="max-w-2xl mx-auto px-6 py-20 flex-1 flex items-center justify-center">
          <div className="bg-white rounded-3xl border border-stone-200 shadow-lg p-10 text-center space-y-5 w-full">
            <div className="w-16 h-16 rounded-2xl bg-stone-100 text-stone-600 flex items-center justify-center mx-auto">
              <Lock className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-serif font-bold text-stone-950">
                {result.found ? 'This Learner Portfolio is Private' : 'Learner Portfolio Not Found'}
              </h1>
              <p className="text-sm text-stone-600 max-w-md mx-auto">
                {result.found
                  ? 'The learner has chosen to keep their public portfolio private. You can still verify individual credentials using their certificate serial ID.'
                  : 'We could not find a public learner portfolio matching this URL handle.'}
              </p>
            </div>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Hestiya University</span>
              </Link>
              <Link
                href="/courses"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold transition-colors"
              >
                <span>Explore Courses</span>
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const transcript = result.data;
  const { learner, summary } = transcript;
  const initials =
    learner.name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'HU';

  const memberSince = new Date(learner.memberSince).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className="min-h-screen bg-[#F7F5F0] print:bg-white font-sans text-stone-900 flex flex-col justify-between selection:bg-amber-200">
      <div className="print:hidden">
        <Header />
      </div>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 lg:py-14 w-full flex-1 space-y-8 print:max-w-none print:p-0 print:space-y-0">
        {/* Public Learner Profile Hero Card */}
        <section className="bg-white rounded-3xl border border-[#D8CEB8] shadow-md p-6 sm:p-8 print:hidden">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="flex items-start gap-4 sm:gap-5">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-linear-to-br from-emerald-800 to-emerald-950 text-white font-serif font-bold text-2xl sm:text-3xl flex items-center justify-center shrink-0 shadow-md">
                {initials}
              </div>

              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Verified Hestiya University Portfolio
                </div>

                <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-950 tracking-tight">
                  {learner.name}
                </h1>

                {learner.headline && (
                  <p className="text-sm sm:text-base font-semibold text-emerald-800">
                    {learner.headline}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-stone-500 pt-0.5">
                  {learner.company && (
                    <span className="inline-flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-stone-400" />
                      {learner.company}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-stone-400" />
                    Member since {memberSince}
                  </span>
                  <span className="font-mono text-stone-600">
                    ID: {learner.learnerCode}
                  </span>
                </div>

                {learner.bio && (
                  <p className="text-sm text-stone-600 leading-relaxed max-w-2xl pt-2">
                    {learner.bio}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col items-start md:items-end gap-3 shrink-0">
              <TranscriptPrintActions
                learnerName={learner.name}
                learnerCode={learner.learnerCode}
                shareUrl={`/portfolio/${learner.portfolioSlug}`}
              />

              {learner.linkedinUrl && (
                <a
                  href={learner.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0A66C2]/10 hover:bg-[#0A66C2]/15 text-[#0A66C2] text-xs font-bold transition-colors"
                >
                  <span>LinkedIn Profile</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}

              <p className="text-[11px] text-stone-400">
                Standing: <strong className="text-stone-700">{summary.academicStanding}</strong>
              </p>
            </div>
          </div>
        </section>

        {/* Official Academic Transcript Document */}
        <AcademicTranscriptDocument transcript={transcript} isPublicView={true} />
      </main>

      <div className="print:hidden">
        <Footer />
      </div>
    </div>
  );
}
