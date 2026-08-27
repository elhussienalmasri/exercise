import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { DecisionFlow } from "@/models/DecisionFlow";

async function access(req, id) {
  const session = await getSessionUser(req);
  if (!session || !["teacher", "admin"].includes(session.role)) return { error: "Teacher access required", status: 403 };
  await connectDB();
  const flow = await DecisionFlow.findById(id);
  if (!flow || (session.role !== "admin" && flow.owner.toString() !== session.userId)) return { error: "Workflow not found", status: 404 };
  return { flow };
}

export async function GET(req, { params }) {
  const result = await access(req, params.id);
  return result.error ? NextResponse.json({ error: result.error }, { status: result.status }) : NextResponse.json({ flow: result.flow });
}

export async function PUT(req, { params }) {
  try {
    const result = await access(req, params.id);
    if (result.error) return NextResponse.json({ error: result.error }, { status: result.status });
    const { name, description, nodes, edges, startNodeId } = await req.json();
    if (!name || !Array.isArray(nodes) || !Array.isArray(edges) || !startNodeId) return NextResponse.json({ error: "Name, nodes, edges, and a start node are required" }, { status: 400 });
    Object.assign(result.flow, { name, description: description || "", nodes, edges, startNodeId });
    await result.flow.save();
    return NextResponse.json({ flow: result.flow });
  } catch (error) {
    return NextResponse.json({ error: error.message || "Unable to save workflow" }, { status: 500 });
  }
}
