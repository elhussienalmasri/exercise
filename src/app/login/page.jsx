"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GraduationCap, Lock, Mail, ArrowRight, AlertCircle } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Login failed");
      }

      if (data.user.role === "admin") {
        router.push("/admin/dashboard");
      } else if (data.user.role === "teacher") {
        router.push("/teacher/dashboard");
      } else {
        router.push("/student/dashboard");
      }
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#0b0f19]">
      <div className="w-full max-w-md space-y-6">
        {/* Brand */}
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-white">AI ExamHub</span>
          </Link>
          <h2 className="text-2xl font-bold text-white">Welcome Back</h2>
          <p className="text-xs text-gray-400">Sign in to your student, teacher, or admin account</p>
        </div>

        {/* Form Container */}
        <div className="rounded-2xl bg-gray-900 border border-gray-800 p-6 sm:p-8 shadow-xl">
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-500 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-gray-800/80 border border-gray-700 text-gray-200 text-sm focus:outline-none focus:border-blue-500 transition-colors placeholder-gray-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-500 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-gray-800/80 border border-gray-700 text-gray-200 text-sm focus:outline-none focus:border-blue-500 transition-colors placeholder-gray-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm shadow-lg shadow-blue-600/25 transition-all disabled:opacity-50"
            >
              {loading ? (
                "Signing In..."
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Fill Buttons */}
          <div className="mt-6 pt-5 border-t border-gray-800">
            <span className="block text-[11px] text-gray-400 font-medium mb-2 text-center">
              Quick Fill Demo Accounts:
            </span>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => handleQuickDemo("student@example.com", "studentpassword")}
                className="p-2 rounded-lg bg-gray-800/80 hover:bg-gray-800 border border-gray-700 text-blue-400 text-left transition-colors"
              >
                <div className="font-semibold">Student</div>
                <div className="text-[10px] text-gray-500">student@example.com</div>
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemo("math.teacher@example.com", "teacherpassword")}
                className="p-2 rounded-lg bg-gray-800/80 hover:bg-gray-800 border border-gray-700 text-indigo-400 text-left transition-colors"
              >
                <div className="font-semibold">Teacher (Math)</div>
                <div className="text-[10px] text-gray-500">math.teacher@example.com</div>
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemo("chem.teacher@example.com", "teacherpassword")}
                className="p-2 rounded-lg bg-gray-800/80 hover:bg-gray-800 border border-gray-700 text-indigo-400 text-left transition-colors"
              >
                <div className="font-semibold">Teacher (Chem)</div>
                <div className="text-[10px] text-gray-500">chem.teacher@example.com</div>
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemo("admin@example.com", "adminpassword")}
                className="p-2 rounded-lg bg-gray-800/80 hover:bg-gray-800 border border-gray-700 text-purple-400 text-left transition-colors"
              >
                <div className="font-semibold">Admin</div>
                <div className="text-[10px] text-gray-500">admin@example.com</div>
              </button>
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-gray-500">
          Don't have an account?{" "}
          <Link href="/register" className="text-blue-400 hover:underline font-semibold">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
