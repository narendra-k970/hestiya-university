'use client';

import React, { useState } from 'react';
import { Check, Printer, Share2 } from 'lucide-react';

interface TranscriptPrintActionsProps {
  learnerName: string;
  learnerCode: string;
  shareUrl?: string;
}

export default function TranscriptPrintActions({
  learnerName,
  learnerCode,
  shareUrl,
}: TranscriptPrintActionsProps) {
  const [copied, setCopied] = useState(false);

  const handlePrint = () => {
    if (typeof window === 'undefined') return;
    const originalTitle = document.title;
    const safeName = learnerName
      .trim()
      .replace(/[^a-zA-Z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    document.title = `Hestiya-Transcript-${learnerCode}${safeName ? `-${safeName}` : ''}`;

    const restore = () => {
      document.title = originalTitle;
      window.removeEventListener('afterprint', restore);
    };
    window.addEventListener('afterprint', restore);
    window.print();
    window.setTimeout(restore, 1500);
  };

  const handleCopy = () => {
    if (!shareUrl || typeof window === 'undefined') return;
    const fullUrl = shareUrl.startsWith('http')
      ? shareUrl
      : `${window.location.origin}${shareUrl}`;
    navigator.clipboard.writeText(fullUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 10mm;
          }
          html, body {
            background-color: #ffffff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>
      <div className="flex flex-wrap items-center gap-2.5 print:hidden">
        {shareUrl && (
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-stone-200 hover:bg-stone-50 text-stone-800 text-xs font-bold shadow-2xs transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-600" />
                <span>Link Copied!</span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4 text-emerald-700" />
                <span>Copy Portfolio Link</span>
              </>
            )}
          </button>
        )}
        <button
          type="button"
          onClick={handlePrint}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          <span>Print / Save Official PDF</span>
        </button>
      </div>
    </>
  );
}
