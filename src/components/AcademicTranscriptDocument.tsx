import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileCheck2,
  GraduationCap,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { AcademicTranscriptData } from '@/lib/transcript';

interface AcademicTranscriptDocumentProps {
  transcript: AcademicTranscriptData;
  isPublicView?: boolean;
}

function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function AcademicTranscriptDocument({
  transcript,
  isPublicView = false,
}: AcademicTranscriptDocumentProps) {
  const { learner, summary, courses, certificates, competencies } = transcript;

  return (
    <div className="bg-white rounded-3xl border-2 border-[#D8CEB8] shadow-xl overflow-hidden print:shadow-none print:rounded-none print:border print:border-stone-300">
      {/* Top Institutional Banner */}
      <div className="bg-linear-to-r from-[#1A332A] via-[#132922] to-[#0F201A] text-white px-6 sm:px-10 py-7 border-b-4 border-[#C4B797] print:bg-[#1A332A]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/95 p-2 flex items-center justify-center shrink-0 shadow-sm">
              <Image
                src="/images/logo.png"
                alt="Hestiya University"
                width={44}
                height={44}
                className="w-10 h-10 object-contain"
              />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-300">
                Office of the Registrar
              </p>
              <h2 className="text-xl sm:text-2xl font-serif font-bold tracking-tight text-white">
                Official Academic Transcript
              </h2>
              <p className="text-xs text-emerald-100/80">
                Hestiya University of Sustainability &amp; Supply Chain Governance
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:items-end gap-1.5 text-xs">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-100 font-bold">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
              {summary.academicStanding}
            </span>
            <span className="font-mono text-emerald-100/90 text-[11px]">
              Learner ID: <strong className="text-white">{learner.learnerCode}</strong>
            </span>
            <span className="text-emerald-100/75 text-[11px]">
              Issued: {formatDate(summary.transcriptIssuedAt)}
            </span>
          </div>
        </div>
      </div>

      {/* Main Transcript Body */}
      <div className="p-6 sm:p-10 space-y-8">
        {/* Learner Identity & Summary Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-7 border-b border-stone-200">
          <div className="lg:col-span-5 space-y-2.5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-stone-400">
              Student / Learner Record
            </p>
            <h3 className="text-2xl font-serif font-bold text-stone-950">
              {learner.name}
            </h3>
            {learner.headline && (
              <p className="text-sm font-medium text-emerald-800">{learner.headline}</p>
            )}
            <div className="pt-1 space-y-1 text-xs text-stone-600">
              {learner.company && (
                <p>
                  <span className="font-semibold text-stone-800">Affiliation:</span>{' '}
                  {learner.company}
                </p>
              )}
              {!isPublicView && learner.email && (
                <p>
                  <span className="font-semibold text-stone-800">Registered Email:</span>{' '}
                  {learner.email}
                </p>
              )}
              <p>
                <span className="font-semibold text-stone-800">Matriculation Date:</span>{' '}
                {formatDate(learner.memberSince)}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-2xl bg-[#FAF8F5] border border-stone-200 p-4">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-stone-500">
                <BookOpen className="w-3.5 h-3.5 text-emerald-700" />
                Enrolled
              </div>
              <p className="text-2xl font-black text-stone-900 mt-1">
                {summary.totalEnrolled}
              </p>
              <p className="text-[11px] text-stone-500">
                {summary.completedCourses} completed
              </p>
            </div>

            <div className="rounded-2xl bg-[#FAF8F5] border border-stone-200 p-4">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-stone-500">
                <Award className="w-3.5 h-3.5 text-amber-600" />
                Credentials
              </div>
              <p className="text-2xl font-black text-stone-900 mt-1">
                {summary.certificatesEarned}
              </p>
              <p className="text-[11px] text-stone-500">Verified certs</p>
            </div>

            <div className="rounded-2xl bg-[#FAF8F5] border border-stone-200 p-4">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-stone-500">
                <Clock className="w-3.5 h-3.5 text-emerald-700" />
                Study Hours
              </div>
              <p className="text-2xl font-black text-stone-900 mt-1">
                {summary.totalStudyHours}h
              </p>
              <p className="text-[11px] text-stone-500">
                {summary.totalLessonsCompleted} lessons
              </p>
            </div>

            <div className="rounded-2xl bg-emerald-50/80 border border-emerald-200 p-4">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                <GraduationCap className="w-3.5 h-3.5 text-emerald-700" />
                Avg Score
              </div>
              <p className="text-2xl font-black text-emerald-950 mt-1">
                {summary.averageScore !== null ? `${summary.averageScore}%` : '—'}
              </p>
              <p className="text-[11px] text-emerald-700">Pass mark: 80%</p>
            </div>
          </div>
        </div>

        {/* Coursework & Examination Ledger */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-extrabold uppercase tracking-wider text-stone-800 flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-emerald-700" />
              Coursework &amp; Examination Record
            </h4>
            <span className="text-xs text-stone-500">
              {courses.length} {courses.length === 1 ? 'Course' : 'Courses'}
            </span>
          </div>

          {courses.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-300 bg-stone-50/70 p-8 text-center text-sm text-stone-500">
              No coursework records found yet. Enroll in a course to begin building your academic transcript.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-stone-200">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-stone-100/90 text-stone-600 text-[11px] uppercase tracking-wider border-b border-stone-200">
                    <th className="py-3.5 px-4 font-bold">Course Title</th>
                    <th className="py-3.5 px-4 font-bold">Dates</th>
                    <th className="py-3.5 px-4 font-bold">Progress</th>
                    <th className="py-3.5 px-4 font-bold">Exam Score</th>
                    <th className="py-3.5 px-4 font-bold">Standing</th>
                    <th className="py-3.5 px-4 font-bold text-right">Credential</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {courses.map((course) => (
                    <tr key={course.enrolmentId} className="hover:bg-stone-50/60">
                      <td className="py-4 px-4 align-top">
                        <p className="font-bold text-stone-900">{course.courseTitle}</p>
                        <p className="text-[11px] text-stone-500 mt-0.5">
                          Duration: {course.duration}
                        </p>
                      </td>
                      <td className="py-4 px-4 align-top text-xs text-stone-600 whitespace-nowrap">
                        <p>Started: {formatDate(course.startedAt)}</p>
                        <p className="text-stone-500 mt-0.5">
                          {course.completedAt
                            ? `Completed: ${formatDate(course.completedAt)}`
                            : 'Ongoing'}
                        </p>
                      </td>
                      <td className="py-4 px-4 align-top whitespace-nowrap">
                        <p className="font-semibold text-stone-800">
                          {course.completedLessons} / {course.totalLessons} lessons
                        </p>
                        <div className="w-24 h-1.5 bg-stone-200 rounded-full mt-1.5 overflow-hidden">
                          <div
                            className="h-full bg-emerald-600 rounded-full"
                            style={{ width: `${course.progressPercent}%` }}
                          />
                        </div>
                      </td>
                      <td className="py-4 px-4 align-top font-bold text-stone-900 whitespace-nowrap">
                        {course.bestScore !== null ? `${course.bestScore}%` : '—'}
                      </td>
                      <td className="py-4 px-4 align-top whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                            course.passed
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                              : 'bg-amber-50 text-amber-800 border border-amber-200'
                          }`}
                        >
                          {course.passed && <CheckCircle2 className="w-3 h-3" />}
                          {course.gradeLabel}
                        </span>
                      </td>
                      <td className="py-4 px-4 align-top text-right whitespace-nowrap">
                        {course.certificateSerial ? (
                          <Link
                            href={`/verify/${course.certificateSerial}`}
                            className="inline-flex items-center gap-1 font-mono text-xs font-bold text-emerald-800 hover:text-emerald-950 underline decoration-emerald-300 underline-offset-2"
                          >
                            <span>{course.certificateSerial}</span>
                            <ExternalLink className="w-3 h-3 print:hidden" />
                          </Link>
                        ) : (
                          <span className="text-xs text-stone-400">Pending</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Verified Credentials */}
        {certificates.length > 0 && (
          <div className="space-y-4 break-inside-avoid">
            <h4 className="text-sm font-extrabold uppercase tracking-wider text-stone-800 flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-600" />
              Verified Credentials Issued
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {certificates.map((cert) => (
                <div
                  key={cert.id}
                  className="rounded-2xl border border-[#D8CEB8] bg-[#FAF8F5] p-4 flex items-start justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      {cert.status} Credential
                    </div>
                    <h5 className="font-bold text-stone-900 text-sm leading-snug">
                      {cert.courseTitle}
                    </h5>
                    <p className="text-xs text-stone-600">
                      Issued {formatDate(cert.issuedAt)}
                      {cert.score ? ` • Score: ${cert.score}` : ''}
                    </p>
                    <p className="font-mono text-[11px] text-stone-500">
                      Serial: {cert.serial}
                    </p>
                  </div>
                  <Link
                    href={`/verify/${cert.serial}`}
                    className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-stone-200 text-xs font-bold text-emerald-800 hover:bg-emerald-50 transition-colors print:hidden"
                  >
                    <span>Verify</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Verified Competencies / ILOs */}
        {competencies.length > 0 && (
          <div className="space-y-3 break-inside-avoid">
            <h4 className="text-sm font-extrabold uppercase tracking-wider text-stone-800 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-700" />
              Verified Competencies &amp; Learning Outcomes
            </h4>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {competencies.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-xs text-stone-700 bg-stone-50 border border-stone-200/80 rounded-xl px-3.5 py-2.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Official Registrar Attestation Footer */}
        <div className="pt-6 border-t border-stone-200 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-xs text-stone-500 break-inside-avoid">
          <div className="space-y-1 max-w-xl">
            <p className="font-bold text-stone-700 uppercase tracking-wider text-[10px]">
              Registrar Attestation
            </p>
            <p className="leading-relaxed">
              This academic transcript is an official record of coursework, examination scores, and credentials issued by Hestiya University. Each certificate serial listed above can be independently verified at{' '}
              <span className="font-mono text-stone-700">/verify/&lt;serial&gt;</span>.
            </p>
          </div>
          <div className="sm:text-right shrink-0">
            <p className="font-serif italic text-base font-bold text-stone-800">
              Office of the Registrar
            </p>
            <p className="text-[11px] text-stone-500">Hestiya University Academic Board</p>
          </div>
        </div>
      </div>
    </div>
  );
}
