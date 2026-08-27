import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { DecisionFlow } from "@/models/DecisionFlow";
import { FlowExecution } from "@/models/FlowExecution";

export async function GET(req, { params }) {
  const session = await getSessionUser(req);
  if (!session || !["teacher", "admin"].includes(session.role)) return NextResponse.json({ error: "Teacher access required" }, { status: 403 });
  await connectDB();
  const flow = await DecisionFlow.findById(params.id);
  if (!flow || (session.role !== "admin" && flow.owner.toString() !== session.userId)) return NextResponse.json({ error: "Workflow not found" }, { status: 404 });
  const executions = await FlowExecution.find({ flow: flow._id }).sort({ createdAt: -1 }).limit(15).lean();
  return NextResponse.json({ executions });
}
