"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import RequestTeacherModal from "@/components/RequestTeacherModal";
import {
  GraduationCap,
  Sparkles,
  Shield,
  BookOpen,
  CheckCircle,
  ArrowRight,
  Cpu,
  FileText,
  Lock,
  UserCheck,
  Zap,
} from "lucide-react";

export default function HomePage() {
  const [currentUser, setCurrentUser] = useState(null);
  const [isTeacherModalOpen, setIsTeacherModalOpen] = useState(false);
  const [seedLoading, setSeedLoading] = useState(false);
  const [seedMessage, setSeedMessage] = useState("");

  const fetchUser = async () => {
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        setCurrentUser(data.user);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const handleSeedDatabase = async () => {
    setSeedLoading(true);
    setSeedMessage("");
    try {
      const res = await fetch("/api/seed", { method: "POST" });
      const data = await res.json();
      setSeedMessage(data.message || "Database seeded!");
      fetchUser();
    } catch (err) {
      setSeedMessage("Seed failed. Please check Mongoose connection.");
    } finally {
      setSeedLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0b0f19]">
      <Navbar onOpenTeacherModal={() => setIsTeacherModalOpen(true)} />

      <RequestTeacherModal
        isOpen={isTeacherModalOpen}
        onClose={() => setIsTeacherModalOpen(false)}
        onSuccess={fetchUser}
      />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Top Hero Section */}
        <div className="text-center max-w-3xl mx-auto space-y-6 pt-6 pb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Powered by Inngest v4 &amp; Gemini 3.6 Flash</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-tight">
            Intelligent Exam Generation &amp;{" "}
            <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
              Automated AI Grading
            </span>
          </h1>

          <p className="text-gray-400 text-base sm:text-lg leading-relaxed">
            Upload course documents or specify topics to generate structured exams. 
            When students complete assessments, multi-step Inngest workflows orchestrate AI evaluation, 
            locking results securely until the teacher reviews and publishes.
          </p>

          {/* Quick Role Navigation Actions */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
            {currentUser ? (
              <>
                {currentUser.role === "student" && (
                  <Link
                    href="/student/dashboard"
                    className="flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm shadow-lg shadow-blue-600/25 transition-all"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Go to Student Portal</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
                {currentUser.role === "teacher" && (
                  <Link
                    href="/teacher/dashboard"
                    className="flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/25 transition-all"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Go to Teacher Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
                {currentUser.role === "admin" && (
                  <Link
                    href="/admin/dashboard"
                    className="flex items-center gap-2 px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-sm shadow-lg shadow-purple-600/25 transition-all"
                  >
                    <Shield className="w-4 h-4" />
                    <span>Go to Admin Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
              </>
            ) : (
              <>
                <Link
                  href="/register"
                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm shadow-lg shadow-blue-600/25 transition-all"
                >
                  <span>Get Started (Sign Up)</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/login"
                  className="px-6 py-3 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-200 font-semibold text-sm border border-gray-700 transition-all"
                >
                  Log In
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Quick 1-Click Database Demo Seeder Banner */}
        <div className="rounded-2xl bg-gradient-to-r from-blue-950/40 via-indigo-950/30 to-purple-950/40 border border-blue-500/20 p-6 mb-12 shadow-xl">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-sm font-bold text-blue-300 mb-1">
                <Zap className="w-4 h-4 text-amber-400" />
                Instant Demo Data Seeder
              </div>
              <p className="text-xs text-gray-400 max-w-xl">
                Click below to auto-create demo accounts (Admin, Math Teacher, Chemistry Teacher, Student) 
                and pre-loaded sample exams for instant end-to-end testing.
              </p>
            </div>
            <button
              onClick={handleSeedDatabase}
              disabled={seedLoading}
              className="flex-shrink-0 px-4 py-2.5 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/30 text-blue-300 text-xs font-semibold transition-all disabled:opacity-50"
            >
              {seedLoading ? "Seeding..." : "⚡ Seed Demo Accounts & Exams"}
            </button>
          </div>

          {seedMessage && (
            <div className="mt-3 text-xs text-emerald-400 bg-emerald-500/10 p-2.5 rounded-lg border border-emerald-500/20">
              {seedMessage}
            </div>
          )}

          {/* Demo Credentials Reference Box */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4 pt-4 border-t border-gray-800/80 text-[11px]">
            <div className="p-2 rounded bg-gray-900/60 border border-gray-800">
              <span className="text-purple-400 font-bold block">Admin</span>
              <span className="text-gray-300">admin@example.com</span>
              <span className="text-gray-500 block">Pass: adminpassword</span>
            </div>
            <div className="p-2 rounded bg-gray-900/60 border border-gray-800">
              <span className="text-indigo-400 font-bold block">Teacher (Math)</span>
              <span className="text-gray-300">math.teacher@example.com</span>
              <span className="text-gray-500 block">Pass: teacherpassword</span>
            </div>
            <div className="p-2 rounded bg-gray-900/60 border border-gray-800">
              <span className="text-indigo-400 font-bold block">Teacher (Chem)</span>
              <span className="text-gray-300">chem.teacher@example.com</span>
              <span className="text-gray-500 block">Pass: teacherpassword</span>
            </div>
            <div className="p-2 rounded bg-gray-900/60 border border-gray-800">
              <span className="text-blue-400 font-bold block">Student</span>
              <span className="text-gray-300">student@example.com</span>
              <span className="text-gray-500 block">Pass: studentpassword</span>
            </div>
          </div>
        </div>

        {/* Feature Cards Matrix */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {/* Card 1 */}
          <div className="rounded-2xl bg-gray-900/70 border border-gray-800 p-6 hover:border-gray-700 transition-all">
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mb-4">
              <UserCheck className="w-6 h-6 text-purple-400" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Role Requests &amp; Admin Hub</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Users enroll in the system as students and submit requests to teach specific subjects (e.g. Mathematics, Chemistry). 
              Admins review and approve them live with one click.
            </p>
          </div>

          {/* Card 2 */}
          <div className="rounded-2xl bg-gray-900/70 border border-gray-800 p-6 hover:border-gray-700 transition-all">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-4">
              <Sparkles className="w-6 h-6 text-indigo-400" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Doc &amp; Prompt AI Generation</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Teachers can upload study documents/notes or enter curriculum topics. 
              Gemini 3.6 Flash crafts tailored MCQ and short-answer questions with difficulty levels (Easy, Medium, Difficult).
            </p>
          </div>

          {/* Card 3 */}
          <div className="rounded-2xl bg-gray-900/70 border border-gray-800 p-6 hover:border-gray-700 transition-all">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-4">
              <Lock className="w-6 h-6 text-blue-400" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Inngest AI Grading &amp; Approval</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              When a student submits, Inngest triggers background AI grading. 
              Results are locked in "Pending Approval" until the teacher verifies the score and publishes feedback.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
