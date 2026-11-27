import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import VerifySerialLookup from '@/components/VerifySerialLookup';

export const metadata = {
  title: 'Verify Credential | Hestiya University',
  description:
    'Verify the authenticity of Hestiya University sustainability certificates using their unique serial ID.',
};

export default function VerifyIndexPage() {
  return (
    <div className="min-h-screen bg-[#F7F5F0] font-sans text-stone-900 flex flex-col justify-between">
      <Header />

      <main className="max-w-3xl mx-auto px-6 py-16 lg:py-24 w-full flex-1 flex items-center justify-center">
        <div className="bg-white rounded-3xl border border-[#D8CEB8] shadow-xl p-8 sm:p-12 text-center space-y-6 w-full">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-700">
              Central Credential Register
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-stone-950 tracking-tight">
              Verify a Hestiya University Credential
            </h1>
            <p className="text-sm text-stone-600 max-w-lg mx-auto">
              Enter the unique certificate serial number (for example{' '}
              <span className="font-mono text-stone-800">HEST-2026-XXXXX</span>) to verify a
              learner&apos;s official credential and examination score.
            </p>
          </div>

          <VerifySerialLookup />

          <div className="pt-2">
            <Link
              href="/courses"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-500 hover:text-emerald-800 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Explore Hestiya University Courses</span>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
