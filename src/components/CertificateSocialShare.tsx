'use client';

import React, { useState } from 'react';
import { 
  Share2, 
  Check, 
  Copy, 
  ExternalLink, 
  X,
  Sparkles,
  MessageCircle
} from 'lucide-react';

interface CertificateSocialShareProps {
  serial: string;
  courseTitle: string;
  learnerName: string;
  score?: string | null;
  issuedAt?: string | Date;
  compact?: boolean;
}

/**
 * Universal LinkedIn 1-Click "Add to Profile" & Social Sharing Component.
 * Supports:
 * 1. LinkedIn 1-Click "Add to Profile" (pre-fills certification modal)
 * 2. LinkedIn Feed Post Share
 * 3. X (Twitter) Tweet Share
 * 4. WhatsApp Direct Share
 * 5. Instant Copy Verification Link
 */
export default function CertificateSocialShare({
  serial,
  courseTitle,
  learnerName,
  score,
  issuedAt = new Date(),
  compact = false,
}: CertificateSocialShareProps) {
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  // Compute canonical verification link
  const getVerificationUrl = () => {
    if (typeof window !== 'undefined') {
      return `${window.location.origin}/verify/${encodeURIComponent(serial)}`;
    }
    return `https://university.hestiya.com/verify/${encodeURIComponent(serial)}`;
  };

  const verificationUrl = getVerificationUrl();
  const issueDate = new Date(issuedAt);
  const issueYear = issueDate.getFullYear().toString();
  const issueMonth = (issueDate.getMonth() + 1).toString();

  // 1. LinkedIn "Add to Profile" (Official License & Certification URL Schema)
  const getLinkedInAddToProfileUrl = () => {
    const params = new URLSearchParams({
      startTask: 'CERTIFICATION_NAME',
      name: courseTitle,
      organizationName: 'Hestiya University',
      issueYear,
      issueMonth,
      certUrl: verificationUrl,
      certId: serial,
    });
    return `https://www.linkedin.com/profile/add?${params.toString()}`;
  };

  // Pre-composed achievement text
  const shareText = `🎓 Proud to share that I have successfully completed the comprehensive certification in "${courseTitle}" from Hestiya University${score ? ` with a score of ${score}` : ''}! Verified credential ID: ${serial}`;

  // 2. LinkedIn Feed Share URL
  const getLinkedInFeedShareUrl = () => {
    return `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(verificationUrl)}`;
  };

  // 3. X (Twitter) Share URL
  const getXTwitterShareUrl = () => {
    return `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(verificationUrl)}`;
  };

  // 4. WhatsApp Share URL
  const getWhatsAppShareUrl = () => {
    return `https://api.whatsapp.com/send?text=${encodeURIComponent(`${shareText}\n\nVerify Credential: ${verificationUrl}`)}`;
  };

  // 5. Copy Link to Clipboard
  const handleCopy = () => {
    navigator.clipboard.writeText(verificationUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-2.5">
        {/* Main 1-Click LinkedIn Add to Profile Button */}
        <a
          href={getLinkedInAddToProfileUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2.5 bg-[#0A66C2] hover:bg-[#084e96] text-white rounded-xl text-xs font-bold transition-all shadow-sm inline-flex items-center gap-2 cursor-pointer shrink-0 transform active:scale-95"
          title="Add this accredited certificate directly to your LinkedIn Licenses & Certifications"
        >
          {/* LinkedIn SVG Icon */}
          <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
            <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76a1.64 1.64 0 1 0 0-3.28 1.64 1.64 0 0 0 0 3.28m1.39 9.74v-8.37H5.07v8.37h2.78Z" />
          </svg>
          <span>Add to LinkedIn</span>
        </a>

        {/* Share Achievement Modal Trigger */}
        <button
          type="button"
          onClick={() => setIsShareModalOpen(true)}
          className="px-3.5 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer shadow-xs shrink-0"
        >
          <Share2 className="w-3.5 h-3.5 text-stone-600" />
          <span>{compact ? 'Share' : 'Share Achievement'}</span>
        </button>

        {/* Quick Copy Link Button */}
        {!compact && (
          <button
            type="button"
            onClick={handleCopy}
            className="px-3 py-2.5 bg-stone-50 hover:bg-stone-100 text-stone-700 border border-stone-200 rounded-xl text-xs font-semibold transition-all inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700 font-bold">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-stone-500" />
                <span>Copy Link</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Share Modal Dialog */}
      {isShareModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-stone-200 space-y-6 relative">
            
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setIsShareModalOpen(false)}
              className="absolute top-5 right-5 p-1.5 rounded-full hover:bg-stone-100 text-stone-400 hover:text-stone-700 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Header */}
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200">
                <Sparkles className="w-3 h-3 text-amber-500" />
                Showcase Your Achievement
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-stone-950 font-serif">
                Share Your Credential
              </h3>
              <p className="text-xs text-stone-500">
                Let your professional network, employers, and clients know about your verified ESG & sustainability expertise.
              </p>
            </div>

            {/* Certificate Preview Card */}
            <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-2 text-left">
              <div className="text-[10px] font-bold uppercase tracking-wider text-stone-400 font-mono">
                {serial}
              </div>
              <h4 className="font-bold text-stone-900 text-sm leading-snug">
                {courseTitle}
              </h4>
              <p className="text-xs text-stone-500">
                Issued to <strong className="text-stone-800">{learnerName}</strong> by Hestiya University
              </p>
            </div>

            {/* Social Sharing Actions */}
            <div className="space-y-2.5">
              {/* 1. LinkedIn Profile Add */}
              <a
                href={getLinkedInAddToProfileUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full p-3.5 bg-[#0A66C2] hover:bg-[#084e96] text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-between group"
              >
                <div className="flex items-center gap-2.5">
                  <svg className="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76a1.64 1.64 0 1 0 0-3.28 1.64 1.64 0 0 0 0 3.28m1.39 9.74v-8.37H5.07v8.37h2.78Z" />
                  </svg>
                  <span>Add to LinkedIn Profile (Licenses & Certifications)</span>
                </div>
                <ExternalLink className="w-3.5 h-3.5 opacity-70 group-hover:opacity-100" />
              </a>

              {/* 2. LinkedIn Post Feed */}
              <a
                href={getLinkedInFeedShareUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full p-3 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-xs font-bold transition-all flex items-center justify-between group"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-4 h-4 rounded-full bg-[#0A66C2] text-white text-[9px] font-black flex items-center justify-center">in</span>
                  <span>Share as LinkedIn Post</span>
                </div>
                <ExternalLink className="w-3.5 h-3.5 opacity-50 group-hover:opacity-100" />
              </a>

              {/* 3. X (Twitter) */}
              <a
                href={getXTwitterShareUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full p-3 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-xs font-bold transition-all flex items-center justify-between group"
              >
                <div className="flex items-center gap-2.5">
                  <svg className="w-3.5 h-3.5 fill-current shrink-0" viewBox="0 0 24 24">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                  <span>Post on X (Twitter)</span>
                </div>
                <ExternalLink className="w-3.5 h-3.5 opacity-50 group-hover:opacity-100" />
              </a>

              {/* 4. WhatsApp */}
              <a
                href={getWhatsAppShareUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full p-3 bg-[#25D366]/10 hover:bg-[#25D366]/20 text-[#128C7E] rounded-xl text-xs font-bold transition-all flex items-center justify-between group"
              >
                <div className="flex items-center gap-2.5">
                  <MessageCircle className="w-4 h-4 text-[#25D366]" />
                  <span>Send via WhatsApp</span>
                </div>
                <ExternalLink className="w-3.5 h-3.5 opacity-50 group-hover:opacity-100" />
              </a>
            </div>

            {/* Link Copy Box */}
            <div className="pt-2 border-t border-stone-100 space-y-1.5">
              <label className="text-[11px] font-bold text-stone-500 block">
                Direct Public Verification Link:
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={verificationUrl}
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-mono text-stone-700 select-all"
                />
                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold shrink-0 transition-colors cursor-pointer"
                >
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </>
  );
}
