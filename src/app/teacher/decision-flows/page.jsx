"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ReactFlow, addEdge, Background, Controls, MiniMap, useEdgesState, useNodesState } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import DecisionNode from "@/components/flow/DecisionNode";

const initialNodes = [
  { id: "source-ready", type: "decision", position: { x: 280, y: 60 }, data: { label: "Is the source material sufficient?", prompt: "Return YES only if the source names a clear subject or topic and contains at least two learning concepts. Return NO if it is vague, too short, or missing learning content. Return exactly YES or NO." } },
  { id: "topic-aligned", type: "decision", position: { x: 560, y: 280 }, data: { label: "Is the content aligned to the selected subject?", prompt: "Return YES only if the teacher source is relevant to the stated subject. Return NO if the content is unrelated or ambiguous. Return exactly YES or NO." } },
  { id: "missing-prerequisites", type: "decision", position: { x: 0, y: 280 }, data: { kind: "action", label: "Explain missing prerequisites", prompt: "Explain briefly what the teacher must add before an exam can be generated. Be specific about the missing subject, learning concepts, or source detail." } },
  { id: "generate-draft", type: "decision", position: { x: 560, y: 500 }, data: { kind: "action", label: "Generate exam draft", prompt: "Follow the teacher's workflow input exactly. Generate the requested number of medium-difficulty multiple-choice questions for the stated subject and topic. For every question, include four answer options, the correct answer, and a concise explanation. Do not add a different question count, subject, topic, or difficulty." } },
];
const initialEdges = [
  { id: "source-yes", source: "source-ready", sourceHandle: "yes", target: "topic-aligned", label: "YES", data: { outcome: "YES" }, animated: true, style: { stroke: "#34d399" } },
  { id: "source-no", source: "source-ready", sourceHandle: "no", target: "missing-prerequisites", label: "NO", data: { outcome: "NO" }, animated: true, style: { stroke: "#fb7185" } },
  { id: "topic-yes", source: "topic-aligned", sourceHandle: "yes", target: "generate-draft", label: "YES", data: { outcome: "YES" }, animated: true, style: { stroke: "#34d399" } },
  { id: "topic-no", source: "topic-aligned", sourceHandle: "no", target: "missing-prerequisites", label: "NO", data: { outcome: "NO" }, animated: true, style: { stroke: "#fb7185" } },
];
const nodeTypes = { decision: DecisionNode };

export default function DecisionFlowsPage() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [flows, setFlows] = useState([]);
  const [flowId, setFlowId] = useState("");
  const [name, setName] = useState("Exam quality decision flow");
  const [description, setDescription] = useState("Checks whether generated exam content should proceed or be revised.");
  const [selectedNodeId, setSelectedNodeId] = useState("source-ready");
  const [input, setInput] = useState("Subject: Mathematics\nTopic: Linear Equations\nLearning concepts: variables, one-step equations, two-step equations, and word problems.");
  const [executions, setExecutions] = useState([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [canvasKey, setCanvasKey] = useState(0);

  const selectedNode = useMemo(() => nodes.find((node) => node.id === selectedNodeId), [nodes, selectedNodeId]);
  const loadFlows = useCallback(async () => {
    const response = await fetch("/api/decision-flows");
    if (response.ok) setFlows((await response.json()).flows || []);
  }, []);
  const loadExecutions = useCallback(async (id = flowId) => {
    if (!id) return;
    const response = await fetch(`/api/decision-flows/${id}/executions`);
    if (response.ok) setExecutions((await response.json()).executions || []);
  }, [flowId]);
  useEffect(() => { loadFlows(); }, [loadFlows]);
  useEffect(() => {
    if (!flowId) return undefined;
    loadExecutions(flowId);
    const timer = setInterval(() => loadExecutions(flowId), 2500);
    return () => clearInterval(timer);
  }, [flowId, loadExecutions]);

  const onConnect = useCallback((connection) => {
    const source = nodes.find((node) => node.id === connection.source);
    if (source?.data?.kind === "action") {
      return setEdges((current) => addEdge({ ...connection, label: "NEXT", data: { outcome: "NEXT" }, animated: true, style: { stroke: "#fbbf24" } }, current));
    }
    const outcome = connection.sourceHandle === "no" ? "NO" : "YES";
    const duplicate = edges.some((edge) => edge.source === connection.source && edge.data?.outcome === outcome);
    if (duplicate) return setMessage(`This node already has a ${outcome} path.`);
    setEdges((current) => addEdge({ ...connection, label: outcome, data: { outcome }, animated: true, style: { stroke: outcome === "YES" ? "#34d399" : "#fb7185" } }, current));
  }, [edges, nodes, setEdges]);
  const addNode = () => {
    const id = `decision-${Date.now()}`;
    setNodes((current) => [...current, { id, type: "decision", position: { x: 260, y: 380 + (current.length - 1) * 190 }, data: { label: "New AI decision", prompt: "Decide whether this condition is true for the workflow input." } }]);
    setSelectedNodeId(id);
    setCanvasKey((current) => current + 1);
    setMessage("New decision node added below the first node. Click it to edit its AI prompt.");
  };
  const addActionNode = () => {
    const id = `action-${Date.now()}`;
    setNodes((current) => [...current, { id, type: "decision", position: { x: 600, y: 380 + (current.length - 1) * 190 }, data: { kind: "action", label: "New AI action", prompt: "Follow this instruction using the workflow input." } }]);
    setSelectedNodeId(id);
    setCanvasKey((current) => current + 1);
    setMessage("New AI action node added. Write an instruction for AI, such as generating one exam question.");
  };
  const updateSelected = (field, value) => setNodes((current) => current.map((node) => node.id === selectedNodeId ? { ...node, data: { ...node.data, [field]: value } } : node));
  const saveFlow = async () => {
    if (!name.trim() || !nodes.length) return setMessage("Give the workflow a name and at least one node.");
    setBusy(true); setMessage("");
    const body = { name, description, nodes, edges, startNodeId: nodes[0].id };
    const response = await fetch(flowId ? `/api/decision-flows/${flowId}` : "/api/decision-flows", { method: flowId ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await response.json(); setBusy(false);
    if (!response.ok) return setMessage(data.error || "Could not save workflow.");
    setFlowId(data.flow._id); setMessage("Workflow saved."); loadFlows();
  };
  const runFlow = async () => {
    if (!flowId) return setMessage("Save the workflow before running it.");
    setBusy(true); setMessage("");
    const response = await fetch(`/api/decision-flows/${flowId}/run`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ input }) });
    const data = await response.json(); setBusy(false);
    setMessage(response.ok ? "Workflow queued in Inngest. Logs update automatically." : data.error || "Could not run workflow.");
    loadExecutions();
  };
  const openFlow = async (id) => {
    const response = await fetch(`/api/decision-flows/${id}`); if (!response.ok) return;
    const { flow } = await response.json();
    setFlowId(flow._id); setName(flow.name); setDescription(flow.description || ""); setNodes(flow.nodes || []); setEdges(flow.edges || []); setSelectedNodeId(flow.startNodeId); setMessage("");
  };
  const newFlow = () => { setFlowId(""); setName("Exam readiness and generation"); setDescription("Checks that teacher content is sufficient and subject-aligned before generating an exam draft."); setNodes(initialNodes); setEdges(initialEdges); setSelectedNodeId("source-ready"); setExecutions([]); setMessage("Meaningful exam-readiness template loaded. Save it to use it from Create Exam."); };
  const latest = executions[0];

  return <div className="min-h-screen bg-[#0b0f19] text-white"><Navbar /><main className="mx-auto max-w-7xl px-4 py-8">
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4"><div><div className="flex items-center gap-2"><span className="text-xl text-indigo-400">◇</span><h1 className="text-2xl font-bold">AI Decision Flows</h1></div><p className="mt-1 text-sm text-slate-400">Design AI-powered decision checks for exam content. The teacher keeps final control over publishing.</p></div><Link href="/teacher/dashboard" className="text-xs text-indigo-300 hover:text-indigo-200">Back to dashboard</Link></div>
    {message && <div className="mb-4 rounded-lg border border-indigo-500/30 bg-indigo-500/10 p-3 text-xs text-indigo-200">{message}</div>}
    <div className="grid gap-5 lg:grid-cols-[210px_1fr_290px]"><aside className="rounded-xl border border-slate-800 bg-slate-900/70 p-3"><button onClick={newFlow} className="mb-3 w-full rounded-lg bg-indigo-600 px-3 py-2 text-xs font-bold">+ New flow</button><p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">Saved flows</p>{flows.map((flow) => <button key={flow._id} onClick={() => openFlow(flow._id)} className={`mb-1 w-full rounded-lg p-2 text-left text-xs ${flowId === flow._id ? "bg-indigo-500/20 text-indigo-200" : "text-slate-300 hover:bg-slate-800"}`}>{flow.name}</button>)}</aside>
      <section className="min-h-[610px] overflow-hidden rounded-xl border border-slate-800 bg-slate-950"><div className="flex flex-wrap gap-2 border-b border-slate-800 p-3"><input value={name} onChange={(e) => setName(e.target.value)} className="min-w-52 flex-1 rounded bg-slate-900 px-3 py-2 text-sm outline-none ring-indigo-500 focus:ring-1" /><button onClick={addNode} className="rounded bg-slate-800 px-3 py-2 text-xs font-semibold">+ Node</button><button onClick={addActionNode} className="rounded bg-amber-500/20 px-3 py-2 text-xs font-semibold text-amber-200">+ AI action</button><button disabled={busy} onClick={saveFlow} className="rounded bg-indigo-600 px-3 py-2 text-xs font-bold disabled:opacity-50">Save</button></div><div className="h-[540px]"><ReactFlow key={canvasKey} nodes={nodes} edges={edges} nodeTypes={nodeTypes} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} onConnect={onConnect} onNodeClick={(_, node) => setSelectedNodeId(node.id)} fitView deleteKeyCode="Delete" proOptions={{ hideAttribution: true }}><Background color="#334155" gap={18} /><Controls position="bottom-left" className="decision-flow-controls" /><MiniMap position="bottom-right" nodeColor="#334155" nodeStrokeColor="#818cf8" maskColor="rgba(2, 6, 23, 0.7)" style={{ width: 150, height: 100, background: "#0f172a", border: "1px solid #334155" }} /></ReactFlow></div></section>
      <aside className="space-y-4"><div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4"><p className="mb-3 text-sm font-bold">Workflow settings</p><label className="mb-1 block text-[10px] font-bold uppercase tracking-wide text-slate-400">Workflow description</label><textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What does this flow check?" className="h-16 w-full rounded bg-slate-950 p-2 text-xs text-slate-200 outline-none" /><p className="mb-2 mt-4 text-sm font-bold">Selected node</p>{selectedNode ? <><label className="mb-1 block text-[10px] font-bold uppercase tracking-wide text-slate-400">Node title</label><input value={selectedNode.data.label || ""} onChange={(e) => updateSelected("label", e.target.value)} placeholder="Node title" className="mb-3 w-full rounded bg-slate-950 p-2 text-xs outline-none" /><label className="mb-1 block text-[10px] font-bold uppercase tracking-wide text-indigo-300">{selectedNode.data.kind === "action" ? "Gemini action instruction" : "Gemini decision prompt"}</label><textarea value={selectedNode.data.prompt || ""} onChange={(e) => updateSelected("prompt", e.target.value)} placeholder={selectedNode.data.kind === "action" ? "Write the instruction Gemini should perform" : "Write the prompt Gemini uses to return YES or NO"} className="h-28 w-full rounded border border-indigo-500/30 bg-slate-950 p-2 text-xs outline-none" /><p className="mt-2 text-[10px] text-slate-500">{selectedNode.data.kind === "action" ? "Gemini returns the action result, which is available to later nodes." : "Gemini is instructed to return exactly YES or NO."}</p></> : <p className="text-xs text-slate-500">Select a node to edit its prompt.</p>}</div>
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4"><p className="mb-2 text-sm font-bold">Test execution</p><textarea value={input} onChange={(e) => setInput(e.target.value)} className="h-20 w-full rounded bg-slate-950 p-2 text-xs outline-none" /><button disabled={busy || !flowId} onClick={runFlow} className="mt-2 w-full rounded bg-emerald-600 px-3 py-2 text-xs font-bold disabled:opacity-40">Run with AI</button>{latest && <div className="mt-4 border-t border-slate-800 pt-3"><p className="text-xs font-bold">Latest run: <span className="text-indigo-300">{latest.status}</span></p>{latest.error && <p className="mt-1 text-xs text-rose-300">{latest.error}</p>}{latest.logs?.map((log, index) => <div key={`${log.nodeId}-${index}`} className="mt-2 rounded bg-slate-950 p-2 text-[11px]"><span className="font-semibold">{log.nodeLabel}</span><span className={log.decision === "YES" ? "float-right text-emerald-400" : log.decision === "NO" ? "float-right text-rose-400" : "float-right text-amber-300"}>{log.decision}</span>{log.output && <p className="mt-2 whitespace-pre-wrap border-t border-slate-800 pt-2 text-slate-200">{log.output}</p>}<p className="mt-1 text-slate-500">Next: {log.nextNodeId || "End"}</p></div>)}</div>}</div></aside>
    </div></main></div>;
}
