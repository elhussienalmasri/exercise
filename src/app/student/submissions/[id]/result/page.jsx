"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import {
  Lock,
  CheckCircle,
  Award,
  Clock,
  Sparkles,
  ArrowLeft,
  RefreshCw,
  HelpCircle,
  BookOpen,
} from "lucide-react";
import { formatDate } from "@/lib/utils";

export default function StudentSubmissionResultPage({ params }) {
  const { id } = params;
  const [submission, setSubmission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchResult = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/submissions/${id}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load result");
      setSubmission(data.submission);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResult();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b0f19]">
        <Navbar />
        <div className="max-w-3xl mx-auto p-12 text-center text-gray-400">
          Loading your submission record...
        </div>
      </div>
    );
  }

  if (!submission) {
    return (
      <div className="min-h-screen bg-[#0b0f19]">
        <Navbar />
        <div className="max-w-3xl mx-auto p-12 text-center text-red-400">
          Submission not found.
        </div>
      </div>
    );
  }

  // LOCKED STATE: Waiting for teacher approval
  if (submission.isLocked || submission.status !== "APPROVED") {
    return (
      <div className="min-h-screen bg-[#0b0f19]">
        <Navbar />

        <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <Link
            href="/student/dashboard"
            className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-white mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </Link>

          <div className="rounded-3xl bg-gray-900 border border-amber-500/30 p-8 sm:p-12 text-center shadow-2xl space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto shadow-lg shadow-amber-500/10">
              <Lock className="w-8 h-8 text-amber-400 animate-bounce" />
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl font-bold text-white">Results Pending Teacher Review</h1>
              <p className="text-sm text-gray-400 max-w-md mx-auto leading-relaxed">
                Your exam for <strong className="text-white">{submission.examTitle}</strong> has been submitted. 
                Inngest AI evaluation is processing and your grade is safely locked until your teacher approves it.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-gray-950/80 border border-gray-800 text-xs text-gray-400 space-y-2 max-w-md mx-auto">
              <div className="flex justify-between">
                <span>Subject:</span>
                <strong className="text-gray-200">{submission.subject}</strong>
              </div>
              <div className="flex justify-between">
                <span>Submission Time:</span>
                <strong className="text-gray-200">{formatDate(submission.submittedAt)}</strong>
              </div>
              <div className="flex justify-between">
                <span>Status:</span>
                <span className="text-amber-400 font-bold uppercase tracking-wider">
                  Pending Teacher Approval
                </span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={fetchResult}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-200 font-semibold text-xs border border-gray-700 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Check Approval Status</span>
              </button>
              <Link
                href="/student/dashboard"
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition-colors"
              >
                Return to Dashboard
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // APPROVED & RELEASED STATE
  return (
    <div className="min-h-screen bg-[#0b0f19]">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Link
          href="/student/dashboard"
          className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </Link>

        {/* Scorecard Hero Banner */}
        <div className="rounded-3xl bg-gradient-to-r from-emerald-950/40 via-blue-950/40 to-indigo-950/40 border border-emerald-500/30 p-6 sm:p-8 shadow-2xl space-y-6 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5" />
                  Official Grade Released
                </span>
                <span className="text-xs text-gray-400 font-mono">({submission.subject})</span>
              </div>
              <h1 className="text-2xl font-bold text-white">{submission.examTitle}</h1>
              <p className="text-xs text-gray-400">
                Approved on {formatDate(submission.approvedAt || submission.updatedAt)}
              </p>
            </div>

            {/* Score Display */}
            <div className="flex items-center gap-4 bg-gray-950/80 p-4 rounded-2xl border border-gray-800">
              <div className="text-right">
                <div className="text-[10px] text-gray-400 uppercase font-semibold">Your Final Score</div>
                <div className="text-2xl font-black text-emerald-400 font-mono">
                  {submission.finalScore} / {submission.totalPossibleScore}
                </div>
              </div>
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center font-black text-emerald-300 text-lg">
                {submission.percentageScore}%
              </div>
            </div>
          </div>

          {/* Teacher Concluding Remarks */}
          {submission.teacherRemarks && (
            <div className="p-4 rounded-2xl bg-gray-950/80 border border-gray-800 space-y-1">
              <div className="text-xs font-bold text-gray-300">Teacher's Remarks:</div>
              <p className="text-xs text-gray-400 leading-relaxed italic">
                "{submission.teacherRemarks}"
              </p>
            </div>
          )}

          {/* AI Assessment Summary */}
          {submission.overallAiFeedback && (
            <div className="p-4 rounded-2xl bg-indigo-950/30 border border-indigo-500/20 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-300">
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI Automated Insights</span>
              </div>
              <p className="text-xs text-gray-300 leading-relaxed">
                {submission.overallAiFeedback}
              </p>
            </div>
          )}
        </div>

        {/* Detailed Question by Question Breakdown */}
        <div className="space-y-6 mb-12">
          <h2 className="text-base font-bold text-white">Question Breakdown &amp; Solutions</h2>

          {submission.answers?.map((ans, idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-gray-900 border border-gray-800 p-6 shadow-xl space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-blue-500/20 text-blue-300 font-mono">
                    Question {idx + 1} ({ans.questionType})
                  </span>
                  <p className="text-sm font-semibold text-white pt-1">{ans.questionText}</p>
                </div>

                <span
                  className={`px-3 py-1 rounded-xl text-xs font-bold font-mono border ${
                    ans.awardedPoints > 0
                      ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/30"
                      : "bg-red-500/10 text-red-300 border-red-500/30"
                  }`}
                >
                  {ans.awardedPoints} / {ans.maxPoints} Pts
                </span>
              </div>

              {/* Student's Answer */}
              <div className="p-3.5 rounded-xl bg-gray-950/80 border border-gray-800 space-y-1">
                <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                  Your Answer:
                </span>
                <p className="text-xs text-gray-200 font-medium whitespace-pre-wrap">
                  {ans.studentAnswer || "<No answer provided>"}
                </p>
              </div>

              {/* Model Solution & Rubric */}
              {ans.correctAnswer && (
                <div className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-500/20 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider">
                    Correct Model Answer &amp; Rubric:
                  </span>
                  <p className="text-xs text-emerald-200">{ans.correctAnswer}</p>
                </div>
              )}

              {/* AI & Teacher Feedback */}
              {(ans.aiFeedback || ans.teacherFeedback) && (
                <div className="space-y-2 pt-1">
                  {ans.aiFeedback && (
                    <div className="p-3 rounded-xl bg-indigo-950/20 border border-indigo-500/20 text-xs text-indigo-300 flex items-start gap-2">
                      <Sparkles className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                      <span>{ans.aiFeedback}</span>
                    </div>
                  )}

                  {ans.teacherFeedback && (
                    <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300">
                      <strong>Teacher Remark:</strong> {ans.teacherFeedback}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
