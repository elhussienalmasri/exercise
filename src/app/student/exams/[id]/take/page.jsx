"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import {
  Clock,
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  Sparkles,
  Send,
  HelpCircle,
  ShieldAlert,
} from "lucide-react";

export default function TakeExamPage({ params }) {
  const { id } = params;
  const router = useRouter();

  const [exam, setExam] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [timeLeft, setTimeLeft] = useState(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  useEffect(() => {
    fetch(`/api/exams/${id}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.exam) {
          setExam(data.exam);
          setTimeLeft((data.exam.timeLimitMinutes || 30) * 60);

          // Initialize answer map
          const initial = {};
          data.exam.questions?.forEach((q, idx) => {
            initial[idx] = "";
          });
          setAnswers(initial);
        } else {
          setError(data.error || "Exam not found");
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  // Timer countdown
  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  const handleAnswerChange = (questionIndex, value) => {
    setAnswers((prev) => ({
      ...prev,
      [questionIndex]: value,
    }));
  };

  const handleSubmitExam = async () => {
    setSubmitting(true);
    setError("");

    try {
      const formattedAnswers = Object.entries(answers).map(([idx, ans]) => ({
        questionIndex: Number(idx),
        studentAnswer: ans,
      }));

      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          examId: id,
          answers: formattedAnswers,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Submission failed");

      router.push(`/student/submissions/${data.submissionId}/result`);
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
      setShowConfirmModal(false);
    }
  };

  const formatTimer = (seconds) => {
    if (seconds === null) return "--:--";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b0f19]">
        <Navbar />
        <div className="max-w-3xl mx-auto p-12 text-center text-gray-400">
          Loading examination paper...
        </div>
      </div>
    );
  }

  if (!exam) {
    return (
      <div className="min-h-screen bg-[#0b0f19]">
        <Navbar />
        <div className="max-w-3xl mx-auto p-12 text-center text-red-400">
          {error || "Exam not found or inactive."}
        </div>
      </div>
    );
  }

  const answeredCount = Object.values(answers).filter((a) => a.trim() !== "").length;
  const totalCount = exam.questions?.length || 0;

  return (
    <div className="min-h-screen bg-[#0b0f19]">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Sticky Exam Header with Timer */}
        <div className="sticky top-20 z-30 mb-8 p-4 sm:p-5 rounded-2xl bg-gray-900/90 backdrop-blur-md border border-gray-800 shadow-2xl flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-white line-clamp-1">{exam.title}</h1>
              <span className="hidden sm:inline px-2 py-0.5 rounded text-[10px] font-bold bg-blue-500/20 text-blue-300 font-mono">
                {exam.subject}
              </span>
            </div>
            <div className="text-xs text-gray-400 mt-0.5">
              Progress: <strong className="text-white">{answeredCount}</strong> of {totalCount} answered
            </div>
          </div>

          <div className="flex items-center gap-4 flex-shrink-0">
            {/* Timer */}
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gray-950 border border-gray-800">
              <Clock className="w-4 h-4 text-amber-400 animate-pulse" />
              <span className="font-mono text-sm font-bold text-amber-300">
                {formatTimer(timeLeft)}
              </span>
            </div>

            <button
              onClick={() => setShowConfirmModal(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-blue-500/20 transition-all"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Finish &amp; Submit</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Questions List */}
        <div className="space-y-6 mb-12">
          {exam.questions?.map((q, idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-gray-900 border border-gray-800 p-6 shadow-xl space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded text-xs font-bold bg-blue-500/20 text-blue-300 font-mono">
                      Question {idx + 1}
                    </span>
                    <span className="text-[11px] text-gray-400 uppercase font-semibold">
                      ({q.questionType === "MCQ" ? "Multiple Choice" : "Short Answer"})
                    </span>
                  </div>
                  <p className="text-base font-semibold text-white pt-1">{q.questionText}</p>
                </div>

                <span className="px-2 py-0.5 rounded bg-gray-800 text-gray-300 text-xs font-mono border border-gray-700 flex-shrink-0">
                  {q.maxPoints} Points
                </span>
              </div>

              {/* Multiple Choice Answers */}
              {q.questionType === "MCQ" && q.options && (
                <div className="space-y-2 pt-2">
                  {q.options.map((opt, oIdx) => {
                    const isSelected = answers[idx] === opt;
                    return (
                      <label
                        key={oIdx}
                        onClick={() => handleAnswerChange(idx, opt)}
                        className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                          isSelected
                            ? "bg-blue-600/20 border-blue-500/60 text-white shadow-md shadow-blue-500/10"
                            : "bg-gray-950/60 border-gray-800 text-gray-300 hover:bg-gray-800/50"
                        }`}
                      >
                        <input
                          type="radio"
                          name={`q-${idx}`}
                          checked={isSelected}
                          onChange={() => handleAnswerChange(idx, opt)}
                          className="w-4 h-4 text-blue-600 focus:ring-blue-500 bg-gray-900 border-gray-700"
                        />
                        <span className="text-xs sm:text-sm font-medium">{opt}</span>
                      </label>
                    );
                  })}
                </div>
              )}

              {/* Short Answer Input */}
              {q.questionType === "SHORT_ANSWER" && (
                <div className="pt-2">
                  <textarea
                    rows={4}
                    placeholder="Type your detailed answer, explanation, or derivations here..."
                    value={answers[idx] || ""}
                    onChange={(e) => handleAnswerChange(idx, e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-gray-950/80 border border-gray-800 text-gray-100 text-xs sm:text-sm focus:outline-none focus:border-blue-500 transition-colors resize-none placeholder-gray-500 leading-relaxed"
                  />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Bottom Submission Action */}
        <div className="flex justify-end mb-16">
          <button
            onClick={() => setShowConfirmModal(true)}
            className="flex items-center gap-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm shadow-xl shadow-blue-500/25 transition-all"
          >
            <Send className="w-4 h-4" />
            <span>Complete &amp; Submit Exam</span>
          </button>
        </div>
      </main>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-2xl bg-gray-900 border border-gray-800 p-6 shadow-2xl space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Ready to Submit?</h3>
                <p className="text-xs text-gray-400">
                  You have completed {answeredCount} of {totalCount} questions.
                </p>
              </div>
            </div>

            <p className="text-xs text-gray-300 leading-relaxed">
              Once submitted, Inngest will automatically initiate multi-step AI grading with Gemini 3.6 Flash. 
              Your grade will remain pending until reviewed and approved by your teacher.
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                disabled={submitting}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
              >
                Back to Questions
              </button>
              <button
                type="button"
                onClick={handleSubmitExam}
                disabled={submitting}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/20 transition-all disabled:opacity-50"
              >
                {submitting ? "Submitting & Triggering AI..." : "Confirm & Submit"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
