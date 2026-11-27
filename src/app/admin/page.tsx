'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Users, 
  BookOpen, 
  Award, 
  TrendingUp, 
  PlusCircle, 
  ExternalLink, 
  CheckCircle2, 
  Clock, 
  UserPlus,
  Loader2,
  AlertCircle,
  BarChart3
} from 'lucide-react';

interface CourseItem {
  id: string;
  title: string;
  slug: string;
  modules: number;
  lessons: number;
  enrolled: number;
  completions: number;
  status: string;
  updatedAt: string;
}

interface RecentStudentItem {
  id: string;
  name: string;
  email: string;
  company: string | null;
  course: string;
  courseSlug: string;
  progress: number;
  status: string;
  joined: string;
}

interface StatsData {
  totalStudents: number;
  newStudentsThisMonth: number;
  activeCourses: number;
  totalLiveLessons: number;
  certificatesIssued: number;
  avgCompletionRate: string;
  totalEnrolments: number;
}

export default function AdminDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [statsData, setStatsData] = useState<StatsData>({
    totalStudents: 0,
    newStudentsThisMonth: 0,
    activeCourses: 0,
    totalLiveLessons: 0,
    certificatesIssued: 0,
    avgCompletionRate: '0%',
    totalEnrolments: 0,
  });

  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [recentStudents, setRecentStudents] = useState<RecentStudentItem[]>([]);

  // Fetch live stats from DB
  const fetchDashboardStats = async (isManualRefresh = false) => {
    if (isManualRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/admin/stats');
      const data = await res.json();

      if (data.success) {
        setStatsData(data.stats);
        setCourses(data.courses || []);
        setRecentStudents(data.recentStudents || []);
      } else {
        setError(data.error || 'Failed to load live metrics from database.');
      }
    } catch (err) {
      console.error('Error fetching admin dashboard stats:', err);
      setError('Database connection error. Please verify database connectivity.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const stats = [
    { 
      title: "Total Students", 
      value: loading ? "..." : String(statsData.totalStudents), 
      change: statsData.newStudentsThisMonth > 0 
        ? `+${statsData.newStudentsThisMonth} this month` 
        : "Live registered learners", 
      icon: Users, 
      color: "text-blue-600", 
      bg: "bg-blue-50" 
    },
    { 
      title: "Active Courses", 
      value: loading ? "..." : String(statsData.activeCourses), 
      change: `${statsData.totalLiveLessons} Lessons live in DB`, 
      icon: BookOpen, 
      color: "text-primary", 
      bg: "bg-emerald-50" 
    },
    { 
      title: "Certificates Issued", 
      value: loading ? "..." : String(statsData.certificatesIssued), 
      change: "Cryptographically verified", 
      icon: Award, 
      color: "text-purple-600", 
      bg: "bg-purple-50" 
    },
    { 
      title: "Avg Completion Rate", 
      value: loading ? "..." : statsData.avgCompletionRate, 
      change: statsData.totalEnrolments > 0 ? `${statsData.totalEnrolments} total enrolments` : "Based on live enrolments", 
      icon: TrendingUp, 
      color: "text-amber-600", 
      bg: "bg-amber-50" 
    },
  ];

  return (
    <div className="space-y-6 sm:space-y-8 max-w-7xl mx-auto font-sans">
      
      {/* Top Welcome & Actions Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 sm:p-6 rounded-2xl border border-gray-100 shadow-sm">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">Hestiya Learning Operations</h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">Overview of students, curriculum, assessment progress, and verified certificates.</p>
        </div>
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap sm:flex-nowrap shrink-0">
          <Link
            href="/admin/analytics"
            className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0"
          >
            <BarChart3 className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" /> Exam Analytics
          </Link>
          <Link
            href="/admin/courses/new"
            className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 bg-primary hover:bg-primary-dark text-white rounded-xl text-xs sm:text-sm font-bold shadow-md shadow-primary/20 transition-all hover:-translate-y-0.5 whitespace-nowrap shrink-0"
          >
            <PlusCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" /> Create Course
          </Link>
          <Link
            href="/admin/students"
            className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 bg-gray-900 hover:bg-black text-white rounded-xl text-xs sm:text-sm font-bold shadow-sm transition-all hover:-translate-y-0.5 whitespace-nowrap shrink-0"
          >
            <UserPlus className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" /> Manage Students
          </Link>
        </div>
      </div>

      {/* Database Error Banner if any */}
      {error && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs sm:text-sm flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => fetchDashboardStats(true)}
            className="px-3 py-1 bg-amber-200 hover:bg-amber-300 text-amber-900 rounded-lg text-xs font-bold transition-colors shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        {stats.map((item, index) => {
          const Icon = item.icon;
          return (
            <div key={index} className="bg-white p-4 sm:p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-gray-500 truncate">{item.title}</span>
                <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl ${item.bg} ${item.color} flex items-center justify-center shrink-0`}>
                  <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
              </div>
              <div className="mt-3 sm:mt-4">
                <div className="text-2xl sm:text-3xl font-extrabold text-gray-900 flex items-center gap-2">
                  {loading ? (
                    <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
                  ) : (
                    item.value
                  )}
                </div>
                <div className="text-[11px] sm:text-xs text-gray-500 mt-0.5 sm:mt-1 font-medium truncate">{item.change}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Section 1: Course Management Overview */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-gray-900">Active Curriculum & Courses</h3>
            <p className="text-xs text-gray-500">Live self-paced courses and their current cohort participation from database</p>
          </div>
          <Link 
            href="/admin/courses" 
            className="text-xs font-bold text-primary hover:text-primary-dark transition-colors inline-flex items-center gap-1"
          >
            View all courses &rarr;
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600 min-w-[640px]">
            <thead className="bg-gray-50/75 text-xs uppercase font-bold text-gray-500 border-b border-gray-100">
              <tr>
                <th className="py-3.5 px-6">Course Name</th>
                <th className="py-3.5 px-4">Modules / Lessons</th>
                <th className="py-3.5 px-4">Students Enrolled</th>
                <th className="py-3.5 px-4">Completed</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs text-gray-400">
                    <Loader2 className="w-5 h-5 animate-spin mx-auto text-primary mb-2" />
                    Loading live course metrics...
                  </td>
                </tr>
              ) : courses.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs text-gray-400">
                    No active courses found in database.
                  </td>
                </tr>
              ) : (
                courses.map((course, idx) => (
                  <tr key={course.id || idx} className="hover:bg-gray-50/50 transition-colors">
                    <td className="py-4 px-6 font-semibold text-gray-900 max-w-xs">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold text-xs shrink-0">
                          C{idx + 1}
                        </div>
                        <Link href="/admin/students" className="truncate hover:text-emerald-700 hover:underline" title="View students who purchased this course in Admin">
                          {course.title}
                        </Link>
                      </div>
                    </td>
                    <td className="py-4 px-4 font-medium text-gray-700 text-xs">
                      {course.modules} Modules <span className="text-gray-400">({course.lessons} lessons)</span>
                    </td>
                    <td className="py-4 px-4 font-bold text-gray-900">
                      {course.enrolled}
                    </td>
                    <td className="py-4 px-4 text-emerald-600 font-bold">
                      {course.completions}
                    </td>
                    <td className="py-4 px-4">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        {course.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link 
                          href="/admin/students"
                          className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold rounded-lg border border-emerald-200 transition-colors"
                          title="View enrolled students in Admin"
                        >
                          Enrolled Learners
                        </Link>
                        <Link 
                          href={`/courses/${course.slug}`}
                          target="_blank"
                          className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
                          title="Preview Public Course Page"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Section 2: Recent Student Activity Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-gray-900">Recent Student Enrolments</h3>
            <p className="text-xs text-gray-500">Live learner progress and certification completions directly from User table</p>
          </div>
          <Link 
            href="/admin/students" 
            className="text-xs font-bold text-primary hover:text-primary-dark transition-colors inline-flex items-center gap-1"
          >
            Manage all students &rarr;
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600 min-w-[700px]">
            <thead className="bg-gray-50/75 text-xs uppercase font-bold text-gray-500 border-b border-gray-100">
              <tr>
                <th className="py-3.5 px-6">Learner</th>
                <th className="py-3.5 px-4">Enrolled Course</th>
                <th className="py-3.5 px-4">Progress</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Joined Date</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs text-gray-400">
                    <Loader2 className="w-5 h-5 animate-spin mx-auto text-primary mb-2" />
                    Loading recent learners...
                  </td>
                </tr>
              ) : recentStudents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs text-gray-400">
                    No student enrolments recorded in database yet.
                  </td>
                </tr>
              ) : (
                recentStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="py-4 px-6">
                      <div className="font-bold text-gray-900">{student.name}</div>
                      <div className="text-xs text-gray-400">{student.email}</div>
                    </td>
                    <td className="py-4 px-4 font-medium text-gray-700 max-w-xs truncate text-xs">
                      <Link 
                        href="/admin/students"
                        className="text-emerald-700 hover:text-emerald-900 font-bold hover:underline inline-flex items-center gap-1"
                        title="View purchase & enrolment details in Admin Students"
                      >
                        <span>{student.course}</span>
                      </Link>
                    </td>
                    <td className="py-4 px-4">
                      <div className="w-36 space-y-1">
                        <div className="flex justify-between text-xs font-semibold text-gray-700">
                          <span>{student.progress}%</span>
                        </div>
                        <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${student.progress === 100 ? 'bg-emerald-500' : 'bg-primary'}`} 
                            style={{ width: `${student.progress}%` }} 
                          />
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      {student.status === "Certified" ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Certified
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                          <Clock className="w-3.5 h-3.5" /> In Progress
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-xs font-medium text-gray-500">
                      {student.joined}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <Link 
                        href="/admin/students"
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-lg transition-colors inline-block"
                      >
                        View Purchases
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
