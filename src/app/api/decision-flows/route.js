import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { DecisionFlow } from "@/models/DecisionFlow";

function canEdit(session) {
  return session?.role === "teacher" || session?.role === "admin";
}

export async function GET(req) {
  const session = await getSessionUser(req);
  if (!canEdit(session)) return NextResponse.json({ error: "Teacher access required" }, { status: 403 });
  await connectDB();
  const query = session.role === "admin" ? {} : { owner: session.userId };
  const flows = await DecisionFlow.find(query).sort({ updatedAt: -1 }).lean();
  return NextResponse.json({ flows });
}

export async function POST(req) {
  try {
    const session = await getSessionUser(req);
    if (!canEdit(session)) return NextResponse.json({ error: "Teacher access required" }, { status: 403 });
    const { name, description, nodes, edges, startNodeId } = await req.json();
    if (!name || !Array.isArray(nodes) || !Array.isArray(edges) || !startNodeId) {
      return NextResponse.json({ error: "Name, nodes, edges, and a start node are required" }, { status: 400 });
    }
    await connectDB();
    const flow = await DecisionFlow.create({ name, description, nodes, edges, startNodeId, owner: session.userId });
    return NextResponse.json({ flow }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message || "Unable to create workflow" }, { status: 500 });
  }
}
