"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import RequestTeacherModal from "@/components/RequestTeacherModal";
import {
  BookOpen,
  CheckCircle,
  Clock,
  Lock,
  Sparkles,
  ArrowRight,
  Eye,
  Award,
  Zap,
  HelpCircle,
} from "lucide-react";
import { formatDate } from "@/lib/utils";

export default function StudentDashboardPage() {
  const [exams, setExams] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const [isTeacherModalOpen, setIsTeacherModalOpen] = useState(false);
  const [filterSubject, setFilterSubject] = useState("ALL");

  const fetchData = async () => {
    try {
      setLoading(true);
      const [userRes, examsRes, subRes] = await Promise.all([
        fetch("/api/auth/me"),
        fetch("/api/exams"),
        fetch("/api/submissions"),
      ]);

      if (userRes.ok) {
        const userData = await userRes.json();
        setCurrentUser(userData.user);
      }

      if (examsRes.ok) {
        const examsData = await examsRes.json();
        setExams(examsData.exams || []);
      }

      if (subRes.ok) {
        const subData = await subRes.json();
        setSubmissions(subData.submissions || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const subjects = ["ALL", ...new Set(exams.map((e) => e.subject).filter(Boolean))];

  const filteredExams =
    filterSubject === "ALL"
      ? exams
      : exams.filter((e) => e.subject.toLowerCase() === filterSubject.toLowerCase());

  return (
    <div className="min-h-screen bg-[#0b0f19]">
      <Navbar onOpenTeacherModal={() => setIsTeacherModalOpen(true)} />

      <RequestTeacherModal
        isOpen={isTeacherModalOpen}
        onClose={() => setIsTeacherModalOpen(false)}
        onSuccess={fetchData}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Welcome Banner */}
        <div className="rounded-2xl bg-gradient-to-r from-blue-950/50 via-indigo-950/40 to-purple-950/50 border border-blue-500/20 p-6 sm:p-8 shadow-xl mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Student Learning Center</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              Welcome, {currentUser?.name || "Student"}!
            </h1>
            <p className="text-xs sm:text-sm text-gray-400 max-w-xl">
              Take comprehensive subject exams, receive immediate multi-step AI grading via Inngest, 
              and view your verified scores once approved by your teacher.
            </p>
          </div>

          <button
            onClick={() => setIsTeacherModalOpen(true)}
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-gray-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all flex-shrink-0"
          >
            <Zap className="w-4 h-4" />
            <span>Apply to Become a Teacher</span>
          </button>
        </div>

        {/* Available Exams Section */}
        <div className="mb-12">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-400" />
              <h2 className="text-xl font-bold text-white">Available Examinations</h2>
            </div>

            {/* Subject Filters */}
            <div className="flex flex-wrap items-center gap-2">
              {subjects.map((subj) => (
                <button
                  key={subj}
                  onClick={() => setFilterSubject(subj)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    filterSubject === subj
                      ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                      : "bg-gray-900 text-gray-400 hover:text-white border border-gray-800"
                  }`}
                >
                  {subj}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="p-8 text-center text-gray-500 text-sm">Loading available exams...</div>
          ) : filteredExams.length === 0 ? (
            <div className="p-8 rounded-2xl bg-gray-900/50 border border-gray-800 text-center">
              <BookOpen className="w-8 h-8 text-gray-600 mx-auto mb-2" />
              <p className="text-sm font-semibold text-gray-300">No exams available in this category</p>
              <p className="text-xs text-gray-500 mt-1">
                Teachers will publish new assessments soon.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredExams.map((exam) => (
                <div
                  key={exam._id}
                  className="rounded-2xl bg-gray-900 border border-gray-800 p-5 flex flex-col justify-between hover:border-blue-500/40 hover:shadow-xl transition-all group"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-blue-500/10 text-blue-400 border border-blue-500/20">
                        {exam.subject}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-purple-500/10 text-purple-400 border border-purple-500/20">
                        {exam.difficulty}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-white group-hover:text-blue-300 transition-colors">
                      {exam.title}
                    </h3>

                    <p className="text-xs text-gray-400 line-clamp-2">
                      {exam.description || "Comprehensive subject assessment."}
                    </p>

                    <div className="flex items-center gap-3 text-xs text-gray-400 font-mono pt-1">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-gray-500" />
                        {exam.timeLimitMinutes} Mins
                      </span>
                      <span>•</span>
                      <span>{exam.questions?.length || 0} Questions</span>
                      <span>•</span>
                      <span>{exam.totalMarks} Marks</span>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-gray-800/80">
                    <Link
                      href={`/student/exams/${exam._id}/take`}
                      className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shadow-lg shadow-blue-600/20 transition-all"
                    >
                      <span>Take Examination</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* My Exam Submissions & Results */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-indigo-400" />
              <h2 className="text-xl font-bold text-white">My Exam Attempts &amp; Results</h2>
            </div>
          </div>

          {loading ? (
            <div className="p-8 text-center text-gray-500 text-sm">Loading your submissions...</div>
          ) : submissions.length === 0 ? (
            <div className="p-8 rounded-2xl bg-gray-900/50 border border-gray-800 text-center">
              <Award className="w-8 h-8 text-gray-600 mx-auto mb-2" />
              <p className="text-sm font-semibold text-gray-300">No exam attempts yet</p>
              <p className="text-xs text-gray-500 mt-1">
                Select an exam above to test your knowledge!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {submissions.map((sub) => (
                <div
                  key={sub._id}
                  className="rounded-2xl bg-gray-900 border border-gray-800 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-base font-bold text-white">{sub.examTitle}</h3>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-500/10 text-blue-300 border border-blue-500/20">
                        {sub.subject}
                      </span>
                    </div>

                    <div className="text-xs text-gray-400 flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Submitted on {formatDate(sub.submittedAt)}</span>
                    </div>
                  </div>

                  {/* Status & Results */}
                  <div className="flex items-center gap-3 flex-shrink-0">
                    {sub.status === "APPROVED" ? (
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <span className="text-[10px] text-gray-400 block font-semibold">
                            Official Score
                          </span>
                          <span className="text-base font-bold text-emerald-400 font-mono">
                            {sub.finalScore} / {sub.totalPossibleScore} ({sub.percentageScore}%)
                          </span>
                        </div>

                        <Link
                          href={`/student/submissions/${sub._id}/result`}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/20 transition-all"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View Report</span>
                        </Link>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold">
                        <Lock className="w-4 h-4 flex-shrink-0" />
                        <span>Graded by AI — Awaiting Teacher Approval</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
