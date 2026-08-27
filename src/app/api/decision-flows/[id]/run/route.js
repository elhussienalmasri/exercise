import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { DecisionFlow } from "@/models/DecisionFlow";
import { FlowExecution } from "@/models/FlowExecution";
import { inngest } from "@/inngest/client";

export async function POST(req, { params }) {
  try {
    const session = await getSessionUser(req);
    if (!session || !["teacher", "admin"].includes(session.role)) return NextResponse.json({ error: "Teacher access required" }, { status: 403 });
    const { input } = await req.json();
    if (!input?.trim()) return NextResponse.json({ error: "Execution input is required" }, { status: 400 });
    await connectDB();
    const flow = await DecisionFlow.findById(params.id);
    if (!flow || (session.role !== "admin" && flow.owner.toString() !== session.userId)) return NextResponse.json({ error: "Workflow not found" }, { status: 404 });
    const execution = await FlowExecution.create({ flow: flow._id, owner: session.userId, input: input.trim() });
    await inngest.send({ name: "decision-flow/run.requested", data: { executionId: execution._id.toString() } });
    return NextResponse.json({ execution }, { status: 202 });
  } catch (error) {
    return NextResponse.json({ error: error.message || "Unable to start workflow" }, { status: 500 });
  }
}
