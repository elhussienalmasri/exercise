"use client";

import { Handle, Position } from "@xyflow/react";

export default function DecisionNode({ data, selected }) {
  const isAction = data.kind === "action";
  return (
    <div className={`min-w-56 rounded-xl border bg-slate-900 px-4 py-3 shadow-xl ${selected ? "border-indigo-400" : isAction ? "border-amber-500/60" : "border-slate-700"}`}>
      <Handle type="target" position={Position.Top} className="!bg-slate-400" />
      <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{isAction ? "AI action" : "AI decision"}</p>
      <p className="mt-1 text-xs font-bold text-white">{data.label || (isAction ? "New AI action" : "AI Decision")}</p>
      <p className="mt-1 max-w-52 truncate text-[10px] text-slate-400">{data.prompt || "Add a YES/NO prompt"}</p>
      {isAction ? <><p className="mt-3 text-center text-[10px] font-bold text-amber-300">NEXT</p><Handle id="next" type="source" position={Position.Bottom} className="!bg-amber-400" /></> : <><div className="mt-3 flex justify-between px-2 text-[10px] font-bold"><span className="text-emerald-400">YES</span><span className="text-rose-400">NO</span></div><Handle id="yes" type="source" position={Position.Bottom} style={{ left: "28%" }} className="!bg-emerald-400" /><Handle id="no" type="source" position={Position.Bottom} style={{ left: "72%" }} className="!bg-rose-400" /></>}
    </div>
  );
}
