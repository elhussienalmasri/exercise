"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import {
  Sparkles,
  ArrowLeft,
  FileText,
  UploadCloud,
  CheckCircle,
  AlertCircle,
  Clock,
  BookOpen,
  Plus,
  Trash2,
  Send,
  HelpCircle,
} from "lucide-react";

export default function CreateExamPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState(null);

  // Form State
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [subject, setSubject] = useState("");
  const [difficulty, setDifficulty] = useState("MEDIUM");
  const [questionCount, setQuestionCount] = useState(5);
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(30);

  // Generation Mode: 'document' vs 'topic'
  const [inputMode, setInputMode] = useState("document");
  const [documentContent, setDocumentContent] = useState("");
  const [sourceDocName, setSourceDocName] = useState("");
  const [topicPrompt, setTopicPrompt] = useState("");
  const [workflows, setWorkflows] = useState([]);
  const [selectedWorkflowId, setSelectedWorkflowId] = useState("");

  // Questions Preview / Editor
  const [questions, setQuestions] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data.user) {
          setCurrentUser(data.user);
          if (data.user.assignedSubject) {
            setSubject(data.user.assignedSubject);
          } else {
            setSubject("Mathematics");
          }
        }
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    fetch("/api/decision-flows")
      .then((res) => (res.ok ? res.json() : { flows: [] }))
      .then((data) => setWorkflows(data.flows || []))
      .catch(() => setWorkflows([]));
  }, []);

  // Handle local text or file upload
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSourceDocName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      setDocumentContent(event.target?.result || "");
    };
    reader.readAsText(file);
  };

  const waitForWorkflow = async (flowId, executionId) => {
    for (let attempt = 0; attempt < 45; attempt += 1) {
      await new Promise((resolve) => setTimeout(resolve, 1200));
      const response = await fetch(`/api/decision-flows/${flowId}/executions`);
      if (!response.ok) throw new Error("Unable to read the selected workflow result.");
      const { executions } = await response.json();
      const execution = executions.find((item) => item._id === executionId);
      if (!execution || ["QUEUED", "RUNNING"].includes(execution.status)) continue;
      if (execution.status === "FAILED") throw new Error(execution.error || "The selected workflow failed.");
      return execution;
    }
    throw new Error("The workflow is taking too long. Check the Inngest dashboard and try again.");
  };

  const handleGenerateAI = async () => {
    if (!subject) {
      setError("Please specify the exam subject");
      return;
    }

    setIsGenerating(true);
    setError("");
    setSuccess("");

    try {
      let workflowStarted = false;
      if (selectedWorkflowId) {
        const selectedFlow = workflows.find((flow) => flow._id === selectedWorkflowId);
        const startNode = selectedFlow?.nodes?.find((node) => node.id === selectedFlow.startNodeId);
        if (startNode?.data?.kind !== "action") {
          const startOutcomes = new Set((selectedFlow?.edges || []).filter((edge) => edge.source === selectedFlow.startNodeId).map((edge) => edge.data?.outcome || edge.label));
          if (!startOutcomes.has("YES") || !startOutcomes.has("NO")) {
            throw new Error(`The workflow "${selectedFlow?.name}" is incomplete. Its first decision must have both a YES path and a NO path before it can control exam generation.`);
          }
        }
        const workflowInput = `Subject: ${subject}\nDifficulty: ${difficulty}\nQuestion count: ${questionCount}\nTeacher source: ${inputMode === "topic" ? topicPrompt : documentContent}`;
        const workflowRes = await fetch(`/api/decision-flows/${selectedWorkflowId}/run`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ input: workflowInput }),
        });
        const workflowData = await workflowRes.json();
        if (!workflowRes.ok) throw new Error(workflowData.error || "Selected workflow could not start");
        const completedWorkflow = await waitForWorkflow(selectedWorkflowId, workflowData.execution._id);
        const failedDecision = completedWorkflow.logs?.find((log) => log.decision === "NO");
        if (failedDecision) {
          const feedbackAction = completedWorkflow.logs?.find((log) => log.output)?.output;
          throw new Error(`Exam generation was not allowed. The workflow requirement "${failedDecision.nodeLabel}" returned NO. ${feedbackAction || "Please add clearer, more complete source material or revise the topic, then try again."}`);
        }
        workflowStarted = true;
      }
      const res = await fetch("/api/exams/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject,
          topic: inputMode === "topic" ? topicPrompt : "",
          documentContent: inputMode === "document" ? documentContent : "",
          difficulty,
          questionCount: Number(questionCount),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate questions");
      }

      setQuestions(data.questions || []);
      if (!title) {
        setTitle(`${subject} Assessment (${difficulty.charAt(0) + difficulty.slice(1).toLowerCase()})`);
      }
      setSuccess(`${workflowStarted ? "Selected Decision Flow approved the request. " : ""}Successfully generated ${data.questions.length} questions using Gemini 3.6 Flash!`);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleQuestionChange = (index, field, value) => {
    setQuestions((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const handleRemoveQuestion = (index) => {
    setQuestions((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSaveExam = async (publishNow = false) => {
    if (!title || !subject || questions.length === 0) {
      setError("Please ensure title, subject, and at least one question are present.");
      return;
    }

    setIsSaving(true);
    setError("");

    try {
      const res = await fetch("/api/exams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          subject,
          difficulty,
          questions,
          timeLimitMinutes: Number(timeLimitMinutes),
          isPublished: publishNow,
          sourceDocumentName: sourceDocName,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save exam");
      }

      router.push("/teacher/dashboard");
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0f19]">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Back Link */}
        <Link
          href="/teacher/dashboard"
          className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </Link>

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">AI Exam Builder</h1>
            <p className="text-xs text-gray-400">
              Generate tailored academic assessments via document ingestion or curriculum prompts.
            </p>
          </div>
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

        {/* Configuration Box */}
        <div className="rounded-2xl bg-gray-900 border border-gray-800 p-6 shadow-xl space-y-6 mb-8">
          <h2 className="text-sm font-bold text-gray-200 uppercase tracking-wider">
            1. Exam Configuration
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">Subject</label>
              <input
                type="text"
                required
                placeholder="e.g. Mathematics, Chemistry, Physics"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-800/80 border border-gray-700 text-gray-200 text-sm focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">Exam Title</label>
              <input
                type="text"
                placeholder="e.g. Organic Chemistry Midterm 2026"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-800/80 border border-gray-700 text-gray-200 text-sm focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">
                Difficulty Level
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-800/80 border border-gray-700 text-gray-200 text-sm focus:outline-none focus:border-blue-500 transition-colors"
              >
                <option value="EASY">Easy (Foundational concepts &amp; direct MCQs)</option>
                <option value="MEDIUM">Medium (Balanced analytical &amp; standard problems)</option>
                <option value="DIFFICULT">Difficult (Advanced problem solving &amp; deep theory)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">
                  Question Count
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={questionCount}
                  onChange={(e) => setQuestionCount(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-800/80 border border-gray-700 text-gray-200 text-sm focus:outline-none focus:border-blue-500 transition-colors font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">
                  Time Limit (Min)
                </label>
                <input
                  type="number"
                  min={5}
                  max={180}
                  value={timeLimitMinutes}
                  onChange={(e) => setTimeLimitMinutes(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-800/80 border border-gray-700 text-gray-200 text-sm focus:outline-none focus:border-blue-500 transition-colors font-mono"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1">
              Description / Student Instructions (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Answer all questions. Scientific calculator permitted."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-gray-800/80 border border-gray-700 text-gray-200 text-sm focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>
        </div>

        {/* AI Source Ingestion Box */}
        <div className="rounded-2xl bg-gray-900 border border-gray-800 p-6 shadow-xl space-y-5 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-sm font-bold text-gray-200 uppercase tracking-wider">
              2. AI Source Material
            </h2>

            {/* Mode Toggle Tabs */}
            <div className="flex rounded-xl bg-gray-800/80 p-1 border border-gray-700">
              <button
                type="button"
                onClick={() => setInputMode("document")}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                  inputMode === "document"
                    ? "bg-blue-600 text-white shadow"
                    : "text-gray-400 hover:text-gray-200"
                }`}
              >
                Upload Document / Notes
              </button>
              <button
                type="button"
                onClick={() => setInputMode("topic")}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                  inputMode === "topic"
                    ? "bg-blue-600 text-white shadow"
                    : "text-gray-400 hover:text-gray-200"
                }`}
              >
                Direct Topic &amp; Syllabus Prompt
              </button>
            </div>
          </div>

          {inputMode === "document" ? (
            <div className="space-y-4">
              <div className="border-2 border-dashed border-gray-700 hover:border-gray-600 rounded-xl p-6 text-center transition-colors">
                <UploadCloud className="w-8 h-8 text-gray-500 mx-auto mb-2" />
                <label className="cursor-pointer">
                  <span className="text-xs font-semibold text-blue-400 hover:underline">
                    Click to select a text document (.txt, .md)
                  </span>
                  <input
                    type="file"
                    accept=".txt,.md,.json"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
                {sourceDocName && (
                  <p className="text-xs text-emerald-400 font-mono mt-2">
                    Loaded: {sourceDocName}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">
                  Or Paste Document / Chapter Text Content:
                </label>
                <textarea
                  rows={6}
                  placeholder="Paste lecture notes, book excerpts, definitions, or syllabus topics here..."
                  value={documentContent}
                  onChange={(e) => setDocumentContent(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-800/80 border border-gray-700 text-gray-200 text-xs focus:outline-none focus:border-blue-500 transition-colors font-mono resize-y"
                />
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">
                Curriculum Topic / Specific Concepts to Test:
              </label>
              <textarea
                rows={4}
                placeholder="E.g. Derivatives of trigonometric functions, chain rule, implicit differentiation, and practical optimization problems in physics..."
                value={topicPrompt}
                onChange={(e) => setTopicPrompt(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-800/80 border border-gray-700 text-gray-200 text-sm focus:outline-none focus:border-blue-500 transition-colors resize-none"
              />
            </div>
          )}

          <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-4">
            <label className="mb-1 block text-xs font-semibold text-indigo-200">
              Optional Decision Flow Before Generation
            </label>
            <select
              value={selectedWorkflowId}
              onChange={(e) => setSelectedWorkflowId(e.target.value)}
              className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-xs text-gray-200 focus:border-indigo-500 focus:outline-none"
            >
              <option value="">No workflow — generate questions directly</option>
              {workflows.map((flow) => <option key={flow._id} value={flow._id}>{flow.name}</option>)}
            </select>
            <p className="mt-2 text-[11px] text-gray-400">
              The selected Inngest workflow receives this topic or document input before Gemini generates the exam questions.
            </p>
          </div>

          {/* AI Trigger Button */}
          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={handleGenerateAI}
              disabled={isGenerating}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-blue-500/25 transition-all disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isGenerating ? "Gemini 3.6 Flash Generating Questions..." : "Generate Questions with AI"}</span>
            </button>
          </div>
        </div>

        {/* Questions Preview & Editor Box */}
        {questions.length > 0 && (
          <div className="rounded-2xl bg-gray-900 border border-gray-800 p-6 shadow-xl space-y-6 mb-8">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-gray-200 uppercase tracking-wider">
                3. Review &amp; Edit Questions ({questions.length})
              </h2>
              <span className="text-xs font-mono text-indigo-300">
                Total Marks: {questions.reduce((sum, q) => sum + Number(q.maxPoints || 5), 0)}
              </span>
            </div>

            <div className="space-y-4">
              {questions.map((q, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-xl bg-gray-950/80 border border-gray-800 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded text-xs font-bold bg-blue-500/20 text-blue-300 font-mono">
                      Q{idx + 1} ({q.questionType})
                    </span>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5 text-xs text-gray-400">
                        <span>Max Points:</span>
                        <input
                          type="number"
                          min={1}
                          max={50}
                          value={q.maxPoints || 5}
                          onChange={(e) => handleQuestionChange(idx, "maxPoints", Number(e.target.value))}
                          className="w-14 px-2 py-0.5 rounded bg-gray-800 border border-gray-700 text-center text-white font-mono"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveQuestion(idx)}
                        className="p-1 text-gray-500 hover:text-red-400 rounded transition-colors"
                        title="Remove question"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">Question Description</label>
                    <textarea
                      rows={2}
                      value={q.questionText}
                      onChange={(e) => handleQuestionChange(idx, "questionText", e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-gray-800/80 border border-gray-700 text-gray-100 text-xs focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  {q.questionType === "MCQ" && q.options && q.options.length > 0 && (
                    <div>
                      <label className="block text-[11px] text-gray-400 mb-1">Options</label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt, oIdx) => (
                          <input
                            key={oIdx}
                            type="text"
                            value={opt}
                            onChange={(e) => {
                              const newOpts = [...q.options];
                              newOpts[oIdx] = e.target.value;
                              handleQuestionChange(idx, "options", newOpts);
                            }}
                            className="px-3 py-1.5 rounded bg-gray-800/60 border border-gray-700 text-xs text-gray-200"
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block text-[11px] text-emerald-400 mb-1 font-semibold">
                        Correct Answer / Model Response
                      </label>
                      <input
                        type="text"
                        value={q.correctAnswer}
                        onChange={(e) => handleQuestionChange(idx, "correctAnswer", e.target.value)}
                        className="w-full px-3 py-1.5 rounded bg-gray-800/80 border border-emerald-500/30 text-xs text-emerald-200 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-gray-400 mb-1">
                        Grading Rubric / Explanation
                      </label>
                      <input
                        type="text"
                        value={q.explanationRubric || ""}
                        onChange={(e) => handleQuestionChange(idx, "explanationRubric", e.target.value)}
                        className="w-full px-3 py-1.5 rounded bg-gray-800/80 border border-gray-700 text-xs text-gray-300 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Save Actions */}
            <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-gray-800">
              <button
                type="button"
                onClick={() => handleSaveExam(false)}
                disabled={isSaving}
                className="px-5 py-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-200 font-semibold text-xs border border-gray-700 transition-colors disabled:opacity-50"
              >
                Save as Draft
              </button>
              <button
                type="button"
                onClick={() => handleSaveExam(true)}
                disabled={isSaving}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/20 transition-all disabled:opacity-50"
              >
                <CheckCircle className="w-4 h-4" />
                <span>{isSaving ? "Saving..." : "Publish Exam to Students"}</span>
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
