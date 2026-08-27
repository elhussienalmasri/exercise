import { inngest } from "./client.js";
import { connectDB } from "../lib/db.js";
import { DecisionFlow } from "../models/DecisionFlow.js";
import { FlowExecution } from "../models/FlowExecution.js";
import { decideYesNoWithGemini, runActionWithGemini } from "../lib/gemini.js";

export const runDecisionFlow = inngest.createFunction(
  { id: "run-decision-flow", retries: 2, triggers: [{ event: "decision-flow/run.requested" }] },
  async ({ event, step }) => {
    await connectDB();
    const execution = await FlowExecution.findById(event.data.executionId);
    if (!execution) throw new Error("Decision Flow execution not found.");
    const flow = await DecisionFlow.findById(execution.flow).lean();
    if (!flow) throw new Error("Decision Flow not found.");
    await FlowExecution.findByIdAndUpdate(execution._id, { status: "RUNNING" });

    const nodes = new Map(flow.nodes.map((node) => [node.id, node]));
    const logs = [];
    const visited = new Set();
    let nodeId = flow.startNodeId;
    try {
      for (let count = 0; nodeId; count += 1) {
        if (count === 30 || visited.has(nodeId)) throw new Error("Workflow has a loop or exceeds 30 nodes.");
        visited.add(nodeId);
        const node = nodes.get(nodeId);
        if (!node) throw new Error(`Node ${nodeId} was not found.`);
        const isAction = node.data?.kind === "action";
        const value = await step.run(`${isAction ? "action" : "decision"}-${nodeId}`, () => isAction
          ? runActionWithGemini({ instruction: node.data?.prompt || node.data?.label, input: execution.input, history: logs })
          : decideYesNoWithGemini({ prompt: node.data?.prompt || node.data?.label, input: execution.input, history: logs }));
        const edge = isAction
          ? flow.edges.find((item) => item.source === nodeId)
          : flow.edges.find((item) => item.source === nodeId && (item.data?.outcome || item.label) === value);
        const log = { nodeId, nodeLabel: node.data?.label || (isAction ? "AI action" : "Decision node"), prompt: node.data?.prompt || "", decision: isAction ? "ACTION" : value, output: isAction ? value : "", nextNodeId: edge?.target || "" };
        logs.push(log);
        await step.run(`record-${nodeId}`, async () => {
          await connectDB();
          await FlowExecution.findByIdAndUpdate(execution._id, { $set: { currentNodeId: nodeId }, $push: { logs: log } });
        });
        nodeId = edge?.target || "";
      }
      await FlowExecution.findByIdAndUpdate(execution._id, { status: "COMPLETED", currentNodeId: "", result: "Workflow reached an end node." });
    } catch (error) {
      await FlowExecution.findByIdAndUpdate(execution._id, { status: "FAILED", currentNodeId: "", error: error.message });
      throw error;
    }
  }
);
