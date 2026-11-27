import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import prisma from '@/lib/prisma';
import { 
  ShieldCheck, 
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Award,
  QrCode
} from 'lucide-react';
import CertificatePrintActions from '@/components/CertificatePrintActions';
import VerifySerialLookup from '@/components/VerifySerialLookup';
import Footer from '@/components/Footer';
import Header from '@/components/Header';

export default async function CertificateVerificationPage({
  params,
  searchParams,
}: {
  params: Promise<{ serial: string }>;
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const resolvedParams = await params;
  const resolvedSearchParams = searchParams ? await searchParams : {};
  const autoPrint = resolvedSearchParams?.print === '1';
  const serialQuery = decodeURIComponent(resolvedParams?.serial || '').trim();

  // Find certificate by serial or verificationSlug (case-insensitive)
  const certificate = await prisma.certificate.findFirst({
    where: {
      OR: [
        { serial: { equals: serialQuery, mode: 'insensitive' } },
        { verificationSlug: { equals: serialQuery, mode: 'insensitive' } },
      ],
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          company: true,
          email: true,
          portfolioSlug: true,
          isPortfolioPublic: true,
        },
      },
    },
  });

  return (
    <div className="min-h-screen bg-[#F7F5F0] print:bg-white print:min-h-0 font-sans text-stone-900 flex flex-col justify-between selection:bg-amber-300">
      
      {/* Top Universal Header */}
      <div className="print:hidden">
        <Header />
      </div>

      {/* Main Verification Card Area */}
      <main className="max-w-4xl mx-auto px-6 py-12 lg:py-16 w-full flex-1 print:max-w-none print:p-0 print:flex print:items-center print:justify-center">
        
        {certificate ? (
          
          /* VERIFIED CERTIFICATE FOUND */
          <div className="space-y-8 animate-in fade-in duration-300 print:w-full print:space-y-0">
            
            {/* Verification Status Pill */}
            {(certificate.status || 'Valid').toLowerCase() === 'revoked' ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-rose-50 border border-rose-200 print:hidden">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0">
                    <AlertCircle className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-rose-950 text-sm sm:text-base">
                      Certificate Revoked — No Longer Valid
                    </h3>
                    <p className="text-xs text-rose-700">
                      This credential has been revoked by the Hestiya University Registrar and is no longer active.
                    </p>
                  </div>
                </div>
                <span className="px-3 py-1 bg-rose-600 text-white font-mono font-bold text-xs rounded-xl shadow-xs self-start sm:self-auto">
                  {certificate.serial} • REVOKED
                </span>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 print:hidden">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-emerald-950 text-sm sm:text-base">
                      Official Credential Verified & Valid
                    </h3>
                    <p className="text-xs text-emerald-700">
                      Registered with Hestiya University Central Certification Register.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
                  {certificate.user?.isPortfolioPublic && certificate.user?.portfolioSlug && (
                    <Link
                      href={`/portfolio/${certificate.user.portfolioSlug}`}
                      className="px-3 py-1 bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-100 font-bold text-xs rounded-xl shadow-xs transition-colors"
                    >
                      View Learner Portfolio →
                    </Link>
                  )}
                  <span className="px-3 py-1 bg-emerald-600 text-white font-mono font-bold text-xs rounded-xl shadow-xs">
                    {certificate.serial}
                  </span>
                </div>
              </div>
            )}

            {/* Verify Another Serial Quick Bar */}
            <div className="bg-white/90 rounded-2xl border border-[#D8CEB8] p-3.5 print:hidden">
              <VerifySerialLookup compact />
            </div>

            {/* Certificate Presentation Document Box */}
            <div className="bg-white rounded-3xl border-8 border-double border-[#C4B797] p-8 sm:p-14 shadow-2xl relative overflow-hidden break-inside-avoid print:shadow-none print:rounded-2xl print:w-full print:p-8 print:border-4 print:border-[#B3A482]">
              
              {/* Background watermark */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

              {/* Decorative Corner Filigrees */}
              <div className="absolute top-3 left-3 w-8 h-8 border-t-2 border-l-2 border-[#C4B797] pointer-events-none" />
              <div className="absolute top-3 right-3 w-8 h-8 border-t-2 border-r-2 border-[#C4B797] pointer-events-none" />
              <div className="absolute bottom-3 left-3 w-8 h-8 border-b-2 border-l-2 border-[#C4B797] pointer-events-none" />
              <div className="absolute bottom-3 right-3 w-8 h-8 border-b-2 border-r-2 border-[#C4B797] pointer-events-none" />

              <div className="relative z-10 space-y-7 text-center print:space-y-5">
                
                {/* Header Brand */}
                <div className="space-y-2">
                  <Image src="/images/logo.png" alt="Hestiya" width={52} height={52} className="w-13 h-13 object-contain mx-auto" priority />
                  <p className="text-[11px] font-black tracking-widest uppercase text-stone-500">
                    Hestiya University of Sustainability & Supply Chain Governance
                  </p>
                  <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900 tracking-wide uppercase">
                    Certificate of Competence & Forensic Verification
                  </h2>
                </div>

                <div className="w-28 h-0.5 bg-linear-to-r from-transparent via-amber-500 to-transparent mx-auto" />

                {/* Recipient */}
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-stone-500 uppercase tracking-widest">This certifies that</p>
                  <h1 className="text-3xl sm:text-4xl font-serif font-bold text-stone-950 tracking-tight">
                    {certificate.learnerName}
                  </h1>
                  {certificate.user?.company && (
                    <p className="text-xs font-bold text-emerald-800">
                      Corporate Affiliation: {certificate.user.company}
                    </p>
                  )}
                </div>

                {/* Course Details */}
                <div className="space-y-2.5 max-w-xl mx-auto">
                  <p className="text-xs text-stone-600 leading-relaxed">
                    has successfully satisfied all rigorous curriculum requirements and demonstrated firm forensic proficiency in
                  </p>
                  <h3 className="text-xl sm:text-2xl font-bold text-emerald-900 leading-snug">
                    {certificate.courseTitle}
                  </h3>
                  {certificate.score && (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-900 border border-emerald-200 rounded-lg text-xs font-black">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Certified Examination Score: {certificate.score} (Pass Mark: 80%)</span>
                    </div>
                  )}
                </div>

                {/* Details Grid */}
                <div className="pt-4 border-t border-stone-200 grid grid-cols-2 sm:grid-cols-4 print:grid-cols-4 gap-4 text-xs text-stone-600 font-medium">
                  <div>
                    <span className="block text-[10px] text-stone-400 uppercase font-bold">Serial ID</span>
                    <strong className="text-stone-900 font-mono text-xs">{certificate.serial}</strong>
                  </div>
                  <div>
                    <span className="block text-[10px] text-stone-400 uppercase font-bold">Issue Date</span>
                    <strong className="text-stone-900">
                      {new Date(certificate.issuedAt).toLocaleDateString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </strong>
                  </div>
                  <div>
                    <span className="block text-[10px] text-stone-400 uppercase font-bold">Credential Status</span>
                    <strong className="text-emerald-700 font-bold">Verified & Active</strong>
                  </div>
                  <div>
                    <span className="block text-[10px] text-stone-400 uppercase font-bold">Accrediting Body</span>
                    <strong className="text-stone-900">Hestiya Faculty</strong>
                  </div>
                </div>

                {/* Official Seal & Signatures Triad */}
                <div className="pt-4 border-t border-stone-100 flex flex-col sm:flex-row items-center justify-between gap-6 print:flex-row print:justify-between text-left">
                  
                  {/* Left: Verification Registry */}
                  <div className="flex items-center gap-2.5 text-stone-600">
                    <div className="w-12 h-12 rounded-xl bg-stone-100 border border-stone-200 flex items-center justify-center shrink-0">
                      <QrCode className="w-7 h-7 text-stone-800" />
                    </div>
                    <div className="text-[11px] leading-tight">
                      <span className="font-bold text-stone-900 block">Central Registry Verified</span>
                      <span className="font-mono text-stone-500 text-[10px]">/verify/{certificate.serial}</span>
                      <span className="text-[9px] text-emerald-700 block font-semibold mt-0.5">Tamper-Proof Digital Ledger</span>
                    </div>
                  </div>

                  {/* Center: Official University Seal */}
                  <div className="shrink-0 text-center">
                    <div className="w-16 h-16 rounded-full border-2 border-amber-500/80 bg-linear-to-br from-amber-100 via-amber-50 to-amber-200 flex flex-col items-center justify-center p-1 shadow-inner text-amber-900 mx-auto">
                      <Award className="w-6 h-6 text-amber-700 mb-0.5" />
                      <span className="text-[6.5px] font-black uppercase tracking-tighter leading-none text-center">
                        HESTIYA
                      </span>
                      <span className="text-[5.5px] font-bold text-amber-800">SEAL</span>
                    </div>
                  </div>

                  {/* Right: Academic Dean Signature */}
                  <div className="text-right sm:text-right">
                    <div className="font-serif italic text-base text-stone-900 font-bold tracking-wider mb-0.5">
                      H. R. Vance
                    </div>
                    <div className="w-32 h-0.5 bg-stone-300 ml-auto mb-1" />
                    <span className="text-[10px] uppercase font-bold text-stone-500 block">Academic Dean</span>
                    <span className="text-[9px] text-stone-400 block">Faculty of Supply Chain Governance</span>
                  </div>

                </div>

                <p className="text-[10px] text-stone-400 font-mono pt-1">
                  Tamper-Evident Digital Credential • Registered on Hestiya Central Blockchain & Document Registry
                </p>

                {/* Action Buttons & Social Sharing */}
                <CertificatePrintActions
                  serial={certificate.serial}
                  learnerName={certificate.learnerName}
                  courseTitle={certificate.courseTitle}
                  score={certificate.score}
                  issuedAt={certificate.issuedAt}
                  fileUrl={certificate.fileUrl}
                  autoPrint={autoPrint}
                />

              </div>

            </div>

          </div>

        ) : (

          /* CERTIFICATE NOT FOUND */
          <div className="bg-white rounded-3xl border border-stone-200 p-8 sm:p-12 text-center space-y-6 max-w-xl mx-auto shadow-sm">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
              <AlertCircle className="w-7 h-7" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-xl font-extrabold text-stone-900">Certificate Not Found</h3>
              <p className="text-xs text-stone-500 leading-relaxed">
                No certificate could be located for query <code className="bg-stone-100 px-1.5 py-0.5 rounded font-mono">{serialQuery}</code>. Try searching another serial ID below.
              </p>
            </div>
            <VerifySerialLookup initialSerial={serialQuery} compact />
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold transition-all"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Return to Homepage
            </Link>
          </div>

        )}

      </main>

      <div className="print:hidden">
        <Footer dark={false} />
      </div>

    </div>
  );
}
