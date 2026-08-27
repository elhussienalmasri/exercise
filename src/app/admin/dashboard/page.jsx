"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import {
  Shield,
  CheckCircle,
  XCircle,
  Clock,
  UserCheck,
  BookOpen,
  AlertCircle,
  Sparkles,
  Users,
} from "lucide-react";
import { formatDate } from "@/lib/utils";

export default function AdminDashboardPage() {
  const [requests, setRequests] = useState([]);
  const [exams, setExams] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/teacher-requests");
      if (res.ok) {
        const data = await res.json();
        setRequests(data.requests || []);
      } else if (res.status === 403) {
        setError("Access forbidden. You must be an Administrator.");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchOversight = async () => {
    try {
      const [examsRes, submissionsRes] = await Promise.all([fetch("/api/exams"), fetch("/api/submissions")]);
      if (examsRes.ok) setExams((await examsRes.json()).exams || []);
      if (submissionsRes.ok) setSubmissions((await submissionsRes.json()).submissions || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    fetchRequests();
    fetchOversight();
  }, []);

  const handleAction = async (requestId, action) => {
    setActionLoading((prev) => ({ ...prev, [requestId]: true }));
    setMessage("");
    setError("");

    try {
      const res = await fetch(`/api/teacher-requests/${requestId}/approve`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update request");

      setMessage(data.message);
      fetchRequests();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading((prev) => ({ ...prev, [requestId]: false }));
    }
  };

  const pendingRequests = requests.filter((r) => r.status === "PENDING");
  const processedRequests = requests.filter((r) => r.status !== "PENDING");

  return (
    <div className="min-h-screen bg-[#0b0f19]">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/30 flex items-center justify-center">
                <Shield className="w-4 h-4 text-purple-400" />
              </div>
              <h1 className="text-2xl font-bold text-white">Admin Management Center</h1>
            </div>
            <p className="text-xs text-gray-400">
              Review and approve teacher role requests to grant exam creation permissions.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => { fetchRequests(); fetchOversight(); }}
              className="px-3.5 py-2 rounded-xl bg-gray-900 border border-gray-800 text-xs font-semibold text-gray-300 hover:text-white hover:bg-gray-800 transition-colors"
            >
              Refresh Requests
            </button>
          </div>
        </div>

        {message && (
          <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2">
            <CheckCircle className="w-4 h-4 flex-shrink-0" />
            <span>{message}</span>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <section className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-8">
          {[
            ["Teachers", new Set([...exams.map((exam) => String(exam.teacher || exam.teacherName)), ...requests.filter((request) => request.status === "APPROVED").map((request) => String(request.user))]).size],
            ["Students", new Set(submissions.map((submission) => String(submission.student || submission.studentEmail))).size],
            ["Exams", exams.length],
            ["Submissions", submissions.length],
            ["Pending Reviews", submissions.filter((submission) => submission.status !== "APPROVED").length],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl border border-gray-800 bg-gray-900 p-4 shadow-lg">
              <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">{label}</p>
              <p className="mt-1 text-2xl font-bold text-white">{value}</p>
            </div>
          ))}
        </section>

        <section className="mb-10 rounded-2xl border border-gray-800 bg-gray-900 p-5">
          <div className="mb-4 flex items-center justify-between"><div><h2 className="text-lg font-bold text-white">Exam Oversight</h2><p className="text-xs text-gray-400">All teacher exams and student result activity.</p></div><span className="text-xs text-indigo-300">{exams.length} exams · {submissions.length} submissions</span></div>
          <div className="overflow-x-auto"><table className="w-full min-w-[700px] text-left text-xs"><thead className="border-b border-gray-800 text-gray-500"><tr><th className="pb-3">Exam</th><th className="pb-3">Teacher</th><th className="pb-3">Subject</th><th className="pb-3">Status</th><th className="pb-3">Submissions</th><th className="pb-3">Avg. final grade</th></tr></thead><tbody>{exams.map((exam) => { const rows = submissions.filter((sub) => String(sub.exam) === String(exam._id)); const approved = rows.filter((sub) => sub.status === "APPROVED"); const average = approved.length ? Math.round(approved.reduce((sum, sub) => sum + Number(sub.percentageScore || 0), 0) / approved.length) : "—"; return <tr key={exam._id} className="border-b border-gray-800/70 text-gray-300"><td className="py-3 font-semibold text-white">{exam.title}</td><td className="py-3">{exam.teacherName || "—"}</td><td className="py-3">{exam.subject}</td><td className="py-3">{exam.isPublished ? "Published" : "Draft"}</td><td className="py-3">{rows.length}</td><td className="py-3">{average === "—" ? "—" : `${average}%`}</td></tr>; })}</tbody></table>{exams.length === 0 && <p className="py-6 text-center text-xs text-gray-500">No exams have been created yet.</p>}</div>
        </section>

        {/* Pending Requests Section */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white">Pending Teacher Applications</h2>
              <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                {pendingRequests.length} Pending
              </span>
            </div>
          </div>

          {loading ? (
            <div className="p-8 text-center text-gray-400 text-sm">Loading applications...</div>
          ) : pendingRequests.length === 0 ? (
            <div className="p-8 rounded-2xl bg-gray-900/50 border border-gray-800 text-center">
              <UserCheck className="w-10 h-10 text-gray-600 mx-auto mb-2" />
              <p className="text-sm font-semibold text-gray-300">No pending teacher requests</p>
              <p className="text-xs text-gray-500 mt-1">
                When students submit a request to become a teacher, they will appear here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {pendingRequests.map((req) => (
                <div
                  key={req._id}
                  className="rounded-2xl bg-gray-900 border border-amber-500/20 p-5 sm:p-6 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-5"
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-base font-bold text-white">{req.userName}</span>
                      <span className="text-xs text-gray-400 font-mono">({req.userEmail})</span>
                      <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center gap-1">
                        <BookOpen className="w-3 h-3" />
                        Target Subject: {req.requestedSubject}
                      </span>
                    </div>

                    <div className="p-3 rounded-xl bg-gray-950/80 border border-gray-800/80 text-xs text-gray-300">
                      <div className="text-[10px] text-gray-500 uppercase font-semibold tracking-wider mb-1">
                        Qualifications &amp; Background:
                      </div>
                      <p className="whitespace-pre-line leading-relaxed">{req.qualifications}</p>
                    </div>

                    <div className="flex items-center gap-2 text-[11px] text-gray-500">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Applied on {formatDate(req.createdAt)}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex sm:flex-col items-center sm:items-end gap-2.5 flex-shrink-0">
                    <button
                      onClick={() => handleAction(req._id, "APPROVE")}
                      disabled={actionLoading[req._id]}
                      className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/20 transition-all disabled:opacity-50"
                    >
                      <CheckCircle className="w-4 h-4" />
                      <span>{actionLoading[req._id] ? "Processing..." : "Approve as Teacher"}</span>
                    </button>
                    <button
                      onClick={() => handleAction(req._id, "REJECT")}
                      disabled={actionLoading[req._id]}
                      className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-600/10 hover:bg-red-600/20 border border-red-500/30 text-red-400 text-xs font-semibold transition-all disabled:opacity-50"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>Reject</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Processed History Section */}
        {processedRequests.length > 0 && (
          <div>
            <h2 className="text-lg font-bold text-white mb-4">Past Reviewed Applications</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {processedRequests.map((req) => (
                <div
                  key={req._id}
                  className="p-4 rounded-xl bg-gray-900/60 border border-gray-800 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-gray-200">{req.userName}</span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        req.status === "APPROVED"
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                          : "bg-red-500/20 text-red-300 border border-red-500/30"
                      }`}
                    >
                      {req.status}
                    </span>
                  </div>
                  <div className="text-gray-400">
                    Subject: <span className="text-gray-200 font-semibold">{req.requestedSubject}</span>
                  </div>
                  <div className="text-[11px] text-gray-500">
                    Reviewed: {formatDate(req.reviewedAt || req.updatedAt)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
