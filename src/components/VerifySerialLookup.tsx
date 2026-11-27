'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Search, ShieldCheck } from 'lucide-react';

interface VerifySerialLookupProps {
  initialSerial?: string;
  compact?: boolean;
}

export default function VerifySerialLookup({
  initialSerial = '',
  compact = false,
}: VerifySerialLookupProps) {
  const router = useRouter();
  const [serialInput, setSerialInput] = useState(initialSerial);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = serialInput.trim();
    if (!trimmed) return;
    router.push(`/verify/${encodeURIComponent(trimmed)}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 ${
        compact ? 'w-full' : 'w-full max-w-xl mx-auto'
      }`}
    >
      <div className="relative flex-1">
        <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={serialInput}
          onChange={(e) => setSerialInput(e.target.value)}
          placeholder="Enter certificate serial ID (e.g., HEST-2026-XXXXX)..."
          aria-label="Certificate Serial ID"
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-300 bg-white text-sm font-mono text-stone-900 placeholder:font-sans placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-700"
        />
      </div>
      <button
        type="submit"
        disabled={!serialInput.trim()}
        className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-50 text-white text-xs sm:text-sm font-bold shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <ShieldCheck className="w-4 h-4 shrink-0" />
        <span>Verify Serial</span>
        <ArrowRight className="w-3.5 h-3.5 shrink-0" />
      </button>
    </form>
  );
}
