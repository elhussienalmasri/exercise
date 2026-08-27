"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import {
  Sparkles,
  BookOpen,
  PlusCircle,
  CheckCircle,
  Clock,
  Eye,
  Trash2,
  FileCheck,
  AlertCircle,
  Send,
  Layers,
} from "lucide-react";
import { formatDate } from "@/lib/utils";

export default function TeacherDashboardPage() {
  const [exams, setExams] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const [error, setError] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);
      const [userRes, examsRes, subRes] = await Promise.all([
        fetch("/api/auth/me"),
        fetch("/api/exams?mine=true"),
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
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDeleteExam = async (examId) => {
    if (!confirm("Are you sure you want to delete this exam?")) return;
    try {
      const res = await fetch(`/api/exams/${examId}`, { method: "DELETE" });
      if (res.ok) {
        setExams((prev) => prev.filter((e) => e._id !== examId));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleTogglePublish = async (exam) => {
    try {
      const res = await fetch(`/api/exams/${exam._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !exam.isPublished }),
      });
      if (res.ok) {
        setExams((prev) =>
          prev.map((e) =>
            e._id === exam._id ? { ...e, isPublished: !e.isPublished } : e
          )
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  const pendingSubmissions = submissions.filter(
    (s) => s.status === "PENDING_TEACHER_APPROVAL" || s.status === "SUBMITTED" || s.status === "GRADING_IN_PROGRESS"
  );
  const approvedSubmissions = submissions.filter((s) => s.status === "APPROVED");

  return (
    <div className="min-h-screen bg-[#0b0f19]">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-indigo-400" />
              </div>
              <h1 className="text-2xl font-bold text-white">Teacher Dashboard</h1>
            </div>
            <p className="text-xs text-gray-400">
              Assigned Subject:{" "}
              <span className="text-indigo-300 font-semibold">
                {currentUser?.assignedSubject || "General Academic"}
              </span>{" "}
              — Generate exams with Gemini and review AI-graded submissions.
            </p>
          </div>

          <Link
            href="/teacher/exams/create"
            className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-xs shadow-lg shadow-blue-500/20 transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create New Exam (AI)</span>
          </Link>
          <Link
            href="/teacher/decision-flows"
            className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-indigo-500/40 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-200 font-semibold text-xs transition-all"
          >
            <Layers className="w-4 h-4" />
            <span>AI Decision Flows</span>
          </Link>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Submissions Requiring Teacher Review */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white">Submissions Awaiting Your Review</h2>
              <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                {pendingSubmissions.length} Ready for Approval
              </span>
            </div>
          </div>

          {loading ? (
            <div className="p-8 text-center text-gray-500 text-sm">Loading grading queue...</div>
          ) : pendingSubmissions.length === 0 ? (
            <div className="p-6 rounded-2xl bg-gray-900/50 border border-gray-800 text-center">
              <FileCheck className="w-8 h-8 text-gray-600 mx-auto mb-2" />
              <p className="text-xs font-semibold text-gray-400">All submissions are reviewed!</p>
              <p className="text-[11px] text-gray-500 mt-0.5">
                When students take your exams and Inngest finishes AI grading, they will appear here for approval.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {pendingSubmissions.map((sub) => (
                <div
                  key={sub._id}
                  className="rounded-2xl bg-gray-900 border border-amber-500/30 p-5 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                      <span className="text-sm font-bold text-white">{sub.studentName}</span>
                      <span className="text-xs text-gray-400 font-mono">({sub.studentEmail})</span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        {sub.status === "GRADING_IN_PROGRESS" ? "AI Grading..." : "AI Graded - Needs Approval"}
                      </span>
                    </div>

                    <div className="text-xs text-gray-300">
                      Exam: <span className="font-semibold text-white">{sub.examTitle}</span> ({sub.subject})
                    </div>

                    {sub.totalAiScore !== undefined && (
                      <div className="text-xs text-indigo-300 flex items-center gap-2 font-mono">
                        <span>AI Score: {sub.totalAiScore} / {sub.totalPossibleScore}</span>
                        <span>({sub.percentageScore}%)</span>
                      </div>
                    )}

                    <div className="text-[11px] text-gray-500 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>Submitted on {formatDate(sub.submittedAt)}</span>
                    </div>
                  </div>

                  <Link
                    href={`/teacher/submissions/${sub._id}`}
                    className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-gray-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all flex-shrink-0"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Review &amp; Approve</span>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Exams List Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white">Your Created Exams</h2>
            <span className="text-xs text-gray-400">{exams.length} Total Exams</span>
          </div>

          {loading ? (
            <div className="p-8 text-center text-gray-500 text-sm">Loading exams...</div>
          ) : exams.length === 0 ? (
            <div className="p-8 rounded-2xl bg-gray-900/50 border border-gray-800 text-center">
              <BookOpen className="w-8 h-8 text-gray-600 mx-auto mb-2" />
              <p className="text-sm font-semibold text-gray-300">No exams created yet</p>
              <p className="text-xs text-gray-500 mt-1">
                Click "Create New Exam (AI)" to generate your first exam using document notes or topic prompts.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {exams.map((exam) => (
                <div
                  key={exam._id}
                  className="rounded-2xl bg-gray-900 border border-gray-800 p-5 space-y-4 hover:border-gray-700 transition-all flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-bold text-white">{exam.title}</h3>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                          exam.isPublished
                            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                            : "bg-gray-800 text-gray-400 border border-gray-700"
                        }`}
                      >
                        {exam.isPublished ? "Published" : "Draft"}
                      </span>
                    </div>

                    <p className="text-xs text-gray-400 line-clamp-2">{exam.description || "No description provided."}</p>

                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 font-medium">
                        {exam.subject}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20 font-medium">
                        Difficulty: {exam.difficulty}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-gray-800 text-gray-300 border border-gray-700 font-mono">
                        {exam.questions?.length || 0} Questions ({exam.totalMarks} Marks)
                      </span>
                      <span className="px-2 py-0.5 rounded bg-gray-800 text-gray-300 border border-gray-700 font-mono">
                        {exam.timeLimitMinutes} Mins
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-gray-800 text-xs">
                    <button
                      onClick={() => handleTogglePublish(exam)}
                      className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                        exam.isPublished
                          ? "bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-300 border border-yellow-500/30"
                          : "bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                      }`}
                    >
                      {exam.isPublished ? "Unpublish" : "Publish to Students"}
                    </button>

                    <button
                      onClick={() => handleDeleteExam(exam._id)}
                      className="p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-gray-800 transition-colors"
                      title="Delete Exam"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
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
