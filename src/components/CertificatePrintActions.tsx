'use client';

import React, { useCallback, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Download, ExternalLink, Printer } from 'lucide-react';

interface CertificatePrintActionsProps {
  serial: string;
  learnerName: string;
  fileUrl?: string | null;
  autoPrint?: boolean;
}

/**
 * Renders print/save-PDF and optional uploaded PDF download controls on the certificate verification page.
 */
export default function CertificatePrintActions({
  serial,
  learnerName,
  fileUrl,
  autoPrint = false,
}: CertificatePrintActionsProps) {
  const autoPrintedRef = useRef(false);

  const triggerPrint = useCallback(() => {
    if (typeof window === 'undefined') return;

    const originalTitle = document.title;
    const safeName = learnerName
      .trim()
      .replace(/[^a-zA-Z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    document.title = `Hestiya-Certificate-${serial}${safeName ? `-${safeName}` : ''}`;

    const restoreTitle = () => {
      document.title = originalTitle;
      window.removeEventListener('afterprint', restoreTitle);
    };

    window.addEventListener('afterprint', restoreTitle);
    window.print();

    // Fallback in case browser does not fire afterprint consistently
    window.setTimeout(restoreTitle, 1500);
  }, [learnerName, serial]);

  useEffect(() => {
    if (!autoPrint || autoPrintedRef.current) return;
    autoPrintedRef.current = true;

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      if (document.fonts?.ready) {
        try {
          await document.fonts.ready;
        } catch {
          // Ignore font readiness failures
        }
      }
      if (!cancelled) {
        triggerPrint();
      }
    }, 350);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [autoPrint, triggerPrint]);

  return (
    <>
      <style>{`
        @media print {
          @page {
            size: landscape;
            margin: 10mm;
          }
        }
      `}</style>

      <div className="pt-4 flex flex-wrap items-center justify-center gap-3 print:hidden">
        {fileUrl && (
          <a
            href={fileUrl}
            target="_blank"
            rel="noreferrer"
            download
            className="px-6 py-3 bg-[#F59E0B] hover:bg-[#D97706] text-stone-950 font-bold rounded-xl text-xs shadow-md transition-all inline-flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Download Official Certificate PDF</span>
          </a>
        )}

        <button
          type="button"
          onClick={triggerPrint}
          className={`px-6 py-3 font-bold rounded-xl text-xs shadow-md transition-all inline-flex items-center gap-2 cursor-pointer ${
            fileUrl
              ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
              : 'bg-[#F59E0B] hover:bg-[#D97706] text-stone-950'
          }`}
        >
          <Printer className="w-4 h-4" />
          <span>{fileUrl ? 'Print Certificate' : 'Download / Print Certificate PDF'}</span>
        </button>

        <Link
          href="/courses"
          className="px-6 py-3 bg-stone-900 hover:bg-stone-800 text-white font-bold rounded-xl text-xs transition-all inline-flex items-center gap-2"
        >
          <span>View Course Details</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>
    </>
  );
}
