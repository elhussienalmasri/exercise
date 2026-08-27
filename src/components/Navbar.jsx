"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import {
  GraduationCap,
  Sparkles,
  BookOpen,
  CheckCircle,
  Shield,
  PlusCircle,
  LogOut,
  User,
  Zap,
} from "lucide-react";

export default function Navbar({ onOpenTeacherModal }) {
  const router = useRouter();
  const pathname = usePathname();
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = async () => {
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        setCurrentUser(data.user);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, [pathname]);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setCurrentUser(null);
      router.push("/login");
      router.refresh();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-800 bg-gray-950/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo & Brand */}
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="text-lg font-bold bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
                AI ExamHub
              </span>
              <span className="block text-[10px] text-gray-400 tracking-wider font-mono">
                INNGEST + AI
              </span>
            </div>
          </Link>

          {/* Role-Specific Main Navigation */}
          {currentUser && (
            <nav className="hidden md:flex items-center gap-1">
              {currentUser.role === "student" && (
                <>
                  <Link
                    href="/student/dashboard"
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                      pathname === "/student/dashboard"
                        ? "bg-blue-600/20 text-blue-400 border border-blue-500/30"
                        : "text-gray-300 hover:text-white hover:bg-gray-800/50"
                    }`}
                  >
                    Available Exams
                  </Link>
                </>
              )}

              {currentUser.role === "teacher" && (
                <>
                  <Link
                    href="/teacher/dashboard"
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                      pathname === "/teacher/dashboard"
                        ? "bg-indigo-600/20 text-indigo-400 border border-indigo-500/30"
                        : "text-gray-300 hover:text-white hover:bg-gray-800/50"
                    }`}
                  >
                    Teacher Portal
                  </Link>
                  <Link
                    href="/teacher/exams/create"
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                      pathname === "/teacher/exams/create"
                        ? "bg-blue-600/20 text-blue-400 border border-blue-500/30"
                        : "text-gray-300 hover:text-white hover:bg-gray-800/50"
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                    Create Exam (AI)
                  </Link>
                </>
              )}

              {currentUser.role === "admin" && (
                <Link
                  href="/admin/dashboard"
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    pathname === "/admin/dashboard"
                      ? "bg-purple-600/20 text-purple-400 border border-purple-500/30"
                      : "text-gray-300 hover:text-white hover:bg-gray-800/50"
                  }`}
                >
                  <Shield className="w-3.5 h-3.5 text-purple-400" />
                  Admin Dashboard
                </Link>
              )}
            </nav>
          )}
        </div>

        {/* User Status / Action Buttons */}
        <div className="flex items-center gap-3">
          {currentUser ? (
            <>
              {/* If student, show "Request to become Teacher" button */}
              {currentUser.role === "student" && onOpenTeacherModal && (
                <button
                  onClick={onOpenTeacherModal}
                  className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/30 text-amber-300 hover:bg-amber-500/30 transition-all"
                >
                  <Zap className="w-3.5 h-3.5 text-amber-400" />
                  Request Teacher Role
                </button>
              )}

              {/* User Role Badge */}
              <div className="flex items-center gap-2 pl-2 border-l border-gray-800">
                <div className="text-right hidden sm:block">
                  <div className="text-xs font-medium text-gray-200">{currentUser.name}</div>
                  <div className="text-[10px] text-gray-400 capitalize">
                    {currentUser.role} {currentUser.assignedSubject ? `(${currentUser.assignedSubject})` : ""}
                  </div>
                </div>

                <div
                  className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                    currentUser.role === "admin"
                      ? "bg-purple-500/10 text-purple-400 border-purple-500/30"
                      : currentUser.role === "teacher"
                      ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/30"
                      : "bg-blue-500/10 text-blue-400 border-blue-500/30"
                  }`}
                >
                  {currentUser.role.toUpperCase()}
                </div>

                <button
                  onClick={handleLogout}
                  title="Log out"
                  className="p-1.5 text-gray-400 hover:text-red-400 rounded-lg hover:bg-gray-800 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="px-3.5 py-1.5 rounded-lg text-xs font-medium text-gray-300 hover:text-white hover:bg-gray-800 transition-colors"
              >
                Log In
              </Link>
              <Link
                href="/register"
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white shadow-md shadow-blue-600/20 transition-all"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
