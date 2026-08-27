"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import {
  ArrowLeft,
  CheckCircle,
  Sparkles,
  User,
  BookOpen,
  Clock,
  AlertCircle,
  Award,
  Send,
  HelpCircle,
} from "lucide-react";
import { formatDate } from "@/lib/utils";

export default function TeacherSubmissionReviewPage({ params }) {
  const { id } = params;
  const router = useRouter();

  const [submission, setSubmission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [teacherRemarks, setTeacherRemarks] = useState("");
  const [adjustedScores, setAdjustedScores] = useState({});
  const [teacherFeedbacks, setTeacherFeedbacks] = useState({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchSubmission = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/submissions/${id}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load submission");

      setSubmission(data.submission);
      setTeacherRemarks(data.submission.teacherRemarks || "");

      // Pre-fill score state
      const initialScores = {};
      const initialFeedbacks = {};
      data.submission.answers?.forEach((a) => {
        initialScores[a.questionIndex] = a.awardedPoints ?? 0;
        initialFeedbacks[a.questionIndex] = a.teacherFeedback ?? "";
      });
      setAdjustedScores(initialScores);
      setTeacherFeedbacks(initialFeedbacks);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmission();
  }, [id]);

  const handleScoreChange = (qIndex, val) => {
    setAdjustedScores((prev) => ({ ...prev, [qIndex]: Number(val) }));
  };

  const handleFeedbackChange = (qIndex, val) => {
    setTeacherFeedbacks((prev) => ({ ...prev, [qIndex]: val }));
  };

  const calculateCurrentTotal = () => {
    return Object.values(adjustedScores).reduce((sum, val) => sum + (Number(val) || 0), 0);
  };

  const handleApprove = async () => {
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const adjustedAnswers = submission.answers.map((a) => ({
        questionIndex: a.questionIndex,
        awardedPoints: adjustedScores[a.questionIndex] ?? a.awardedPoints,
        teacherFeedback: teacherFeedbacks[a.questionIndex] ?? a.teacherFeedback,
      }));

      const finalScore = calculateCurrentTotal();

      const res = await fetch(`/api/submissions/${id}/approve`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          adjustedAnswers,
          teacherRemarks,
          finalScore,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to approve submission");

      setSuccess("Submission approved and released! Student can now view their official results.");
      setSubmission(data.submission);
      setTimeout(() => {
        router.push("/teacher/dashboard");
      }, 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b0f19]">
        <Navbar />
        <div className="max-w-4xl mx-auto p-12 text-center text-gray-400">
          Loading submission evaluation...
        </div>
      </div>
    );
  }

  if (!submission) {
    return (
      <div className="min-h-screen bg-[#0b0f19]">
        <Navbar />
        <div className="max-w-4xl mx-auto p-12 text-center text-red-400">
          Submission not found.
        </div>
      </div>
    );
  }

  const currentTotal = calculateCurrentTotal();
  const currentPercentage =
    submission.totalPossibleScore > 0
      ? Math.round((currentTotal / submission.totalPossibleScore) * 100)
      : 0;

  return (
    <div className="min-h-screen bg-[#0b0f19]">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Link
          href="/teacher/dashboard"
          className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </Link>

        {/* Top Summary Banner */}
        <div className="rounded-2xl bg-gray-900 border border-gray-800 p-6 shadow-xl space-y-4 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-white">{submission.examTitle}</h1>
                <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                  {submission.subject}
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs text-gray-400 mt-1">
                <span className="flex items-center gap-1">
                  <User className="w-3.5 h-3.5" />
                  Student: <strong className="text-gray-200">{submission.studentName}</strong> ({submission.studentEmail})
                </span>
                <span>•</span>
                <span>Submitted: {formatDate(submission.submittedAt)}</span>
              </div>
            </div>

            {/* Score Pill */}
            <div className="flex items-center gap-3 bg-gray-950 p-3 rounded-xl border border-gray-800">
              <div className="text-right">
                <div className="text-[10px] text-gray-400 uppercase font-semibold">Total Score</div>
                <div className="text-lg font-bold text-emerald-400 font-mono">
                  {currentTotal} / {submission.totalPossibleScore}
                </div>
              </div>
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center font-bold text-emerald-300 text-sm">
                {currentPercentage}%
              </div>
            </div>
          </div>

          {/* AI Overall Feedback Summary */}
          {submission.overallAiFeedback && (
            <div className="p-4 rounded-xl bg-indigo-950/30 border border-indigo-500/20 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-300">
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI Automated Assessment Summary (Gemini 3.6 Flash)</span>
              </div>
              <p className="text-xs text-gray-300 leading-relaxed">
                {submission.overallAiFeedback}
              </p>
            </div>
          )}

          {submission.status === "APPROVED" && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              <span>This submission has been officially approved and released to the student.</span>
            </div>
          )}
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2">
            <CheckCircle className="w-4 h-4 flex-shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {/* Answers List with AI Evaluation & Teacher Controls */}
        <div className="space-y-6 mb-8">
          <h2 className="text-base font-bold text-white">Question by Question Evaluation</h2>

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

                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="text-xs text-gray-400">Score:</span>
                  <input
                    type="number"
                    min={0}
                    max={ans.maxPoints}
                    value={adjustedScores[ans.questionIndex] ?? ans.awardedPoints}
                    onChange={(e) => handleScoreChange(ans.questionIndex, e.target.value)}
                    className="w-16 px-2.5 py-1 rounded-lg bg-gray-950 border border-gray-700 text-white font-mono text-center font-bold text-sm focus:outline-none focus:border-blue-500"
                  />
                  <span className="text-xs text-gray-500 font-mono">/ {ans.maxPoints}</span>
                </div>
              </div>

              {/* Student's Answer */}
              <div className="p-3.5 rounded-xl bg-gray-950/80 border border-gray-800/80 space-y-1">
                <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                  Student's Answer:
                </span>
                <p className="text-xs text-gray-100 font-medium whitespace-pre-wrap">
                  {ans.studentAnswer || "<No answer provided>"}
                </p>
              </div>

              {/* Model Answer & Rubric */}
              {ans.correctAnswer && (
                <div className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-500/20 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider">
                    Expected Model Answer / Rubric:
                  </span>
                  <p className="text-xs text-emerald-200">{ans.correctAnswer}</p>
                </div>
              )}

              {/* AI Feedback */}
              {ans.aiFeedback && (
                <div className="p-3.5 rounded-xl bg-indigo-950/20 border border-indigo-500/20 space-y-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-indigo-400">
                    <Sparkles className="w-3 h-3" />
                    <span>AI Feedback:</span>
                  </div>
                  <p className="text-xs text-gray-300">{ans.aiFeedback}</p>
                </div>
              )}

              {/* Teacher Remarks for Question */}
              <div>
                <label className="block text-[11px] text-gray-400 mb-1">
                  Teacher Specific Note for this Question (Optional):
                </label>
                <input
                  type="text"
                  placeholder="e.g. Excellent clarity and proper formula derivation."
                  value={teacherFeedbacks[ans.questionIndex] ?? ""}
                  onChange={(e) => handleFeedbackChange(ans.questionIndex, e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-gray-800/60 border border-gray-700 text-xs text-gray-200 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Final Approval Section */}
        <div className="rounded-2xl bg-gray-900 border border-gray-800 p-6 shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-gray-200 uppercase tracking-wider">
            Overall Teacher Remarks &amp; Publication
          </h3>

          <textarea
            rows={3}
            placeholder="Add concluding feedback or encouragement for the student before releasing their grade..."
            value={teacherRemarks}
            onChange={(e) => setTeacherRemarks(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-gray-800/80 border border-gray-700 text-gray-200 text-xs focus:outline-none focus:border-blue-500 resize-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div className="text-xs text-gray-400">
              Final Release Score: <strong className="text-white font-mono">{currentTotal} / {submission.totalPossibleScore} ({currentPercentage}%)</strong>
            </div>

            <button
              onClick={handleApprove}
              disabled={saving}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/25 transition-all disabled:opacity-50"
            >
              <CheckCircle className="w-4 h-4" />
              <span>{saving ? "Publishing..." : "Approve & Release Result to Student"}</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
